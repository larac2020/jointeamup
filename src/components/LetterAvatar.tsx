/** Uploaded photo when present, otherwise a crisp SVG letter avatar (dark with lime letter). */
export function LetterAvatar({ name, src, className = "", alt }: { name?: string | null; src?: string | null; className?: string; alt?: string }) {
  if (src) return <img src={src} alt={alt ?? name ?? "Athlete"} className={`object-cover ${className}`} />;
  const letter = (name?.trim()?.[0] ?? "A").toUpperCase();
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label={alt ?? name ?? "Athlete"} className={className} preserveAspectRatio="xMidYMid slice">
      <rect width="100" height="100" fill="#111111" />
      <text x="50" y="50" dy="0.35em" textAnchor="middle" fill="#b6f23a" fontFamily="Barlow, Arial, sans-serif" fontWeight="800" fontSize="52">{letter}</text>
    </svg>
  );
}
