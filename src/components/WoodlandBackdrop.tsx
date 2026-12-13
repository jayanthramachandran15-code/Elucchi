import React from 'react';
import woodlandMistImg from '../assests/environment/woodland-mist.webp';

/**
 * Atmospheric watercolor enchanted-forest backdrop behind the Elucchi journal.
 * Uses an optimized painted WebP layer with a soft cream readability veil.
 */
export const WoodlandBackdrop: React.FC = () => {
  return (
    <div className="woodland-backdrop" aria-hidden="true">
      <img
        src={woodlandMistImg}
        alt=""
        className="woodland-mist-img"
        loading="eager"
        decoding="async"
      />
      <div className="woodland-sunlight" />
      <div className="woodland-readability-veil" />
    </div>
  );
};
