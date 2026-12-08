#!/usr/bin/env python3
"""
Read-Only GoAffPro Partner & Storefront Auditor.

Performs Station 1 & Station 2 checks without mutating any local database:
1. Optional local SQLite read-only lookup (`?mode=ro`) when `GOAFFPRO_DB_PATH` exists.
2. Live storefront fetch (`curl_cffi` chrome124 + optional native currency cookie)
   to verify GoAffPro `loader.js`, `myshopify.com` backend, `site_id`, AND
   `loader.js` `identifiers` vs `source_identifiers` collision detection (`ref`/`click_id`/`sub_id`/`gfp_sub_id`).
3. GoAffPro Partner Portal API audit (`api.goaffpro.com/partner/?site_id=...`)
   covering reader coupon eligibility & `apply_discount_on_link`, plus non-USD currency/regional guardrails
   and optional live visit tracking check (`api2.goaffpro.com/shop?shop=...&ref=...`).
4. Full default-locale Shopify sitemap discovery (`/sitemap_products_1.xml` + `/sitemap_pages_1.xml`)
   to bypass the 250-item `/products.json` truncation trap.
5. YouTube `oEmbed` official-channel verifier to reject third-party affiliate YouTubers.
"""

from __future__ import annotations

import argparse
import ast
import json
import os
import re
import sqlite3
import sys
import urllib.parse
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any

from curl_cffi import requests

DEFAULT_DB_PATH = Path(os.environ.get("GOAFFPRO_DB_PATH", "data/goaffpro.db"))
US_COOKIES = "cart_currency=USD; localization=US"
SITEMAP_NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
DEFAULT_GOAFFPRO_SOURCE_IDENTIFIERS = [
    "sub_id",
    "gfp_sub_id",
    "source",
    "utm_source",
    "tx_id",
    "public_id",
]
CURRENCY_SYMBOLS = {
    "USD": "$",
    "GBP": "£",
    "EUR": "€",
    "CAD": "CA$",
    "AUD": "A$",
}
LOCALE_COOKIE_PRESETS = {
    "USD": "cart_currency=USD; localization=US",
    "GBP": "cart_currency=GBP; localization=GB",
    "EUR": "cart_currency=EUR; localization=DE",
    "CAD": "cart_currency=CAD; localization=CA",
    "AUD": "cart_currency=AUD; localization=AU",
}


def normalize_domain(raw: str) -> str:
    cleaned = raw.strip().lower()
    if not cleaned.startswith(("http://", "https://")):
        cleaned = f"https://{cleaned}"
    parsed = urllib.parse.urlparse(cleaned)
    return parsed.netloc or parsed.path.split("/")[0]


def bare_domain(host: str) -> str:
    return re.sub(r"^www\.", "", host.lower().strip())


def _parse_js_string_array(raw_array: str) -> list[str]:
    """Parses a JSON or single-quoted JS string array cleanly."""
    try:
        parsed = json.loads(raw_array)
        if isinstance(parsed, list):
            return [str(x).strip() for x in parsed if str(x).strip()]
    except Exception:
        pass
    try:
        parsed = ast.literal_eval(raw_array)
        if isinstance(parsed, (list, tuple)):
            return [str(x).strip() for x in parsed if str(x).strip()]
    except Exception:
        pass
    return []


def _extract_goaffpro_config_json(loader_js: str) -> dict[str, Any]:
    """Extracts the embedded `window.__goaffpro = {...}` config JSON when present."""
    match = re.search(r"window\.__goaffpro\s*=\s*(\{)", loader_js)
    if not match:
        return {}
    start = match.start(1)
    try:
        decoder = json.JSONDecoder()
        obj, _ = decoder.raw_decode(loader_js[start:])
        if isinstance(obj, dict):
            return obj
    except Exception:
        pass
    return {}


