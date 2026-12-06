// Decorative transit map for the home hero. Each line is a category colour.

const LINES = [
  { id: "amber", color: "var(--l-amber)", d: "M20 300 H160 L240 220 H540" },
  { id: "blue", color: "var(--l-blue)", d: "M150 24 V120 L300 270 V384" },
  { id: "plum", color: "var(--l-plum)", d: "M380 20 V150 L450 220 V384" },
  { id: "teal", color: "var(--l-teal)", d: "M20 140 H330 L400 70 H540" },
  { id: "red", color: "var(--l-red)", d: "M40 384 H200 L280 304 H540" },
];

const INTERCHANGES = [
  { x: 250, y: 220, label: "Full-stack", dx: -12, dy: -16, anchor: "end" },
  { x: 450, y: 220, label: "AI / ML", dx: -14, dy: 22, anchor: "end" },
  { x: 300, y: 304, label: "Security", dx: 14, dy: -12, anchor: "start" },
  { x: 380, y: 90, label: "Cloud", dx: -14, dy: -6, anchor: "end" },
  { x: 170, y: 140, label: "APIs", dx: 14, dy: -12, anchor: "start" },
];

const STOPS = [
  { x: 80, y: 300, color: "var(--l-amber)", label: "Python", dy: 22 },
  { x: 150, y: 60, color: "var(--l-blue)", label: "HTML & CSS", dx: 14, dy: 4, anchor: "start" },
  { x: 380, y: 44, color: "var(--l-plum)", label: "Statistics", dx: -14, dy: 4, anchor: "end" },
  { x: 70, y: 140, color: "var(--l-teal)", label: "Linux", dy: -14 },
  { x: 120, y: 384, color: "var(--l-red)", label: "Networks", dy: -14 },
  { x: 450, y: 340, color: "var(--l-plum)", label: "Deep learning", dx: 14, dy: 4, anchor: "start" },
  { x: 490, y: 70, color: "var(--l-teal)", label: "DevOps", dy: -14 },
  { x: 350, y: 220, color: "var(--l-amber)", label: "DSA", dy: 22 },
];

const labelStyle = {
  fontFamily: "var(--font-plex-mono), monospace",
  fontSize: 11.5,
  fill: "#d9dbe1",
  paintOrder: "stroke",
  stroke: "var(--night)",
  strokeWidth: 5,
  strokeLinejoin: "round",
};

export default function HeroMap() {
  return (
    <svg viewBox="0 0 560 400" className="w-full h-auto" role="img" aria-label="A transit map where each coloured line is a career path">
      {/* faint grid */}
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0 H0 V20" fill="none" stroke="rgb(255 255 255 / 0.045)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="560" height="400" fill="url(#grid)" />

      {LINES.map((l) => (
        <path key={l.id} d={l.d} fill="none" stroke={l.color} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      ))}

      {STOPS.map((s) => (
        <g key={s.label}>
          <circle cx={s.x} cy={s.y} r="7" fill="var(--night)" stroke={s.color} strokeWidth="4" />
          <text x={s.x + (s.dx || 0)} y={s.y + (s.dy || 0)} textAnchor={s.anchor || "middle"} style={labelStyle}>
            {s.label}
          </text>
        </g>
      ))}

      {INTERCHANGES.map((s) => (
        <g key={s.label}>
          <circle cx={s.x} cy={s.y} r="11" fill="#ffffff" stroke="var(--night)" strokeWidth="3" />
          <circle cx={s.x} cy={s.y} r="11" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.6" />
          <text x={s.x + s.dx} y={s.y + s.dy} textAnchor={s.anchor} style={{ ...labelStyle, fill: "#ffffff", fontWeight: 500 }}>
            {s.label}
          </text>
        </g>
      ))}

      {/* destination pin */}
      <g>
        <circle cx="540" cy="220" r="15" fill="var(--signal)" opacity="0.25" />
        <circle cx="540" cy="220" r="9" fill="var(--signal)" stroke="#ffffff" strokeWidth="3" />
        <text x="550" y="252" textAnchor="end" style={{ ...labelStyle, fill: "#ffffff", fontWeight: 500 }}>
          Interview ready
        </text>
      </g>
    </svg>
  );
}
