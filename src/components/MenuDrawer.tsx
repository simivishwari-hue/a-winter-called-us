import React, { useRef } from 'react';
import { ACHIEVEMENTS } from '../data/achievements';
import { CHAPTER_LIST } from '../data/chapters';
import { GIFT_SHOP_ITEMS } from '../data/items';
import { LOCATION_LIST, LOCATIONS } from '../data/locations';
import { QUESTS } from '../data/quests';
import { exportSaveJson, listSlots } from '../engine/saveSystem';
import { useGame } from '../state/GameContext';
import type { TimeOfDay, WeatherType } from '../types/game';

const TABS = [
  { id: 'map', label: 'Map & Chapters' },
  { id: 'quests', label: 'Quests' },
  { id: 'decisions', label: 'Decisions' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'gifts', label: 'Inventory & Gifts' },
  { id: 'notifs', label: 'Inbox' },
  { id: 'saves', label: 'Save / Load' },
  { id: 'settings', label: 'Settings' },
];

export const MenuDrawer: React.FC = () => {
  const {
    state,
    menuTab,
    setMenuTab,
    closeModal,
    travelTo,
    startChapter,
    updateSettings,
    saveManualSlot,
    loadManualSlot,
    importSave,
    resetGame,
    openModal,
    pushToast,
  } = useGame();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const slots = listSlots();

  const handleExport = () => {
    const json = exportSaveJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `everfrost-save-ch${state.currentChapter}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Exported Save', 'JSON file downloaded safely.');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importSave(String(reader.result));
      } catch (err) {
        pushToast('Import Failed', (err as Error).message);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-panel wide" role="dialog" aria-label="Everfrost Journal Menu">
        <div className="modal-header">
          <h2>📖 Everfrost Journal &amp; World Map</h2>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span className="badge badge-coin">🪙 {state.warmthCoins}</span>
            <button className="btn btn-sm btn-ghost" onClick={closeModal}>✕</button>
          </div>
        </div>

        <div className="tabs-row">
          {TABS.map((t) => (
            <button key={t.id} className={`tab-btn ${menuTab === t.id ? 'active' : ''}`} onClick={() => setMenuTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="modal-body">
          {menuTab === 'map' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="world-map-board">
                {LOCATION_LIST.map((loc) => {
                  const locked = Boolean(loc.requiresFlag && !state.flags[loc.requiresFlag]);
                  return (
                    <button
                      key={loc.id}
                      className={`map-node ${state.currentLocation === loc.id ? 'current' : ''} ${locked ? 'locked' : ''}`}
                      style={{ left: `${loc.mapX}%`, top: `${loc.mapY}%` }}
                      onClick={() => {
                        if (locked) {
                          pushToast('Secret Location', 'Push the tall burgundy bookshelf in the Little Memory Shop!');
                        } else {
                          travelTo(loc.id);
                        }
                      }}
                    >
                      {locked ? '🔒 ' : ''}{loc.name}
                    </button>
                  );
                })}
              </div>

              <div>
                <h3 className="serif-title" style={{ margin: '4px 0 8px' }}>Chapters (Jump or Replay Anytime)</h3>
                <div className="grid-2">
                  {CHAPTER_LIST.map((ch) => {
                    const done = state.completedChapters.includes(ch.id);
                    return (
                      <div key={ch.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                        <div>
                          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                            <strong style={{ fontSize: '0.9rem' }}>Ch.{ch.id}: {ch.title}</strong>
                            {done && <span className="badge badge-forest">Done</span>}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>{ch.subtitle}</div>
                        </div>
                        <button className="btn btn-sm btn-primary" onClick={() => startChapter(ch.id)}>
                          {done ? 'Replay' : 'Play'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {menuTab === 'quests' && (
            <div className="grid-2">
              {QUESTS.map((q) => {
                const done = state.completedQuests.includes(q.id);
                return (
                  <div key={q.id} className="card" style={{ opacity: done ? 0.72 : 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                      <strong>{done ? '✓ ' : ''}{q.title}</strong>
                      <span className={`badge ${q.kind === 'hidden' ? 'badge-burgundy' : q.kind === 'side' ? 'badge-story' : 'badge-forest'}`}>{q.kind}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', margin: '6px 0' }}>{q.description}</p>
                    <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>Hint: {q.hint} • +{q.rewardCoins}🪙</div>
                  </div>
                );
              })}
            </div>
          )}

          {menuTab === 'decisions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="card" style={{ background: 'var(--parchment)' }}>
                <strong>Friendship Bond: {state.friendshipBond}/100</strong>
                <div className="meter-bar" style={{ marginTop: 6 }}><div className="meter-fill" style={{ width: `${state.friendshipBond}%` }} /></div>
                <div style={{ fontSize: '0.78rem', marginTop: 8 }}>Awkwardness Meter (Ch.3): {state.awkwardness}%</div>
                <div className="meter-bar" style={{ marginTop: 4 }}><div className="meter-fill awkward" style={{ width: `${state.awkwardness}%` }} /></div>
              </div>

              {state.decisions.length === 0 ? (
                <p style={{ color: 'var(--ink-muted)' }}>Make story choices in any chapter and they’ll be remembered right here!</p>
              ) : (
                state.decisions.map((d) => (
                  <div key={d.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <strong>Ch.{d.chapter} • {d.topic}</strong>
                      <span className="badge badge-story">{d.character}</span>
                    </div>
                    <div style={{ fontWeight: 700, margin: '4px 0', color: 'var(--burgundy)' }}>{d.choiceLabel}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>{d.impact}</div>
                  </div>
                ))
              )}
            </div>
          )}

          {menuTab === 'achievements' && (
            <div className="grid-2">
              {ACHIEVEMENTS.map((a) => {
                const got = state.unlockedAchievements.includes(a.id);
                return (
                  <div key={a.id} className="card" style={{ opacity: got ? 1 : 0.58 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong>{got ? '🏆 ' : '🔒 '}{a.hidden && !got ? 'Hidden Achievement' : a.title}</strong>
                      <span className="badge badge-coin">+{a.rewardCoins}🪙</span>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', margin: '6px 0 0' }}>
                      {a.hidden && !got ? 'Keep exploring secrets around Everfrost!' : a.description}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {menuTab === 'gifts' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn btn-sm btn-primary" onClick={() => openModal('shop')}>Open Gift Shop</button>
                <button className="btn btn-sm btn-forest" onClick={() => openModal('fluff')}>Visit Mr. Fluff</button>
              </div>
              <div className="card">
                <h3 className="serif-title" style={{ marginTop: 0 }}>Inventory ({state.inventory.length})</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {state.inventory.map((id) => {
                    const item = GIFT_SHOP_ITEMS.find((i) => i.id === id);
                    return <span key={id} className="badge badge-forest">{item?.name ?? id}</span>;
                  })}
                </div>
              </div>
              <div className="card">
                <h3 className="serif-title" style={{ marginTop: 0 }}>Gifts Sent ({state.sentGifts.length})</h3>
                {state.sentGifts.length === 0 ? (
                  <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>No gifts wrapped yet — visit the Gift Shop to send a keepsake!</p>
                ) : (
                  state.sentGifts.map((g) => {
                    const item = GIFT_SHOP_ITEMS.find((i) => i.id === g.itemId);
                    return (
                      <div key={g.id} style={{ borderBottom: '1px solid var(--cream-dim)', padding: '6px 0', fontSize: '0.84rem' }}>
                        <strong>{item?.name ?? g.itemId}</strong> → {g.to} <span className="badge badge-real">{g.deliveryMoment.replace('_', ' ')}</span>
                        <div style={{ color: 'var(--ink-muted)', fontStyle: 'italic' }}>"{g.message}"</div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {menuTab === 'notifs' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {state.notifications.map((n) => (
                <div key={n.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>{n.title}</strong>
                    <span className="badge badge-story">{n.kind}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginTop: 3 }}>{n.body}</div>
                </div>
              ))}
            </div>
          )}

          {menuTab === 'saves' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="grid-3">
                {slots.map(({ slot, data }) => (
                  <div key={slot} className="card">
                    <strong>Slot {slot}</strong>
                    <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', minHeight: 34 }}>
                      {data ? `${LOCATIONS[data.currentLocation].name} • Ch.${data.currentChapter} • ${data.warmthCoins}🪙` : 'Empty slot'}
                    </p>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-sm btn-primary" onClick={() => saveManualSlot(slot)}>Save</button>
                      <button className="btn btn-sm" disabled={!data} onClick={() => loadManualSlot(slot)}>Load</button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                <button className="btn btn-sm btn-forest" onClick={handleExport}>Export JSON Backup</button>
                <button className="btn btn-sm btn-gold" onClick={() => fileInputRef.current?.click()}>Import JSON Save</button>
                <input ref={fileInputRef} type="file" accept="application/json" style={{ display: 'none' }} onChange={handleImport} />
                <button className="btn btn-sm" style={{ marginLeft: 'auto', color: '#8d3345' }} onClick={() => { if (confirm('Reset all Everfrost progress?')) resetGame(); }}>
                  Reset Save
                </button>
              </div>
            </div>
          )}

          {menuTab === 'settings' && (
            <div className="grid-2">
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label>
                  <strong style={{ fontSize: '0.84rem' }}>Music Volume: {Math.round(state.settings.musicVolume * 100)}%</strong>
                  <input type="range" min={0} max={1} step={0.05} value={state.settings.musicVolume} onChange={(e) => updateSettings({ musicVolume: Number(e.target.value) })} style={{ width: '100%' }} />
                </label>
                <label>
                  <strong style={{ fontSize: '0.84rem' }}>SFX Volume: {Math.round(state.settings.sfxVolume * 100)}%</strong>
                  <input type="range" min={0} max={1} step={0.05} value={state.settings.sfxVolume} onChange={(e) => updateSettings({ sfxVolume: Number(e.target.value) })} style={{ width: '100%' }} />
                </label>
                <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input type="checkbox" checked={state.settings.muted} onChange={(e) => updateSettings({ muted: e.target.checked })} />
                  Mute all audio
                </label>
                <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input type="checkbox" checked={state.settings.reducedMotion} onChange={(e) => updateSettings({ reducedMotion: e.target.checked })} />
                  Reduced motion
                </label>
              </div>

              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label>
                  <strong style={{ fontSize: '0.82rem', display: 'block', marginBottom: 4 }}>Weather</strong>
                  <select value={state.settings.weatherOverride} onChange={(e) => updateSettings({ weatherOverride: e.target.value as WeatherType | 'auto' })} style={{ width: '100%', padding: 7, borderRadius: 6 }}>
                    <option value="auto">Auto (per location)</option>
                    <option value="snowy">Snowy</option>
                    <option value="starry">Starry</option>
                    <option value="cloudy">Cloudy</option>
                    <option value="clear">Clear</option>
                  </select>
                </label>
                <label>
                  <strong style={{ fontSize: '0.82rem', display: 'block', marginBottom: 4 }}>Time of Day</strong>
                  <select value={state.settings.timeOverride} onChange={(e) => updateSettings({ timeOverride: e.target.value as TimeOfDay | 'auto' })} style={{ width: '100%', padding: 7, borderRadius: 6 }}>
                    <option value="auto">Auto (per location)</option>
                    <option value="dawn">Dawn</option>
                    <option value="day">Day</option>
                    <option value="golden">Golden Hour</option>
                    <option value="twilight">Twilight</option>
                    <option value="night">Night</option>
                  </select>
                </label>
                <label>
                  <strong style={{ fontSize: '0.82rem', display: 'block', marginBottom: 4 }}>Touch Controls</strong>
                  <select value={state.settings.touchControls} onChange={(e) => updateSettings({ touchControls: e.target.value as 'auto' | 'on' | 'off' })} style={{ width: '100%', padding: 7, borderRadius: 6 }}>
                    <option value="auto">Auto (phone/tablet)</option>
                    <option value="on">Always On</option>
                    <option value="off">Off</option>
                  </select>
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