def parse_loader_identifiers(loader_js: str) -> dict[str, Any]:
    """
    Parses GoAffPro `loader.js` `window.__goaffpro` config for `identifiers` vs `source_identifiers`.
    Detects `ref`/`click_id`/`sub_id` collisions (e.g. Bodega Cooler puts `"sub_id"` inside
    `identifiers`, requiring `refParam="click_id"` and `subIdParam="gfp_sub_id"`).
    """
    cfg = _extract_goaffpro_config_json(loader_js)
    identifiers: list[str] = []
    source_identifiers: list[str] = []

    if isinstance(cfg.get("identifiers"), list):
        identifiers = [str(x).strip() for x in cfg["identifiers"] if str(x).strip()]

    # 1. Regex fallback for JSON-encoded `"identifiers":[...]` or JS `goaffpro_identifiers=[...]`
    if not identifiers:
        json_id_match = re.search(r'"identifiers"\s*:\s*(\[[^\]]*\])', loader_js)
        if json_id_match:
            identifiers = _parse_js_string_array(json_id_match.group(1))

    if not identifiers:
        fallback_match = re.search(
            r"\b(?:goaffpro_)?identifiers\s*=\s*(\[[^\]]*\])", loader_js
        )
        if fallback_match:
            identifiers = _parse_js_string_array(fallback_match.group(1))

    # 2. Extract custom `source_identifiers` from `window.__goaffpro` JSON or JS fallback array
    if isinstance(cfg.get("source_identifiers"), list):
        source_identifiers = [
            str(x).strip() for x in cfg["source_identifiers"] if str(x).strip()
        ]

    if not source_identifiers:
        json_src_match = re.search(r'"source_identifiers"\s*:\s*(\[[^\]]*\])', loader_js)
        if json_src_match:
            source_identifiers = _parse_js_string_array(json_src_match.group(1))

    if not source_identifiers:
        js_src_match = re.search(
            r"source_identifiers\s*=\s*[^|\n]*\|\|\s*(\[[^\]]*\])",
            loader_js,
        )
        if js_src_match:
            source_identifiers = _parse_js_string_array(js_src_match.group(1))

    if not source_identifiers:
        source_identifiers = list(DEFAULT_GOAFFPRO_SOURCE_IDENTIFIERS)

    id_set = set(identifiers)
    collisions = [k for k in source_identifiers if k in id_set]

    valid_ref_candidates = [
        k for k in identifiers if re.fullmatch(r"[A-Za-z][A-Za-z0-9_]*", k)
    ]
    recommended_ref_param = valid_ref_candidates[0] if valid_ref_candidates else "ref"

    non_colliding_sub_ids = [
        k
        for k in source_identifiers
        if k not in id_set and re.fullmatch(r"[A-Za-z][A-Za-z0-9_]*", k)
    ]
    recommended_sub_id_param = (
        non_colliding_sub_ids[0] if non_colliding_sub_ids else "gfp_sub_id"
    )

    cookie_sec = cfg.get("cookie_duration")
    cookie_days = (
        round(float(cookie_sec) / 86400.0, 1)
        if isinstance(cookie_sec, (int, float)) and cookie_sec > 0
        else None
    )

    return {
        "identifiers": identifiers,
        "source_identifiers": source_identifiers,
        "collisions": collisions,
        "has_sub_id_collision": "sub_id" in id_set,
        "recommended_ref_param": recommended_ref_param,
        "recommended_sub_id_param": recommended_sub_id_param,
        "first_touch_or_last": cfg.get("first_touch_or_last"),
        "ignore_ad_clicks": cfg.get("ignore_ad_clicks"),
        "cookie_duration_days": cookie_days,
        "registry_note": (
            f"Set refParam='{recommended_ref_param}', subIdParam='{recommended_sub_id_param}' in PARTNER_LEDGER"
            + (
                f" (AVOIDED collision on {collisions})"
                if collisions
                else " (no identifier collision detected)"
            )
        ),
    }


