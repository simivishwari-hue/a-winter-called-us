import React from 'react';
import { CHAPTERS } from '../data/chapters';
import { LOCATIONS } from '../data/locations';
import { useGame } from '../state/GameContext';

export const HUD: React.FC = () => {
  const {
    state,
    switchCharacter,
    openModal,
    setMenuTab,
    startChapter,
    updateSettings,
  } = useGame();

  const loc = LOCATIONS[state.currentLocation];
  const ch = CHAPTERS[state.currentChapter];

  const openMenu = (tab: string) => {
    setMenuTab(tab);
    openModal('menu');
  };

  return (
    <>
      <div className="hud-bar">
        <div className="hud-group">
          <button
            id="btn-hud-map"
            className="hud-pill"
            onClick={() => openMenu('map')}
            style={{ cursor: 'pointer' }}
            title="Open World Map"
          >
            <span>📍</span>
            <span>{loc.name}</span>
          </button>
          <span className="hud-pill" title="Warmth Coins">
            🪙 <strong>{state.warmthCoins}</strong>
          </span>
          <span className="hud-pill hide-mobile" title="Friendship Bond">
            <span className="hide-mobile">✨ Bond</span> <strong>{state.friendshipBond}</strong>
          </span>
        </div>

        <div className="hud-group">
          <button
            id="btn-switch-char"
            className="hud-icon-btn"
            onClick={() => switchCharacter(state.activeCharacter === 'sansii' ? 'puru' : 'sansii')}
            title="Switch Character"
          >
            {state.activeCharacter === 'sansii' ? '🧣' : '🌲'}
            <span className="label-text">{state.activeCharacter === 'sansii' ? 'Sansii' : 'Puru'}</span>
          </button>
          <button id="btn-hud-customise" className="hud-icon-btn" onClick={() => openModal('customise')} title="Wardrobe">
            🎨 <span className="label-text">Look</span>
          </button>
          <button id="btn-hud-museum" className="hud-icon-btn" onClick={() => openModal('museum')} title="Memory Museum">
            📸 <span className="label-text">Museum</span>
          </button>
          <button id="btn-hud-shop" className="hud-icon-btn" onClick={() => openModal('shop')} title="Gift Shop & Fluff">
            🎁 <span className="label-text">Shop</span>
          </button>
          <button id="btn-hud-menu" className="hud-icon-btn" onClick={() => openMenu('map')} title="Journal & Menu">
            ☰ <span className="label-text">Menu</span>
          </button>
          <button
            id="btn-hud-mute"
            className="hud-icon-btn"
            onClick={() => updateSettings({ muted: !state.settings.muted })}
            title="Toggle Audio"
          >
            {state.settings.muted ? '🔇' : '♪'}
          </button>
        </div>
      </div>

      {/* Quick Chapter Launcher Chip */}
      <button
        id="btn-chapter-chip"
        className="chapter-chip"
        onClick={() => startChapter(ch.id)}
        title={`Play Chapter ${ch.id}: ${ch.title}`}
      >
        <span>📖</span>
        <span>Ch.{ch.id}: {ch.title}</span>
      </button>
    </>
  );
};
