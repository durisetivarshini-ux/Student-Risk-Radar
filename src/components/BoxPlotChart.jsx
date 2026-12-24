import React, { useState } from 'react';
import { COLORS } from '../lib/constants.js';

/**
 * Custom interactive SVG Box Plot for Absences by Risk Level.
 * Displays min whisker, Q1–Q3 IQR box, median line, mean diamond, max whisker & outlier points.
 */
export default function BoxPlotChart({ data, height = 270 }) {
  const [hovered, setHovered] = useState(null);

  if (!data || !data.length) {
    return <div className="py-10 text-center text-xs text-slate-400">No box-plot data available.</div>;
  }

  const W = 480;
  const H = height;
  const pad = { top: 20, right: 24, bottom: 38, left: 46 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  const maxVal = Math.max(
    10,
    ...data.map((d) => Math.max(d.rawMax || 0, d.max || 0, d.q3 || 0))
  );
  const yMax = Math.ceil(maxVal / 10) * 10;

  const yScale = (v) => pad.top + innerH - (v / yMax) * innerH;
  const bandW = innerW / data.length;
  const boxW = Math.min(54, bandW * 0.48);

  const colorMap = {
    LOW: COLORS.low,
    MEDIUM: COLORS.medium,
    HIGH: COLORS.high,
  };

  const ticks = 5;
  const yTicks = Array.from({ length: ticks + 1 }, (_, i) => Math.round((yMax / ticks) * i));

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full select-none">
        {/* Horizontal gridlines */}
        {yTicks.map((t) => {
          const y = yScale(t);
          return (
            <g key={`yt-${t}`}>
              <line x1={pad.left} x2={W - pad.right} y1={y} y2={y} stroke="var(--chart-grid)" strokeDasharray="3 3" />
              <text x={pad.left - 8} y={y + 3.5} textAnchor="end" fontSize="10" fill="var(--chart-axis)">
                {t}
              </text>
            </g>
          );
        })}

        {/* Axis label */}
        <text
          x={14}
          y={pad.top + innerH / 2}
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill="var(--chart-axis)"
          transform={`rotate(-90 14 ${pad.top + innerH / 2})`}
        >
          Absences
        </text>

        {/* Boxes */}
        {data.map((d, idx) => {
          const cx = pad.left + bandW * idx + bandW / 2;
          const color = colorMap[d.level] || COLORS.royal;
          const isEmpty = !d.count;
          const isHov = hovered?.level === d.level;

          return (
            <g
              key={d.level}
              onMouseEnter={() => setHovered(d)}
              onMouseLeave={() => setHovered(null)}
              className="cursor-pointer"
            >
              {/* Invisible hover area */}
              <rect
                x={pad.left + bandW * idx + 4}
                y={pad.top}
                width={bandW - 8}
                height={innerH}
                fill={isHov ? 'rgba(37, 99, 235, 0.04)' : 'transparent'}
                rx="8"
              />

              {!isEmpty && (
                <>
                  {/* Whisker line */}
                  <line
                    x1={cx}
                    x2={cx}
                    y1={yScale(d.min)}
                    y2={yScale(d.max)}
                    stroke={color}
                    strokeWidth="2"
                  />
                  {/* Min & Max caps */}
                  <line
                    x1={cx - boxW * 0.35}
                    x2={cx + boxW * 0.35}
                    y1={yScale(d.min)}
                    y2={yScale(d.min)}
                    stroke={color}
                    strokeWidth="2"
                  />
                  <line
                    x1={cx - boxW * 0.35}
                    x2={cx + boxW * 0.35}
                    y1={yScale(d.max)}
                    y2={yScale(d.max)}
                    stroke={color}
                    strokeWidth="2"
                  />
                  {/* IQR Box */}
                  <rect
                    x={cx - boxW / 2}
                    y={yScale(d.q3)}
                    width={boxW}
                    height={Math.max(2, yScale(d.q1) - yScale(d.q3))}
                    fill={color}
                    fillOpacity={isHov ? 0.32 : 0.2}
                    stroke={color}
                    strokeWidth="2"
                    rx="4"
                  />
                  {/* Median line */}
                  <line
                    x1={cx - boxW / 2}
                    x2={cx + boxW / 2}
                    y1={yScale(d.median)}
                    y2={yScale(d.median)}
                    stroke={color}
                    strokeWidth="3"
                  />
                  {/* Mean diamond */}
                  {d.mean !== undefined && (
                    <polygon
                      points={`${cx},${yScale(d.mean) - 4.5} ${cx + 4.5},${yScale(d.mean)} ${cx},${yScale(d.mean) + 4.5} ${cx - 4.5},${yScale(d.mean)}`}
                      fill="var(--text-primary)"
                      stroke="var(--surface)"
                      strokeWidth="1"
                    />
                  )}
                  {/* Outliers */}
                  {(d.outliers || []).map((ov, oi) => {
                    const jitter = ((oi % 5) - 2) * 3.5;
                    return (
                      <circle
                        key={`out-${oi}`}
                        cx={cx + jitter}
                        cy={yScale(ov)}
                        r="3"
                        fill={color}
                        fillOpacity="0.65"
                        stroke="var(--surface)"
                        strokeWidth="0.8"
                      />
                    );
                  })}
                </>
              )}

              {/* X label */}
              <text x={cx} y={H - 18} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--chart-axis)">
                {d.level}
              </text>
              <text x={cx} y={H - 5} textAnchor="middle" fontSize="9.5" fill="var(--chart-axis)">
                n={d.count}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Interactive readout */}
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2 w-2 rotate-45 bg-navy-900 dark:bg-slate-200" /> Mean
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-0.5 w-3 bg-slate-600" /> Median
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-slate-400" /> Outliers
          </span>
        </div>
        {hovered && hovered.count > 0 ? (
          <div className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-white/[0.07] dark:text-slate-300">
            <span className="font-bold text-navy-900 dark:text-white">{hovered.level}:</span> Q1={hovered.q1} · Med={hovered.median} · Q3={hovered.q3} · Mean={hovered.mean} · Max={hovered.rawMax} ({hovered.outlierCount} outliers)
          </div>
        ) : (
          <span className="text-slate-400">Hover a box for IQR & outlier stats</span>
        )}
      </div>
    </div>
  );
}
