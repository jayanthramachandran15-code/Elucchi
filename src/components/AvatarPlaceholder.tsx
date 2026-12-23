import React from 'react';
import { AvatarIdentity } from '../types/elucchi';

interface AvatarPlaceholderProps {
  avatar: AvatarIdentity;
  /** Width in CSS pixels; height automatically follows the original 2:3 portrait ratio. */
  width?: number;
  className?: string;
  loading?: 'eager' | 'lazy';
}

/**
 * Displays the companion's original 2:3 portrait illustration without cropping
 * or stretching, preserving transparency inside a cozy storybook frame.
 */
export const AvatarPlaceholder: React.FC<AvatarPlaceholderProps> = ({
  avatar,
  width = 116,
  className = '',
  loading = 'eager',
}) => {
  const height = Math.round(width * 1.5);

  if (avatar.illustrationPath) {
    return (
      <div
        className={`avatar-showcase-frame ${className}`.trim()}
        style={{ width, height }}
        data-asset-slot="avatar-portrait"
      >
        <img
          src={avatar.illustrationPath}
          alt={`${avatar.personality} — ${avatar.animal} ${avatar.rpgClass}`}
          className="avatar-portrait-img"
          loading={loading}
          decoding="async"
        />
      </div>
    );
  }

  return (
    <div
      className={`avatar-showcase-frame ${className}`.trim()}
      style={{ width, height }}
      data-asset-slot="avatar-portrait"
      aria-label={`${avatar.personality} — ${avatar.shortTitle}`}
    />
  );
};
