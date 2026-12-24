import React from 'react';

export default function BrandMark({ size = 40, className = '' }) {
  return (
    <span
      className={`brand-mark relative inline-flex shrink-0 items-center justify-center rounded-full border border-[#173F35]/15 bg-[#173F35] ${className}`}
      style={{ width: size, height: size }}
      aria-label="Student Risk Radar"
    >
      <svg viewBox="0 0 48 48" className="h-[74%] w-[74%]" fill="none">
        <circle cx="24" cy="24" r="15" stroke="#F5F3EC" strokeWidth="1.5" strokeDasharray="2 3" />
        <circle cx="24" cy="24" r="8.5" stroke="#A9B9A5" strokeWidth="1.5" />
        <path d="M24 15.5V24l7.2 4.8" stroke="#F5F3EC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="24" cy="24" r="2.4" fill="#D6A94F" />
        <circle cx="24" cy="13" r="2.8" fill="#F5F3EC" />
        <path d="M24 31.5c-4.8 0-8.3 2.1-9.8 5.8h19.6c-1.5-3.7-5-5.8-9.8-5.8Z" fill="#DCE7DD" opacity=".92" />
        <circle cx="24" cy="30" r="3.6" fill="#F5F3EC" />
      </svg>
    </span>
  );
}
