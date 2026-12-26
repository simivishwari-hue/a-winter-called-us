import React, { useState } from 'react';
import { audioEngine } from '../engine/audio';
import { useGame } from '../state/GameContext';
import type { LocationId } from '../types/game';

const DESTINATIONS: { id: LocationId; label: string; vibe: string }[] = [
  { id: 'mountain_viewpoint', label: 'Mountain Viewpoint', vibe: 'Golden clouds above Everfrost' },
  { id: 'lakeside_cabin', label: 'Lakeside Cabin', vibe: 'Frozen lake & crackling fireplace' },
  { id: 'stargazing_hill', label: 'Stargazing Hill', vibe: 'Constellations & brass telescope' },
  { id: 'arcade', label: 'Everfrost Arcade', vibe: 'Rematch time!' },
];

const CAR_DECOR = ['Pine Air Freshener', 'Tiny Gold Fairy Lights', 'Mini Mr. Fluff on Dash', 'Postcard Garland'];
const SNACKS = ['Spiced Kettle Chips', 'Cinnamon Buns', 'Thermos Hot Cocoa', 'Salted Pretzels'];
const MOODS = ['Silly Road-Trip Chaos', 'Cozy Midnight Chill', 'Deep 2027 Chats', 'Zero-Map Detours'];
const RANDOM_EVENTS = [
  'A sleepy reindeer trotted politely across the lantern-lit crossing. Both of you waved.',
  'The playlist shuffled straight into the dramatic chipmunk remix by accident. Immediate laughter.',
  'Found a tiny roadside lookout where every house in Everfrost looked like golden dominoes.',
  'Debated whether hot cocoa counts as soup for six straight miles. No verdict reached.',
];

export const DriveModal: React.FC = () => {
  const { closeModal, travelTo, addCoins, unlockMemory, unlockAchievement, setFlag, playTrack } = useGame();
  const [dest, setDest] = useState<LocationId>('mountain_viewpoint');
  const [decor, setDecor] = useState(CAR_DECOR[1]);
  const [snack, setSnack] = useState(SNACKS[2]);
  const [mood, setMood] = useState(MOODS[1]);
  const [seat, setSeat] = useState('Sansii drives • Puru controls DJ');
  const [driving, setDriving] = useState(false);
  const [eventLog, setEventLog] = useState<string[]>([]);

  const startDrive = () => {
    setDriving(true);
    playTrack('highway_breeze');
    audioEngine.playSfx('ping');
    const pick = RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)];
    setEventLog([
      `Packed ${snack} and hung ${decor}. Seat plan: ${seat}.`,
      `Mood set to "${mood}".`,
      pick,
    ]);
    setFlag('ch4_done', true);
    unlockMemory('mem_highway_playlist');
    unlockAchievement('day_we_forgot_time');
    addCoins(20, 'Everfrost Long Drive');
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-panel" role="dialog" aria-label="Long Drive Adventure">
        <div className="modal-header">
          <h2>🚗 Pinewood Highway — Long Drive</h2>
          <button className="btn btn-sm btn-ghost" onClick={closeModal}>✕</button>
        </div>

        <div className="modal-body">
          {!driving ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <div className="pixel-label" style={{ fontSize: '0.7rem', marginBottom: 6 }}>Destination</div>
                <div className="grid-2">
                  {DESTINATIONS.map((d) => (
                    <button key={d.id} className={`card ${dest === d.id ? 'selected' : ''}`} style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => setDest(d.id)}>
                      <strong>{d.label}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{d.vibe}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid-2">
                <div>
                  <div className="pixel-label" style={{ fontSize: '0.7rem', marginBottom: 6 }}>Car Decor</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {CAR_DECOR.map((c) => (
                      <button key={c} className={`btn btn-sm ${decor === c ? 'btn-gold' : ''}`} onClick={() => setDecor(c)}>{c}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="pixel-label" style={{ fontSize: '0.7rem', marginBottom: 6 }}>Dashboard Snacks</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {SNACKS.map((s) => (
                      <button key={s} className={`btn btn-sm ${snack === s ? 'btn-gold' : ''}`} onClick={() => setSnack(s)}>{s}</button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="grid-2">
                <div>
                  <div className="pixel-label" style={{ fontSize: '0.7rem', marginBottom: 6 }}>Playlist Mood</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {MOODS.map((m) => (
                      <button key={m} className={`btn btn-sm ${mood === m ? 'btn-gold' : ''}`} onClick={() => setMood(m)}>{m}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="pixel-label" style={{ fontSize: '0.7rem', marginBottom: 6 }}>Seats</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {['Sansii drives • Puru controls DJ', 'Puru drives • Sansii reads the map'].map((s) => (
                      <button key={s} className={`btn btn-sm ${seat === s ? 'btn-gold' : ''}`} onClick={() => setSeat(s)}>{s}</button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card" style={{ background: 'linear-gradient(180deg,#122b33,#1f4436)', color: '#f6efe2', borderColor: '#e6b85c', padding: 20 }}>
              <div style={{ fontSize: '2.4rem', textAlign: 'center', marginBottom: 8 }}>🚗 • • • 🌲 🌙 🌲</div>
              <h3 className="serif-title" style={{ color: '#f5d27e', textAlign: 'center', margin: '0 0 12px' }}>Rolling Through Pinewood Highway</h3>
              <ul style={{ margin: '0 0 14px', paddingLeft: 18, lineHeight: 1.65 }}>
                {eventLog.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  className="btn btn-sm btn-gold"
                  onClick={() => {
                    const pick = RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)];
                    setEventLog((prev) => [...prev, pick]);
                    addCoins(6, 'Roadside stop');
                  }}
                >
                  Roadside Detour (+6🪙)
                </button>
                <button className="btn btn-sm btn-primary" onClick={() => travelTo(dest)}>
                  Arrive at {DESTINATIONS.find((d) => d.id === dest)?.label} →
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>Strictly zero snowball fights — only snacks &amp; playlists.</span>
          {!driving && <button className="btn btn-primary" onClick={startDrive}>Hit the Road! →</button>}
        </div>
      </div>
    </div>
  );
};
