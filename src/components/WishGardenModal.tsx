import React from 'react';
import { WISHING_TREE_WISHES } from '../data/items';
import { MEMORIES } from '../data/memories';
import { canUnlockSecretEnding } from '../engine/storyEngine';
import { useGame } from '../state/GameContext';
import type { EndingSceneId } from '../types/game';

const FINAL_SCENES: { id: EndingSceneId; label: string }[] = [
  { id: 'under_tree', label: 'Under the Wishing Tree' },
  { id: 'hill_snowfall', label: 'Snowfall from Stargazing Hill' },
  { id: 'scrapbook', label: 'By the Fireplace with the Scrapbook' },
  { id: 'mystery_gift', label: 'Opening the Mystery Gift' },
  { id: 'village_walk', label: 'One Last Walk Through Everfrost' },
];

export const WishGardenModal: React.FC = () => {
  const {
    state,
    closeModal,
    addWish,
    hangOrnament,
    setEndingScene,
    finishGameWithEnding,
  } = useGame();

  const secretReady = canUnlockSecretEnding(state);
  const ornamentOptions = MEMORIES.filter((m) => state.unlockedMemories.includes(m.id)).slice(0, 8);

  return (
    <div className="modal-backdrop">
      <div className="modal-panel wide" role="dialog" aria-label="Winter Wish Garden">
        <div className="modal-header">
          <h2>🎄 Chapter 7 — The Winter Wish Garden</h2>
          <button className="btn btn-sm btn-ghost" onClick={closeModal}>✕</button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {secretReady && (
            <div className="card" style={{ background: 'linear-gradient(90deg,#153b44,#1f4436)', color: '#f5d27e', borderColor: '#f5d27e' }}>
              <strong>✨ Hidden Ending Unlocked: The Winter We Made!</strong> You found the Secret Attic and kept precious memories alive.
            </div>
          )}

          {/* Hang Ornaments */}
          <div className="card">
            <h3 className="serif-title" style={{ marginTop: 0 }}>1. Hang Memory Ornaments on the Tree ({state.hungOrnaments.length} hung)</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {ornamentOptions.map((m) => {
                const hung = state.hungOrnaments.includes(m.id);
                return (
                  <button
                    key={m.id}
                    className={`btn btn-sm ${hung ? 'btn-gold' : ''}`}
                    onClick={() => hangOrnament(m.id)}
                  >
                    {hung ? '🌟' : '○'} {m.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Wishes for 2027 */}
          <div className="card">
            <h3 className="serif-title" style={{ marginTop: 0 }}>2. Make Wishes for Puru in 2027 ({state.wishes.length} chosen)</h3>
            <div className="grid-2">
              {WISHING_TREE_WISHES.map((w) => {
                const chosen = state.wishes.includes(w.label);
                return (
                  <button
                    key={w.id}
                    className={`btn btn-sm ${chosen ? 'btn-forest' : ''}`}
                    style={{ textAlign: 'left', justifyContent: 'flex-start', whiteSpace: 'normal', padding: '8px 10px' }}
                    onClick={() => addWish(w.label)}
                  >
                    <span>{chosen ? '🏮' : '✨'}</span>
                    <span><strong>{w.label}</strong> — <span style={{ fontWeight: 400 }}>{w.note}</span></span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Choose Final Scene */}
          <div className="card">
            <h3 className="serif-title" style={{ marginTop: 0 }}>3. Pick Your Final Scene</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {FINAL_SCENES.map((s) => (
                <button
                  key={s.id}
                  className={`btn btn-sm ${state.chosenEndingScene === s.id ? 'btn-primary' : ''}`}
                  onClick={() => setEndingScene(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            Tip: Discover the Secret Attic inside the Memory Shop for the hidden ending!
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            {secretReady && (
              <button className="btn btn-gold" onClick={() => finishGameWithEnding('winter_we_made')}>
                Open Hidden Ending ✨
              </button>
            )}
            <button id="btn-open-new-year-letter" className="btn btn-primary" onClick={() => finishGameWithEnding()}>
              Light the Lanterns &amp; Read Letter →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
