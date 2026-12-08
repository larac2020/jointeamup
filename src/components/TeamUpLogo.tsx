type Props = { className?: string; variant?: "white-lime" | "lime" | "dark" };

/** Final TeamUp TU-arrow mark ("Team" + "Up"), crisp at any size. */
export function TeamUpLogo({ className, variant = "white-lime" }: Props) {
  const tu = variant === "lime" ? "#b6f23a" : variant === "dark" ? "#111111" : "#f2f2f2";
  const arrow = variant === "dark" ? "#111111" : "#b6f23a";
  return (
    <svg viewBox="300 140 550 560" className={className} role="img" aria-label="TeamUp">
      <g fill="none" stroke={tu} strokeWidth={92} strokeLinejoin="round">
        <path strokeLinecap="round" d="M370 350 H550 M460 350 V640" />
        <path strokeLinecap="butt" d="M460 640 A125 125 0 0 0 710 640 V452" />
      </g>
      <g fill="none" stroke={arrow} strokeWidth={92} strokeLinejoin="round">
        <path strokeLinecap="butt" d="M710 428 V190" />
        <path strokeLinecap="round" d="M638 262 L710 190 L782 262" />
      </g>
    </svg>
  );
}

/** Logo tile used next to the TeamUp wordmark. */
export function TeamUpLogoTile({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-xl bg-[#111] p-1.5 ${className}`}>
      <TeamUpLogo className="h-full w-full" />
    </span>
  );
}
