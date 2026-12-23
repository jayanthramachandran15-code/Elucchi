import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Move,
  Pencil,
  RotateCcw,
  RotateCw,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { CompanionEmotion } from '../companion/companionStates';
import {
  FURNITURE_CATEGORIES,
  getFurnitureById,
  ROOM_FURNITURE_CATALOG,
} from '../data/roomCatalog';
import {
  getEffectiveRoomPlacements,
  getOwnedFurnitureIds,
  isFurnitureOwned,
} from '../engine/roomEngine';
import {
  AvatarIdentity,
  AvatarProgress,
  FurnitureCategory,
  PlacedFurnitureItem,
  PlacementSurface,
} from '../types/elucchi';
import { FurniturePreviewIcon } from './FurnitureSprite';
import { RpgArtwork } from './RpgArtwork';
import { IsometricRoomCanvas, WorldSceneView } from './IsometricRoomCanvas';

export type RoomMode = 'view' | 'edit' | 'shop';

interface MyRoomScreenProps {
  initialMode?: RoomMode;
  avatar: AvatarIdentity;
  progress: AvatarProgress;
  emotion: CompanionEmotion;
  dialogueSeed: number;
  isSpeaking: boolean;
  gentleAnimationsEnabled: boolean;
  onTapCompanion: () => void;
  onPurchaseItem: (itemId: string) => {
    ok: boolean;
    message: string;
  };
  onSaveLayout: (placements: PlacedFurnitureItem[]) => void;
}

