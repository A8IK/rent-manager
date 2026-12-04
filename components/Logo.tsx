export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 21 L4 4 L20 4 L20 21" />
      <path d="M2 21 L22 21" />
      <rect x="6.5" y="7" width="2.5" height="2.5" />
      <rect x="10.75" y="7" width="2.5" height="2.5" />
      <rect x="15" y="7" width="2.5" height="2.5" />
      <rect x="6.5" y="11" width="2.5" height="2.5" />
      <rect x="15" y="11" width="2.5" height="2.5" />
      <path d="M10.5 21 L10.5 15.5 L13.5 15.5 L13.5 21" />
    </svg>
  );
}
