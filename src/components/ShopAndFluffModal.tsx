import React, { useState } from 'react';
import {
  GIFT_SHOP_ITEMS,
  JUKEBOX_TRACKS,
  MR_FLUFF_ACCESSORIES,
  MR_FLUFF_OUTFITS,
  MR_FLUFF_REMINDERS,
} from '../data/items';
import { useGame } from '../state/GameContext';
import type { CharacterId, SentGiftRecord } from '../types/game';
import { MrFluffCanvas } from './PixelPortrait';

export const ShopAndFluffModal: React.FC<{ initialTab?: 'gifts' | 'decor' | 'fluff' | 'jukebox' }> = ({
  initialTab = 'gifts',
}) => {
  const {
    state,
    closeModal,
    buyAndSendGift,
    buyRoomDecor,
    updateMrFluff,
    playTrack,
    openRandomEnvelope,
  } = useGame();

  const [tab, setTab] = useState<'gifts' | 'decor' | 'fluff' | 'jukebox'>(initialTab);
  const [selectedGift, setSelectedGift] = useState<string>('gift_cocoa');
  const [recipient, setRecipient] = useState<CharacterId | 'mr_fluff' | 'both'>('puru');
  const [message, setMessage] = useState('For the warmest New Year 2027!');
  const [delivery, setDelivery] = useState<SentGiftRecord['deliveryMoment']>('right_now');
  const [fluffNameInput, setFluffNameInput] = useState(state.mrFluff.name);

  const gifts = GIFT_SHOP_ITEMS.filter((i) => i.kind === 'gift');
  const decors = GIFT_SHOP_ITEMS.filter((i) => i.kind === 'decor');
  const reminder = MR_FLUFF_REMINDERS[state.mrFluff.lastReminderIndex % MR_FLUFF_REMINDERS.length];

  return (
    <div className="modal-backdrop">
      <div className="modal-panel wide" role="dialog" aria-label="Little Memory Shop & Mr. Fluff">
        <div className="modal-header">
          <h2>🎁 Little Memory Shop &amp; Friends</h2>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span className="badge badge-coin">🪙 {state.warmthCoins}</span>
            <button className="btn btn-sm btn-gold" onClick={openRandomEnvelope}>✉️ Surprise Envelope</button>
            <button className="btn btn-sm btn-ghost" onClick={closeModal}>✕</button>
          </div>
        </div>

        <div className="tabs-row">
          <button className={`tab-btn ${tab === 'gifts' ? 'active' : ''}`} onClick={() => setTab('gifts')}>Gift Shop</button>
          <button className={`tab-btn ${tab === 'decor' ? 'active' : ''}`} onClick={() => setTab('decor')}>Room Decor</button>
          <button className={`tab-btn ${tab === 'fluff' ? 'active' : ''}`} onClick={() => setTab('fluff')}>Mr. Fluff 🧸</button>
          <button className={`tab-btn ${tab === 'jukebox' ? 'active' : ''}`} onClick={() => setTab('jukebox')}>Jukebox ♪</button>
        </div>

        <div className="modal-body">
          {tab === 'gifts' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="grid-auto">
                {gifts.map((item) => (
                  <button
                    key={item.id}
                    className={`card ${selectedGift === item.id ? 'selected' : ''}`}
                    style={{ textAlign: 'left', cursor: 'pointer' }}
                    onClick={() => setSelectedGift(item.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <strong style={{ fontSize: '0.88rem' }}>{item.name}</strong>
                      <span className="badge badge-coin">{item.cost}🪙</span>
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>{item.description}</div>
                    {item.triggersSecret && <div style={{ fontSize: '0.7rem', color: 'var(--burgundy)', fontWeight: 800, marginTop: 4 }}>✨ Secret inside</div>}
                  </button>
                ))}
              </div>

              <div className="card" style={{ background: 'var(--parchment)' }}>
                <div className="grid-2" style={{ marginBottom: 10 }}>
                  <div>
                    <label className="pixel-label" style={{ fontSize: '0.68rem', display: 'block', marginBottom: 4 }}>Recipient</label>
                    <select value={recipient} onChange={(e) => setRecipient(e.target.value as any)} style={{ width: '100%', padding: 8, borderRadius: 6 }}>
                      <option value="puru">Puru (Pushkar)</option>
                      <option value="sansii">Sansii</option>
                      <option value="mr_fluff">{state.mrFluff.name}</option>
                      <option value="both">Both of us</option>
                    </select>
                  </div>
                  <div>
                    <label className="pixel-label" style={{ fontSize: '0.68rem', display: 'block', marginBottom: 4 }}>Delivery Moment</label>
                    <select value={delivery} onChange={(e) => setDelivery(e.target.value as any)} style={{ width: '100%', padding: 8, borderRadius: 6 }}>
                      <option value="right_now">Right Now</option>
                      <option value="cafe_visit">Next Cocoa Visit</option>
                      <option value="stargazing">Under the Stars</option>
                      <option value="new_year">New Year 2027 Midnight</option>
                    </select>
                  </div>
                </div>
                <label className="pixel-label" style={{ fontSize: '0.68rem', display: 'block', marginBottom: 4 }}>Gift Message</label>
                <input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  style={{ width: '100%', padding: 9, borderRadius: 6, border: '2px solid var(--cream-dim)', marginBottom: 10 }}
                />
                <button
                  className="btn btn-primary"
                  onClick={() => buyAndSendGift(selectedGift, recipient, message, delivery)}
                >
                  Buy &amp; Wrap Gift ({gifts.find((g) => g.id === selectedGift)?.cost ?? 0}🪙)
                </button>
              </div>
            </div>
          )}

          {tab === 'decor' && (
            <div className="grid-2">
              {decors.map((d) => {
                const inSansii = state.roomDecor.sansii_room.includes(d.id);
                const inPuru = state.roomDecor.puru_room.includes(d.id);
                return (
                  <div key={d.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <strong>{d.name}</strong>
                      <span className="badge badge-coin">{d.cost}🪙</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginTop: 0 }}>{d.description}</p>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button className="btn btn-sm btn-primary" disabled={inSansii} onClick={() => buyRoomDecor(d.id, 'sansii_room')}>
                        {inSansii ? '✓ In Sansii’s' : 'Place in Sansii’s'}
                      </button>
                      <button className="btn btn-sm btn-forest" disabled={inPuru} onClick={() => buyRoomDecor(d.id, 'puru_room')}>
                        {inPuru ? '✓ In Puru’s' : 'Place in Puru’s'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'fluff' && (
            <div className="grid-2">
              <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, background: '#153b44', color: '#f6efe2', borderColor: '#e6b85c' }}>
                <MrFluffCanvas outfit={state.mrFluff.outfit} accessory={state.mrFluff.accessory} size={136} />
                <h3 className="serif-title" style={{ margin: 0, color: '#f5d27e' }}>{state.mrFluff.name}</h3>
                <p style={{ margin: 0, fontSize: '0.84rem', textAlign: 'center', fontStyle: 'italic' }}>{reminder}</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-sm btn-gold"
                    onClick={() => updateMrFluff({ petCount: state.mrFluff.petCount + 1, lastReminderIndex: state.mrFluff.lastReminderIndex + 1 })}
                  >
                    New Reminder ({state.mrFluff.petCount} pets)
                  </button>
                </div>
              </div>

              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label className="pixel-label" style={{ fontSize: '0.68rem' }}>Rename Companion Teddy</label>
                  <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                    <input value={fluffNameInput} onChange={(e) => setFluffNameInput(e.target.value)} style={{ flex: 1, padding: 8, borderRadius: 6, border: '2px solid var(--cream-dim)' }} />
                    <button className="btn btn-sm btn-primary" onClick={() => updateMrFluff({ name: fluffNameInput.trim() || 'Mr. Fluff' })}>Save</button>
                  </div>
                </div>
                <div>
                  <div className="pixel-label" style={{ fontSize: '0.68rem', marginBottom: 6 }}>Teddy Outfit</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {MR_FLUFF_OUTFITS.map((o) => (
                      <button
                        key={o.id}
                        className={`btn btn-sm ${state.mrFluff.outfit === o.id ? 'btn-gold' : ''}`}
                        onClick={() => updateMrFluff({ outfit: o.id }, state.mrFluff.outfit === o.id ? 0 : o.cost)}
                      >
                        {o.label} {o.cost > 0 ? `(${o.cost}🪙)` : ''}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="pixel-label" style={{ fontSize: '0.68rem', marginBottom: 6 }}>Teddy Accessory</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {MR_FLUFF_ACCESSORIES.map((a) => (
                      <button
                        key={a.id}
                        className={`btn btn-sm ${state.mrFluff.accessory === a.id ? 'btn-gold' : ''}`}
                        onClick={() => updateMrFluff({ accessory: a.id }, state.mrFluff.accessory === a.id ? 0 : a.cost)}
                      >
                        {a.label} {a.cost > 0 ? `(${a.cost}🪙)` : ''}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'jukebox' && (
            <div className="grid-2">
              {JUKEBOX_TRACKS.map((t) => {
                const unlocked = state.unlockedTracks.includes(t.id);
                const playing = state.currentTrack === t.id;
                return (
                  <div key={t.id} className={`card ${playing ? 'selected' : ''}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div>
                      <strong>{t.title}</strong>
                      <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>{t.mood}</div>
                    </div>
                    <button
                      className={`btn btn-sm ${playing ? 'btn-gold' : unlocked ? 'btn-forest' : 'btn-primary'}`}
                      onClick={() => playTrack(t.id, unlocked ? 0 : t.cost)}
                    >
                      {playing ? '♪ Playing' : unlocked ? 'Play' : `Unlock ${t.cost}🪙`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