def evaluate_currency_and_region_guard(
    host: str,
    partner_api: dict[str, Any] | None,
    db_matches: list[dict[str, Any]],
    html: str = "",
) -> dict[str, Any]:
    """
    Enforces Station 2 non-USD currency & regional shipping/electrical guardrails:
    - Any non-USD store (GBP £, EUR €, CAD CA$, AUD A$) MUST omit USD-only `liveDealTarget`
      in `src/data/partners.registry.ts` and set explicit `priceDisplay` on every SKU.
    """
    candidates: list[str] = []
    if isinstance(partner_api, dict):
        dc = str(partner_api.get("default_currency") or "").strip().upper()
        if dc:
            candidates.append(dc)
    for row in db_matches:
        cur = str(row.get("currency") or "").strip().upper()
        if cur:
            candidates.append(cur)

    shopify_cur = re.search(
        r'Shopify\.currency\s*=\s*\{[^}]*"active"\s*:\s*"([A-Z]{3})"',
        html,
    )
    if shopify_cur:
        candidates.append(shopify_cur.group(1).upper())

    meta_cur = re.search(
        r'property=["\'](?:og|product):price:currency["\'][^>]*content=["\']([A-Z]{3})["\']',
        html,
        re.IGNORECASE,
    )
    if meta_cur:
        candidates.append(meta_cur.group(1).upper())

    bare = bare_domain(host)
    if not candidates:
        if bare.endswith(".co.uk") or bare.endswith(".uk"):
            candidates.append("GBP")
        elif bare.endswith(".ca"):
            candidates.append("CAD")
        elif bare.endswith(".com.au") or bare.endswith(".au"):
            candidates.append("AUD")
        elif bare.endswith((".eu", ".de", ".fr", ".nl", ".es", ".it")):
            candidates.append("EUR")
        else:
            candidates.append("USD")

    detected_currency = candidates[0]
    is_non_usd = detected_currency != "USD"
    symbol = CURRENCY_SYMBOLS.get(detected_currency, f"{detected_currency} ")

    notes: list[str] = []
    if is_non_usd:
        notes.append(
            f"NON-USD STORE ({detected_currency} / {symbol}): OMIT `liveDealTarget` in PARTNER_LEDGER (live-deals.ts formats USD $ only)."
        )
        notes.append(
            f"Enforce explicit `priceDisplay` starting with '{symbol}' on every GuideProductItem, comparison, review & dispatch (zero '$' leaks)."
        )
        notes.append(
            "Verify regional shipping exclusions (e.g. Mainland UK vs NI/Highlands/US), voltage/plug/IP44/UKCA/CE compliance, and document in <CompatibilityGateBox />."
        )
    else:
        notes.append(
            "USD storefront: eligible for `liveDealTarget` in PARTNER_LEDGER when Shopify `/products/<handle>.js` exposes live compare_at_price markdowns."
        )

    return {
        "detected_currency": detected_currency,
        "currency_symbol": symbol,
        "is_non_usd": is_non_usd,
        "omit_live_deal_target": is_non_usd,
        "require_explicit_price_display": is_non_usd,
        "guardrail_notes": notes,
    }


