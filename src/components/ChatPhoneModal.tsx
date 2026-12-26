import React, { useState } from 'react';
import { CH1_STAGES, CH1_WHO_FIRST } from '../data/chatAndCall';
import {
  EMOJI_DETECTIVE,
  GUESS_FAVOURITE,
  PERSONALITY_QUIZ,
  RANDOM_QUESTIONS,
  TWO_TRUTHS_ROUNDS,
} from '../data/games';
import { audioEngine } from '../engine/audio';
import { useGame } from '../state/GameContext';

interface Msg {
  sender: 'me' | 'them' | 'system';
  author: string;
  text: string;
}

export const ChatPhoneModal: React.FC = () => {
  const { addCoins, unlockMemory, unlockAchievement, setFlag, closeModal, openModal } = useGame();
  const [tab, setTab] = useState<'chat' | 'truths' | 'emoji' | 'fav' | 'questions' | 'quiz'>('chat');

  // Chat state
  const [startedBy, setStartedBy] = useState<string | null>(null);
  const [stageIdx, setStageIdx] = useState(0);
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { sender: 'system', author: 'Everfrost', text: '1 new golden notification • Chapter 1: The First Hello' },
  ]);
  const [chatDone, setChatDone] = useState(false);

  // Two truths state
  const [truthRound, setTruthRound] = useState(0);
  const [truthMsg, setTruthMsg] = useState<string | null>(null);

  // Emoji detective
  const [emojiIdx, setEmojiIdx] = useState(0);
  const [emojiMsg, setEmojiMsg] = useState<string | null>(null);

  // Guess fav
  const [favIdx, setFavIdx] = useState(0);
  const [favMsg, setFavMsg] = useState<string | null>(null);

  // Random question
  const [qIdx, setQIdx] = useState(0);

  // Personality quiz
  const [pqIdx, setPqIdx] = useState(0);
  const [pqCounts, setPqCounts] = useState<Record<string, number>>({});
  const [pqDone, setPqDone] = useState(false);

  const pickStarter = (starter: (typeof CH1_WHO_FIRST)[number]) => {
    audioEngine.playSfx('ping');
    setStartedBy(starter.id);
    setMessages((m) => [
      ...m,
      { sender: starter.id === 'sansii_first' ? 'me' : 'them', author: starter.sender, text: starter.opening },
    ]);
  };

  const pickChoice = (choice: (typeof CH1_STAGES)[number]['choices'][number]) => {
    if (typing) return;
    audioEngine.playSfx('click');
    setMessages((m) => [...m, { sender: 'me', author: 'You', text: choice.reply }]);
    setTyping(true);
    if (choice.flag) setFlag(choice.flag, true);
    addCoins(choice.coins, 'Chat reply');

    window.setTimeout(() => {
      setTyping(false);
      audioEngine.playSfx('ping');
      setMessages((m) => [...m, { sender: 'them', author: 'Friend', text: choice.followUp }]);
      if (stageIdx < CH1_STAGES.length - 1) {
        setStageIdx((i) => i + 1);
      } else {
        setChatDone(true);
        setFlag('ch1_done', true);
        unlockMemory('mem_first_notification');
        unlockAchievement('first_notification');
      }
    }, 650);
  };

  const stage = CH1_STAGES[stageIdx];

  return (
    <div className="modal-backdrop">
      <div className="modal-panel" role="dialog" aria-label="Everfrost Chat Phone">
        <div className="modal-header">
          <h2>💬 Everfrost Chat — Chapter 1</h2>
          <button className="btn btn-sm btn-ghost" onClick={closeModal}>✕</button>
        </div>

        <div className="tabs-row">
          <button className={`tab-btn ${tab === 'chat' ? 'active' : ''}`} onClick={() => setTab('chat')}>Chat Thread</button>
          <button className={`tab-btn ${tab === 'truths' ? 'active' : ''}`} onClick={() => setTab('truths')}>Two Truths &amp; Lie</button>
          <button className={`tab-btn ${tab === 'emoji' ? 'active' : ''}`} onClick={() => setTab('emoji')}>Emoji Detective</button>
          <button className={`tab-btn ${tab === 'fav' ? 'active' : ''}`} onClick={() => setTab('fav')}>Guess Favourite</button>
          <button className={`tab-btn ${tab === 'questions' ? 'active' : ''}`} onClick={() => setTab('questions')}>Random Qs</button>
          <button className={`tab-btn ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>Personality Quiz</button>
        </div>

        <div className="modal-body">
          {tab === 'chat' && (
            <div className="chat-shell">
              <div className="chat-topbar">
                <div>
                  <strong style={{ fontSize: '0.92rem' }}>Sansii &amp; Puru • Everfrost</strong>
                  <div style={{ fontSize: '0.7rem', opacity: 0.85 }}>{typing ? 'typing…' : 'online • snowing outside'}</div>
                </div>
                <button className="btn btn-sm btn-gold" onClick={() => openModal('call_room')}>Switch to Call Room</button>
              </div>
              <div className="chat-messages">
                {messages.map((m, i) => (
                  <div key={i} className={`chat-bubble ${m.sender}`}>
                    {m.text}
                    {m.sender !== 'system' && <span className="chat-bubble-meta">{m.author}</span>}
                  </div>
                ))}
                {typing && <div className="chat-bubble">••• typing</div>}
              </div>

              <div className="chat-composer">
                {!startedBy && (
                  <>
                    <div style={{ fontSize: '0.78rem', fontWeight: 800 }}>Who sends the first message?</div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {CH1_WHO_FIRST.map((s) => (
                        <button key={s.id} className="btn btn-sm btn-primary" onClick={() => pickStarter(s)}>
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {startedBy && !chatDone && (
                  <>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', fontWeight: 700 }}>{stage.incoming}</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {stage.choices.map((c) => (
                        <button key={c.id} className="btn btn-sm choice-btn" disabled={typing} onClick={() => pickChoice(c)}>
                          <span className="choice-tone">{c.tone}</span>
                          <span>{c.label}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {chatDone && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <strong style={{ color: 'var(--forest)' }}>Unlocked: The First Notification!</strong>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-sm btn-gold" onClick={() => setTab('truths')}>Play Ice-Breakers</button>
                      <button className="btn btn-sm btn-primary" onClick={() => openModal('call_room')}>Next: Call Room →</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'truths' && (
            <div className="card">
              <h3 className="serif-title" style={{ marginTop: 0 }}>{TWO_TRUTHS_ROUNDS[truthRound].prompt}</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {TWO_TRUTHS_ROUNDS[truthRound].options.map((opt, idx) => (
                  <button
                    key={idx}
                    className="btn choice-btn"
                    onClick={() => {
                      if (opt.isLie) {
                        addCoins(10, 'Two Truths & a Lie');
                        setTruthMsg(`✓ ${TWO_TRUTHS_ROUNDS[truthRound].reveal}`);
                      } else {
                        audioEngine.playSfx('wrong');
                        setTruthMsg('Nope, that one is actually true! Try spotting the sneaky one.');
                      }
                    }}
                  >
                    {opt.text}
                  </button>
                ))}
              </div>
              {truthMsg && <p style={{ fontWeight: 700, color: 'var(--burgundy)', marginTop: 12 }}>{truthMsg}</p>}
              <div style={{ marginTop: 12 }}>
                <button className="btn btn-sm btn-teal" onClick={() => { setTruthRound((r) => (r + 1) % TWO_TRUTHS_ROUNDS.length); setTruthMsg(null); }}>
                  Next Round →
                </button>
              </div>
            </div>
          )}

          {tab === 'emoji' && (
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2.6rem', margin: '10px 0' }}>{EMOJI_DETECTIVE[emojiIdx].emojis}</div>
              <p style={{ margin: '0 0 12px', color: 'var(--ink-muted)' }}>Decode this Everfrost clue:</p>
              <div className="grid-2">
                {EMOJI_DETECTIVE[emojiIdx].options.map((o) => (
                  <button
                    key={o}
                    className="btn"
                    onClick={() => {
                      if (o === EMOJI_DETECTIVE[emojiIdx].answer) {
                        addCoins(8, 'Emoji Detective');
                        setEmojiMsg(`Spot on! "${o}"`);
                      } else {
                        audioEngine.playSfx('wrong');
                        setEmojiMsg('Close, try another guess!');
                      }
                    }}
                  >
                    {o}
                  </button>
                ))}
              </div>
              {emojiMsg && <p style={{ fontWeight: 800, color: 'var(--forest)', marginTop: 12 }}>{emojiMsg}</p>}
              <button className="btn btn-sm btn-teal" style={{ marginTop: 10 }} onClick={() => { setEmojiIdx((i) => (i + 1) % EMOJI_DETECTIVE.length); setEmojiMsg(null); }}>
                Next Puzzle
              </button>
            </div>
          )}

          {tab === 'fav' && (
            <div className="card">
              <h3 className="serif-title" style={{ marginTop: 0 }}>{GUESS_FAVOURITE[favIdx].question}</h3>
              <div className="grid-2">
                {GUESS_FAVOURITE[favIdx].options.map((o, i) => (
                  <button
                    key={o}
                    className="btn"
                    onClick={() => {
                      if (i === GUESS_FAVOURITE[favIdx].answer) {
                        addCoins(8, 'Guess My Favourite');
                        setFavMsg(`✓ ${GUESS_FAVOURITE[favIdx].note}`);
                      } else {
                        audioEngine.playSfx('wrong');
                        setFavMsg('Bold choice… not the Everfrost winner though!');
                      }
                    }}
                  >
                    {o}
                  </button>
                ))}
              </div>
              {favMsg && <p style={{ fontWeight: 800, color: 'var(--burgundy)', marginTop: 12 }}>{favMsg}</p>}
              <button className="btn btn-sm btn-teal" style={{ marginTop: 10 }} onClick={() => { setFavIdx((i) => (i + 1) % GUESS_FAVOURITE.length); setFavMsg(null); }}>
                Next Question
              </button>
            </div>
          )}

          {tab === 'questions' && (
            <div className="card" style={{ textAlign: 'center', padding: 24 }}>
              <span className="badge badge-story">Conversation Prompt</span>
              <h3 className="serif-title" style={{ fontSize: '1.3rem', margin: '14px 0' }}>{RANDOM_QUESTIONS[qIdx]}</h3>
              <button
                className="btn btn-gold"
                onClick={() => {
                  addCoins(4, 'Random Question');
                  setQIdx((i) => (i + 1) % RANDOM_QUESTIONS.length);
                }}
              >
                Draw Another Question (+4🪙)
              </button>
            </div>
          )}

          {tab === 'quiz' && (
            <div className="card">
              {!pqDone ? (
                <>
                  <h3 className="serif-title" style={{ marginTop: 0 }}>
                    Q{pqIdx + 1}/{PERSONALITY_QUIZ.length}: {PERSONALITY_QUIZ[pqIdx].q}
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {PERSONALITY_QUIZ[pqIdx].options.map((opt) => (
                      <button
                        key={opt.label}
                        className="btn choice-btn"
                        onClick={() => {
                          const next = { ...pqCounts, [opt.archetype]: (pqCounts[opt.archetype] ?? 0) + 1 };
                          setPqCounts(next);
                          if (pqIdx < PERSONALITY_QUIZ.length - 1) {
                            setPqIdx(pqIdx + 1);
                          } else {
                            setPqDone(true);
                            addCoins(12, 'Personality Quiz');
                          }
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: 14 }}>
                  <div className="badge badge-forest">Friendship Archetype</div>
                  <h3 className="serif-title" style={{ fontSize: '1.6rem', margin: '10px 0' }}>
                    {Object.entries(pqCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Cozy Anchor'}
                  </h3>
                  <p style={{ color: 'var(--ink-muted)' }}>Certified essential ingredient in the Everfrost duo.</p>
                  <button className="btn btn-sm" onClick={() => { setPqIdx(0); setPqCounts({}); setPqDone(false); }}>Retake Quiz</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
