import React from 'react';
import { BarChart3, Calendar, Compass, ShoppingBag, Sparkles } from 'lucide-react';
import { NavTab } from '../types/elucchi';

interface WoodenBottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
  { id: 'home', label: 'Home', icon: <Compass size={19} strokeWidth={2.1} /> },
  { id: 'calendar', label: 'Calendar', icon: <Calendar size={19} strokeWidth={2.1} /> },
  { id: 'avatar', label: 'Avatar', icon: <Sparkles size={19} strokeWidth={2.1} /> },
  { id: 'shop', label: 'Shop', icon: <ShoppingBag size={19} strokeWidth={2.1} /> },
  { id: 'stats', label: 'Stats', icon: <BarChart3 size={19} strokeWidth={2.1} /> },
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
            >
              <span className="wooden-nav-icon-box" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