def evaluate_coupon_audit(partner_api: dict[str, Any] | None) -> dict[str, Any]:
    """
    Evaluates GoAffPro reader coupon settings (custom code eligibility + `apply_discount_on_link`).
    """
    if not isinstance(partner_api, dict) or "error" in partner_api:
        return {
            "coupon_program_detected": False,
            "coupon_value": None,
            "apply_discount_on_link": None,
            "personal_coupon_change_allowed": None,
            "ref_change_allowed": None,
            "checklist": [
                "Partner API payload unavailable — verify coupon availability directly in GoAffPro portal before citing any code."
            ],
        }

    coupon_value = partner_api.get("coupon_value")
    apply_on_link = bool(partner_api.get("apply_discount_on_link"))
    can_customize_coupon = bool(
        partner_api.get("personal_coupon_change_allowed")
        or (isinstance(coupon_value, dict) and coupon_value.get("can_change"))
    )
    can_change_ref = bool(partner_api.get("ref_change_allowed"))
    if isinstance(coupon_value, dict):
        if coupon_value.get("enabled") is False:
            has_coupon = False
        elif "value" in coupon_value and not coupon_value.get("can_change"):
            has_coupon = coupon_value.get("value") not in (None, "", 0, "0", False)
        else:
            has_coupon = any(v not in (None, "", 0, "0", False) for v in coupon_value.values())
    else:
        has_coupon = coupon_value not in (None, "", 0, "0", False)
    coupon_summary = (
        "portal-configurable coupon program"
        if isinstance(coupon_value, dict)
        else str(coupon_value)
    )

    checklist: list[str] = []
    if has_coupon:
        checklist.append(
            f"Store exposes buyer coupon ({coupon_summary}). Check GoAffPro portal Coupons/Marketing Tools and set/verify your personal reader code"
            + (" (custom code allowed)." if can_customize_coupon else " (custom coupon change locked — record exact assigned code).")
        )
        if apply_on_link:
            checklist.append(
                "`apply_discount_on_link=True`: verify via live storefront checkout that clicking the partner referral link auto-applies the reader discount without manual entry."
            )
        else:
            checklist.append(
                "`apply_discount_on_link=False`: instruct readers to enter code manually at checkout and cart-test minimum spend thresholds before setting `couponVerified: true`."
            )
    else:
        checklist.append(
            "No buyer coupon_value returned by Partner API — omit `couponCode`/`couponVerified` unless verified directly inside GoAffPro portal & live checkout cart."
        )

    return {
        "coupon_program_detected": has_coupon,
        "coupon_value": coupon_value,
        "apply_discount_on_link": apply_on_link,
        "personal_coupon_change_allowed": can_customize_coupon,
        "ref_change_allowed": can_change_ref,
        "checklist": checklist,
    }


def query_local_db_readonly(db_path: Path, domain: str) -> dict[str, Any]:
    if not db_path.exists():
        return {"found": False, "error": f"Database not found: {db_path}"}

    bare = bare_domain(domain)
    uri = f"file:{urllib.parse.quote(str(db_path))}?mode=ro"
    conn = sqlite3.connect(uri, uri=True)
    conn.row_factory = sqlite3.Row
    try:
        cur = conn.execute(
            """
            SELECT store_id, name, website_url, portal_url, commission_rate,
                   commission_value, cookie_days, category, instant_access,
                   status, currency, traffic_visits, traffic_top_country
            FROM stores
            WHERE LOWER(website_url) LIKE ?
               OR LOWER(portal_url) LIKE ?
               OR LOWER(name) LIKE ?
            LIMIT 5
            """,
            (f"%{bare}%", f"%{bare}%", f"%{bare.split('.')[0]}%"),
        )
        rows = [dict(r) for r in cur.fetchall()]
        return {"found": len(rows) > 0, "matches": rows}
    finally:
        conn.close()


def create_session(locale_currency: str = "USD") -> requests.Session:
    session = requests.Session(impersonate="chrome124")
    cur = locale_currency.upper().strip()
    cookie = LOCALE_COOKIE_PRESETS.get(cur, US_COOKIES)
    accept_lang = "en-GB,en;q=0.9" if cur == "GBP" else "en-US,en;q=0.9"
    session.headers.update(
        {
            "Cookie": cookie,
            "Accept-Language": accept_lang,
        }
    )
    return session


