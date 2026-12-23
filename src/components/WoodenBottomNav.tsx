import React from 'react';
import { NavTab } from '../types/elucchi';
import { RpgArtwork, RpgArtworkName } from './RpgArtwork';

interface WoodenBottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: RpgArtworkName }> = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar' },
  { id: 'world', label: 'World', icon: 'world' },
  { id: 'shop', label: 'Shop', icon: 'shop' },
  { id: 'stats', label: 'Stats', icon: 'stats' },
];

export const WoodenBottomNav: React.FC<WoodenBottomNavProps> = ({
  activeTab,
  onSelectTab,
}) => {
  return (
    <div className="wooden-nav-wrap">
      <nav className="wooden-nav" aria-label="Main navigation">
        <span className="wooden-rivet rivet-left" aria-hidden="true" />
        <span className="wooden-rivet rivet-right" aria-hidden="true" />
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`wooden-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              aria-label={item.label}
            >
              <span className="wooden-nav-icon-box" aria-hidden="true">
                <RpgArtwork name={item.icon} size={25} />
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
