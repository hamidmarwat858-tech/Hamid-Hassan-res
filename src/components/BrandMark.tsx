export function BrandCrest({className = 'w-7 h-7'}: {className?: string}) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="18"
        y="3"
        width="21.2"
        height="21.2"
        transform="rotate(45 18 3)"
        stroke="#C9A45E"
        strokeWidth="1.25"
      />
      <rect
        x="18"
        y="7.8"
        width="14.4"
        height="14.4"
        transform="rotate(45 18 7.8)"
        stroke="#C9A45E"
        strokeWidth="0.75"
        strokeOpacity="0.6"
      />
      <circle cx="18" cy="18" r="2.2" fill="#C9A45E" />
    </svg>
  );
}