def inspect_storefront_and_goaffpro(
    session: requests.Session,
    host: str,
    db_matches: list[dict[str, Any]],
    ref_code: str | None,
) -> dict[str, Any]:
    origin = f"https://{host}"
    result: dict[str, Any] = {
        "origin": origin,
        "http_status": None,
        "myshopify_domain": None,
        "goaffpro_loader_in_html": False,
        "goaffpro_loader_live": False,
        "loader_identifier_audit": None,
        "site_id": None,
        "partner_api": None,
        "currency_guard": None,
        "coupon_audit": None,
        "visit_probe": None,
    }

    html = ""
    try:
        resp = session.get(origin, timeout=20)
        result["http_status"] = resp.status_code
        html = resp.text if resp.status_code == 200 else ""
    except Exception as exc:
        result["storefront_warning"] = f"Storefront fetch failed: {exc}"

    unescaped_html = html.replace("\\/", "/")
    shop_match = re.search(r"([a-z0-9-]+\.myshopify\.com)", unescaped_html, re.IGNORECASE)
    if shop_match:
        result["myshopify_domain"] = shop_match.group(1).lower()

    loader_match = re.search(
        r"api\.goaffpro\.com/loader\.js\?shop=([a-z0-9.-]+)",
        unescaped_html,
        re.IGNORECASE,
    )
    if loader_match:
        result["goaffpro_loader_in_html"] = True
        if not result["myshopify_domain"]:
            result["myshopify_domain"] = loader_match.group(1).lower()

    site_id: str | None = None
    for row in db_matches:
        if row.get("store_id"):
            site_id = str(row["store_id"])
            break

    if not site_id and unescaped_html:
        sid_match = re.search(r"site_id['\"]?\s*[:=]\s*['\"]?(\d+)", unescaped_html)
        if sid_match:
            site_id = sid_match.group(1)

    result["site_id"] = site_id

    # Fetch Partner API BEFORE loader.js / visit probe so `website_match` resolves `myshopify_domain`
    # even when Shopify storefront CDN temporarily returns HTTP 429/403.
    if site_id:
        try:
            api_resp = session.get(
                f"https://api.goaffpro.com/partner/?site_id={urllib.parse.quote(site_id)}",
                timeout=15,
            )
            if api_resp.status_code == 200:
                payload = api_resp.json()
                settings = payload.get("settings", payload) if isinstance(payload, dict) else {}
                keys = [
                    "website",
                    "website_match",
                    "partner_portal_subdomain",
                    "allow_partner_registrations",
                    "authGoogle",
                    "default_commission_type",
                    "default_commission_value",
                    "commission_type",
                    "commission_value",
                    "coupon_value",
                    "apply_discount_on_link",
                    "ref_change_allowed",
                    "personal_coupon_change_allowed",
                    "minimum_payout",
                    "default_currency",
                    "available_payment_methods",
                ]
                result["partner_api"] = {
                    k: settings.get(k) for k in keys if k in settings
                }
                if not result["myshopify_domain"]:
                    wm = str(settings.get("website_match") or "").strip().lower()
                    if wm:
                        result["myshopify_domain"] = wm
        except Exception as exc:
            result["partner_api"] = {"error": str(exc)}

    if not result["myshopify_domain"]:
        for row in db_matches:
            portal = str(row.get("portal_url") or "").strip().lower()
            m_portal = re.search(r"https?://([a-z0-9-]+)\.goaffpro\.com", portal)
            if m_portal:
                result["myshopify_domain"] = f"{m_portal.group(1)}.myshopify.com"
                break

    if result["myshopify_domain"]:
        try:
            ldr = session.get(
                f"https://api.goaffpro.com/loader.js?shop={urllib.parse.quote(result['myshopify_domain'])}",
                timeout=15,
            )
            result["goaffpro_loader_live"] = ldr.status_code == 200 and len(ldr.text) > 500
            if result["goaffpro_loader_live"]:
                result["loader_identifier_audit"] = parse_loader_identifiers(ldr.text)
        except Exception:
            result["goaffpro_loader_live"] = False

    result["currency_guard"] = evaluate_currency_and_region_guard(
        host=host,
        partner_api=result.get("partner_api"),
        db_matches=db_matches,
        html=html,
    )
    result["coupon_audit"] = evaluate_coupon_audit(result.get("partner_api"))

    if ref_code and result["myshopify_domain"]:
        probe_url = (
            "https://api2.goaffpro.com/shop?"
            + urllib.parse.urlencode(
                {"shop": result["myshopify_domain"], "ref": ref_code}
            )
        )
        try:
            probe_resp = session.get(probe_url, timeout=15)
            payload = probe_resp.json() if probe_resp.status_code == 200 else {}
            visit_id = payload.get("visit_id") or payload.get("id") or 0
            cookie_sec = payload.get("cookie_duration")
            cookie_days = (
                round(float(cookie_sec) / 86400.0, 1)
                if isinstance(cookie_sec, (int, float)) and cookie_sec > 0
                else None
            )
            rec_ref = (result.get("loader_identifier_audit") or {}).get(
                "recommended_ref_param", "ref"
            )
            rec_sub = (result.get("loader_identifier_audit") or {}).get(
                "recommended_sub_id_param", "sub_id"
            )
            result["visit_probe"] = {
                "url": probe_url,
                "status": probe_resp.status_code,
                "visit_id": visit_id,
                "tracking_verified": isinstance(visit_id, (int, float)) and visit_id > 0,
                "discount_code": payload.get("discount_code"),
                "cookie_duration_days": cookie_days,
                "storefront_link_template": f"https://{host}/products/<handle>?{rec_ref}={ref_code}&{rec_sub}=<gclid>",
            }
        except Exception as exc:
            result["visit_probe"] = {"url": probe_url, "error": str(exc)}

    return result


