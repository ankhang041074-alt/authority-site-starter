import { useId } from 'react';
import { withBasePath } from '@/data/site.config';
import { IMAGE_DIMENSIONS } from '@/data/image-dimensions';
import type { EditorialArtworkPreset, ImageObjectFit } from '@/types/editorial';

interface EditorialArtworkProps {
  preset: EditorialArtworkPreset;
  imageUrl?: string;
  imageFit?: ImageObjectFit;
  imagePosition?: string;
  /**
   * 'specimen' locks a uniform 4:3 object-contain Studio Specimen Plate
   * across Our Top Picks, ProductReviewCards, and CompareAtAGlance contenders
   * so odd/even items never crop handles/lids or expose letterbox seams.
   */
  variant?: 'editorial' | 'specimen';
  compact?: boolean;
  priority?: boolean;
  alt: string;
  specimenCode?: string;
  aspectClassName?: string;
}

const SHORT_MONTHS = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
] as const;

function formatCompactSpecimenCode(rawCode?: string): string {
  if (!rawCode) return 'AUDIT MONOGRAPH';
  const formattedDates = rawCode.replace(
    /(?:UPDATED\s+)?(\d{4})-(\d{2})-(\d{2})/gi,
    (_m, y, mo, d) => {
      const mLabel = SHORT_MONTHS[Number(mo) - 1];
      return mLabel ? `${mLabel} ${Number(d)}, ${y}` : `${y}-${mo}-${d}`;
    },
  );
  const upper = formattedDates.trim().toUpperCase();
  if (upper.length <= 32) return upper;

  const segments = upper.split(/\s*·\s*/).filter(Boolean);
  if (segments.length >= 2) {
    const pair = `${segments[0]} · ${segments[1]}`;
    if (pair.length <= 32) return pair;
  }
  return segments[0]?.slice(0, 30).trim() || 'AUDIT MONOGRAPH';
}

function extractVesselToken(
  alt: string,
  specimenCode: string | undefined,
  preset: EditorialArtworkPreset,
): string {
  const combined = `${alt} ${specimenCode ?? ''}`;
  const spfMatch = /\bSPF\s*\d+\+?/i.exec(combined);
  if (spfMatch) return spfMatch[0].toUpperCase().replace(/\s+/g, ' ');

  const mgMatch = /\b(\d[\d,]*)\s*mg\b/i.exec(combined);
  if (mgMatch && (preset === 'chelate-capsules' || preset === 'electrolyte-sachet')) {
    return `${mgMatch[1]} MG`;
  }

  const scoopsMatch = /\b(\d+)\s*(scoops|sticks|servings|count)\b/i.exec(combined);
  if (scoopsMatch) {
    return `${scoopsMatch[1]} ${scoopsMatch[2].toUpperCase()}`;
  }

  if (/magtein|threonate/i.test(combined)) return 'L-THREONATE';
  if (/glycinate|bisglycinate/i.test(combined)) return 'BISGLYCINATE';
  if (/velcro|bon charge/i.test(combined)) return 'VELCRO SEAL';
  if (/ykk|higherdose/i.test(combined)) return 'YKK SHIELD';
  if (/cabin|sunlighten|mpulse/i.test(combined)) return '3-IN-1 FIR';
  if (/raw/i.test(combined)) return 'RAW 16 OZ';
  if (/gold|st\.\s*lucia/i.test(combined)) return 'GOLD 16 OZ';
  if (/fruit|monk/i.test(combined)) return 'FRUIT GEL';

  switch (preset) {
    case 'sea-moss-harvest':
    case 'botanical-jar':
      return '16 FL OZ';
    case 'mineral-spf-lab':
    case 'mineral-tube':
      return 'NON-NANO';
    case 'sauna-blanket':
      return 'LOW-EMF FIR';
    case 'infrared-sauna-studio':
    case 'infrared-cabin':
      return '7–14 μM FIR';
    case 'magnesium-sleep-neuro':
    case 'chelate-capsules':
      return 'CHELATE';
    case 'electrolyte-hydration':
    case 'electrolyte-sachet':
      return '0G SUGAR';
    case 'expedition-backpack':
      return 'X-PAC VX-21';
  }
}

