import React from 'react';
import { CallRoomModal } from './components/CallRoomModal';
import { CharacterCustomiser } from './components/CharacterCustomiser';
import { ChatPhoneModal } from './components/ChatPhoneModal';
import { DialogueBox } from './components/DialogueBox';
import { DriveModal } from './components/DriveModal';
import { EndingLetterModal } from './components/EndingLetterModal';
import { HUD } from './components/HUD';
import { MemoryMuseumModal } from './components/MemoryMuseumModal';
import { MenuDrawer } from './components/MenuDrawer';
import { MiniGamesModal } from './components/MiniGamesModal';
import { PhaserViewport } from './components/PhaserViewport';
import { ShopAndFluffModal } from './components/ShopAndFluffModal';
import { TitleScreen } from './components/TitleScreen';
import { WishGardenModal } from './components/WishGardenModal';
import { GameProvider, useGame } from './state/GameContext';

const GameShell: React.FC = () => {
  const {
    screen,
    activeModal,
    closeModal,
    transitionCard,
    activeEnvelope,
    activeNote,
    toasts,
  } = useGame();

  return (
    <div className="app-root">
      {screen === 'title' ? (
        <TitleScreen />
      ) : (
        <>
          <PhaserViewport />
          <HUD />
          <DialogueBox />

          {activeModal === 'customise' && <CharacterCustomiser />}
          {activeModal === 'menu' && <MenuDrawer />}
          {activeModal === 'chat' && <ChatPhoneModal />}
          {activeModal === 'call_room' && <CallRoomModal />}
          {activeModal === 'drive' && <DriveModal />}
          {activeModal === 'minigame' && <MiniGamesModal />}
          {activeModal === 'shop' && <ShopAndFluffModal initialTab="gifts" />}
          {activeModal === 'fluff' && <ShopAndFluffModal initialTab="fluff" />}
          {activeModal === 'jukebox' && <ShopAndFluffModal initialTab="jukebox" />}
          {activeModal === 'museum' && <MemoryMuseumModal />}
          {activeModal === 'wish_garden' && <WishGardenModal />}
          {activeModal === 'ending' && <EndingLetterModal />}

          {activeModal === 'envelope' && activeEnvelope && (
            <div className="modal-backdrop">
              <div className="modal-panel narrow" role="dialog" aria-label="Surprise Envelope">
                <div className="modal-header">
                  <h2>✉️ {activeEnvelope.title}</h2>
                  <button className="btn btn-sm btn-ghost" onClick={closeModal}>✕</button>
                </div>
                <div className="modal-body" style={{ textAlign: 'center', padding: 24 }}>
                  <span className="badge badge-real">{activeEnvelope.kind}</span>
                  <p className="serif-title" style={{ fontSize: '1.22rem', lineHeight: 1.55, margin: '14px 0' }}>
                    “{activeEnvelope.body}”
                  </p>
                  <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>— {activeEnvelope.from} • +{activeEnvelope.coins} Warmth Coins</div>
                </div>
                <div className="modal-footer">
                  <span />
                  <button className="btn btn-primary" onClick={closeModal}>Tuck Back in Pocket</button>
                </div>
              </div>
            </div>
          )}

          {activeModal === 'note_viewer' && activeNote && (
            <div className="modal-backdrop">
              <div className="modal-panel narrow" role="dialog" aria-label="Hidden Note">
                <div className="modal-header">
                  <h2>📝 {activeNote.title}</h2>
                  <button className="btn btn-sm btn-ghost" onClick={closeModal}>✕</button>
                </div>
                <div className="modal-body" style={{ padding: 24, lineHeight: 1.65 }}>
                  <p style={{ margin: 0, fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>{activeNote.body}</p>
                </div>
                <div className="modal-footer">
                  <span className="badge badge-coin">Hidden Note Discovered!</span>
                  <button className="btn btn-primary" onClick={closeModal}>Keep Note</button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Cinematic chapter transition curtain */}
      {transitionCard && (
        <div className="transition-curtain">
          <div className="pixel-label" style={{ color: '#f5d27e', fontSize: '0.8rem' }}>{transitionCard.kicker}</div>
          <h2>{transitionCard.title}</h2>
          <p style={{ opacity: 0.9, maxWidth: 480 }}>{transitionCard.subtitle}</p>
        </div>
      )}

      {/* Toast stack */}
      <div className="toast-stack">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            <strong>{t.title}</strong>
            <span>{t.body}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="title-screen" style={{ padding: 24, color: '#f6efe2' }}>
          <div className="title-overlay">
            <h1 className="serif-title" style={{ color: '#f5d27e', marginTop: 0 }}>Something tripped in the snow</h1>
            <p style={{ fontSize: '0.88rem', opacity: 0.9 }}>{this.state.error.message}</p>
            <button className="btn btn-gold" onClick={() => window.location.reload()}>Reload Everfrost</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  return (
    <ErrorBoundary>
      <GameProvider>
        <GameShell />
      </GameProvider>
    </ErrorBoundary>
  );
}

export default App;