def parse_sitemap_locs(xml_text: str) -> list[str]:
    """Extracts only primary <sitemap><loc> or <url><loc> entries (ignoring <image:loc>)."""
    root = ET.fromstring(xml_text)
    locs: list[str] = []
    for parent_tag in (f"{SITEMAP_NS}sitemap", f"{SITEMAP_NS}url", "sitemap", "url"):
        for node in root.findall(parent_tag):
            loc = node.find(f"{SITEMAP_NS}loc")
            if loc is None:
                loc = node.find("loc")
            if loc is not None and loc.text and loc.text.strip():
                locs.append(loc.text.strip())
    return locs


def is_default_locale_sitemap(url: str) -> bool:
    path = urllib.parse.urlparse(url).path
    return path.startswith("/sitemap_")


def discover_sitemaps(session: requests.Session, host: str) -> dict[str, Any]:
    origin = f"https://{host}"
    summary: dict[str, Any] = {
        "sitemap_index_url": f"{origin}/sitemap.xml",
        "default_locale_sitemaps": [],
        "product_url_count": 0,
        "exceeds_250_products_json_cap": False,
        "sample_product_urls": [],
        "policy_and_info_pages": [],
    }

    try:
        idx_resp = session.get(f"{origin}/sitemap.xml", timeout=20)
        if idx_resp.status_code != 200:
            summary["error"] = f"sitemap.xml returned HTTP {idx_resp.status_code}"
            return summary
        child_sitemaps = [
            u for u in parse_sitemap_locs(idx_resp.text) if is_default_locale_sitemap(u)
        ]
        summary["default_locale_sitemaps"] = child_sitemaps
    except Exception as exc:
        summary["error"] = f"Failed to read sitemap.xml: {exc}"
        return summary

    product_urls: list[str] = []
    page_urls: list[str] = []

    for child in child_sitemaps:
        lower = child.lower()
        if "sitemap_products" in lower:
            try:
                r = session.get(child, timeout=20)
                if r.status_code == 200:
                    product_urls.extend(
                        u for u in parse_sitemap_locs(r.text) if "/products/" in u
                    )
            except Exception:
                continue
        elif "sitemap_pages" in lower:
            try:
                r = session.get(child, timeout=20)
                if r.status_code == 200:
                    page_urls.extend(parse_sitemap_locs(r.text))
            except Exception:
                continue

    dedup_products = list(dict.fromkeys(product_urls))
    summary["product_url_count"] = len(dedup_products)
    summary["exceeds_250_products_json_cap"] = len(dedup_products) > 250
    summary["sample_product_urls"] = dedup_products[:10]

    policy_keywords = ("ship", "return", "refund", "warrant", "faq", "about", "contact", "backorder", "deliver")
    summary["policy_and_info_pages"] = [
        u for u in dict.fromkeys(page_urls) if any(k in u.lower() for k in policy_keywords)
    ][:20]
    return summary


