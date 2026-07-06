import scooter from "@/assets/chibi-scooter.png";
import bike from "@/assets/chibi-bike.png";
import van from "@/assets/chibi-van.png";
import { Building2, HeartHandshake } from "lucide-react";

// Stylized India landmass as SVG path within a 1000x500 viewBox.
const continents = [
  "M460 70 Q490 30 520 70 Q540 100 570 120 Q650 130 750 150 Q780 170 730 200 Q680 220 640 230 Q600 300 520 450 Q500 480 480 450 Q420 300 380 260 Q300 250 270 210 Q280 180 340 180 Q400 150 430 110 Q450 90 460 70 Z"
];

interface Node {
  id: string;
  x: number;
  y: number;
  type: "donor" | "ngo";
  label: string;
}

const nodes: Node[] = [
  { id: "del", x: 480, y: 140, type: "ngo", label: "Delhi" },
  { id: "mum", x: 380, y: 290, type: "donor", label: "Mumbai" },
  { id: "blr", x: 470, y: 390, type: "ngo", label: "Bangalore" },
  { id: "maa", x: 530, y: 380, type: "donor", label: "Chennai" },
  { id: "ccu", x: 650, y: 220, type: "ngo", label: "Kolkata" },
  { id: "hyd", x: 490, y: 320, type: "donor", label: "Hyderabad" },
  { id: "amd", x: 340, y: 220, type: "ngo", label: "Ahmedabad" },
  { id: "pnq", x: 390, y: 320, type: "ngo", label: "Pune" },
  { id: "jai", x: 440, y: 180, type: "donor", label: "Jaipur" },
  { id: "lko", x: 530, y: 180, type: "ngo", label: "Lucknow" },
  { id: "ixc", x: 470, y: 100, type: "donor", label: "Chandigarh" },
  { id: "cok", x: 460, y: 430, type: "ngo", label: "Kochi" },
  { id: "gau", x: 720, y: 160, type: "donor", label: "Guwahati" },
];

// Connections (donor -> ngo)
const links: { from: string; to: string; rider: string; delay: number }[] = [
  { from: "ixc", to: "del", rider: scooter, delay: 0 },
  { from: "jai", to: "del", rider: bike, delay: 1.0 },
  { from: "mum", to: "pnq", rider: van, delay: 2.0 },
  { from: "hyd", to: "blr", rider: bike, delay: 3.0 },
  { from: "maa", to: "blr", rider: scooter, delay: 4.0 },
  { from: "gau", to: "ccu", rider: van, delay: 5.0 },
  { from: "mum", to: "amd", rider: scooter, delay: 6.0 },
  { from: "hyd", to: "ccu", rider: bike, delay: 7.0 },
  { from: "ixc", to: "lko", rider: van, delay: 8.0 },
];

const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));

function curvePath(x1: number, y1: number, x2: number, y2: number) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - Math.abs(x2 - x1) * 0.25;
  return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
}

export function WorldNetwork() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-background via-secondary/30 to-background py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary">
            🇮🇳 A nationwide kitchen
          </span>
          <h2 className="mt-4 text-3xl font-bold md:text-4xl">
            Good food, on the move.
          </h2>
          <p className="mt-3 text-muted-foreground">
            Watch surplus meals travel from donors to NGOs — delivered with love by our volunteer fleet across India.
          </p>
        </div>

        <div className="relative mx-auto mt-12 max-w-5xl">
          <svg
            viewBox="0 0 1000 500"
            className="w-full"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="India network of food donors and NGOs"
          >
            <defs>
              <radialGradient id="oceanGrad" cx="50%" cy="50%" r="70%">
                <stop offset="0%" stopColor="oklch(0.95 0.04 200)" />
                <stop offset="100%" stopColor="oklch(0.92 0.05 220)" />
              </radialGradient>
              <linearGradient id="linkGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="oklch(0.58 0.16 150)" stopOpacity="0.2" />
                <stop offset="50%" stopColor="oklch(0.72 0.18 55)" stopOpacity="0.9" />
                <stop offset="100%" stopColor="oklch(0.58 0.16 150)" stopOpacity="0.2" />
              </linearGradient>
              <pattern id="dots" x="0" y="0" width="14" height="14" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="oklch(0.7 0.05 200)" opacity="0.35" />
              </pattern>
            </defs>

            {/* Ocean */}
            <rect width="1000" height="500" rx="24" fill="url(#oceanGrad)" />
            <rect width="1000" height="500" rx="24" fill="url(#dots)" />

            {/* Continents */}
            {continents.map((d, i) => (
              <path
                key={i}
                d={d}
                fill="oklch(0.85 0.06 130)"
                stroke="oklch(0.65 0.1 145)"
                strokeWidth="1.5"
                opacity="0.85"
              />
            ))}

            {/* Connection paths */}
            {links.map((l, i) => {
              const a = nodeMap[l.from];
              const b = nodeMap[l.to];
              const path = curvePath(a.x, a.y, b.x, b.y);
              return (
                <g key={i}>
                  <path d={path} fill="none" stroke="url(#linkGrad)" strokeWidth="2" strokeDasharray="4 6">
                    <animate attributeName="stroke-dashoffset" from="0" to="-40" dur="2s" repeatCount="indefinite" />
                  </path>
                </g>
              );
            })}

            {/* Nodes */}
            {nodes.map((n) => (
              <g key={n.id}>
                <circle cx={n.x} cy={n.y} r="14" fill="white" />
                <circle
                  cx={n.x}
                  cy={n.y}
                  r="22"
                  fill="none"
                  stroke={n.type === "donor" ? "oklch(0.58 0.16 150)" : "oklch(0.72 0.18 55)"}
                  strokeWidth="2"
                  opacity="0.4"
                >
                  <animate attributeName="r" values="14;28;14" dur="3s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.6;0;0.6" dur="3s" repeatCount="indefinite" />
                </circle>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r="8"
                  fill={n.type === "donor" ? "oklch(0.58 0.16 150)" : "oklch(0.72 0.18 55)"}
                />
                <text
                  x={n.x}
                  y={n.y - 22}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="oklch(0.25 0.03 150)"
                >
                  {n.label}
                </text>
              </g>
            ))}

            {/* Animated chibi riders along paths */}
            {links.map((l, i) => {
              const a = nodeMap[l.from];
              const b = nodeMap[l.to];
              const path = curvePath(a.x, a.y, b.x, b.y);
              const pathId = `linkpath-${i}`;
              return (
                <g key={`r-${i}`}>
                  <path id={pathId} d={path} fill="none" stroke="none" />
                  <image
                    href={l.rider}
                    width="56"
                    height="56"
                    x="-28"
                    y="-28"
                  >
                    <animateMotion dur="8s" repeatCount="indefinite" begin={`${l.delay}s`} rotate="0">
                      <mpath href={`#${pathId}`} />
                    </animateMotion>
                  </image>
                </g>
              );
            })}
          </svg>

          {/* Legend */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <HeartHandshake className="h-3.5 w-3.5" />
              </span>
              <span className="font-medium">Donors</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <Building2 className="h-3.5 w-3.5" />
              </span>
              <span className="font-medium">NGOs</span>
            </div>
            <div className="flex items-center gap-2">
              <img src={scooter} alt="" className="h-7 w-7" />
              <span className="font-medium text-muted-foreground">Volunteers on the way</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
