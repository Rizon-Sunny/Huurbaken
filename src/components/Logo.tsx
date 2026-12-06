import Image from "next/image";

type LogoProps = {
  variant?: "full" | "reversed";
  className?: string;
  priority?: boolean;
};

/** Brand logo (outlined SVG from public/brand). Aspect ratio 322:64. */
export function Logo({ variant = "full", className = "h-9 w-auto", priority = false }: LogoProps) {
  return (
    <Image
      src={variant === "full" ? "/brand/logo-full.svg" : "/brand/logo-reversed.svg"}
      alt="Huurbaken"
      width={322}
      height={64}
      className={className}
      priority={priority}
      unoptimized
    />
  );
}
