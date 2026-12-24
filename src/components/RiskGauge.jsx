import React from 'react';
import { motion } from 'framer-motion';

export default function RiskGauge({ percent = 0, level = 'LOW' }) {
  const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
  const zone = level === 'HIGH'
    ? { label: 'HIGH', color: '#C66A4A', surface: 'bg-[#F0DED6] text-[#7E3F2C] border-[#D6A18F] dark:bg-[#4A3028] dark:text-[#F1C8BA] dark:border-[#805443]' }
    : level === 'MEDIUM'
      ? { label: 'MEDIUM', color: '#D6A94F', surface: 'bg-[#EFE5C9] text-[#72591F] border-[#DCC47F] dark:bg-[#4A4027] dark:text-[#E9D39A] dark:border-[#76683F]' }
      : { label: 'LOW', color: '#3F6F5C', surface: 'bg-[#DCE7DD] text-[#173F35] border-[#A9B9A5] dark:bg-[#29483D] dark:text-[#DCE7DD] dark:border-[#577C70]' };

  return (
    <div className="risk-spectrum w-full px-1 py-2">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">Estimated probability</p>
          <div className="mt-1 font-display text-5xl font-extrabold tracking-[-0.06em] text-[#252C2A] tabular-nums dark:text-[#F5F3EC] sm:text-6xl">
            {clamped.toFixed(1)}<span className="ml-1 text-2xl">%</span>
          </div>
        </div>
        <span className={`mb-1 inline-flex items-center gap-2 border px-3 py-1.5 text-[10px] font-bold tracking-[0.16em] ${zone.surface}`}>
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: zone.color }} />
          {zone.label} RISK
        </span>
      </div>

      <div className="relative h-14">
        <div className="absolute left-0 right-0 top-4 grid h-3 grid-cols-[30%_30%_40%] overflow-hidden border border-black/10 dark:border-white/10">
          <div className="bg-[#A9B9A5]" />
          <div className="bg-[#D6A94F]" />
          <div className="bg-[#C66A4A]" />
        </div>
        <motion.div
          className="absolute top-0 z-10 h-12 w-[2px] bg-[#252C2A] dark:bg-[#F5F3EC]"
          initial={{ left: '0%' }}
          animate={{ left: `${clamped}%` }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          style={{ marginLeft: '-1px' }}
        >
          <div className="absolute -top-1 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border border-white/70" style={{ backgroundColor: zone.color }} />
        </motion.div>
        <div className="absolute left-0 top-9 text-[9px] font-mono text-slate-500 dark:text-slate-400">0</div>
        <div className="absolute left-[30%] top-9 -translate-x-1/2 text-[9px] font-mono text-slate-500 dark:text-slate-400">30</div>
        <div className="absolute left-[60%] top-9 -translate-x-1/2 text-[9px] font-mono text-slate-500 dark:text-slate-400">60</div>
        <div className="absolute right-0 top-9 text-[9px] font-mono text-slate-500 dark:text-slate-400">100</div>
      </div>
      <div className="mt-2 grid grid-cols-3 text-[9px] font-bold uppercase tracking-[0.14em]">
        <span className="text-[#3F6F5C] dark:text-[#A9B9A5]">Low · &lt;30%</span>
        <span className="text-center text-[#8A6A23] dark:text-[#E2C978]">Medium · 30–59.9</span>
        <span className="text-right text-[#A44F35] dark:text-[#D1886D]">High · 60–100</span>
      </div>
    </div>
  );
}
