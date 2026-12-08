import whiteLime from "@/assets/instagram/logo_final.svg.asset.json";
import darkLime from "@/assets/instagram/logo_final_dark_lime.svg.asset.json";
import lime from "@/assets/instagram/logo_final_lime.png.asset.json";

type Props = { className?: string; variant?: "white-lime" | "lime" | "dark" };

/** Uses the approved artwork without redrawing, cropping, or a badge. */
export function TeamUpLogo({ className, variant = "white-lime" }: Props) {
  const asset = variant === "dark" ? darkLime : variant === "lime" ? lime : whiteLime;
  return <img src={asset.url} alt="TeamUp" className={className} />;
}

/** Select the file that matches the wordmark background. */
export function TeamUpLogoTile({ className = "h-9 w-9", variant = "dark" }: Props) {
  return <TeamUpLogo variant={variant} className={`shrink-0 object-contain ${className}`} />;
}
