interface MascotProps {
  variant: "noqta" | "shoa"
  mood?: "curious" | "think" | "happy"
  size?: number
}

/**
 * Original geometric SVG physics companions (no animal/bird copy).
 */
export function Mascot({ variant, mood = "curious", size = 44 }: MascotProps) {
  if (variant === "noqta") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <ellipse
          cx="24"
          cy="24"
          rx="21"
          ry="10"
          transform="rotate(-24 24 24)"
          stroke="#4338CA"
          strokeWidth="2"
          opacity="0.32"
        />
        <circle cx="24" cy="24" r="15" fill="#4338CA" />
        <circle cx="24" cy="24" r="15" stroke="#312E81" strokeWidth="2.5" />
        <circle cx="40" cy="17" r="3" fill="#F59E0B" />
        <circle cx="19" cy="22" r="2.2" fill="#FFFFFF" />
        <circle cx="29" cy="22" r="2.2" fill="#FFFFFF" />
        {mood === "curious" && (
          <>
            <path
              d="M16 17.5 Q19 15.5 22 17"
              stroke="#FFFFFF"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx="24" cy="29" r="2" fill="#FFFFFF" />
          </>
        )}
        {mood === "think" && (
          <>
            <line
              x1="16"
              y1="17"
              x2="22"
              y2="17"
              stroke="#FFFFFF"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M20 29 Q24 27 28 29.5"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
        )}
        {mood === "happy" && (
          <path
            d="M19 27.5 Q24 32.5 29 27.5"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
          />
        )}
      </svg>
    )
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="6" y="8" width="36" height="34" rx="10" fill="#111827" />
      <path d="M20 8 L24 2 L28 8 Z" fill="#F59E0B" />
      <rect x="11" y="16" width="26" height="11" rx="5.5" fill="#F59E0B" />
      <rect x="17" y="19.5" width="4" height="4" rx="1.5" fill="#111827" />
      <rect x="27" y="19.5" width="4" height="4" rx="1.5" fill="#111827" />
      {mood === "curious" && <circle cx="24" cy="34" r="1.8" fill="#FFFFFF" />}
      {mood === "think" && (
        <line
          x1="19"
          y1="34"
          x2="29"
          y2="33"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
      {mood === "happy" && (
        <path
          d="M18.5 32.5 Q24 37 29.5 32.5"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}
