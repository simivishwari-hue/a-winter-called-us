import React, { useState } from 'react';
import { MEMORIES } from '../data/memories';
import { useGame } from '../state/GameContext';
import type { MemoryCategory } from '../types/game';
import { PolaroidArt } from './PixelPortrait';

const CATS: { id: 'all' | MemoryCategory; label: string }[] = [
  { id: 'all', label: 'All Polaroids' },
  { id: 'captured', label: 'Captured Moments' },
  { id: 'words', label: 'Words We Kept' },
  { id: 'sounds', label: 'Little Sounds' },
  { id: 'collected', label: 'Things We Collected' },
];

export const MemoryMuseumModal: React.FC = () => {
  const { state, closeModal, saveMemoryNote, startChapter, playTrack } = useGame();
  const [cat, setCat] = useState<'all' | MemoryCategory>('all');
  const [labelFilter, setLabelFilter] = useState<'all' | 'Real' | 'Everfrost story'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const filtered = MEMORIES.filter(
    (m) =>
      (cat === 'all' || m.category === cat) &&
      (labelFilter === 'all' || m.label === labelFilter)
  );
  const selected = MEMORIES.find((m) => m.id === selectedId) ?? null;

  return (
    <div className="modal-backdrop">
      <div className="modal-panel wide" role="dialog" aria-label="Memory Museum">
        <div className="modal-header">
          <h2>📸 Memory Museum &amp; Scrapbook ({state.unlockedMemories.length}/{MEMORIES.length})</h2>
          <button className="btn btn-sm btn-ghost" onClick={closeModal}>✕</button>
        </div>

        <div className="tabs-row" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {CATS.map((c) => (
              <button key={c.id} className={`tab-btn ${cat === c.id ? 'active' : ''}`} onClick={() => setCat(c.id)}>
                {c.label}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            {(['all', 'Real', 'Everfrost story'] as const).map((lf) => (
              <button key={lf} className={`btn btn-sm ${labelFilter === lf ? 'btn-gold' : ''}`} onClick={() => setLabelFilter(lf)}>
                {lf === 'all' ? 'All' : lf}
              </button>
            ))}
          </div>
        </div>

        <div className="modal-body">
          {selected ? (
            <div className="grid-2">
              <div className="polaroid" style={{ cursor: 'default' }}>
                <div className="polaroid-frame"><PolaroidArt artScene={selected.artScene} /></div>
                <div className="polaroid-caption">{selected.title}</div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span className={`badge ${selected.label === 'Real' ? 'badge-real' : 'badge-story'}`}>{selected.label}</span>
                  <span className="badge badge-forest">Ch.{selected.chapter}</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <h3 className="serif-title" style={{ margin: 0 }}>{selected.title}</h3>
                <p style={{ margin: 0, lineHeight: 1.55 }}>{selected.description}</p>
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{selected.note}</div>
                {selected.isPlaceholder && (
                  <div className="card" style={{ background: '#fff5db', borderColor: '#d9a441', fontSize: '0.78rem' }}>
                    <strong>Editable Placeholder:</strong> Real memories are never invented. Sansii can edit this text inside <code>src/data/memories.ts</code> — or write a live scrapbook note below!
                  </div>
                )}
                <textarea
                  rows={3}
                  placeholder="Write your own scrapbook note for this Polaroid..."
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  style={{ padding: 9, borderRadius: 6, border: '2px solid var(--cream-dim)', fontFamily: 'inherit' }}
                />
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button className="btn btn-sm btn-primary" onClick={() => saveMemoryNote(selected.id, noteDraft)}>Save Note</button>
                  {selected.soundTrack && (
                    <button className="btn btn-sm btn-gold" onClick={() => playTrack(selected.soundTrack!)}>♪ Play Melody</button>
                  )}
                  {selected.replayChapter && (
                    <button className="btn btn-sm btn-forest" onClick={() => startChapter(selected.replayChapter!)}>Replay Ch.{selected.replayChapter}</button>
                  )}
                  <button className="btn btn-sm" onClick={() => setSelectedId(null)}>← Back to Gallery</button>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid-auto">
              {filtered.map((m) => {
                const unlocked = state.unlockedMemories.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className="polaroid"
                    style={{ opacity: unlocked ? 1 : 0.6 }}
                    onClick={() => {
                      setSelectedId(m.id);
                      setNoteDraft(state.memoryNotes[m.id] ?? '');
                    }}
                  >
                    <div className="polaroid-frame">
                      <PolaroidArt artScene={m.artScene} />
                    </div>
                    <div className="polaroid-caption">{unlocked ? m.title : '🔒 Locked Polaroid'}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                      <span className={`badge ${m.label === 'Real' ? 'badge-real' : 'badge-story'}`}>{m.label}</span>
                      <span style={{ fontSize: '0.68rem', color: 'var(--ink-muted)' }}>Ch.{m.chapter}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {state.doodleDataUrl && !selected && (
            <div className="card" style={{ marginTop: 14 }}>
              <strong>Your Saved Call Room Doodle</strong>
              <img src={state.doodleDataUrl} alt="Saved Call Room Doodle" style={{ display: 'block', maxWidth: 260, borderRadius: 8, marginTop: 8, border: '2px solid #e6b85c' }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
