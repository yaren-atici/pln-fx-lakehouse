// A guilloche pattern like the ones engraved on banknotes.
// Each ring is a hypotrochoid curve drawn in one currency colour.

import { CURRENCY_COLORS, MAIN_CURRENCIES } from "@/lib/data";

function hypotrochoid(bigR: number, smallR: number, d: number, size: number) {
  const points: string[] = [];
  const steps = 3000;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2 * smallR;
    const x = (bigR - smallR) * Math.cos(t) + d * Math.cos(((bigR - smallR) / smallR) * t);
    const y = (bigR - smallR) * Math.sin(t) - d * Math.sin(((bigR - smallR) / smallR) * t);
    points.push(`${(size / 2 + x).toFixed(1)},${(size / 2 + y).toFixed(1)}`);
  }
  return "M" + points.join(" L");
}

// outer ring first, inner ring last
const RINGS = [
  { bigR: 150, smallR: 8, d: 42 },
  { bigR: 124, smallR: 10, d: 36 },
  { bigR: 100, smallR: 14, d: 32 },
  { bigR: 78, smallR: 16, d: 26 },
  { bigR: 56, smallR: 18, d: 19 },
];

export default function Rosette({ highlight }: { highlight: string }) {
  const size = 400;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="rosette h-full w-full" aria-hidden="true">
      {RINGS.map((ring, i) => {
        const code = MAIN_CURRENCIES[i];
        const active = highlight === code;
        return (
          <path
            key={code}
            d={hypotrochoid(ring.bigR, ring.smallR, ring.d, size)}
            pathLength={1}
            fill="none"
            stroke={CURRENCY_COLORS[code]}
            strokeWidth={active ? 1.1 : 0.6}
            opacity={active ? 0.95 : 0.28}
            style={{ animationDelay: `${i * 0.25}s`, transition: "opacity 0.4s, stroke-width 0.4s" }}
          />
        );
      })}
    </svg>
  );
}
