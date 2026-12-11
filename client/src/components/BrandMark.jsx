/**
 * BrandMark: glyph-only identity. The product is intentionally nameless, so
 * this is a mark, not a wordmark: concentric hexagons (the vault motif) with a
 * live core dot. It never links anywhere and never exposes navigation.
 */
export default function BrandMark({ label = "MT5 · Demo access" }) {
  return (
    <span className="brandmark">
      <span className="brandmark__glyph">
        <Glyph />
      </span>
      <span className="brandmark__dot" aria-hidden="true" />
      <span className="brandmark__label">{label}</span>
    </span>
  );
}

function Glyph({ size = 26 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M16 2.6 27.6 9.3v13.4L16 29.4 4.4 22.7V9.3Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        opacity="0.5"
      />
      <path
        d="M16 8.7 22.4 12.4v7.2L16 23.3 9.6 19.6v-7.2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="2.7" fill="currentColor" />
    </svg>
  );
}