function extractMonographLabels(
  alt: string,
  preset: EditorialArtworkPreset,
  variant: 'editorial' | 'specimen',
): {
  kicker: string;
  caption: string;
} {
  let kicker = 'SPECIFICATION MONOGRAPH';
  let editorialCaption = 'Published COA & Unit-Economics Audit';

  switch (preset) {
    case 'sea-moss-harvest':
    case 'botanical-jar':
      kicker = 'MARINE HYDROCOLLOID';
      editorialCaption = 'Heavy-Metal COA & Hydrocolloid Audit';
      break;
    case 'mineral-spf-lab':
    case 'mineral-tube':
      kicker = 'INORGANIC UV DISPERSION';
      editorialCaption = 'Non-Nano ZnO & UVA1 Dispersion Audit';
      break;
    case 'sauna-blanket':
      kicker = 'SHIELDED THERMAL COCOON';
      editorialCaption = 'Contact-Distance EMF & RoHS Polymer Audit';
      break;
    case 'infrared-sauna-studio':
    case 'infrared-cabin':
      kicker = 'LOW-EMF FIR HARDWARE';
      editorialCaption = 'Full-Spectrum Irradiance & EMF Audit';
      break;
    case 'magnesium-sleep-neuro':
    case 'chelate-capsules':
      kicker = 'UNBUFFERED CHELATE';
      editorialCaption = 'Elemental Chelate & Sleep Architecture';
      break;
    case 'electrolyte-hydration':
    case 'electrolyte-sachet':
      kicker = 'CELLULAR OSMOLARITY';
      editorialCaption = 'Zero-Sugar Sodium-Potassium Ratio Audit';
      break;
    case 'expedition-backpack':
      kicker = 'X-PAC® VX-21 COMPOSITE';
      editorialCaption = 'Carry-On Mass & Optical Bay Geometry';
      break;
  }

  if (variant === 'editorial') {
    return { kicker, caption: editorialCaption };
  }

  const cleaned = alt
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s+[—–-]\s+.+$/, '')
    .replace(/:\s+.+$/, '')
    .replace(/\b(Broad[- ]Spectrum|Mineral Milk|Mineral Sunscreen|Photoaging Fluid|Infrared Sauna Blanket|Supplement|Drink Mix|Powder Tub)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) {
    return { kicker, caption: editorialCaption };
  }

  if (cleaned.length <= 36) {
    return { kicker, caption: cleaned };
  }

  const words = cleaned.split(' ');
  let acc = '';
  for (const w of words) {
    const candidate = acc ? `${acc} ${w}` : w;
    if (candidate.length > 34) break;
    acc = candidate;
  }
  return { kicker, caption: acc || editorialCaption };
}

function getCompactViewBox(preset: EditorialArtworkPreset): string {
  switch (preset) {
    case 'sea-moss-harvest':
      return '75 66 420 315';
    case 'botanical-jar':
      return '90 68 420 315';
    case 'mineral-spf-lab':
    case 'mineral-tube':
      return '102 76 420 315';
    case 'sauna-blanket':
      return '116 102 400 300';
    case 'infrared-sauna-studio':
    case 'infrared-cabin':
      return '90 76 420 315';
    case 'magnesium-sleep-neuro':
    case 'chelate-capsules':
      return '90 69 420 315';
    case 'electrolyte-hydration':
    case 'electrolyte-sachet':
      return '90 70 420 315';
    case 'expedition-backpack':
      return '76 47 448 336';
  }
}

