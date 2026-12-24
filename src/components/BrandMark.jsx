import React from 'react';

export default function BrandMark({ size = 40, className = '' }) {
  return (
    <span
      className={`brand-mark relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[30%] bg-gradient-to-br from-blue-500 via-indigo-600 to-violet-600 shadow-lg shadow-blue-950/20 ring-1 ring-white/25 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" className="h-[72%] w-[72%]" fill="none">
        <path
          d="M13 20.5a11 11 0 0 1 22 0M17 18a7 7 0 0 1 14 0"
          stroke="white"
          strokeOpacity=".62"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="24" cy="18.5" r="4.2" fill="white" />
        <path
          d="M15.5 33.5c.9-5 4.1-8.1 8.5-8.1s7.6 3.1 8.5 8.1"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M10.5 38h27M12.5 37.8v-3m5.8 3v-5m5.7 5v-2.4m5.7 2.4v-5m5.8 5v-3"
          stroke="white"
          strokeOpacity=".8"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="37.5" cy="10.5" r="3.2" fill="#34D399" stroke="#172554" strokeWidth="1.2" />
      </svg>
    </span>
  );
}
