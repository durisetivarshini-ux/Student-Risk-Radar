import React, { useEffect, useState } from 'react';

/**
 * Diverging RdBu color mapping for Pearson correlation [-1, +1].
 */
function corrColor(val, dark) {
  const v = Math.max(-1, Math.min(1, val));
  if (v >= 0) {
    const t = v;
    const [baseR, baseG, baseB] = dark ? [24, 37, 57] : [248, 250, 252];
    const [endR, endG, endB] = dark ? [37, 99, 235] : [30, 64, 175];
    const r = Math.round(baseR - t * (baseR - endR));
    const g = Math.round(baseG - t * (baseG - endG));
    const b = Math.round(baseB - t * (baseB - endB));
    return `rgb(${r}, ${g}, ${b})`;
  }
  const t = -v;
  const [baseR, baseG, baseB] = dark ? [24, 37, 57] : [248, 250, 252];
  const [endR, endG, endB] = dark ? [185, 28, 28] : [185, 28, 28];
  const r = Math.round(baseR - t * (baseR - endR));
  const g = Math.round(baseG - t * (baseG - endG));
  const b = Math.round(baseB - t * (baseB - endB));
  return `rgb(${r}, ${g}, ${b})`;
}

export default function CorrelationHeatmap({ data, compact = false }) {
  const [hovered, setHovered] = useState(null);
  const [darkTheme, setDarkTheme] = useState(() => document.documentElement.classList.contains('dark'));

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setDarkTheme(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  if (!data || !data.columns || !data.matrix) {
    return <div className="py-10 text-center text-xs text-slate-400">No correlation data available.</div>;
  }

  const { columns, matrix } = data;

  return (
    <div className="w-full">
      <div className="overflow-x-auto pb-2">
        <div className="inline-block min-w-full">
          <div
            className="grid gap-1"
            style={{
              gridTemplateColumns: `minmax(62px, auto) repeat(${columns.length}, minmax(${compact ? '36px' : '42px'}, 1fr))`,
            }}
          >
            {/* Header row */}
            <div />
            {columns.map((col) => (
              <div
                key={`hdr-${col}`}
                className="flex h-10 items-end justify-center pb-1 text-[10px] font-bold text-slate-600 dark:text-slate-300"
                title={col}
              >
                <span className="-rotate-45 origin-bottom-left translate-x-2 whitespace-nowrap">{col}</span>
              </div>
            ))}

            {/* Matrix rows */}
            {matrix.map((row, ri) => (
              <React.Fragment key={`row-${columns[ri]}`}>
                <div className="flex items-center justify-end pr-2 text-[10px] font-bold text-slate-700 whitespace-nowrap dark:text-slate-300">
                  {columns[ri]}
                </div>
                {row.map((val, ci) => {
                  const isDark = Math.abs(val) > 0.52;
                  const isHovered =
                    hovered && hovered.r === ri && hovered.c === ci;
                  return (
                    <div
                      key={`cell-${ri}-${ci}`}
                      onMouseEnter={() =>
                        setHovered({ r: ri, c: ci, xCol: columns[ci], yCol: columns[ri], val })
                      }
                      onMouseLeave={() => setHovered(null)}
                      style={{ backgroundColor: corrColor(val, darkTheme) }}
                      className={`flex ${compact ? 'h-8' : 'h-9'} cursor-pointer items-center justify-center rounded-md text-[10px] font-semibold tabular-nums transition-transform duration-100 ${
                        darkTheme || isDark ? 'text-white' : 'text-slate-800'
                      } ${isHovered ? 'z-10 scale-110 ring-2 ring-navy-900 shadow-md' : ''}`}
                    >
                      {val.toFixed(2)}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Color legend & active readout */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-rose-700">-1.0</span>
          <div
            className="h-2.5 w-36 rounded-full"
            style={{
              background: darkTheme
                ? 'linear-gradient(90deg, rgb(185,28,28), rgb(24,37,57), rgb(37,99,235))'
                : 'linear-gradient(90deg, rgb(185,28,28), rgb(248,250,252), rgb(30,64,175))',
            }}
          />
          <span className="font-semibold text-blue-800">+1.0</span>
        </div>
        <div className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700 dark:bg-white/[0.07] dark:text-slate-300">
          {hovered ? (
            <>
              <span className="font-bold text-navy-900 dark:text-white">{hovered.yCol}</span> ×{' '}
              <span className="font-bold text-navy-900 dark:text-white">{hovered.xCol}</span>:{' '}
              <span className="font-mono font-bold">r = {hovered.val.toFixed(2)}</span>
            </>
          ) : (
            <span className="text-slate-500">Hover any cell to inspect exact Pearson r</span>
          )}
        </div>
      </div>
    </div>
  );
}
