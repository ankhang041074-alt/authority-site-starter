/**
 * Centralized Product & Brand Display-Name Hygiene Utilities
 * Eliminates repeated brand strings ("Binize BINIZE MAX...", "Friendship Lamps Classic Friendship Lamp...")
 * and parenthetical editorial suffixes ("Thorne (Bisglycinate Standard)") consistently across
 * HTML cards, alt text, JSON-LD, Sticky TOC, /api/markdown, /llms.txt, /llms-full.txt & /search-index.json.
 */

export function cleanBrandName(brand: string): string {
  return brand.replace(/\s*\([^)]*\)\s*/g, '').replace(/\s+/g, ' ').trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const PLURAL_PRODUCT_FAMILY_NOUNS = new Set([
  'lamps',
  'frames',
  'boxes',
  'adapters',
  'helicopters',
  'supplements',
  'gels',
  'saunas',
  'blankets',
  'sunscreens',
  'electrolytes',
]);

const SIBLING_PRODUCT_NOUN_PATTERN =
  '(?:lamps?|frames?|bridges?|boxes?|adapters?|kits?|helicopters?|gels?|saunas?|blankets?)';

/**
 * Returns true if `name` already includes `brand` as a whole word/phrase,
 * the singular form of a multi-word plural brand ("Friendship Lamps" -> "Friendship Lamp"),
 * or the distinctive stem of a plural product-category brand paired with a sibling product noun
 * ("Friendship Lamps" -> "Friendship Frame" / "Memory Digital Friendship Frame").
 */
export function nameContainsBrand(brand: string, name: string): boolean {
  const cleanBrand = cleanBrandName(brand);
  const cleanName = name.trim();
  if (!cleanBrand || !cleanName) return false;

  const exactRe = new RegExp(`(^|[^a-z0-9])${escapeRegExp(cleanBrand)}([^a-z0-9]|$)`, 'i');
  if (exactRe.test(cleanName)) return true;

  if (cleanBrand.includes(' ') && /s$/i.test(cleanBrand)) {
    const singularBrand = cleanBrand.slice(0, -1).trim();
    if (singularBrand.length >= 4) {
      const singularRe = new RegExp(
        `(^|[^a-z0-9])${escapeRegExp(singularBrand)}([^a-z0-9]|$)`,
        'i',
      );
      if (singularRe.test(cleanName)) return true;
    }

    const tokens = cleanBrand.split(/\s+/);
    const trailingNoun = tokens[tokens.length - 1]?.toLowerCase() ?? '';
    const brandStem = tokens.slice(0, -1).join(' ').trim();
    if (
      tokens.length >= 2 &&
      brandStem.length >= 5 &&
      PLURAL_PRODUCT_FAMILY_NOUNS.has(trailingNoun)
    ) {
      const siblingRe = new RegExp(
        `(^|[^a-z0-9])${escapeRegExp(brandStem)}\\s+${SIBLING_PRODUCT_NOUN_PATTERN}([^a-z0-9]|$)`,
        'i',
      );
      if (siblingRe.test(cleanName)) return true;
    }
  }

  return false;
}

/**
 * Strips a redundant leading brand prefix from `name` (e.g. brand="Binize", name="BINIZE MAX ...")
 * for two-line cards that already render `brand` as an eyebrow above `name`.
 */
export function stripLeadingBrand(brand: string, name: string): string {
  const cleanBrand = cleanBrandName(brand);
  const cleanName = name.trim();
  if (!cleanBrand || !cleanName) return cleanName;

  const leadingRe = new RegExp(
    `^${escapeRegExp(cleanBrand)}(?:[™®])?(?:\\s+|\\s*[—–:-]\\s*)`,
    'i',
  );
  const stripped = cleanName.replace(leadingRe, '').trim();
  return stripped || cleanName;
}

/**
 * Formats a single-line product display name without ever duplicating the brand token.
 */
export function formatProductDisplayName(
  brand: string,
  name: string,
  separator: ' ' | ' — ' = ' ',
): string {
  const cleanBrand = cleanBrandName(brand);
  const cleanName = name.trim();
  if (!cleanBrand) return cleanName;
  if (!cleanName) return cleanBrand;
  if (nameContainsBrand(cleanBrand, cleanName)) {
    return cleanName;
  }
  return `${cleanBrand}${separator}${cleanName}`;
}