export function EditorialArtwork({
  preset,
  imageUrl,
  imageFit = 'cover',
  imagePosition,
  variant = 'editorial',
  compact = false,
  priority = false,
  alt,
  specimenCode,
  aspectClassName = 'aspect-[4/3]',
}: EditorialArtworkProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const isSpecimen = variant === 'specimen';
  const effectiveFit: ImageObjectFit = isSpecimen ? 'contain' : imageFit;
  const effectiveAspect = isSpecimen
    ? 'product-artwork-aspect aspect-[4/3]'
    : aspectClassName;

  if (imageUrl) {
    const resolvedSrc = imageUrl.startsWith('/') ? withBasePath(imageUrl) : imageUrl;
    const isContain = effectiveFit === 'contain';
    const intrinsic = IMAGE_DIMENSIONS[imageUrl] ?? {
      width: 1200,
      height: isContain ? 900 : 800,
      bgHex: '#FFFFFF',
      topHex: '#FFFFFF',
      bottomHex: '#FFFFFF',
      solidBackdrop: true,
    };

    const frameStyle = isContain
      ? { backgroundColor: intrinsic.bgHex }
      : undefined;

    const innerWrapperClass = isContain
      ? 'absolute inset-0 flex items-center justify-center'
      : 'absolute inset-0';

    return (
      <div
        style={frameStyle}
        className={`editorial-artwork-frame relative w-full overflow-hidden border border-[var(--color-border)] ${
          isContain ? 'bg-white' : 'bg-[var(--bg-surface)]'
        } ${effectiveAspect}`}
      >
        <div className={innerWrapperClass}>
          <img
            src={resolvedSrc}
            alt={alt}
            width={intrinsic.width}
            height={intrinsic.height}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : undefined}
            style={
              !isContain && imagePosition
                ? { objectPosition: imagePosition }
                : undefined
            }
            className={`h-full w-full ${
              isContain ? 'max-h-full max-w-full object-contain' : 'object-cover'
            }`}
          />
        </div>
        {specimenCode && !isSpecimen && !compact ? (
          <span className="editorial-specimen-tag font-mono-meta absolute bottom-3 left-3 z-10 border border-[var(--color-border)] bg-white/95 px-2 py-0.5 text-[10px] tracking-[0.12em] uppercase text-[var(--color-ink)]">
            {formatCompactSpecimenCode(specimenCode)}
          </span>
        ) : null}
      </div>
    );
  }

  const monograph = extractMonographLabels(alt, preset, variant);
  const topRightCode = formatCompactSpecimenCode(specimenCode);
  const vesselToken = extractVesselToken(alt, specimenCode, preset);
  const glowId = `studio-glow-${uid}`;
  const vesselId = `vessel-body-${uid}`;
  const darkId = `dark-chassis-${uid}`;

  const isElectrolyteTubOnly =
    preset === 'electrolyte-sachet' && /\b(tub|scoops|santa cruz)\b/i.test(alt);
  const isElectrolyteSticksOnly =
    preset === 'electrolyte-sachet' &&
    !isElectrolyteTubOnly &&
    /\b(sticks|lmnt|count|packet)\b/i.test(alt);

  return (
    <div
      role="img"
      aria-label={alt}
      className={`editorial-artwork-frame relative w-full overflow-hidden border border-[var(--color-border)] bg-[#ECE8DE] ${effectiveAspect}`}
    >
      <div className="absolute inset-0">
        <svg
          viewBox={compact ? getCompactViewBox(preset) : '0 0 600 450'}
          width={600}
          height={450}
          overflow="visible"
          className="h-full w-full"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={glowId} cx="50%" cy="46%" r="54%">
              <stop offset="0%" stopColor="#FDFCF9" />
              <stop offset="100%" stopColor="#ECE8DE" />
            </radialGradient>
            <linearGradient id={vesselId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#F7F5EF" />
              <stop offset="100%" stopColor="#E5E0D5" />
            </linearGradient>
            <linearGradient id={darkId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#262B31" />
              <stop offset="100%" stopColor="#14171A" />
            </linearGradient>
          </defs>

          {/* Full-Bleed Studio Paper Backdrop + Inner Monograph Hairline */}
          <rect x="-180" y="-120" width="960" height="690" fill={`url(#${glowId})`} />
          {!compact && (
            <>
              <rect
                x="22"
                y="22"
                width="556"
                height="406"
                rx="4"
                fill="none"
                stroke="#14171A"
                strokeOpacity="0.1"
                strokeWidth="1"
              />
              <text
                x="42"
                y="50"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fontSize="10"
                fontWeight="600"
                fill="#525860"
                letterSpacing="1.8"
              >
                {monograph.kicker}
              </text>
              <text
                x="558"
                y="50"
                textAnchor="end"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fontSize="9.5"
                fill="#525860"
                letterSpacing="1.3"
              >
                {topRightCode}
              </text>
              <line
                x1="42"
                y1="62"
                x2="558"
                y2="62"
                stroke="#14171A"
                strokeOpacity="0.08"
                strokeWidth="1"
              />
            </>
          )}

          {/* Ground Contact Shadow */}
          <ellipse cx="300" cy="348" rx="118" ry="14" fill="#14171A" fillOpacity="0.08" />

          {preset === 'sea-moss-harvest' && (
            <g>
              {/* Multi-Jar Editorial Category Composition */}
              <rect
                x="140"
                y="134"
                width="134"
                height="198"
                rx="14"
                fill="#C9A86A"
                fillOpacity="0.34"
                stroke="#14171A"
                strokeWidth="1.5"
              />
              <rect x="152" y="114" width="110" height="20" rx="3" fill={`url(#${darkId})`} />
              <rect
                x="156"
                y="176"
                width="96"
                height="98"
                rx="2"
                fill="#FDFCF9"
                stroke="#14171A"
                strokeOpacity="0.2"
              />
              <text
                x="198"
                y="228"
                textAnchor="middle"
                fontFamily="ui-monospace, SFMono-Regular, monospace"
                fontSize="9.5"
                fontWeight="600"
                fill="#0F6E56"
                letterSpacing="1.2"
              >
                COA LAB
              </text>

              {/* Foreground Primary Glass Mason Jar */}
              <rect
                x="256"
                y="108"
                width="174"
                height="230"
                rx="18"
                fill="#DEC79B"
                fillOpacity="0.55"
                stroke="#14171A"
                strokeWidth="1.7"
              />
              <path
                d="M272 126 L272 320"
                stroke="#FFFFFF"
                strokeOpacity="0.7"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <rect x="270" y="84" width="146" height="24" rx="4" fill={`url(#${darkId})`} />
              <rect
                x="274"
                y="156"
                width="138"
                height="132"
                rx="3"
                fill="#FDFCF9"
                stroke="#14171A"
                strokeOpacity="0.22"
              />
              <line x1="292" y1="180" x2="394" y2="180" stroke="#0F6E56" strokeWidth="2" />
              <path
                d="M343 242 C343 216, 321 210, 317 194 M343 242 C343 214, 365 208, 369 192 M343 242 L343 192"
                fill="none"
                stroke="#0F6E56"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <text
                x="343"
                y="268"
                textAnchor="middle"
                fontFamily="ui-monospace, SFMono-Regular, monospace"
                fontSize="10"
                fontWeight="600"
                fill="#14171A"
                letterSpacing="1.2"
              >
                {vesselToken}
              </text>
            </g>
          )}

          {preset === 'botanical-jar' && (
            <g>
              {/* Single Apothecary Glass Mason Jar */}
              <rect
                x="212"
                y="112"
                width="176"
                height="226"
                rx="18"
                fill="#D9C39A"
                fillOpacity="0.42"
                stroke="#14171A"
                strokeWidth="1.6"
              />
              <path
                d="M226 128 L226 322"
                stroke="#FFFFFF"
                strokeOpacity="0.65"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <rect x="226" y="88" width="148" height="25" rx="4" fill={`url(#${darkId})`} />
              <rect
                x="230"
                y="158"
                width="140"
                height="132"
                rx="3"
                fill="#FDFCF9"
                stroke="#14171A"
                strokeOpacity="0.22"
              />
              <line x1="248" y1="182" x2="352" y2="182" stroke="#0F6E56" strokeWidth="2" />
              <path
                d="M300 244 C300 218, 278 212, 274 194 M300 244 C300 216, 322 210, 326 192 M300 244 L300 192"
                fill="none"
                stroke="#0F6E56"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <text
                x="300"
                y="270"
                textAnchor="middle"
                fontFamily="ui-monospace, SFMono-Regular, monospace"
                fontSize="10.5"
                fontWeight="600"
                fill="#14171A"
                letterSpacing="1.2"
              >
                {vesselToken}
              </text>
            </g>
          )}

          {(preset === 'mineral-spf-lab' || preset === 'mineral-tube') && (
            <g>
              {/* Soft Sun Disc Accent */}
              <circle
                cx="352"
                cy="196"
                r="72"
                fill="#E8DFC8"
                fillOpacity="0.65"
                stroke="#0F6E56"
                strokeOpacity="0.35"
                strokeWidth="1.2"
              />
              {/* Wide-Margin Clinical Dispersion Tube (zero label overflow) */}
              <path
                d="M214 104 L346 104 L332 296 L228 296 Z"
                fill={`url(#${vesselId})`}
                stroke="#14171A"
                strokeWidth="1.6"
              />
              <rect x="248" y="296" width="64" height="34" rx="3" fill={`url(#${darkId})`} />
              <line x1="238" y1="142" x2="322" y2="142" stroke="#0F6E56" strokeWidth="2.2" />
              <text
                x="280"
                y="184"
                textAnchor="middle"
                fontFamily="Georgia, serif"
                fontSize="24"
                fill="#14171A"
              >
                ZnO
              </text>
              <text
                x="280"
                y="214"
                textAnchor="middle"
                fontFamily="ui-monospace, SFMono-Regular, monospace"
                fontSize="10.5"
                fontWeight="700"
                fill="#0F6E56"
                letterSpacing="1.2"
              >
                {vesselToken}
              </text>
              <text
                x="280"
                y="258"
                textAnchor="middle"
                fontFamily="Georgia, serif"
                fontSize="11"
                fontStyle="italic"
                fill="#525860"
              >
                Mineral UV
              </text>
            </g>
          )}

          {preset === 'sauna-blanket' && (
            <g>
              {/* Shielded Portable Thermal Blanket Cocoon + Handheld Controller */}
              <rect
                x="166"
                y="142"
                width="244"
                height="182"
                rx="22"
                fill={`url(#${darkId})`}
                stroke="#14171A"
                strokeWidth="1.6"
              />
              <rect
                x="182"
                y="158"
                width="212"
                height="150"
                rx="14"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.18"
                strokeWidth="1.2"
              />
              <line
                x1="182"
                y1="233"
                x2="394"
                y2="233"
                stroke="#0F6E56"
                strokeWidth="2.2"
                strokeDasharray="6 4"
              />
              <text
                x="288"
                y="206"
                textAnchor="middle"
                fontFamily="Georgia, serif"
                fontSize="20"
                fill="#FFFFFF"
              >
                Far-Infrared
              </text>
              <text
                x="288"
                y="268"
                textAnchor="middle"
                fontFamily="ui-monospace, SFMono-Regular, monospace"
                fontSize="10.5"
                fontWeight="600"
                fill="#CBD5E1"
                letterSpacing="1.4"
              >
                {vesselToken}
              </text>
              {/* Isolated Controller Module */}
              <rect
                x="422"
                y="196"
                width="44"
                height="84"
                rx="6"
                fill={`url(#${vesselId})`}
                stroke="#14171A"
                strokeWidth="1.5"
              />
              <rect x="431" y="210" width="26" height="22" rx="2" fill="#14171A" />
              <circle cx="444" cy="254" r="6" fill="#0F6E56" />
            </g>
          )}

          {(preset === 'infrared-sauna-studio' || preset === 'infrared-cabin') && (
            <g>
              {/* Architectural Walk-In Timber & Glass FIR Cabin */}
              <rect
                x="176"
                y="104"
                width="248"
                height="234"
                rx="8"
                fill={`url(#${vesselId})`}
                stroke="#14171A"
                strokeWidth="1.6"
              />
              <rect
                x="196"
                y="122"
                width="104"
                height="198"
                rx="3"
                fill="#FDFCF9"
                stroke="#14171A"
                strokeOpacity="0.25"
                strokeWidth="1.2"
              />
              <rect
                x="312"
                y="122"
                width="92"
                height="198"
                rx="3"
                fill={`url(#${darkId})`}
              />
              <path
                d="M336 286 Q346 250 336 216 T336 150"
                fill="none"
                stroke="#0F6E56"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M358 286 Q368 250 358 216 T358 150"
                fill="none"
                stroke="#93C5FD"
                strokeOpacity="0.85"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M380 286 Q390 250 380 216 T380 150"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.55"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <text
                x="248"
                y="214"
                textAnchor="middle"
                fontFamily="Georgia, serif"
                fontSize="18"
                fill="#14171A"
              >
                7–14 μm
              </text>
              <text
                x="248"
                y="240"
                textAnchor="middle"
                fontFamily="ui-monospace, SFMono-Regular, monospace"
                fontSize="9.5"
                fontWeight="600"
                fill="#0F6E56"
                letterSpacing="1.2"
              >
                {vesselToken}
              </text>
            </g>
          )}

          {(preset === 'magnesium-sleep-neuro' || preset === 'chelate-capsules') && (
            <g>
              {/* Subtle Slow-Wave Harmonic Arc */}
              <path
                d="M126 226 C184 148, 242 304, 300 226 C358 148, 416 304, 474 226"
                fill="none"
                stroke="#0F6E56"
                strokeOpacity="0.28"
                strokeWidth="2"
              />
              {/* Apothecary Supplement Cylinder */}
              <rect
                x="224"
                y="114"
                width="152"
                height="222"
                rx="14"
                fill={`url(#${vesselId})`}
                stroke="#14171A"
                strokeWidth="1.6"
              />
              <rect x="246" y="90" width="108" height="24" rx="4" fill={`url(#${darkId})`} />
              <rect
                x="238"
                y="154"
                width="124"
                height="134"
                rx="2"
                fill="#FFFFFF"
                stroke="#14171A"
                strokeOpacity="0.18"
                strokeWidth="1"
              />
              <line x1="254" y1="176" x2="346" y2="176" stroke="#0F6E56" strokeWidth="2" />
              <text
                x="300"
                y="218"
                textAnchor="middle"
                fontFamily="Georgia, serif"
                fontSize="28"
                fill="#14171A"
              >
                Mg²⁺
              </text>
              <text
                x="300"
                y="246"
                textAnchor="middle"
                fontFamily="ui-monospace, SFMono-Regular, monospace"
                fontSize="9.5"
                fontWeight="700"
                fill="#0F6E56"
                letterSpacing="1.1"
              >
                {vesselToken}
              </text>
              <text
                x="300"
                y="270"
                textAnchor="middle"
                fontFamily="Georgia, serif"
                fontSize="11.5"
                fontStyle="italic"
                fill="#373D44"
              >
                Unbuffered
              </text>
            </g>
          )}

          {(preset === 'electrolyte-hydration' || preset === 'electrolyte-sachet') && (
            <g>
              {/* Pantry Bulk Canister (centered when tub-only, paired otherwise) */}
              {!isElectrolyteSticksOnly && (
                <g transform={isElectrolyteTubOnly ? 'translate(37, 0)' : undefined}>
                  <rect
                    x="192"
                    y="108"
                    width="142"
                    height="226"
                    rx="10"
                    fill={`url(#${vesselId})`}
                    stroke="#14171A"
                    strokeWidth="1.6"
                  />
                  <rect x="204" y="92" width="118" height="18" rx="3" fill="#14171A" />
                  <line x1="214" y1="150" x2="312" y2="150" stroke="#0F6E56" strokeWidth="2" />
                  <text
                    x="263"
                    y="190"
                    textAnchor="middle"
                    fontFamily="Georgia, serif"
                    fontSize="20"
                    fill="#14171A"
                  >
                    0g Sugar
                  </text>
                  <text
                    x="263"
                    y="218"
                    textAnchor="middle"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                    fontSize="9.5"
                    fontWeight="700"
                    fill="#0F6E56"
                    letterSpacing="1.1"
                  >
                    {isElectrolyteTubOnly ? vesselToken : 'BULK TUB'}
                  </text>
                </g>
              )}

              {/* Precision Foil Rip-Stick (paired twin-pack when stick-only, paired beside tub otherwise) */}
              {!isElectrolyteTubOnly && (
                <g>
                  {isElectrolyteSticksOnly && (
                    <g transform="translate(-88, -20)">
                      <rect
                        x="312"
                        y="132"
                        width="98"
                        height="208"
                        rx="5"
                        fill={`url(#${vesselId})`}
                        stroke="#14171A"
                        strokeWidth="1.4"
                      />
                      <line x1="328" y1="168" x2="394" y2="168" stroke="#0F6E56" strokeWidth="2" />
                    </g>
                  )}
                  <g transform={isElectrolyteSticksOnly ? 'translate(-44, -6)' : undefined}>
                    <rect
                      x="312"
                      y="132"
                      width="98"
                      height="208"
                      rx="5"
                      fill={`url(#${darkId})`}
                      stroke="#14171A"
                      strokeWidth="1.4"
                    />
                    <line x1="328" y1="170" x2="394" y2="170" stroke="#0F6E56" strokeWidth="2.4" />
                    <text
                      x="361"
                      y="206"
                      textAnchor="middle"
                      fontFamily="Georgia, serif"
                      fontSize="18"
                      fill="#FFFFFF"
                    >
                      Na⁺ / K⁺
                    </text>
                    <text
                      x="361"
                      y="234"
                      textAnchor="middle"
                      fontFamily="ui-monospace, SFMono-Regular, monospace"
                      fontSize="9.5"
                      fontWeight="600"
                      fill="#CBD5E1"
                      letterSpacing="1.1"
                    >
                      {vesselToken}
                    </text>
                  </g>
                </g>
              )}
            </g>
          )}

          {preset === 'expedition-backpack' && (
            <g>
              {/* X-Pac Sailcloth Butterfly Pack Chassis */}
              <rect
                x="206"
                y="94"
                width="188"
                height="246"
                rx="20"
                fill={`url(#${darkId})`}
                stroke="#14171A"
                strokeWidth="1.8"
              />
              <path
                d="M268 94 Q300 68 332 94"
                fill="none"
                stroke="#14171A"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <line x1="300" y1="106" x2="300" y2="328" stroke="#0F6E56" strokeWidth="2.2" />
              <rect
                x="222"
                y="114"
                width="68"
                height="204"
                rx="6"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.22"
                strokeWidth="1.2"
              />
              <rect
                x="310"
                y="114"
                width="68"
                height="204"
                rx="6"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.22"
                strokeWidth="1.2"
              />
              <text
                x="300"
                y="306"
                textAnchor="middle"
                fontFamily="ui-monospace, SFMono-Regular, monospace"
                fontSize="9.5"
                fill="#E2E8F0"
                letterSpacing="1.6"
              >
                {vesselToken}
              </text>
            </g>
          )}

          {!compact && (
            <text
              x="300"
              y="404"
              textAnchor="middle"
              fontFamily="Georgia, serif"
              fontSize="14.5"
              fontStyle="italic"
              fill="#14171A"
            >
              {monograph.caption}
            </text>
          )}
        </svg>
      </div>
    </div>
  );
}
