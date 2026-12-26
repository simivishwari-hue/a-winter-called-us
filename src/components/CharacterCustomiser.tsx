import React, { useEffect, useRef, useState } from 'react';
import {
  ACCESSORY_OPTIONS,
  CHARACTERS,
  HAIR_COLORS,
  HAIR_STYLES,
  OUTFIT_OPTIONS,
  SCARF_COLORS,
  SKIN_TONES,
} from '../data/characters';
import { drawCharacterSprite } from '../engine/pixelArt';
import { useGame } from '../state/GameContext';
import type { CharacterId } from '../types/game';
import { PixelPortrait } from './PixelPortrait';

export const CharacterCustomiser: React.FC = () => {
  const { state, switchCharacter, updateAppearance, closeModal, travelTo } = useGame();
  const [editing, setEditing] = useState<CharacterId>(state.activeCharacter);
  const spriteRef = useRef<HTMLCanvasElement>(null);
  const appearance = state.appearances[editing];
  const profile = CHARACTERS[editing];

  useEffect(() => {
    const c = spriteRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    let frame = 0;
    const id = window.setInterval(() => {
      frame = (frame + 1) % 3;
      ctx.clearRect(0, 0, c.width, c.height);
      drawCharacterSprite(ctx, appearance, { scale: 4, frame });
    }, 420);
    ctx.clearRect(0, 0, c.width, c.height);
    drawCharacterSprite(ctx, appearance, { scale: 4, frame: 0 });
    return () => clearInterval(id);
  }, [appearance]);

  const handlePlayAs = () => {
    switchCharacter(editing);
    closeModal();
    if (!state.flags['initial_room_entered']) {
      travelTo(profile.homeLocation);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-panel wide" role="dialog" aria-label="Character Customiser">
        <div className="modal-header">
          <h2>✨ Characters &amp; Wardrobe</h2>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span className="badge badge-coin">🪙 {state.warmthCoins}</span>
            <button className="btn btn-sm btn-ghost" onClick={closeModal}>✕</button>
          </div>
        </div>

        <div className="modal-body">
          {/* Switcher */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
            {(['sansii', 'puru'] as CharacterId[]).map((cid) => (
              <button
                key={cid}
                id={`btn-select-${cid}`}
                className={`btn ${editing === cid ? 'btn-primary' : ''}`}
                onClick={() => setEditing(cid)}
              >
                {cid === 'sansii' ? '🧣 Sansii' : '🌲 Puru (Pushkar)'}
                {state.activeCharacter === cid ? ' • Active' : ''}
              </button>
            ))}
          </div>

          <div className="grid-2">
            {/* Live Preview */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, background: 'linear-gradient(180deg,#153b44,#1f4436)', color: '#f6efe2', borderColor: '#e6b85c' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <PixelPortrait appearance={appearance} emotion="happy" size={74} />
                <canvas ref={spriteRef} width={96} height={128} className="pixelated" style={{ width: 96, height: 128 }} />
              </div>
              <div style={{ textAlign: 'center' }}>
                <h3 className="serif-title" style={{ margin: 0, color: '#f5d27e' }}>{profile.fullName}</h3>
                <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>{profile.subtitle}</div>
                <p style={{ fontSize: '0.82rem', margin: '8px 0 4px', opacity: 0.85 }}>{profile.personality}</p>
                <div style={{ fontSize: '0.75rem', color: '#f5d27e' }}>Favourite drink: {profile.favoriteDrink}</div>
              </div>
            </div>

            {/* Options */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <div className="pixel-label" style={{ fontSize: '0.7rem', marginBottom: 6 }}>Outfit</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {OUTFIT_OPTIONS.map((o) => {
                    const owned = o.cost === 0 || state.unlockedCosmetics.includes(o.id);
                    return (
                      <button
                        key={o.id}
                        className={`btn btn-sm ${appearance.outfitId === o.id ? 'btn-gold' : ''}`}
                        onClick={() => updateAppearance(editing, { outfitId: o.id }, owned ? 0 : o.cost, o.id)}
                      >
                        <span style={{ width: 10, height: 10, borderRadius: 2, background: o.color, display: 'inline-block', border: '1px solid #000' }} />
                        {o.label} {!owned ? `(${o.cost}🪙)` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="pixel-label" style={{ fontSize: '0.7rem', marginBottom: 6 }}>Hair Style</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {HAIR_STYLES.map((h) => {
                    const owned = h.cost === 0 || state.unlockedCosmetics.includes(h.id);
                    return (
                      <button
                        key={h.id}
                        className={`btn btn-sm ${appearance.hairStyle === Number(h.id) ? 'btn-gold' : ''}`}
                        onClick={() => updateAppearance(editing, { hairStyle: Number(h.id) }, owned ? 0 : h.cost, h.id)}
                      >
                        {h.label} {!owned ? `(${h.cost}🪙)` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid-2">
                <div>
                  <div className="pixel-label" style={{ fontSize: '0.7rem', marginBottom: 6 }}>Hair Color</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {HAIR_COLORS.map((c) => (
                      <button
                        key={c.id}
                        title={c.label}
                        onClick={() => updateAppearance(editing, { hairColor: c.id })}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 6,
                          background: c.id,
                          border: appearance.hairColor === c.id ? '3px solid #e6b85c' : '2px solid #241918',
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <div className="pixel-label" style={{ fontSize: '0.7rem', marginBottom: 6 }}>Scarf Color</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {SCARF_COLORS.map((c) => (
                      <button
                        key={c.id}
                        title={c.label}
                        onClick={() => updateAppearance(editing, { scarfColor: c.id })}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 6,
                          background: c.id,
                          border: appearance.scarfColor === c.id ? '3px solid #6e2433' : '2px solid #241918',
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div className="pixel-label" style={{ fontSize: '0.7rem', marginBottom: 6 }}>Skin Tone</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {SKIN_TONES.map((c) => (
                    <button
                      key={c.id}
                      title={c.label}
                      onClick={() => updateAppearance(editing, { skinTone: c.id })}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: c.id,
                        border: appearance.skinTone === c.id ? '3px solid #6e2433' : '2px solid #241918',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="pixel-label" style={{ fontSize: '0.7rem', marginBottom: 6 }}>Accessories</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {ACCESSORY_OPTIONS.map((a) => {
                    const owned = a.cost === 0 || state.unlockedCosmetics.includes(a.id);
                    return (
                      <button
                        key={a.id}
                        className={`btn btn-sm ${appearance.accessoryId === a.id ? 'btn-gold' : ''}`}
                        onClick={() => updateAppearance(editing, { accessoryId: a.id }, owned ? 0 : a.cost, a.id)}
                      >
                        {a.label} {!owned ? `(${a.cost}🪙)` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            Tip: You can switch between Sansii and Puru anytime from the top bar.
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn" onClick={() => { travelTo('sansii_room'); }}>Sansii’s Room</button>
            <button className="btn btn-forest" onClick={() => { travelTo('puru_room'); }}>Puru’s Room</button>
            <button id="btn-customise-play" className="btn btn-primary" onClick={handlePlayAs}>
              Play as {profile.name} →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
