import React from 'react';
import { AvatarIdentity } from '../types/elucchi';

interface AvatarPlaceholderProps {
  avatar: AvatarIdentity;
  size?: number;
}

/**
 * Reusable companion portrait showcase.
 * Automatically renders final artwork when `avatar.illustrationPath` is set;
 * otherwise displays an original cozy storybook woodland companion illustration.
 */
export const AvatarPlaceholder: React.FC<AvatarPlaceholderProps> = ({
  avatar,
  size = 122,
}) => {
  if (avatar.illustrationPath) {
    return (
      <div
        className="avatar-showcase-frame"
        style={{ width: size, height: size }}
        data-asset-slot="avatar-portrait"
      >
        <img
          src={avatar.illustrationPath}
          alt={`${avatar.displayName} the ${avatar.animal} ${avatar.rpgClass}`}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
    );
  }

  return (
    <div
      className="avatar-showcase-frame"
      style={{ width: size, height: size }}
      data-asset-slot="avatar-portrait"
      aria-label={`${avatar.displayName} — ${avatar.shortTitle}`}
    >
      <svg
        width={size * 0.88}
        height={size * 0.88}
        viewBox="0 0 112 112"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="companion-halo" cx="50%" cy="46%" r="50%">
            <stop offset="0%" stopColor="#FFF5D6" stopOpacity="0.95" />
            <stop offset="65%" stopColor={avatar.accentColor} stopOpacity="0.25" />
            <stop offset="100%" stopColor={avatar.accentColor} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="fox-fur" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E69D6C" />
            <stop offset="100%" stopColor="#C97349" />
          </linearGradient>
          <linearGradient id="cloak-green" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7EA077" />
            <stop offset="100%" stopColor="#466B4C" />
          </linearGradient>
        </defs>

        {/* Soft watercolor halo */}
        <circle cx="56" cy="54" r="48" fill="url(#companion-halo)" />

        {/* Subtle botanical wreath behind character */}
        <path
          d="M22 72 C17 58 21 42 30 33"
          stroke="#75986F"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.7"
        />
        <ellipse cx="20" cy="56" rx="4.5" ry="2.6" transform="rotate(-30 20 56)" fill="#84A57D" opacity="0.75" />
        <ellipse cx="23" cy="43" rx="4.2" ry="2.4" transform="rotate(-10 23 43)" fill="#96B58F" opacity="0.75" />

        <path
          d="M90 72 C95 58 91 42 82 33"
          stroke="#75986F"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.7"
        />
        <ellipse cx="92" cy="56" rx="4.5" ry="2.6" transform="rotate(30 92 56)" fill="#84A57D" opacity="0.75" />
        <ellipse cx="89" cy="43" rx="4.2" ry="2.4" transform="rotate(10 89 43)" fill="#96B58F" opacity="0.75" />

        {/* Ranger cloak & shoulders */}
        <path
          d="M28 96 C29 77 39 69 56 69 C73 69 83 77 84 96 Z"
          fill="url(#cloak-green)"
          stroke="#3A523B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Leather satchel strap */}
        <path
          d="M40 73 L69 95"
          stroke="#6D472C"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="56" cy="79" r="3.4" fill="#F2CC74" stroke="#7A5218" strokeWidth="1.2" />

        {/* Fluffy tail peeking out */}
        <path
          d="M78 88 C92 84 96 71 89 65 C83 60 76 68 75 79 Z"
          fill="url(#fox-fur)"
          stroke="#6D472C"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M88 66 C92 68 93 73 89 76 C86 73 86 69 88 66 Z"
          fill="#FFF7EA"
        />

        {/* Ears */}
        <path
          d="M34 39 L28 16 L47 28 Z"
          fill="url(#fox-fur)"
          stroke="#6D472C"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M35 34 L32 22 L43 29 Z" fill="#F7D9C4" />

        <path
          d="M78 39 L84 16 L65 28 Z"
          fill="url(#fox-fur)"
          stroke="#6D472C"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M77 34 L80 22 L69 29 Z" fill="#F7D9C4" />

        {/* Head */}
        <ellipse
          cx="56"
          cy="47"
          rx="24"
          ry="21"
          fill="url(#fox-fur)"
          stroke="#6D472C"
          strokeWidth="2"
        />
        {/* Cream cheek fur */}
        <path
          d="M34 49 C38 45 47 48 56 56 C65 48 74 45 78 49 C76 61 67 68 56 68 C45 68 36 61 34 49 Z"
          fill="#FFF6E8"
        />

        {/* Cozy knitted scarf */}
        <path
          d="M37 64 C44 69 68 69 75 64 C77 69 74 74 68 75 C60 77 52 77 44 75 C38 74 35 69 37 64 Z"
          fill="#E49B80"
          stroke="#7A4432"
          strokeWidth="1.8"
        />
        <path
          d="M61 74 L64 88 L56 86 L55 75 Z"
          fill="#DF8E72"
          stroke="#7A4432"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Expressive storybook eyes & rosy cheeks */}
        <circle cx="46.5" cy="46.5" r="2.8" fill="#3D2A1D" />
        <circle cx="45.6" cy="45.5" r="0.9" fill="#FFFDF8" />
        <circle cx="65.5" cy="46.5" r="2.8" fill="#3D2A1D" />
        <circle cx="64.6" cy="45.5" r="0.9" fill="#FFFDF8" />

        <ellipse cx="40.5" cy="52" rx="3.5" ry="2" fill="#E49B80" fillOpacity="0.55" />
        <ellipse cx="71.5" cy="52" rx="3.5" ry="2" fill="#E49B80" fillOpacity="0.55" />

        {/* Nose & gentle smile */}
        <ellipse cx="56" cy="53" rx="2.6" ry="1.9" fill="#3D2A1D" />
        <path
          d="M52.5 57 C54 59 58 59 59.5 57"
          stroke="#3D2A1D"
          strokeWidth="1.7"
          strokeLinecap="round"
        />

        {/* Tiny golden sparkles */}
        <path d="M90 28 L91.5 32 L95.5 33.5 L91.5 35 L90 39 L88.5 35 L84.5 33.5 L88.5 32 Z" fill="#F2CC74" />
        <circle cx="21" cy="27" r="2" fill="#F2CC74" />
      </svg>
    </div>
  );
};
