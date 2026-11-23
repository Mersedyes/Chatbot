interface MaplewickLogoProps {
  className?: string;
  inverted?: boolean;
}

export function MaplewickLogo({ className = 'w-7 h-7', inverted = false }: MaplewickLogoProps) {
  const leafFill = inverted ? '#FFFFFF' : '#A23B2A';
  const frameStroke = inverted ? '#FFFFFF' : '#1F2A44';
  const accentFill = inverted ? '#A23B2A' : '#1F2A44';

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="28"
        height="28"
        rx="7"
        stroke={frameStroke}
        strokeWidth="2"
        strokeOpacity={inverted ? 0.55 : 0.2}
      />
      <path
        d="M16 6.5L18.1 11.4L22.8 10.1L20.4 14.7L24.5 16.9L19.6 18.6L20.3 21.5H16.8V25.5H15.2V21.5H11.7L12.4 18.6L7.5 16.9L11.6 14.7L9.2 10.1L13.9 11.4L16 6.5Z"
        fill={leafFill}
      />
      <circle cx="16" cy="16" r="1.5" fill={accentFill} />
    </svg>
  );
}
