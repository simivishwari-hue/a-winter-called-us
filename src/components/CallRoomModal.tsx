import React, { useEffect, useRef, useState } from 'react';
import { CALL_CONVERSATION_CARDS, CH2_VOICE_NOTES } from '../data/chatAndCall';
import { QUICK_QUIZ, WHO_KNOWS_WHOM } from '../data/games';
import { audioEngine } from '../engine/audio';
import { useGame } from '../state/GameContext';
import { PixelPortrait } from './PixelPortrait';

export const CallRoomModal: React.FC = () => {
  const { state, closeModal, saveDoodle, addCoins, unlockAchievement, unlockMemory, setFlag, openModal } = useGame();
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [cardIdx, setCardIdx] = useState(0);
  const [tab, setTab] = useState<'call' | 'doodle' | 'quiz' | 'who'>('call');
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);
  const [whoIdx, setWhoIdx] = useState(0);
  const [whoFeedback, setWhoFeedback] = useState<string | null>(null);

  // Doodle board
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const [brushColor, setBrushColor] = useState('#f5d27e');

  useEffect(() => {
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (tab === 'doodle' && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#143038';
        ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        if (state.doodleDataUrl) {
          const img = new Image();
          img.onload = () => ctx.drawImage(img, 0, 0);
          img.src = state.doodleDataUrl;
        }
      }
    }
  }, [tab, state.doodleDataUrl]);

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = true;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    const p = getPos(e);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const handleUp = () => { drawingRef.current = false; };

  const saveMoment = () => {
    setFlag('ch2_done', true);
    unlockMemory('mem_call_doodle');
    unlockMemory('mem_typing_bubbles');
    unlockAchievement('conversation_on_and_on');
    addCoins(15, 'Saved Call Room moment');
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-panel wide" role="dialog" aria-label="Late-Night Call Room">
        <div className="modal-header">
          <h2>🌙 Everfrost Call Room — {fmt(seconds)}</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-sm btn-gold" onClick={saveMoment}>📸 Save Moment</button>
            <button className="btn btn-sm btn-ghost" onClick={closeModal}>✕</button>
          </div>
        </div>

        <div className="tabs-row">
          <button className={`tab-btn ${tab === 'call' ? 'active' : ''}`} onClick={() => setTab('call')}>Call &amp; Voice Notes</button>
          <button className={`tab-btn ${tab === 'doodle' ? 'active' : ''}`} onClick={() => setTab('doodle')}>Doodle Board</button>
          <button className={`tab-btn ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>Quick Quiz</button>
          <button className={`tab-btn ${tab === 'who' ? 'active' : ''}`} onClick={() => setTab('who')}>Who Knows Whom?</button>
        </div>

        <div className="modal-body">
          {tab === 'call' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Dual portrait video-call stage */}
              <div className="grid-2">
                <div className="card" style={{ background: '#163842', color: '#f6efe2', borderColor: '#e6b85c', display: 'flex', alignItems: 'center', gap: 14 }}>
                  <PixelPortrait appearance={state.appearances.sansii} emotion={muted ? 'sleepy' : 'happy'} bgColor="#4a1d28" size={84} />
                  <div>
                    <strong className="serif-title" style={{ color: '#f5d27e', fontSize: '1.15rem' }}>Sansii</strong>
                    <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>{muted ? 'Mic muted • sipping cocoa' : 'Speaking • late-night mode'}</div>
                  </div>
                </div>
                <div className="card" style={{ background: '#14382c', color: '#f6efe2', borderColor: '#e6b85c', display: 'flex', alignItems: 'center', gap: 14 }}>
                  <PixelPortrait appearance={state.appearances.puru} emotion="laughing" bgColor="#1b4d3b" size={84} />
                  <div>
                    <strong className="serif-title" style={{ color: '#f5d27e', fontSize: '1.15rem' }}>Puru</strong>
                    <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>Connected • warm vibes</div>
                  </div>
                </div>
              </div>

              {/* Conversation Card */}
              <div className="card" style={{ textAlign: 'center', background: 'var(--cream-soft)' }}>
                <span className="badge badge-burgundy">Conversation Card #{cardIdx + 1}</span>
                <p className="serif-title" style={{ fontSize: '1.25rem', margin: '12px 0' }}>{CALL_CONVERSATION_CARDS[cardIdx]}</p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <button className="btn btn-sm" onClick={() => setMuted((m) => !m)}>{muted ? '🔇 Unmute Mic' : '🎙️ Mute Mic'}</button>
                  <button className="btn btn-sm btn-gold" onClick={() => { setCardIdx((i) => (i + 1) % CALL_CONVERSATION_CARDS.length); addCoins(4, 'Conversation card'); }}>
                    Next Card (+4🪙)
                  </button>
                  <button className="btn btn-sm btn-teal" onClick={() => openModal('minigame', 'song_guess')}>♪ Song Guess Game</button>
                </div>
              </div>

              {/* Voice Notes */}
              <div className="grid-2">
                {CH2_VOICE_NOTES.map((vn) => (
                  <div key={vn.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong>Voice Note • {vn.sender}</strong>
                      <span className="badge badge-story">{vn.duration}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.84rem', fontStyle: 'italic', color: 'var(--ink-muted)' }}>{vn.transcript}</p>
                    <button className="btn btn-sm btn-forest" onClick={() => { audioEngine.playSequence(vn.freqSeq, 170); addCoins(3, 'Listened to voice note'); }}>
                      ▶ Play Melody Tone
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'doodle' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                {['#f5d27e', '#f6efe2', '#e06b74', '#8fe2d2', '#7bc47f', '#b98253'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setBrushColor(c)}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: c,
                      border: brushColor === c ? '3px solid #241918' : '2px solid #fff',
                      cursor: 'pointer',
                    }}
                  />
                ))}
                <button
                  className="btn btn-sm"
                  onClick={() => {
                    const ctx = canvasRef.current?.getContext('2d');
                    if (ctx && canvasRef.current) {
                      ctx.fillStyle = '#143038';
                      ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                    }
                  }}
                >
                  Clear
                </button>
                <button
                  className="btn btn-sm btn-primary"
                  onClick={() => {
                    if (canvasRef.current) {
                      saveDoodle(canvasRef.current.toDataURL('image/png'));
                    }
                  }}
                >
                  💾 Save Doodle
                </button>
              </div>
              <canvas
                ref={canvasRef}
                width={520}
                height={290}
                onPointerDown={handleDown}
                onPointerMove={handleMove}
                onPointerUp={handleUp}
                onPointerLeave={handleUp}
                style={{ width: '100%', maxWidth: 520, borderRadius: 10, border: '3px solid #e6b85c', touchAction: 'none', cursor: 'crosshair' }}
              />
              <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>Draw a penguin, a cocoa mug, or something silly and save it to your memories!</span>
            </div>
          )}

          {tab === 'quiz' && (
            <div className="card">
              <h3 className="serif-title" style={{ marginTop: 0 }}>{QUICK_QUIZ[quizIdx].q}</h3>
              <div className="grid-2">
                {QUICK_QUIZ[quizIdx].options.map((opt, idx) => (
                  <button
                    key={opt}
                    className="btn"
                    onClick={() => {
                      if (idx === QUICK_QUIZ[quizIdx].answer) {
                        addCoins(10, 'Quick Quiz');
                        setQuizFeedback('Correct! +10 Warmth Coins!');
                      } else {
                        audioEngine.playSfx('wrong');
                        setQuizFeedback('Not quite — try again!');
                      }
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {quizFeedback && <p style={{ fontWeight: 800, color: 'var(--forest)', marginTop: 10 }}>{quizFeedback}</p>}
              <button className="btn btn-sm btn-teal" style={{ marginTop: 10 }} onClick={() => { setQuizIdx((i) => (i + 1) % QUICK_QUIZ.length); setQuizFeedback(null); }}>
                Next Question
              </button>
            </div>
          )}

          {tab === 'who' && (
            <div className="card">
              <h3 className="serif-title" style={{ marginTop: 0 }}>{WHO_KNOWS_WHOM[whoIdx].q}</h3>
              <div className="grid-3">
                {WHO_KNOWS_WHOM[whoIdx].options.map((opt, idx) => (
                  <button
                    key={opt}
                    className="btn"
                    onClick={() => {
                      if (idx === WHO_KNOWS_WHOM[whoIdx].answer) {
                        addCoins(10, 'Who Knows Whom');
                        setWhoFeedback('Certified accurate! +10 coins.');
                      } else {
                        setWhoFeedback('Debatable… but funny answer anyway!');
                      }
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {whoFeedback && <p style={{ fontWeight: 800, color: 'var(--burgundy)', marginTop: 10 }}>{whoFeedback}</p>}
              <button className="btn btn-sm btn-teal" style={{ marginTop: 10 }} onClick={() => { setWhoIdx((i) => (i + 1) % WHO_KNOWS_WHOM.length); setWhoFeedback(null); }}>
                Next Question
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
