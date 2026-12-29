/** The logo without the name, drawn for 24 pixels: every edge lies between two pixels. See docs/logo.md. */
export default function LogoIcon() {
  return (
    // Firefox would otherwise cut a pixel off the edge when the icon starts between two pixels.
    <svg aria-hidden className="overflow-visible" height={24} viewBox="0 0 24 24" width={24}>
      <path d="M11 0H0v16h11v-3H3V3h8z" fill="#00a4e9" />
      <path d="M13 2h11v16H13v-3h8V5h-8z" fill="#01a9b2" />
      <path d="M3 21h18v3H3z" fill="#c63a91" />
    </svg>
  );
}
