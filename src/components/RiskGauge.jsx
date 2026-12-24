import React from 'react';
import { motion } from 'framer-motion';
import { LEVEL_META } from '../lib/constants.js';

/**
 * Animated radial semicircle risk gauge for the Live Risk Radar module.
 * Thresholds: LOW < 30%, MEDIUM 30% to < 60%, HIGH >= 60%.
 */
export default function RiskGauge({ percent = 0, level = 'LOW' }) {
  const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
  const meta = LEVEL_META[level] || LEVEL_META.LOW;

  const r = 92;
  const cx = 130;
  const cy = 122;
  const circumference = Math.PI * r; // semicircle arc length
  const dashOffset = circumference * (1 - clamped / 100);

  // Needle angle: -90 deg (left, 0%) to +90 deg (right, 100%)
  const angleDeg = -90 + (clamped / 100) * 180;

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 260 155" className="w-full max-w-[290px] overflow-visible">
        <defs>
          <linearGradient id="gaugeTrackGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
            <stop offset="30%" stopColor="#10B981" stopOpacity="0.32" />
            <stop offset="30%" stopColor="#F59E0B" stopOpacity="0.32" />
            <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.32" />
            <stop offset="60%" stopColor="#EF4444" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#EF4444" stopOpacity="0.36" />
          </linearGradient>
        </defs>

        {/* Background zone track */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="url(#gaugeTrackGrad)"
          strokeWidth="22"
          strokeLinecap="butt"
        />

        {/* Active progress arc */}
        <motion.path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={meta.color}
          strokeWidth="22"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Threshold tick markers (30% and 60%) */}
        {[30, 60].map((tick) => {
          const rad = Math.PI - (tick / 100) * Math.PI;
          const x1 = cx + (r - 13) * Math.cos(rad);
          const y1 = cy - (r - 13) * Math.sin(rad);
          const x2 = cx + (r + 13) * Math.cos(rad);
          const y2 = cy - (r + 13) * Math.sin(rad);
          const lx = cx + (r + 24) * Math.cos(rad);
          const ly = cy - (r + 24) * Math.sin(rad);
          return (
            <g key={tick}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ffffff" strokeWidth="2.5" />
              <text x={lx} y={ly + 3} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--chart-axis)">
                {tick}%
              </text>
            </g>
          );
        })}

        {/* 0 and 100 labels */}
        <text x={cx - r} y={cy + 18} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--chart-axis)">
          0%
        </text>
        <text x={cx + r} y={cy + 18} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--chart-axis)">
          100%
        </text>

        {/* Animated needle */}
        <motion.g
          style={{ transformOrigin: `${cx}px ${cy}px` }}
          initial={{ rotate: -90 }}
          animate={{ rotate: angleDeg }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <polygon
            points={`${cx - 4},${cy} ${cx + 4},${cy} ${cx},${cy - (r - 22)}`}
            fill="var(--text-primary)"
          />
          <circle cx={cx} cy={cy} r="9" fill="var(--text-primary)" stroke="var(--surface)" strokeWidth="3" />
        </motion.g>
      </svg>

      <div className="-mt-1 text-center">
        <div className="font-display text-4xl font-extrabold tracking-tight text-navy-900 tabular-nums">
          {clamped.toFixed(1)}%
        </div>
        <div className="mt-1.5 flex items-center justify-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1 text-xs font-extrabold tracking-wider ${meta.bg} ${meta.text} ${meta.border}`}
          >
            <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
            {meta.label} RISK
          </span>
        </div>
        <p className="mt-2 text-[11px] text-slate-500">
          LOW &lt; 30% · MEDIUM 30%–59.9% · HIGH ≥ 60%
        </p>
      </div>
    </div>
  );
}
