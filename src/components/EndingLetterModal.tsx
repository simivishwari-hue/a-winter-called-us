import React from 'react';
import { NEW_YEAR_LETTER } from '../data/letter';
import { ENDING_META } from '../engine/storyEngine';
import { useGame } from '../state/GameContext';

export const EndingLetterModal: React.FC = () => {
  const { state, closeModal, openModal } = useGame();
  const endingId = state.currentEnding ?? 'thousand_moments';
  const meta = ENDING_META[endingId];

  return (
    <div className="modal-backdrop">
      <div className="modal-panel wide" role="dialog" aria-label="New Year 2027 Ending Letter">
        <div className="modal-header">
          <h2>🎆 {meta.title}</h2>
          <button className="btn btn-sm btn-ghost" onClick={closeModal}>✕</button>
        </div>

        <div className="modal-body" style={{ background: 'linear-gradient(180deg, #132d35 0%, #1d4235 45%, #162e36 100%)', color: '#f6efe2' }}>
          <div style={{ textAlign: 'center', marginBottom: 18 }}>
            <div className="badge badge-real" style={{ marginBottom: 8 }}>{meta.badge}</div>
            <h2 className="serif-title" style={{ color: '#f5d27e', fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', margin: '4px 0' }}>
              {meta.title}
            </h2>
            <p style={{ maxWidth: 600, margin: '6px auto 0', opacity: 0.9 }}>{meta.summary}</p>
            <div style={{ fontSize: '0.8rem', color: '#f5d27e', marginTop: 8 }}>
              Ending Scene: {state.chosenEndingScene.replace('_', ' ')} • Wishes Chosen: {state.wishes.length} • Polaroids Saved: {state.unlockedMemories.length}
            </div>
          </div>

          {/* Warm Cream Letter Card */}
          <div
            style={{
              maxWidth: 720,
              margin: '0 auto',
              background: '#fffaf0',
              color: '#241918',
              borderRadius: 12,
              border: '3px solid #e6b85c',
              padding: '26px 28px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
              lineHeight: 1.7,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, borderBottom: '2px solid #ede1cc', paddingBottom: 10, marginBottom: 14 }}>
              <strong className="serif-title" style={{ fontSize: '1.3rem', color: '#6e2433' }}>{NEW_YEAR_LETTER.title}</strong>
              <span style={{ fontSize: '0.82rem', color: '#6e2433', fontWeight: 700 }}>{NEW_YEAR_LETTER.dateLabel}</span>
            </div>

            <div style={{ background: '#fff4d4', border: '1px solid #d9a441', borderRadius: 6, padding: '8px 12px', fontSize: '0.76rem', marginBottom: 14, color: '#5c3c0e' }}>
              {NEW_YEAR_LETTER.isPlaceholderNotice}
            </div>

            <p className="serif-title" style={{ fontSize: '1.12rem', fontWeight: 600 }}>{NEW_YEAR_LETTER.salutation}</p>

            {NEW_YEAR_LETTER.paragraphs.map((p, i) => (
              <p key={i} style={{ margin: '10px 0', background: p.startsWith('[EDITABLE') ? 'rgba(230,184,92,0.16)' : undefined, padding: p.startsWith('[EDITABLE') ? '6px 10px' : undefined, borderRadius: 6 }}>
                {p}
              </p>
            ))}

            <div style={{ margin: '16px 0', padding: '12px 16px', background: '#f6efe2', borderRadius: 8, borderLeft: '4px solid #1f4436' }}>
              <strong style={{ color: '#1f4436', fontSize: '0.85rem' }}>Wishes for Your 2027:</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                {NEW_YEAR_LETTER.wishesList.map((w) => (
                  <li key={w} style={{ fontSize: '0.9rem' }}>{w}</li>
                ))}
                {state.wishes.map((cw) => (
                  <li key={`chosen_${cw}`} style={{ fontSize: '0.9rem', fontWeight: 700, color: '#6e2433' }}>{cw} (hung on the Wishing Tree)</li>
                ))}
              </ul>
            </div>

            <p style={{ marginBottom: 4 }}>{NEW_YEAR_LETTER.closing}</p>
            <p className="serif-title" style={{ fontSize: '1.35rem', color: '#6e2433', margin: '0 0 12px', fontWeight: 700 }}>
              {NEW_YEAR_LETTER.signature}
            </p>
            <p style={{ fontSize: '0.82rem', color: '#5a4642', fontStyle: 'italic', margin: 0 }}>{NEW_YEAR_LETTER.psNote}</p>
          </div>
        </div>

        <div className="modal-footer">
          <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            Endings discovered: {state.achievedEndings.length}/4
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-forest" onClick={() => openModal('museum')}>Open Memory Museum</button>
            <button className="btn btn-primary" onClick={closeModal}>Keep Exploring Everfrost</button>
          </div>
        </div>
      </div>
    </div>
  );
};
