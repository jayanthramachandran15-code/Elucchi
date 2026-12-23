import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  RotateCcw,
  User,
  X,
} from 'lucide-react';
import { getOwnedFurnitureIds } from '../engine/roomEngine';
import { AvatarIdentity, AvatarProgress, PointTransaction, UserProfile } from '../types/elucchi';
import { RpgArtwork } from './RpgArtwork';

type LedgerFilter = 'all' | 'rewards' | 'purchases';

interface SettingsModalProps {
  isOpen: boolean;
  profile: UserProfile;
  avatar: AvatarIdentity;
  progress: AvatarProgress;
  recentTransactions: PointTransaction[];
  onSaveProfile: (updates: Partial<UserProfile>) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

function formatTxDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  profile,
  avatar,
  progress,
  recentTransactions,
  onSaveProfile,
  onResetProgress,
  onClose,
}) => {
  const [draftName, setDraftName] = useState(profile.name);
  const [nameSaved, setNameSaved] = useState(false);
  const [ledgerFilter, setLedgerFilter] = useState<LedgerFilter>('all');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const osReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const totalCompleted = useMemo(
    () =>
      new Set(
        Object.values(progress.completionRecords).map((r) => `${r.taskId}:${r.date}`),
      ).size,
    [progress.completionRecords],
  );

  const ownedFurnitureCount = getOwnedFurnitureIds(progress).length;

  const filteredTransactions = useMemo(() => {
    if (ledgerFilter === 'rewards') {
      return recentTransactions.filter((tx) => tx.type !== 'shop_purchase');
    }
    if (ledgerFilter === 'purchases') {
      return recentTransactions.filter((tx) => tx.type === 'shop_purchase');
    }
    return recentTransactions;
  }, [recentTransactions, ledgerFilter]);

  if (!isOpen) return null;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftName.trim() || 'Adventurer';
    setDraftName(cleaned);
    onSaveProfile({ name: cleaned });
    setNameSaved(true);
    window.setTimeout(() => setNameSaved(false), 1800);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={onClose}
    >
      <div className="modal-card settings-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 id="settings-modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <RpgArtwork name="settings" size={26} />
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

        {/* A. Profile */}
        <section className="settings-section" aria-label="Profile settings">
          <div className="card-kicker" style={{ marginBottom: 8 }}>
            <User size={13} />
            Profile
          </div>
          <form onSubmit={handleSaveName} className="settings-name-form">
            <div className="form-field" style={{ marginBottom: 8 }}>
              <label htmlFor="adventurer-name-input">Display Name</label>
              <input
                id="adventurer-name-input"
                className="parchment-input"
                type="text"
                maxLength={32}
                value={draftName}
                onChange={(e) => {
                  setDraftName(e.target.value);
                  setNameSaved(false);
                }}
                placeholder="Adventurer"
              />
            </div>

            <div className="settings-name-actions">
              {nameSaved && (
                <span className="settings-saved-pill" role="status">
                  <Check size={13} /> Saved
                </span>
              )}
              <button type="submit" className="wood-button wood-button-sm">
                Save Name
              </button>
            </div>
          </form>
        </section>

        {/* B. Appearance & Companion */}
        <section className="settings-section" aria-label="Appearance and companion">
          <div className="card-kicker" style={{ marginBottom: 8 }}>
            <RpgArtwork name="brandSymbol" size={20} />
            Appearance &amp; Companion
          </div>

          <div className="settings-companion-card">
            <div>
              <strong>{avatar.displayName}</strong>
              <span>
                {avatar.animal} · {avatar.rpgClass} · {avatar.personality}
              </span>
            </div>
            <span className="level-seal">Lv. {progress.levelPlaceholder}</span>
          </div>

          <label className="settings-toggle-row">
            <div>
              <span>Gentle animations &amp; companion motion</span>
              <small>
                {osReducedMotion
                  ? 'System reduced-motion is active on this device.'
                  : 'Controls celebration sparkles and companion movement.'}
              </small>
            </div>
            <input
              type="checkbox"
              checked={profile.gentleAnimationsEnabled}
              onChange={(e) =>
                onSaveProfile({ gentleAnimationsEnabled: e.target.checked })
              }
            />
          </label>
        </section>

        {/* C. Data & Progress + Transaction History */}
        <section className="settings-section" aria-label="Data and progress">
          <div className="card-kicker" style={{ marginBottom: 8 }}>
            <RpgArtwork name="points" size={20} />
            Data &amp; Progress
          </div>

          <div className="settings-summary-grid">
            <div className="settings-stat-mini">
              <span>Balance</span>
              <strong>{progress.pointsBalance} pts</strong>
            </div>
            <div className="settings-stat-mini">
              <span>Earned / Spent</span>
              <strong>
                {progress.totalPointsEarned} / {progress.pointsSpent}
              </strong>
            </div>
            <div className="settings-stat-mini">
              <span>
                <RpgArtwork name="streak" size={18} /> Streak / Best
              </span>
              <strong>
                {progress.currentStreak}d / {progress.bestStreak}d
              </strong>
            </div>
            <div className="settings-stat-mini">
              <span>
                <RpgArtwork name="achievementMedal" size={18} /> Quests / Decor
              </span>
              <strong>
                {totalCompleted} / {ownedFurnitureCount}
              </strong>
            </div>
          </div>

          <div className="settings-ledger-header">
            <div className="card-kicker">
              <RpgArtwork name="questScroll" size={20} />
              Transaction History ({filteredTransactions.length})
            </div>
            <div className="settings-ledger-tabs" role="tablist" aria-label="Filter transactions">
              <button
                type="button"
                role="tab"
                aria-selected={ledgerFilter === 'all'}
                className={ledgerFilter === 'all' ? 'active' : ''}
                onClick={() => setLedgerFilter('all')}
              >
                All
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={ledgerFilter === 'rewards'}
                className={ledgerFilter === 'rewards' ? 'active' : ''}
                onClick={() => setLedgerFilter('rewards')}
              >
                Rewards
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={ledgerFilter === 'purchases'}
                className={ledgerFilter === 'purchases' ? 'active' : ''}
                onClick={() => setLedgerFilter('purchases')}
              >
                Shop
              </button>
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <p className="settings-empty-note">
              No matching transactions recorded yet.
            </p>
          ) : (
            <div className="settings-ledger-scroll">
              {filteredTransactions.slice(0, 25).map((tx) => (
                <div key={tx.id} className="settings-ledger-row">
                  <div className="settings-ledger-desc">
                    <span>{tx.description}</span>
                    <small>{formatTxDate(tx.timestamp)}</small>
                  </div>
                  <strong
                    className={tx.amount >= 0 ? 'tx-positive' : 'tx-negative'}
                  >
                    {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} pts
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* D. Destructive Reset with Explicit Confirmation */}
        <section className="settings-danger-box" aria-label="Reset progress">
          <div className="settings-danger-title">
            <AlertTriangle size={15} />
            Reset Progress
          </div>
          <p className="settings-danger-copy">
            Erases your custom quests, completion history, earned points, streaks,
            owned furniture, and saved cottage layout. The app will return to companion selection with a clean start.
          </p>

          {!confirmResetOpen ? (
            <button
              type="button"
              className="settings-danger-btn"
              onClick={() => setConfirmResetOpen(true)}
            >
              <RotateCcw size={14} />
              Reset All Progress...
            </button>
          ) : (
            <div className="settings-danger-confirm" role="alert">
              <span>Are you sure? This cannot be undone.</span>
              <div className="settings-danger-actions">
                <button
                  type="button"
                  className="settings-cancel-btn"
                  onClick={() => setConfirmResetOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="settings-confirm-reset-btn"
                  onClick={() => {
                    onResetProgress();
                    setConfirmResetOpen(false);
                    onClose();
                  }}
                >
                  Yes, Reset Everything
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
