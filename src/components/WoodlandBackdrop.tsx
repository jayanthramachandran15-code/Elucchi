import React from 'react';

/**
 * Layered watercolor woodland scenery behind the Elucchi journal.
 * Lightweight static SVG & soft gradients for smooth Android WebView performance.
 */
export const WoodlandBackdrop: React.FC = () => {
  return (
    <div className="woodland-backdrop" aria-hidden="true">
      {/* Warm morning sunlight glow filtering through canopy */}
      <div className="woodland-sunlight" />
      <div className="woodland-ambient-mist" />

      {/* Layered misty hills, distant pines, and soft meadow */}
      <svg
        className="woodland-hills-svg"
        viewBox="0 0 1440 460"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="bg-hill-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#BDD2B3" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#9AB690" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="bg-hill-mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#89AA82" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#6D8F68" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id="bg-hill-near" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5F845D" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#466847" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Distant misty ridge */}
        <path
          d="M0 245 Q230 155 500 218 T1010 186 T1440 228 L1440 460 L0 460 Z"
          fill="url(#bg-hill-far)"
        />
        {/* Mid woodland ridge */}
        <path
          d="M0 298 Q320 226 650 284 T1240 250 L1440 278 L1440 460 L0 460 Z"
          fill="url(#bg-hill-mid)"
        />
        {/* Foreground mossy meadow */}
        <path
          d="M0 355 Q370 315 780 358 T1440 330 L1440 460 L0 460 Z"
          fill="url(#bg-hill-near)"
        />

        {/* Soft watercolor pine silhouettes along edges */}
        <g fill="#587A56" fillOpacity="0.22">
          <path d="M40 360 L72 228 L104 360 Z" />
          <path d="M88 368 L114 256 L140 368 Z" />
          <path d="M1302 350 L1336 212 L1370 350 Z" />
          <path d="M1356 360 L1386 244 L1416 360 Z" />
        </g>

        {/* Soft meadow bushes */}
        <g fill="#6A8F67" fillOpacity="0.24">
          <circle cx="62" cy="378" r="28" />
          <circle cx="96" cy="384" r="22" />
          <circle cx="1365" cy="376" r="30" />
          <circle cx="1328" cy="386" r="21" />
        </g>

        {/* Gentle golden firefly motes */}
        <g fill="#E7BE67" fillOpacity="0.58">
          <circle cx="170" cy="185" r="3" />
          <circle cx="320" cy="138" r="2.2" />
          <circle cx="1115" cy="150" r="2.8" />
          <circle cx="1275" cy="202" r="2.5" />
          <circle cx="240" cy="290" r="2.2" />
          <circle cx="1210" cy="300" r="2.3" />
        </g>
      </svg>

      {/* Top leafy canopy silhouette */}
      <svg className="woodland-canopy-top" viewBox="0 0 420 90" preserveAspectRatio="none">
        <path
          d="M0 0 L420 0 L420 26 Q350 48 280 22 Q210 42 140 18 Q65 44 0 24 Z"
          fill="#84A57D"
          fillOpacity="0.14"
        />
      </svg>

      {/* Delicate botanical ferns & woodland mushrooms on bottom corners */}
      <svg className="woodland-corner-left" viewBox="0 0 180 180" fill="none">
        <path
          d="M12 168 C26 112 64 70 120 44 C94 94 62 134 12 168 Z"
          fill="#7FA178"
          fillOpacity="0.26"
        />
        <path
          d="M6 124 C24 88 54 66 88 56 C66 88 42 112 6 124 Z"
          fill="#688B63"
          fillOpacity="0.22"
        />
        {/* Tiny corner mushroom */}
        <rect x="44" y="144" width="6" height="12" rx="3" fill="#F2E4CB" fillOpacity="0.7" />
        <path d="M36 146 C37 137 57 137 58 146 Z" fill="#D98268" fillOpacity="0.6" />
      </svg>

      <svg className="woodland-corner-right" viewBox="0 0 180 180" fill="none">
        <path
          d="M168 168 C154 112 116 70 60 44 C86 94 118 134 168 168 Z"
          fill="#7FA178"
          fillOpacity="0.26"
        />
        <path
          d="M174 124 C156 88 126 66 92 56 C114 88 138 112 174 124 Z"
          fill="#E49B80"
          fillOpacity="0.2"
        />
        <circle cx="128" cy="144" r="3.5" fill="#F5DC99" fillOpacity="0.65" />
        <circle cx="140" cy="152" r="2.8" fill="#E49B80" fillOpacity="0.55" />
      </svg>
    </div>
  );
};
