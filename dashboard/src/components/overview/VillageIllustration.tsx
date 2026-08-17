import { memo } from 'react';
import styles from './VillageIllustration.module.css';

/**
 * Static decorative backdrop for the system-overview hero.
 * Takes no props and always renders the same markup, so it's wrapped in
 * memo() to actually skip re-rendering when its parent re-renders every
 * ~450ms on each simulation tick — memo alone (with no comparator) is
 * sufficient here since there are no props to compare.
 */
function VillageIllustrationComponent() {
  return (
    <svg viewBox="0 0 900 420" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of the solar-powered coastal microgrid site">
      <defs>
        <linearGradient id="vi-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b1a30" />
          <stop offset="55%" stopColor="#0f2540" />
          <stop offset="100%" stopColor="#081527" />
        </linearGradient>
        <linearGradient id="vi-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0d3c52" />
          <stop offset="100%" stopColor="#062333" />
        </linearGradient>
        <radialGradient id="vi-glow">
          <stop offset="0%" stopColor="#8fe3ff" stopOpacity={0.7} />
          <stop offset="100%" stopColor="#8fe3ff" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="vi-panel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2d8fb8" />
          <stop offset="100%" stopColor="#123a5a" />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={900} height={420} fill="url(#vi-sky)" />
      <circle cx={740} cy={90} r={120} fill="url(#vi-glow)" />
      <circle cx={740} cy={90} r={30} fill="#bfeeff" />
      <path d="M0 235 Q120 195 260 225 T520 220 T900 235 V300 H0 Z" fill="#163049" opacity={0.85} />
      <rect x={0} y={255} width={900} height={165} fill="url(#vi-sea)" />
      {[0, 1, 2, 3, 4, 5].map((wv) => (
        <path
          key={wv}
          d={`M0 ${280 + wv * 22} Q 60 ${274 + wv * 22} 120 ${280 + wv * 22} T 240 ${280 + wv * 22} T 360 ${280 + wv * 22} T 480 ${280 + wv * 22} T 600 ${280 + wv * 22} T 720 ${280 + wv * 22} T 840 ${280 + wv * 22} T 900 ${280 + wv * 22}`}
          fill="none"
          stroke="rgba(143,227,255,0.08)"
          strokeWidth={1.4}
        />
      ))}

      <line x1={830} y1={300} x2={830} y2={190} stroke="#7f95ab" strokeWidth={3} />
      <g transform="translate(830,190)">
        {[0, 120, 240].map((rot) => (
          <ellipse key={rot} cx={0} cy={-22} rx={5} ry={22} fill="#c7d3df" transform={`rotate(${rot})`} />
        ))}
        <circle cx={0} cy={0} r={4} fill="#c7d3df" />
      </g>

      <path d="M0 300 Q450 270 900 300 V420 H0 Z" fill="#08131f" />

      {[
        { x: 90, y: 220, w: 120 },
        { x: 240, y: 236, w: 100 },
        { x: 560, y: 238, w: 110 },
        { x: 690, y: 222, w: 95 },
      ].map((h) => (
        <g key={h.x} transform={`translate(${h.x},${h.y})`}>
          <rect x={0} y={26} width={h.w} height={30} rx={2} fill="#132a42" />
          <polygon points={`-6,26 ${h.w / 2},4 ${h.w + 6},26`} fill="#0b1e33" />
          {[0, 1].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const pw = (h.w - 8) / 4;
              return (
                <rect
                  key={`${r}-${c}`}
                  x={4 + c * pw}
                  y={12 + r * 5 - r * 2}
                  width={pw - 1.5}
                  height={7}
                  rx={1}
                  fill="url(#vi-panel)"
                  stroke="#08182a"
                  strokeWidth={0.6}
                />
              );
            }),
          )}
        </g>
      ))}

      {[
        { x: 50, y: 300, s: 0.9 },
        { x: 410, y: 300, s: 0.75 },
        { x: 480, y: 305, s: 0.6 },
        { x: 850, y: 300, s: 0.85 },
      ].map((p) => (
        <g key={p.x} transform={`translate(${p.x},${p.y}) scale(${p.s})`}>
          <path d="M0 0 C -2 -18 2 -34 -3 -48" fill="none" stroke="#081826" strokeWidth={3.4} strokeLinecap="round" />
          {[
            [-3, -48, -24, -58],
            [-3, -48, 18, -56],
            [-3, -48, -3, -64],
            [-3, -48, -16, -40],
            [-3, -48, 10, -38],
          ].map((leaf, i) => (
            <path
              key={i}
              d={`M${leaf[0]} ${leaf[1]} Q ${(leaf[0] + leaf[2]) / 2} ${Math.min(leaf[1], leaf[3]) - 8} ${leaf[2]} ${leaf[3]}`}
              fill="none"
              stroke="#164254"
              strokeWidth={5}
              strokeLinecap="round"
            />
          ))}
        </g>
      ))}

      <g transform="translate(340,232)">
        {[0, 1, 2].map((b) => (
          <g key={b}>
            <rect x={b * 46} y={0} width={40} height={44} rx={3} fill="#0e2438" stroke="rgba(56,189,248,0.5)" strokeWidth={1} />
            <rect x={b * 46 + 6} y={8} width={28} height={5} rx={2} fill="#38bdf8" opacity={0.85} />
            <rect x={b * 46 + 6} y={17} width={28} height={5} rx={2} fill="#38bdf8" opacity={0.55} />
            <rect x={b * 46 + 6} y={26} width={20} height={5} rx={2} fill="#38bdf8" opacity={0.3} />
          </g>
        ))}
      </g>
      <path className={styles.flowLine} d="M150 250 Q 260 270 340 254" fill="none" stroke="#38bdf8" strokeWidth={1.8} opacity={0.7} strokeDasharray="3 5" strokeLinecap="round" />
      <path className={styles.flowLine} d="M460 254 Q 560 270 610 250" fill="none" stroke="#22c55e" strokeWidth={1.8} opacity={0.7} strokeDasharray="3 5" strokeLinecap="round" />
      <path className={styles.flowLine} d="M610 250 Q 700 240 760 210" fill="none" stroke="#f5b83d" strokeWidth={1.6} opacity={0.5} strokeDasharray="3 5" strokeLinecap="round" />
    </svg>
  );
}

export const VillageIllustration = memo(VillageIllustrationComponent);
