import Image from "next/image";

type LogoProps = {
  variant?: "full" | "reversed" | "mark";
  className?: string;
  priority?: boolean;
};

const SOURCES = {
  full: { src: "/brand/logo-full.svg", width: 322, height: 64 },
  reversed: { src: "/brand/logo-reversed.svg", width: 322, height: 64 },
  mark: { src: "/brand/logo-mark.svg", width: 64, height: 64 },
} as const;

/** Brand logo (outlined SVG from public/brand). Full/reversed are 322:64, the mark alone is square. */
export function Logo({ variant = "full", className = "h-9 w-auto", priority = false }: LogoProps) {
  const { src, width, height } = SOURCES[variant];
  return (
    <Image
      src={src}
      alt="Huurbaken"
      width={width}
      height={height}
      className={className}
      priority={priority}
      unoptimized
    />
  );
}
