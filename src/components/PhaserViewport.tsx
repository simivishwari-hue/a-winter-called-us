import Phaser from 'phaser';
import React, { useEffect, useRef, useState } from 'react';
import { LOCATIONS } from '../data/locations';
import { EverfrostScene } from '../engine/EverfrostScene';
import type { SceneSyncPayload } from '../engine/EverfrostScene';
import { useGame } from '../state/GameContext';

export const PhaserViewport: React.FC = () => {
  const {
    state,
    activeModal,
    dialogue,
    nearbyObject,
    handleObjectInteract,
    setNearbyObject,
    updatePlayerPos,
  } = useGame();

  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<EverfrostScene | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const callbacksRef = useRef({ handleObjectInteract, setNearbyObject, updatePlayerPos });
  callbacksRef.current = { handleObjectInteract, setNearbyObject, updatePlayerPos };

  const [isTouchViewport, setIsTouchViewport] = useState(false);

  useEffect(() => {
    const check = () => {
      setIsTouchViewport(window.innerWidth <= 820 || 'ontouchstart' in window);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const loc = LOCATIONS[state.currentLocation];
  const weather = state.settings.weatherOverride === 'auto' ? loc.defaultWeather : state.settings.weatherOverride;
  const timeOfDay = state.settings.timeOverride === 'auto' ? loc.defaultTime : state.settings.timeOverride;
  const paused = activeModal !== 'none' || dialogue !== null;
  const roomDecor =
    state.currentLocation === 'sansii_room'
      ? state.roomDecor.sansii_room
      : state.currentLocation === 'puru_room'
      ? state.roomDecor.puru_room
      : [];

  useEffect(() => {
    if (!hostRef.current || gameRef.current) return;

    const initialPayload: SceneSyncPayload = {
      locationId: state.currentLocation,
      activeCharacter: state.activeCharacter,
      appearances: state.appearances,
      weather,
      timeOfDay,
      roomDecor,
      foundNotes: state.foundNotes,
      foundTreasures: state.foundTreasures,
      hungOrnaments: state.hungOrnaments,
      spawnX: state.playerPos.x,
      spawnY: state.playerPos.y,
      paused,
    };

    const scene = new EverfrostScene(
      {
        onInteract: (obj) => callbacksRef.current.handleObjectInteract(obj),
        onNearbyChange: (obj) => callbacksRef.current.setNearbyObject(obj),
        onPlayerMoved: (x, y) => callbacksRef.current.updatePlayerPos(x, y),
      },
      initialPayload
    );
    sceneRef.current = scene;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: hostRef.current,
      backgroundColor: '#0d262d',
      pixelArt: true,
      roundPixels: true,
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: '100%',
        height: '100%',
      },
      scene: [scene],
    });
    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.syncState({
      locationId: state.currentLocation,
      activeCharacter: state.activeCharacter,
      appearances: state.appearances,
      weather,
      timeOfDay,
      roomDecor,
      foundNotes: state.foundNotes,
      foundTreasures: state.foundTreasures,
      hungOrnaments: state.hungOrnaments,
      spawnX: state.playerPos.x,
      spawnY: state.playerPos.y,
      paused,
    });
  }, [
    state.currentLocation,
    state.activeCharacter,
    state.appearances,
    weather,
    timeOfDay,
    roomDecor.length,
    state.foundNotes.length,
    state.foundTreasures.length,
    state.hungOrnaments.length,
    paused,
  ]);

  const showTouch =
    state.settings.touchControls === 'on' ||
    (state.settings.touchControls === 'auto' && isTouchViewport);

  const setDir = (x: number, y: number) => () => sceneRef.current?.setTouchDirection(x, y);
  const stopDir = () => sceneRef.current?.setTouchDirection(0, 0);

  return (
    <div className="world-container">
      <div ref={hostRef} className="phaser-host" />

      {/* Contextual interact pill */}
      {nearbyObject && !paused && (
        <div className="hud-bottom-strip">
          <button
            id="btn-interact-nearby"
            className="interact-prompt"
            onClick={() => sceneRef.current?.triggerInteract()}
          >
            <span>✨</span>
            <span>{nearbyObject.prompt ?? nearbyObject.label}</span>
            <span className="pixel-label" style={{ fontSize: '0.62rem', opacity: 0.75 }}>[E]</span>
          </button>
        </div>
      )}

      {/* Touch D-Pad + Actions for mobile */}
      {showTouch && !paused && (
        <div className="touch-controls">
          <div className="dpad">
            <div />
            <button className="dpad-btn" onPointerDown={setDir(0, -1)} onPointerUp={stopDir} onPointerCancel={stopDir} onPointerLeave={stopDir}>▲</button>
            <div />
            <button className="dpad-btn" onPointerDown={setDir(-1, 0)} onPointerUp={stopDir} onPointerCancel={stopDir} onPointerLeave={stopDir}>◀</button>
            <div />
            <button className="dpad-btn" onPointerDown={setDir(1, 0)} onPointerUp={stopDir} onPointerCancel={stopDir} onPointerLeave={stopDir}>▶</button>
            <div />
            <button className="dpad-btn" onPointerDown={setDir(0, 1)} onPointerUp={stopDir} onPointerCancel={stopDir} onPointerLeave={stopDir}>▼</button>
            <div />
          </div>
          <div className="touch-actions">
            <button className="touch-action-btn secondary" onClick={() => sceneRef.current?.toggleSit()}>SIT</button>
            <button className="touch-action-btn" onClick={() => sceneRef.current?.triggerInteract()}>ACT</button>
          </div>
        </div>
      )}
    </div>
  );
};
