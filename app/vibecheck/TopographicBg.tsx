interface TopographicBgProps {
  className?: string;
  strokeColor?: string;
  opacity?: number;
}

export function TopographicBg({
  className = '',
  strokeColor = 'rgba(255, 255, 255, 0.14)',
  opacity = 1,
}: TopographicBgProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 420 280"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none select-none ${className}`}
      style={{ opacity }}
    >
      <path d="M-40 240 C 60 190, 140 270, 260 205 C 340 162, 390 195, 470 140" stroke={strokeColor} strokeWidth="1.25" />
      <path d="M-40 205 C 70 145, 160 235, 270 170 C 350 122, 400 160, 470 100" stroke={strokeColor} strokeWidth="1.25" />
      <path d="M-40 170 C 80 105, 175 198, 280 135 C 355 90, 405 125, 470 65" stroke={strokeColor} strokeWidth="1.25" />
      <path d="M-40 132 C 90 65, 190 160, 290 98 C 360 55, 410 88, 470 28" stroke={strokeColor} strokeWidth="1.25" />
      <path d="M-40 94 C 100 28, 200 122, 305 60 C 370 20, 420 55, 470 -5" stroke={strokeColor} strokeWidth="1.25" />
      <path d="M-40 58 C 110 -5, 210 88, 320 25" stroke={strokeColor} strokeWidth="1.25" />
      <path d="M120 295 C 210 235, 310 265, 460 190" stroke={strokeColor} strokeWidth="1.25" />
      <path d="M190 310 C 275 262, 360 282, 470 232" stroke={strokeColor} strokeWidth="1.25" />
    </svg>
  );
}
