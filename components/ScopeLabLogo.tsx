"use client";

import React from "react";

/**
 * Custom concentric donut-scope SVG brand mark for ScopeLab.
 * Outer ring = @scope root; inner cutout = `to (.limit)` donut boundary.
 */
export function ScopeLabLogo({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="ScopeLab Logo"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="slGrad" x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#0891B2" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="10" fill="url(#slGrad)" />
      {/* Outer scope ring */}
      <circle cx="20" cy="20" r="11" stroke="#FFFFFF" strokeWidth="3.2" strokeOpacity="0.92" />
      {/* Inner donut exclusion boundary */}
      <circle
        cx="20"
        cy="20"
        r="5.2"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeDasharray="2.5 2"
        strokeOpacity="0.85"
      />
    </svg>
  );
}
