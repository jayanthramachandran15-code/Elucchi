import React, { useState } from 'react';
import { History, RotateCcw, Settings, X } from 'lucide-react';
import { PointTransaction, UserProfile } from '../types/elucchi';

interface SettingsModalProps {
  isOpen: boolean;
  profile: UserProfile;
  recentTransactions: PointTransaction[];
  onSaveProfile: (updates: Partial<UserProfile>) => void;
  onResetDemoData: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  profile,
  recentTransactions,
  onSaveProfile,
  onResetDemoData,
  onClose,
}) => {
  const [draftName, setDraftName] = useState(profile.name);

  if (!isOpen) return null;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({ name: draftName.trim() || 'Adventurer' });
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 id="settings-modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Settings size={20} color="var(--wood-main)" />
            Adventurer Settings
          </h3>
          <button
            type="button"
            className="icon-parchment-btn"
            onClick={onClose}
            aria-label="Close settings"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSaveName}>
          <div className="form-field">
            <label htmlFor="adventurer-name-input">Your Name (used in greeting)</label>
            <input
              id="adventurer-name-input"
              className="parchment-input"
              type="text"
              maxLength={32}
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="Adventurer"
            />
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              borderRadius: 12,
              background: 'rgba(255, 252, 245, 0.72)',
              border: '1px solid var(--parchment-border)',
              marginBottom: 14,
              fontSize: '0.88rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <span>Gentle celebration animations</span>
            <input
              type="checkbox"
              checked={profile.gentleAnimationsEnabled}
              onChange={(e) =>
                onSaveProfile({ gentleAnimationsEnabled: e.target.checked })
              }
            />
          </label>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="submit" className="wood-button wood-button-sm">
              Save Greeting Name
            </button>
          </div>
        </form>

        <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px dashed var(--parchment-border)' }}>
          <div className="card-kicker" style={{ marginBottom: 8 }}>
            <History size={13} />
            Recent Points Ledger
          </div>

          {recentTransactions.length === 0 ? (
            <p style={{ fontSize: '0.83rem', color: 'var(--text-soft)', margin: 0 }}>
              No point transactions recorded yet.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {recentTransactions.slice(0, 5).map((tx) => (
                <div
                  key={tx.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: '0.8rem',
                    padding: '6px 10px',
                    borderRadius: 10,
                    background: 'rgba(255, 252, 245, 0.7)',
                    border: '1px solid rgba(217, 194, 156, 0.7)',
                  }}
                >
                  <span style={{ color: 'var(--text-muted)' }}>{tx.description}</span>
                  <strong
                    style={{
                      color: tx.amount >= 0 ? 'var(--forest-green)' : 'var(--danger-berry)',
                      flexShrink: 0,
                    }}
                  >
                    {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} pts
                  </strong>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          style={{
            marginTop: 16,
            paddingTop: 14,
            borderTop: '1px dashed var(--parchment-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <span style={{ fontSize: '0.8rem', color: 'var(--text-soft)' }}>
            Restore sample quests &amp; starter streak
          </span>
          <button
            type="button"
            className="icon-parchment-btn"
            style={{ width: 'auto', padding: '0 12px', gap: 6, display: 'inline-flex', fontSize: '0.8rem', fontWeight: 700 }}
            onClick={() => {
              onResetDemoData();
              onClose();
            }}
          >
            <RotateCcw size={14} />
            Reset Demo
          </button>
        </div>
      </div>
    </div>
  );
};
