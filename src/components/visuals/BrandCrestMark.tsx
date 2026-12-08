interface BrandCrestMarkProps {
  className?: string;
}

/**
 * Pure-vector geometric institutional brand mark matching `/favicon.ico` and `/logo-512.png`.
 * Replace these paths with your own brand emblem during onboarding.
 * Uses only `<rect>`, `<circle>`, and `<path>` elements (zero `<text>` or `<img>`)
 * so parent `<Link href="/">` anchor text stays strictly your wordmark with zero CLS.
 */
export function BrandCrestMark({ className = 'h-6 w-6 shrink-0' }: BrandCrestMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="5.5" fill="#14171A" />
      <rect
        x="2.8"
        y="2.8"
        width="26.4"
        height="26.4"
        rx="3.8"
        fill="none"
        stroke="#F7F6F2"
        strokeOpacity="0.22"
        strokeWidth="0.9"
      />
      <rect x="6.5" y="6.2" width="19" height="2.7" rx="1" fill="#0F6E56" />
      <path
        d="M16 11.4L23.2 23.6H8.8L16 11.4Z"
        fill="none"
        stroke="#F7F6F2"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="19.3" r="1.9" fill="#0F6E56" />
    </svg>
  );
}