export const MyRoomScreen: React.FC<MyRoomScreenProps> = ({
  initialMode = 'view',
  avatar,
  progress,
  emotion,
  dialogueSeed,
  isSpeaking,
  gentleAnimationsEnabled,
  onTapCompanion,
  onPurchaseItem,
  onSaveLayout,
}) => {
  const [mode, setMode] = useState<RoomMode>(initialMode);
  const [sceneView, setSceneView] = useState<WorldSceneView>('outdoor');
  const [activeCategory, setActiveCategory] = useState<FurnitureCategory | 'all'>('all');
  const [buyingItemId, setBuyingItemId] = useState<string | null>(null);
  const [lastPurchasedId, setLastPurchasedId] = useState<string | null>(null);
  const [draftPlacements, setDraftPlacements] = useState<PlacedFurnitureItem[]>(() =>
    getEffectiveRoomPlacements(progress),
  );
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);
  const [placingItemId, setPlacingItemId] = useState<string | null>(null);
  const [isArrangeSheetCollapsed, setIsArrangeSheetCollapsed] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setFeedbackMsg(null);
  }, [initialMode]);

  useEffect(() => {
    if (mode !== 'edit') {
      setDraftPlacements(getEffectiveRoomPlacements(progress));
      setSelectedInstanceId(null);
      setPlacingItemId(null);
    }
  }, [progress, mode]);

  const savedPlacements = getEffectiveRoomPlacements(progress);
  const activePlacements = mode === 'edit' ? draftPlacements : savedPlacements;
  const ownedIds = getOwnedFurnitureIds(progress);

  const selectedPlaced =
    selectedInstanceId !== null
      ? draftPlacements.find((p) => p.instanceId === selectedInstanceId) ?? null
      : null;

  const pendingItem = placingItemId
    ? getFurnitureById(placingItemId) ?? null
    : selectedPlaced
      ? getFurnitureById(selectedPlaced.itemId) ?? null
      : null;

  const enterEditMode = () => {
    setDraftPlacements(savedPlacements);
    setSelectedInstanceId(null);
    setPlacingItemId(null);
    setFeedbackMsg(null);
    setIsArrangeSheetCollapsed(false);
    setSceneView('interior');
    setMode('edit');
  };

  const handleCancelEdit = () => {
    setDraftPlacements(savedPlacements);
    setSelectedInstanceId(null);
    setPlacingItemId(null);
    setIsArrangeSheetCollapsed(false);
    setMode('view');
  };

  const handleConfirmSave = () => {
    onSaveLayout(draftPlacements);
    setSelectedInstanceId(null);
    setPlacingItemId(null);
    setIsArrangeSheetCollapsed(false);
    setMode('view');
    setFeedbackMsg('Room arrangement saved!');
  };

  const handleSelectPlacedItem = (instanceId: string) => {
    setPlacingItemId(null);
    setSelectedInstanceId((prev) => (prev === instanceId ? null : instanceId));
  };

  const handleSelectSlot = (surface: PlacementSurface, col: number, row: number) => {
    if (selectedPlaced) {
      setDraftPlacements((prev) =>
        prev.map((p) =>
          p.instanceId === selectedPlaced.instanceId
            ? { ...p, surface, col, row }
            : p,
        ),
      );
      setSelectedInstanceId(null);
      return;
    }

    if (placingItemId) {
      const item = getFurnitureById(placingItemId);
      if (!item) return;
      const newPlaced: PlacedFurnitureItem = {
        instanceId: `placed-${Date.now()}-${item.id}`,
        itemId: item.id,
        surface,
        col,
        row,
      };
      setDraftPlacements((prev) => [...prev, newPlaced]);
      setPlacingItemId(null);
    }
  };

  const handleRemoveSelected = () => {
    if (!selectedPlaced) return;
    setDraftPlacements((prev) =>
      prev.filter((p) => p.instanceId !== selectedPlaced.instanceId),
    );
    setSelectedInstanceId(null);
  };

  const handleRotateSelected = () => {
    if (!selectedPlaced) return;
    setDraftPlacements((prev) =>
      prev.map((p) =>
        p.instanceId === selectedPlaced.instanceId
          ? { ...p, rotation: ((p.rotation ?? 0) + 90) % 360 }
          : p,
      ),
    );
  };

  const handleBuy = (itemId: string) => {
    if (buyingItemId) return;
    setBuyingItemId(itemId);
    const res = onPurchaseItem(itemId);
    setFeedbackMsg(res.message);
    if (res.ok) {
      setLastPurchasedId(itemId);
    }
    setBuyingItemId(null);
  };

  const categoryItems =
    activeCategory === 'all'
      ? ROOM_FURNITURE_CATALOG
      : ROOM_FURNITURE_CATALOG.filter((item) => item.category === activeCategory);

  // Owned items that are not currently placed in the draft (1 copy per owned item)
  const placedItemIdSet = new Set(draftPlacements.map((p) => p.itemId));
  const unplacedOwnedItems = ownedIds
    .filter((id) => !placedItemIdSet.has(id))
    .map((id) => getFurnitureById(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <section
      className={`room-screen world-room-screen ${mode === 'edit' ? 'is-arrange-mode' : mode === 'shop' ? 'is-panel-mode' : ''}`}
      aria-label={`${avatar.displayName}'s World`}
    >
      {/* Isometric Cottage Showcase */}
      <div className="parchment-card room-showcase-card world-showcase-card">
        <div className="room-header-row">
          <div>
            <div className="card-kicker">
              <Sparkles size={13} color="var(--forest-green)" />
              {avatar.environmentName}
            </div>
            <h1 className="room-title">
              {sceneView === 'interior'
                ? `${avatar.displayName}'s Cottage Interior`
                : `${avatar.displayName}'s Woodland Glade`}
            </h1>
          </div>

          <div className="room-mode-pills">
            <button
              type="button"
              className={`room-mode-btn ${mode === 'view' && sceneView === 'outdoor' ? 'active' : ''}`}
              onClick={() => {
                if (mode === 'edit') {
                  handleCancelEdit();
                } else {
                  setMode('view');
                }
                setSceneView('outdoor');
              }}
            >
              World
            </button>
            <button
              type="button"
              className={`room-mode-btn ${mode === 'view' && sceneView === 'interior' ? 'active' : ''}`}
              onClick={() => {
                if (mode === 'edit') {
                  handleCancelEdit();
                } else {
                  setMode('view');
                }
                setSceneView('interior');
              }}
            >
              Cottage
            </button>
            <button
              type="button"
              className={`room-mode-btn ${mode === 'edit' ? 'active' : ''}`}
              onClick={enterEditMode}
            >
              <Pencil size={13} /> Arrange
            </button>
            <button
              type="button"
              className={`room-mode-btn ${mode === 'shop' ? 'active' : ''}`}
              onClick={() => setMode('shop')}
            >
              <ShoppingBag size={13} /> Shop
            </button>
          </div>
        </div>

        <IsometricRoomCanvas
          sceneView={mode === 'edit' ? 'interior' : sceneView}
          avatar={avatar}
          emotion={emotion}
          dialogueSeed={dialogueSeed}
          isSpeaking={isSpeaking}
          gentleAnimationsEnabled={gentleAnimationsEnabled}
          placements={activePlacements}
          isEditing={mode === 'edit'}
          pendingItem={pendingItem}
          selectedInstanceId={selectedInstanceId}
          onSelectPlacedItem={handleSelectPlacedItem}
          onSelectSlot={handleSelectSlot}
          onTapCompanion={onTapCompanion}
          onEnterArrange={enterEditMode}
          onEnterCottage={() => {
            setMode('view');
            setSceneView('interior');
          }}
          onExitCottage={() => {
            if (mode === 'edit') {
              handleCancelEdit();
            } else {
              setMode('view');
            }
            setSceneView('outdoor');
          }}
        />

        {feedbackMsg && (
          <div className="room-feedback-banner" role="status">
            <span>{feedbackMsg}</span>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              {lastPurchasedId && mode === 'shop' && (
                <button
                  type="button"
                  className="shop-owned-btn"
                  onClick={() => {
                    const targetId = lastPurchasedId;
                    setLastPurchasedId(null);
                    enterEditMode();
                    if (!placedItemIdSet.has(targetId)) {
                      setPlacingItemId(targetId);
                    }
                  }}
                >
                  Place Now
                </button>
              )}
              <button
                type="button"
                className="room-feedback-close"
                onClick={() => {
                  setFeedbackMsg(null);
                  setLastPurchasedId(null);
                }}
                aria-label="Dismiss message"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Mode Controls */}
      {mode === 'edit' && (
        <div className={`parchment-card room-panel-card ${isArrangeSheetCollapsed ? 'is-collapsed' : ''}`} aria-label="Room arrangement controls">
          <div className="room-panel-head">
            <div>
              <h2 style={{ fontSize: '1.15rem' }}>Arrange Cottage</h2>
              <p className="room-panel-hint">
                {selectedPlaced
                  ? `Tap a highlighted tile to move "${getFurnitureById(selectedPlaced.itemId)?.name}", or remove it.`
                  : placingItemId
                    ? `Tap a highlighted tile in the room to place "${getFurnitureById(placingItemId)?.name}".`
                    : 'Tap any furniture in the room to move/remove it, or pick an owned item below.'}
              </p>
            </div>
            <button
              type="button"
              className="arrange-sheet-toggle"
              aria-label={isArrangeSheetCollapsed ? 'Expand arrangement controls' : 'Collapse arrangement controls'}
              aria-expanded={!isArrangeSheetCollapsed}
              onClick={() => setIsArrangeSheetCollapsed((collapsed) => !collapsed)}
            >
              {isArrangeSheetCollapsed ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
          </div>

          {selectedPlaced && (
            <div className="selected-item-actions">
              <span className="selected-item-label">
                <Move size={14} />
                {getFurnitureById(selectedPlaced.itemId)?.name}
              </span>
              <div className="selected-item-buttons">
                <button
                  type="button"
                  className="room-rotate-btn"
                  onClick={handleRotateSelected}
                  aria-label="Rotate selected furniture"
                >
                  <RotateCw size={14} /> Rotate
                </button>
                <button
                  type="button"
                  className="room-remove-btn"
                  onClick={handleRemoveSelected}
                >
                  <Trash2 size={14} /> Remove to Bag
                </button>
              </div>
            </div>
          )}

          <div className="room-bag-section">
            <div className="card-kicker" style={{ marginBottom: 8 }}>
              Owned Furniture Ready to Place ({unplacedOwnedItems.length})
            </div>

            {unplacedOwnedItems.length === 0 ? (
              <p className="room-panel-hint" style={{ margin: 0 }}>
                All owned items are placed in your cottage! Visit Shop to unlock more.
              </p>
            ) : (
              <div className="room-bag-scroll">
                {unplacedOwnedItems.map((item) => {
                  const isActive = placingItemId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`room-bag-chip ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedInstanceId(null);
                        setPlacingItemId(isActive ? null : item.id);
                      }}
                    >
                      <FurniturePreviewIcon itemId={item.id} size={46} />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="room-save-bar">
            <button
              type="button"
              className="icon-parchment-btn"
              style={{ width: 'auto', padding: '0 14px', gap: 6, display: 'inline-flex', fontSize: '0.84rem', fontWeight: 700 }}
              onClick={handleCancelEdit}
            >
              <RotateCcw size={14} /> Cancel
            </button>

            <button
              type="button"
              className="wood-button wood-button-sm"
              onClick={handleConfirmSave}
            >
              <Check size={15} /> Save Room
            </button>
          </div>
        </div>
      )}

      {/* Room Shop Mode */}
      {mode === 'shop' && (
        <div className="parchment-card room-panel-card" aria-label="Woodland Furniture Shop">
          <div className="room-shop-top">
            <div>
              <h2 className="room-shop-title"><RpgArtwork name="marketStall" size={32} /> Cottage Furniture Shop</h2>
              <p className="room-panel-hint" style={{ marginTop: 2 }}>
                Spend earned quest points to grow {avatar.displayName}&apos;s home
              </p>
            </div>

            <span className="shop-balance-chip">
              <RpgArtwork name="points" size={22} />
              {progress.pointsBalance} pts
            </span>
          </div>

          <div className="shop-tabs-scroll" role="tablist" aria-label="Furniture categories">
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              className={`shop-cat-tab ${activeCategory === 'all' ? 'active' : ''}`}
              onClick={() => setActiveCategory('all')}
            >
              All ({ROOM_FURNITURE_CATALOG.length})
            </button>
            {FURNITURE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                className={`shop-cat-tab ${activeCategory === cat.id ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="room-shop-grid">
            {categoryItems.map((item) => {
              const owned = isFurnitureOwned(progress, item.id);
              const canAfford = progress.pointsBalance >= item.price;
              const stateClass = owned
                ? 'is-owned'
                : canAfford
                  ? 'is-affordable'
                  : 'is-locked';

              return (
                <article key={item.id} className={`shop-item-card ${stateClass}`}>
                  <div className="shop-item-preview">
                    <FurniturePreviewIcon itemId={item.id} size={68} />
                  </div>

                  <div className="shop-item-body">
                    <div className="shop-item-name-row">
                      <div className="shop-item-name">{item.name}</div>
                      {owned && <span className="shop-state-tag owned">Owned</span>}
                      {!owned && !canAfford && (
                        <span className="shop-state-tag locked">Locked</span>
                      )}
                    </div>
                    <p className="shop-item-desc">{item.description}</p>

                    <div className="shop-item-footer">
                      <span className="shop-price-pill">
                        {item.price === 0 ? 'Starter' : `${item.price} pts`}
                      </span>

                      {owned ? (
                        <button
                          type="button"
                          className="shop-owned-btn"
                          onClick={() => {
                            enterEditMode();
                            if (!placedItemIdSet.has(item.id)) {
                              setPlacingItemId(item.id);
                            }
                          }}
                        >
                          <Check size={13} /> {placedItemIdSet.has(item.id) ? 'Placed · Move' : 'Place in Room'}
                        </button>
                      ) : canAfford ? (
                        <button
                          type="button"
                          disabled={buyingItemId !== null}
                          className="wood-button wood-button-sm"
                          onClick={() => handleBuy(item.id)}
                        >
                          {buyingItemId === item.id ? 'Buying...' : 'Buy'}
                        </button>
                      ) : (
                        <span className="shop-need-pts">
                          Need {item.price - progress.pointsBalance} more
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
