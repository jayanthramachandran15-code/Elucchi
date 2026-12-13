import React from 'react';
import { Lamp, Leaf, Sparkles, Trees } from 'lucide-react';
import { AvatarIdentity } from '../types/elucchi';
import { AvatarPlaceholder } from './AvatarPlaceholder';

interface EnvironmentStagePlaceholderProps {
  avatar: AvatarIdentity;
  purchasedItemCount: number;
}

/**
 * Layered watercolor woodland clearing for the active companion.
 * Keeps `environmentIllustrationPath` and `AvatarPlaceholder` replaceable for final artwork.
 */
export const EnvironmentStagePlaceholder: React.FC<EnvironmentStagePlaceholderProps> = ({
  avatar,
  purchasedItemCount,
}) => {
  return (
    <div
      className="environment-stage"
      data-asset-slot="environment-backdrop"
      style={
        avatar.environmentIllustrationPath
          ? {
              backgroundImage: `url(${avatar.environmentIllustrationPath})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : undefined
      }
    >
      {!avatar.environmentIllustrationPath && (
        <svg
          className="environment-scene-svg"
          viewBox="0 0 420 240"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="stage-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E9F1E2" />
              <stop offset="52%" stopColor="#D3E4CB" />
              <stop offset="100%" stopColor="#A9C49D" />
            </linearGradient>
            <radialGradient id="stage-sunbeam" cx="76%" cy="14%" r="60%">
              <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0.92" />
              <stop offset="48%" stopColor="#F5DBA0" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#F5DBA0" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="lantern-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFE79E" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#FFE79E" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft morning sky & golden sunbeams */}
          <rect width="420" height="240" fill="url(#stage-sky)" />
          <rect width="420" height="240" fill="url(#stage-sunbeam)" />
          <polygon points="285,0 385,0 240,240 160,240" fill="#FFF9E3" fillOpacity="0.24" />
          <polygon points="365,0 420,0 330,240 275,240" fill="#FFF9E3" fillOpacity="0.15" />

          {/* Far misty ridge & woodland pines */}
          <path
            d="M0 142 Q115 95 235 130 T420 116 L420 240 L0 240 Z"
            fill="#95B68E"
            fillOpacity="0.54"
          />
          <g fill="#5E835A" fillOpacity="0.46">
            <path d="M18 144 L36 86 L54 144 Z" />
            <path d="M46 148 L62 98 L78 148 Z" />
            <path d="M175 136 L191 90 L207 136 Z" />
            <path d="M366 134 L384 78 L402 134 Z" />
          </g>

          {/* Cozy woodland cottage on the right */}
          <g transform="translate(260, 82)">
            <rect
              x="44"
              y="4"
              width="10"
              height="20"
              rx="2"
              fill="#B88765"
              stroke="#5E3C24"
              strokeWidth="1.4"
            />
            <circle cx="49" cy="-4" r="3.5" fill="#FFF8EA" fillOpacity="0.65" />
            <circle cx="53" cy="-11" r="4.5" fill="#FFF8EA" fillOpacity="0.45" />

            <rect
              x="12"
              y="28"
              width="58"
              height="42"
              rx="4"
              fill="#F3E5CA"
              stroke="#6D472C"
              strokeWidth="1.6"
            />
            <path
              d="M4 31 L41 5 L78 31 Z"
              fill="#C77B5C"
              stroke="#5E3C24"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M15 24 Q28 16 40 22"
              stroke="#7EA077"
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity="0.72"
            />
            <path
              d="M35 70 L35 50 C35 45 47 45 47 50 L47 70 Z"
              fill="#7A4F30"
              stroke="#4D2F1A"
              strokeWidth="1.5"
            />
            <circle cx="24" cy="48" r="10" fill="url(#lantern-glow)" />
            <circle cx="24" cy="48" r="5.2" fill="#F9DA83" stroke="#6D472C" strokeWidth="1.4" />
            <circle cx="58" cy="48" r="5.2" fill="#F9DA83" stroke="#6D472C" strokeWidth="1.4" />
          </g>

          {/* Mid & foreground mossy clearing */}
          <path
            d="M0 166 Q125 140 260 162 T420 152 L420 240 L0 240 Z"
            fill="#759B70"
            fillOpacity="0.78"
          />
          <path
            d="M0 190 Q145 168 295 189 T420 178 L420 240 L0 240 Z"
            fill="#567C55"
            fillOpacity="0.86"
          />

          {/* Stepping stones leading to cottage */}
          <ellipse cx="206" cy="202" rx="14" ry="5" fill="#E3D3B6" fillOpacity="0.75" />
          <ellipse cx="246" cy="190" rx="11" ry="4" fill="#E3D3B6" fillOpacity="0.68" />
          <ellipse cx="280" cy="176" rx="9" ry="3.4" fill="#E3D3B6" fillOpacity="0.6" />

          {/* Hanging garden lantern on wooden post beside clearing */}
          <g transform="translate(178, 128)">
            <path d="M6 52 L6 10 Q6 4 14 4 L20 4" stroke="#6D472C" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <circle cx="20" cy="15" r="10" fill="url(#lantern-glow)" />
            <rect x="16" y="10" width="8" height="10" rx="2" fill="#FFE8A3" stroke="#6D472C" strokeWidth="1.3" />
          </g>

          {/* Soft foreground bushes framing left & right */}
          <g fill="#4F744E" fillOpacity="0.68">
            <circle cx="14" cy="212" r="24" />
            <circle cx="40" cy="222" r="18" />
            <circle cx="404" cy="214" r="26" />
            <circle cx="376" cy="224" r="17" />
          </g>

          {/* Cute woodland mushrooms & fern tufts near avatar */}
          <g transform="translate(148, 198)">
            <rect x="6" y="8" width="4" height="9" rx="2" fill="#F5EAD3" />
            <path d="M1 10 C2 3 14 3 15 10 Z" fill="#D97C63" />
            <circle cx="6" cy="6.5" r="1" fill="#FFF8EA" />
            <circle cx="10.5" cy="7.2" r="0.8" fill="#FFF8EA" />
          </g>
          <g transform="translate(163, 204)">
            <rect x="4" y="6" width="3" height="7" rx="1.5" fill="#F5EAD3" />
            <path d="M0 7 C1 2 10 2 11 7 Z" fill="#E49B80" />
          </g>

          {/* Wildflowers & golden fireflies */}
          <circle cx="182" cy="216" r="2.6" fill="#F6E2A3" />
          <circle cx="192" cy="224" r="2.2" fill="#F3B8A2" />
          <circle cx="342" cy="198" r="2.6" fill="#F6E2A3" />
          <circle cx="354" cy="206" r="2.1" fill="#FFF8EA" />
          <circle cx="136" cy="76" r="2.1" fill="#FFF4C2" fillOpacity="0.88" />
          <circle cx="236" cy="56" r="2.4" fill="#FFF4C2" fillOpacity="0.88" />

          {/* Leafy canopy arches at top corners */}
          <g fill="#5B8057" fillOpacity="0.45">
            <ellipse cx="20" cy="6" rx="34" ry="18" />
            <ellipse cx="56" cy="2" rx="24" ry="14" />
            <ellipse cx="402" cy="6" rx="32" ry="18" />
          </g>
        </svg>
      )}

      <div className="environment-topbar">
        <span className="env-badge" title="Companion environment (customizable in upcoming shop)">
          <Trees size={13} />
          {avatar.environmentName}
        </span>

        <span className="decor-slot-chip">
          <Sparkles size={11} /> {purchasedItemCount} Decor
        </span>
      </div>

      <div className="environment-center">
        <div className="companion-pedestal-wrap">
          <span className="companion-meadow-shadow" aria-hidden="true" />
          <AvatarPlaceholder avatar={avatar} width={114} />
        </div>

        <div className="decor-slots-preview" aria-label="Environment decoration slots">
          <span className="decor-slot-chip">
            <Leaf size={11} /> Plants
          </span>
          <span className="decor-slot-chip">
            <Lamp size={11} /> Lanterns
          </span>
        </div>
      </div>
    </div>
  );
};
