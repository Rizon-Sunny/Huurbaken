/**
 * Decorative skyline of tenanted row houses, drawn in brand colours.
 * Pure SVG (≈2 KB), no image request, no layout shift. Purely ornamental → aria-hidden.
 */
type HouseSpec = { x: number; w: number; wall: number; roof: number; lit?: Array<[number, number]> };

const BASE = 300;

const BACK_ROW: HouseSpec[] = [
  { x: -20, w: 150, wall: 120, roof: 60 },
  { x: 140, w: 120, wall: 150, roof: 54 },
  { x: 270, w: 140, wall: 110, roof: 62 },
  { x: 420, w: 120, wall: 170, roof: 58 },
  { x: 550, w: 150, wall: 130, roof: 64 },
  { x: 710, w: 120, wall: 160, roof: 56 },
  { x: 840, w: 140, wall: 115, roof: 60 },
  { x: 990, w: 130, wall: 150, roof: 62 },
  { x: 1130, w: 150, wall: 125, roof: 58 },
  { x: 1290, w: 140, wall: 140, roof: 60 },
];

const FRONT_ROW: HouseSpec[] = [
  { x: 30, w: 110, wall: 90, roof: 50, lit: [[0, 0]] },
  { x: 150, w: 100, wall: 120, roof: 46, lit: [[1, 1]] },
  { x: 345, w: 120, wall: 85, roof: 52 },
  { x: 475, w: 100, wall: 115, roof: 46, lit: [[0, 1]] },
  { x: 700, w: 120, wall: 95, roof: 52, lit: [[1, 0]] },
  { x: 830, w: 100, wall: 125, roof: 46 },
  { x: 1040, w: 120, wall: 90, roof: 50, lit: [[0, 0], [1, 1]] },
  { x: 1170, w: 110, wall: 118, roof: 48 },
];

function House({ spec, fill, windows }: { spec: HouseSpec; fill: string; windows: boolean }) {
  const { x, w, wall, roof, lit = [] } = spec;
  const top = BASE - wall;
  const cols = 2;
  const rows = Math.max(1, Math.floor((wall - 28) / 44));
  const winW = 16;
  const winH = 22;
  const gapX = (w - cols * winW) / (cols + 1);

  return (
    <g>
      <path d={`M${x - 8} ${top} L${x + w / 2} ${top - roof} L${x + w + 8} ${top}Z`} fill={fill} />
      <rect x={x} y={top} width={w} height={wall} fill={fill} />
      {windows &&
        Array.from({ length: rows }).flatMap((_, r) =>
          Array.from({ length: cols }).map((__, c) => {
            const isLit = lit.some(([lc, lr]) => lc === c && lr === r);
            return (
              <rect
                key={`${r}-${c}`}
                x={x + gapX + c * (winW + gapX)}
                y={top + 18 + r * 44}
                width={winW}
                height={winH}
                rx={2}
                fill={isLit ? "#F2A93B" : "#F7F3EC"}
                opacity={isLit ? 0.95 : 0.55}
              />
            );
          }),
        )}
    </g>
  );
}

export function HeroIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1400 300"
      preserveAspectRatio="xMidYMax slice"
      className={className}
    >
      <g opacity="0.07">
        {BACK_ROW.map((h) => (
          <House key={`b${h.x}`} spec={h} fill="#0E2A3A" windows={false} />
        ))}
      </g>
      <g>
        {FRONT_ROW.map((h) => (
          <House key={`f${h.x}`} spec={h} fill="#0E2A3A" windows />
        ))}
      </g>
      <rect y={BASE - 1} width="1400" height="2" fill="#0E2A3A" />
    </svg>
  );
}
