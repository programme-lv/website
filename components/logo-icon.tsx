/** The logo without the name, on its own grid of 16 x 16 squares. See docs/logo.md. */
export default function LogoIcon({ size }: { size: number }) {
  return (
    // Firefox would otherwise cut a pixel off the edge when the icon starts between two pixels.
    <svg aria-hidden className="overflow-visible" height={size} viewBox="0 0 16 16" width={size}>
      <path d="M7 0H0v11h7V9H2V2h5z" fill="#00a4e9" />
      <path d="M9 1h7v11H9v-2h5V3H9z" fill="#01a9b2" />
      <path d="M2 14h12v2H2z" fill="#c63a91" />
    </svg>
  );
}
