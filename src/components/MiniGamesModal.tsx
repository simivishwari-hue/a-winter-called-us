import React, { useEffect, useState } from 'react';
import { DECORATION_MATCH_SETS, SONG_GUESS_TUNES } from '../data/games';
import { audioEngine } from '../engine/audio';
import { useGame } from '../state/GameContext';

type GameTab = 'rps' | 'racing' | 'reaction' | 'puzzle' | 'decor_match' | 'maze' | 'song_guess';

export const MiniGamesModal: React.FC = () => {
  const { modalParam, closeModal, recordMiniGame } = useGame();
  const initialTab: GameTab =
    modalParam && ['rps', 'racing', 'reaction', 'puzzle', 'decor_match', 'maze', 'song_guess'].includes(modalParam)
      ? (modalParam as GameTab)
      : 'rps';
  const [tab, setTab] = useState<GameTab>(initialTab);

  // RPS
  const [rpsResult, setRpsResult] = useState<string>('Pick your move to challenge Everfrost Arcade!');
  const playRps = (pick: 'rock' | 'paper' | 'scissors') => {
    const all: Array<'rock' | 'paper' | 'scissors'> = ['rock', 'paper', 'scissors'];
    const bot = all[Math.floor(Math.random() * 3)];
    if (pick === bot) {
      setRpsResult(`Draw! Both picked ${pick}.`);
      recordMiniGame('rps', 1, 5);
    } else if (
      (pick === 'rock' && bot === 'scissors') ||
      (pick === 'paper' && bot === 'rock') ||
      (pick === 'scissors' && bot === 'paper')
    ) {
      setRpsResult(`You win! ${pick} beats ${bot}! +12 coins`);
      recordMiniGame('rps', 3, 12);
    } else {
      setRpsResult(`Puru wins this round! ${bot} beats ${pick}. Rematch?`);
      recordMiniGame('rps', 1, 4);
    }
  };

  // Pixel Racing (tap-boost sprint to 100%)
  const [raceYou, setRaceYou] = useState(0);
  const [raceBot, setRaceBot] = useState(0);
  const [raceActive, setRaceActive] = useState(false);
  const [raceMsg, setRaceMsg] = useState('Mash BOOST to cross the snowy finish line first!');

  useEffect(() => {
    if (!raceActive) return;
    const id = window.setInterval(() => {
      setRaceBot((b) => {
        const nb = b + 5 + Math.random() * 6;
        if (nb >= 100) {
          setRaceActive(false);
          setRaceMsg('Close finish! Your friend edged ahead by a bumper! +6 coins');
          recordMiniGame('racing', 50, 6);
          return 100;
        }
        return nb;
      });
    }, 280);
    return () => clearInterval(id);
  }, [raceActive, recordMiniGame]);

  const startRace = () => {
    setRaceYou(0);
    setRaceBot(0);
    setRaceActive(true);
    setRaceMsg('GO!! Tap Boost rapidly!');
  };

  const boostRace = () => {
    if (!raceActive) return;
    audioEngine.playSfx('click');
    setRaceYou((y) => {
      const ny = y + 9;
      if (ny >= 100) {
        setRaceActive(false);
        setRaceMsg('🏁 WINNER!! Certified Everfrost Drift Champion! +18 coins');
        recordMiniGame('racing', 100, 18);
        return 100;
      }
      return ny;
    });
  };

  // Reaction Test
  const [rxPhase, setRxPhase] = useState<'idle' | 'wait' | 'go' | 'done'>('idle');
  const [rxStart, setRxStart] = useState(0);
  const [rxMsg, setRxMsg] = useState('Press Start, then tap the lantern the instant it turns GOLD.');
  const startReaction = () => {
    setRxPhase('wait');
    setRxMsg('Wait for the lantern to glow gold…');
    window.setTimeout(() => {
      setRxPhase('go');
      setRxStart(performance.now());
      audioEngine.playSfx('ping');
      setRxMsg('NOW! TAP IT!');
    }, 1200 + Math.random() * 2000);
  };
  const hitReaction = () => {
    if (rxPhase === 'wait') {
      setRxPhase('idle');
      setRxMsg('Too soon! Try again.');
      return;
    }
    if (rxPhase === 'go') {
      const ms = Math.round(performance.now() - rxStart);
      setRxPhase('done');
      const coins = ms < 320 ? 15 : ms < 500 ? 10 : 6;
      setRxMsg(`Reflex time: ${ms}ms! (+${coins} coins)`);
      recordMiniGame('reaction', Math.max(10, 800 - ms), coins);
    }
  };

  // Sliding/Tile Reorder Puzzle (3x3 quick flip)
  const [tiles, setTiles] = useState<number[]>([2, 1, 3, 5, 4, 6]);
  const clickTile = (idx: number) => {
    if (idx === tiles.length - 1) return;
    const copy = [...tiles];
    [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
    setTiles(copy);
    audioEngine.playSfx('click');
    if (copy.every((v, i) => v === i + 1)) {
      recordMiniGame('puzzle', 100, 18);
    }
  };

  // Decoration Match (Memory pairs)
  const [cards, setCards] = useState(() =>
    [...DECORATION_MATCH_SETS, ...DECORATION_MATCH_SETS]
      .map((item, idx) => ({ ...item, uid: idx, flipped: false, matched: false }))
      .sort(() => Math.random() - 0.5)
  );
  const [picked, setPicked] = useState<number[]>([]);
  const flipCard = (idx: number) => {
    if (picked.length === 2 || cards[idx].flipped || cards[idx].matched) return;
    audioEngine.playSfx('click');
    const next = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    setCards(next);
    const nextPicked = [...picked, idx];
    setPicked(nextPicked);
    if (nextPicked.length === 2) {
      const [a, b] = nextPicked;
      if (next[a].id === next[b].id) {
        window.setTimeout(() => {
          const solved = next.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c));
          setCards(solved);
          setPicked([]);
          audioEngine.playSfx('coin');
          if (solved.every((c) => c.matched)) {
            recordMiniGame('decor_match', 120, 20);
          }
        }, 300);
      } else {
        window.setTimeout(() => {
          setCards((prev) => prev.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c)));
          setPicked([]);
        }, 650);
      }
    }
  };
  const resetMatch = () => {
    setCards(
      [...DECORATION_MATCH_SETS, ...DECORATION_MATCH_SETS]
        .map((item, idx) => ({ ...item, uid: idx, flipped: false, matched: false }))
        .sort(() => Math.random() - 0.5)
    );
    setPicked([]);
  };

  // Co-op Maze (5x5 guide Sansii & Puru to the lantern)
  const [mazePos, setMazePos] = useState({ x: 0, y: 0 });
  const walls = new Set(['1,0', '1,1', '3,1', '3,2', '1,3', '2,3', '4,3']);
  const moveMaze = (dx: number, dy: number) => {
    const nx = Math.max(0, Math.min(4, mazePos.x + dx));
    const ny = Math.max(0, Math.min(4, mazePos.y + dy));
    if (walls.has(`${nx},${ny}`)) {
      audioEngine.playSfx('wrong');
      return;
    }
    setMazePos({ x: nx, y: ny });
    audioEngine.playSfx('step');
    if (nx === 4 && ny === 4) {
      recordMiniGame('maze', 100, 18);
    }
  };

  // Song Guess
  const [songIdx, setSongIdx] = useState(0);
  const [songMsg, setSongMsg] = useState('Click "Play Original Tune" and guess which Everfrost track it is!');

  return (
    <div className="modal-backdrop">
      <div className="modal-panel wide" role="dialog" aria-label="Everfrost Arcade Mini-Games">
        <div className="modal-header">
          <h2>🎮 Everfrost Arcade &amp; Mini-Games</h2>
          <button className="btn btn-sm btn-ghost" onClick={closeModal}>✕</button>
        </div>

        <div className="tabs-row">
          <button className={`tab-btn ${tab === 'rps' ? 'active' : ''}`} onClick={() => setTab('rps')}>RPS</button>
          <button className={`tab-btn ${tab === 'racing' ? 'active' : ''}`} onClick={() => setTab('racing')}>Pixel Racing</button>
          <button className={`tab-btn ${tab === 'reaction' ? 'active' : ''}`} onClick={() => setTab('reaction')}>Reaction Test</button>
          <button className={`tab-btn ${tab === 'puzzle' ? 'active' : ''}`} onClick={() => setTab('puzzle')}>Tile Puzzle</button>
          <button className={`tab-btn ${tab === 'decor_match' ? 'active' : ''}`} onClick={() => setTab('decor_match')}>Decor Match</button>
          <button className={`tab-btn ${tab === 'maze' ? 'active' : ''}`} onClick={() => setTab('maze')}>Co-op Maze</button>
          <button className={`tab-btn ${tab === 'song_guess' ? 'active' : ''}`} onClick={() => setTab('song_guess')}>Song Guess</button>
        </div>

        <div className="modal-body">
          {tab === 'rps' && (
            <div className="card" style={{ textAlign: 'center', padding: 24 }}>
              <h3 className="serif-title" style={{ marginTop: 0 }}>Rock • Paper • Scissors</h3>
              <p>{rpsResult}</p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-primary" onClick={() => playRps('rock')}>🪨 Rock</button>
                <button className="btn btn-forest" onClick={() => playRps('paper')}>📄 Paper</button>
                <button className="btn btn-gold" onClick={() => playRps('scissors')}>✂️ Scissors</button>
              </div>
            </div>
          )}

          {tab === 'racing' && (
            <div className="card" style={{ padding: 20 }}>
              <h3 className="serif-title" style={{ marginTop: 0 }}>Winter Drift — Pixel Racing</h3>
              <p>{raceMsg}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, margin: '14px 0' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 800 }}>You (Sansii/Puru) 🚗</div>
                  <div className="meter-bar"><div className="meter-fill" style={{ width: `${raceYou}%` }} /></div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 800 }}>Rival Car 🚙</div>
                  <div className="meter-bar"><div className="meter-fill awkward" style={{ width: `${raceBot}%` }} /></div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                {!raceActive ? (
                  <button className="btn btn-primary" onClick={startRace}>Start Race</button>
                ) : (
                  <button className="btn btn-gold" style={{ fontSize: '1.1rem', padding: '12px 26px' }} onClick={boostRace}>⚡ BOOST!</button>
                )}
              </div>
            </div>
          )}

          {tab === 'reaction' && (
            <div className="card" style={{ textAlign: 'center', padding: 24 }}>
              <h3 className="serif-title" style={{ marginTop: 0 }}>Golden Lantern Reaction Test</h3>
              <p>{rxMsg}</p>
              <button
                onClick={rxPhase === 'idle' || rxPhase === 'done' ? startReaction : hitReaction}
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: '50%',
                  border: '4px solid #241918',
                  background: rxPhase === 'go' ? '#f5d27e' : rxPhase === 'wait' ? '#6e2433' : '#153b44',
                  color: rxPhase === 'go' ? '#241918' : '#f6efe2',
                  fontSize: '1rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  margin: '12px auto',
                  display: 'block',
                }}
              >
                {rxPhase === 'go' ? 'TAP!' : rxPhase === 'wait' ? 'WAIT…' : 'START'}
              </button>
            </div>
          )}

          {tab === 'puzzle' && (
            <div className="card" style={{ textAlign: 'center', padding: 20 }}>
              <h3 className="serif-title" style={{ marginTop: 0 }}>Order the Lantern Numbers (1 → 6)</h3>
              <p style={{ color: 'var(--ink-muted)' }}>Tap any tile to swap it with its neighbor to the right.</p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', margin: '14px 0' }}>
                {tiles.map((t, i) => (
                  <button key={i} className={`btn ${t === i + 1 ? 'btn-forest' : 'btn-gold'}`} style={{ width: 58, height: 58, fontSize: '1.3rem' }} onClick={() => clickTile(i)}>
                    {t}
                  </button>
                ))}
              </div>
              {tiles.every((v, i) => v === i + 1) && <strong style={{ color: 'var(--forest)' }}>Solved! +18 Warmth Coins!</strong>}
              <div style={{ marginTop: 10 }}>
                <button className="btn btn-sm" onClick={() => setTiles([3, 1, 5, 2, 6, 4])}>Shuffle</button>
              </div>
            </div>
          )}

          {tab === 'decor_match' && (
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <strong>Everfrost Decoration Match</strong>
                <button className="btn btn-sm" onClick={resetMatch}>Reset</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(60px, 1fr))', gap: 8, maxWidth: 380, margin: '0 auto' }}>
                {cards.map((c, i) => (
                  <button
                    key={c.uid}
                    onClick={() => flipCard(i)}
                    className={`btn ${c.matched ? 'btn-forest' : c.flipped ? 'btn-gold' : 'btn-teal'}`}
                    style={{ height: 64, fontSize: '1.5rem' }}
                  >
                    {c.flipped || c.matched ? c.symbol : '❄️'}
                  </button>
                ))}
              </div>
              {cards.every((c) => c.matched) && <p style={{ fontWeight: 800, color: 'var(--forest)' }}>All decorations matched! +20 coins!</p>}
            </div>
          )}

          {tab === 'maze' && (
            <div className="card" style={{ textAlign: 'center' }}>
              <h3 className="serif-title" style={{ marginTop: 0 }}>Co-op Lantern Maze</h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>Guide the duo (🧣) to the golden lantern (🏮)!</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 48px)', gap: 4, justifyContent: 'center', margin: '12px 0' }}>
                {Array.from({ length: 25 }, (_, i) => {
                  const x = i % 5;
                  const y = Math.floor(i / 5);
                  const isWall = walls.has(`${x},${y}`);
                  const isPlayer = mazePos.x === x && mazePos.y === y;
                  const isGoal = x === 4 && y === 4;
                  return (
                    <div
                      key={i}
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 6,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.3rem',
                        background: isWall ? '#1f4436' : isGoal ? '#f5d27e' : '#ede1cc',
                        border: '2px solid #241918',
                      }}
                    >
                      {isPlayer ? '🧣' : isGoal ? '🏮' : isWall ? '🌲' : ''}
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                <button className="btn btn-sm" onClick={() => moveMaze(0, -1)}>▲</button>
                <button className="btn btn-sm" onClick={() => moveMaze(-1, 0)}>◀</button>
                <button className="btn btn-sm" onClick={() => moveMaze(0, 1)}>▼</button>
                <button className="btn btn-sm" onClick={() => moveMaze(1, 0)}>▶</button>
                <button className="btn btn-sm btn-teal" onClick={() => setMazePos({ x: 0, y: 0 })}>Reset</button>
              </div>
              {mazePos.x === 4 && mazePos.y === 4 && <p style={{ fontWeight: 800, color: 'var(--forest)' }}>Reached the lantern together! +18 coins!</p>}
            </div>
          )}

          {tab === 'song_guess' && (
            <div className="card" style={{ textAlign: 'center', padding: 20 }}>
              <h3 className="serif-title" style={{ marginTop: 0 }}>♪ Original Song Guess</h3>
              <p style={{ color: 'var(--ink-muted)' }}>{SONG_GUESS_TUNES[songIdx].hint}</p>
              <button
                className="btn btn-gold"
                style={{ marginBottom: 14 }}
                onClick={() => audioEngine.playSequence(SONG_GUESS_TUNES[songIdx].notes, 240)}
              >
                ▶ Play Original Tune
              </button>
              <div className="grid-2">
                {SONG_GUESS_TUNES[songIdx].options.map((opt) => (
                  <button
                    key={opt}
                    className="btn"
                    onClick={() => {
                      if (opt === SONG_GUESS_TUNES[songIdx].title) {
                        setSongMsg(`✓ Nailed it! "${opt}" (+15 coins)`);
                        recordMiniGame('song_guess', 100, 15);
                      } else {
                        audioEngine.playSfx('wrong');
                        setSongMsg('Close! Play it again and listen to the rhythm.');
                      }
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <p style={{ fontWeight: 800, marginTop: 12 }}>{songMsg}</p>
              <button className="btn btn-sm btn-teal" onClick={() => { setSongIdx((i) => (i + 1) % SONG_GUESS_TUNES.length); setSongMsg('Listen closely to the next tune!'); }}>
                Next Melody →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