def verify_youtube_oembed(
    session: requests.Session,
    video_ids: list[str],
    expected_channel: str | None,
) -> list[dict[str, Any]]:
    results: list[dict[str, Any]] = []
    expected_norm = (expected_channel or "").strip().lower()
    expected_handle = expected_norm.lstrip("@")

    for raw_id in video_ids:
        vid = re.sub(r"[^A-Za-z0-9_-]", "", raw_id.strip())
        if not vid:
            continue
        oembed_url = (
            "https://www.youtube.com/oembed?"
            + urllib.parse.urlencode(
                {
                    "url": f"https://www.youtube.com/watch?v={vid}",
                    "format": "json",
                }
            )
        )
        try:
            resp = session.get(oembed_url, timeout=12)
            if resp.status_code != 200:
                results.append(
                    {
                        "video_id": vid,
                        "ok": False,
                        "status": resp.status_code,
                        "official_match": False,
                    }
                )
                continue
            payload = resp.json()
            author_name = str(payload.get("author_name") or "").strip()
            author_url = str(payload.get("author_url") or "").strip()
            if not expected_norm:
                official_match: bool | None = None
            else:
                url_path = urllib.parse.urlparse(author_url).path.rstrip("/")
                url_tail = url_path.split("/")[-1].lower() if url_path else ""
                url_handle = url_tail.lstrip("@")
                official_match = (
                    author_name.lower() == expected_norm
                    or (bool(url_handle) and url_handle == expected_handle)
                )
            entry: dict[str, Any] = {
                "video_id": vid,
                "ok": True,
                "title": payload.get("title"),
                "author_name": author_name,
                "author_url": author_url,
                "official_match": official_match,
            }
            if official_match is None:
                entry["warning"] = (
                    "Pass --official-channel <handle> to verify official manufacturer channel."
                )
            results.append(entry)
        except Exception as exc:
            results.append({"video_id": vid, "ok": False, "error": str(exc)})
    return results


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Read-only GoAffPro, loader.js identifier collision, currency/coupon, Shopify sitemap & YouTube oEmbed auditor."
    )
    parser.add_argument("--domain", required=True, help="Target storefront domain (e.g. www.binize.com)")
    parser.add_argument(
        "--db",
        default=str(DEFAULT_DB_PATH),
        help="Path to local goaffpro.db (opened strictly in read-only mode)",
    )
    parser.add_argument("--ref", default=None, help="Optional GoAffPro ?ref= code to test live visit_id > 0")
    parser.add_argument(
        "--locale-currency",
        default="",
        help="Override storefront fetch currency cookie (USD, GBP, EUR, CAD, AUD). Auto-detects GBP for .co.uk domains.",
    )
    parser.add_argument(
        "--youtube-ids",
        default="",
        help="Comma-separated YouTube video IDs to audit via oEmbed",
    )
    parser.add_argument(
        "--official-channel",
        default="",
        help="Expected official YouTube channel handle/name substring (e.g. binizeofficial)",
    )
    parser.add_argument("--db-only", action="store_true", help="Only query local read-only SQLite DB")
    args = parser.parse_args()

    host = normalize_domain(args.domain)
    db_report = query_local_db_readonly(Path(os.path.expanduser(args.db)), host)

    output: dict[str, Any] = {
        "domain": host,
        "local_db_readonly": db_report,
    }

    if not args.db_only:
        locale_cur = args.locale_currency.strip().upper()
        if not locale_cur:
            bare = bare_domain(host)
            if bare.endswith((".co.uk", ".uk")):
                locale_cur = "GBP"
            elif bare.endswith(".ca"):
                locale_cur = "CAD"
            elif bare.endswith((".com.au", ".au")):
                locale_cur = "AUD"
            elif bare.endswith((".eu", ".de", ".fr", ".nl", ".es", ".it")):
                locale_cur = "EUR"
            else:
                locale_cur = "USD"
        session = create_session(locale_cur)
        output["fetch_locale_currency"] = locale_cur
        output["goaffpro_live"] = inspect_storefront_and_goaffpro(
            session,
            host,
            db_report.get("matches", []),
            args.ref,
        )
        output["sitemap_discovery"] = discover_sitemaps(session, host)

        yt_ids = [x.strip() for x in args.youtube_ids.split(",") if x.strip()]
        if yt_ids:
            output["youtube_oembed"] = verify_youtube_oembed(
                session,
                yt_ids,
                args.official_channel or None,
            )

    print(json.dumps(output, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
