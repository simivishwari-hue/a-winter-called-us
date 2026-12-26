import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ACHIEVEMENTS } from '../data/achievements';
import { CHAPTERS } from '../data/chapters';
import { GIFT_SHOP_ITEMS, SURPRISE_ENVELOPES } from '../data/items';
import { LOCATIONS } from '../data/locations';
import { MEMORIES } from '../data/memories';
import { audioEngine } from '../engine/audio';
import {
  clearAllSaves,
  createDefaultSave,
  importSaveJson,
  loadAutosave,
  loadFromSlot,
  saveAutosave,
  saveToSlot,
} from '../engine/saveSystem';
import { determineEnding, getAchievementReward, getAchievementTitle } from '../engine/storyEngine';
import type {
  ChapterId,
  CharacterAppearance,
  CharacterId,
  DialogueChoice,
  DialogueLine,
  EndingId,
  InteractableObject,
  LocationId,
  ModalType,
  MusicTrackId,
  NotificationItem,
  SaveState,
  SentGiftRecord,
  SettingsState,
  SurpriseEnvelope,
} from '../types/game';

export interface ActiveDialogue {
  lines: DialogueLine[];
  index: number;
  choices?: DialogueChoice[];
  chapterId?: ChapterId;
  nodeId?: string;
  onComplete?: () => void;
}

export interface ToastItem {
  id: string;
  title: string;
  body: string;
}

interface GameContextValue {
  state: SaveState;
  screen: 'title' | 'game';
  hasAutosave: boolean;
  activeModal: ModalType;
  modalParam: string | null;
  menuTab: string;
  dialogue: ActiveDialogue | null;
  nearbyObject: InteractableObject | null;
  transitionCard: { kicker: string; title: string; subtitle: string } | null;
  activeEnvelope: SurpriseEnvelope | null;
  activeNote: { title: string; body: string } | null;
  toasts: ToastItem[];
  startNewGame: () => void;
  continueGame: () => void;
  openModal: (modal: ModalType, param?: string | null) => void;
  closeModal: () => void;
  setMenuTab: (tab: string) => void;
  switchCharacter: (id: CharacterId) => void;
  updateAppearance: (id: CharacterId, partial: Partial<CharacterAppearance>, cost?: number, unlockId?: string) => void;
  travelTo: (locId: LocationId, spawnX?: number, spawnY?: number) => void;
  startChapter: (chapterId: ChapterId) => void;
  advanceDialogue: () => void;
  pickDialogueChoice: (choice: DialogueChoice) => void;
  closeDialogue: () => void;
  handleObjectInteract: (obj: InteractableObject) => void;
  setNearbyObject: (obj: InteractableObject | null) => void;
  addCoins: (amount: number, reason?: string) => void;
  spendCoins: (amount: number) => boolean;
  unlockMemory: (memoryId: string) => void;
  saveMemoryNote: (memoryId: string, note: string) => void;
  unlockAchievement: (achId: string) => void;
  setFlag: (key: string, val: boolean | string | number) => void;
  buyAndSendGift: (itemId: string, to: CharacterId | 'mr_fluff' | 'both', message: string, delivery: SentGiftRecord['deliveryMoment']) => boolean;
  buyRoomDecor: (itemId: string, room: 'sansii_room' | 'puru_room') => boolean;
  updateMrFluff: (partial: Partial<SaveState['mrFluff']>, cost?: number) => void;
  openRandomEnvelope: () => void;
  recordMiniGame: (gameId: string, score: number, coins: number) => void;
  playTrack: (trackId: MusicTrackId, unlockCost?: number) => void;
  addWish: (wishText: string) => void;
  hangOrnament: (memoryId: string) => void;
  setEndingScene: (sceneId: SaveState['chosenEndingScene']) => void;
  finishGameWithEnding: (forcedEnding?: EndingId) => void;
  updateSettings: (partial: Partial<SettingsState>) => void;
  saveManualSlot: (slot: 1 | 2 | 3) => void;
  loadManualSlot: (slot: 1 | 2 | 3) => boolean;
  importSave: (json: string) => void;
  resetGame: () => void;
  pushToast: (title: string, body: string) => void;
  updatePlayerPos: (x: number, y: number) => void;
  saveDoodle: (dataUrl: string) => void;
  adjustAwkwardness: (delta: number) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialAuto = useMemo(() => loadAutosave(), []);
  const [state, setState] = useState<SaveState>(() => initialAuto ?? createDefaultSave());
  const [hasAutosave, setHasAutosave] = useState<boolean>(Boolean(initialAuto?.started));
  const [screen, setScreen] = useState<'title' | 'game'>('title');
  const [activeModal, setActiveModal] = useState<ModalType>('none');
  const [modalParam, setModalParam] = useState<string | null>(null);
  const [menuTab, setMenuTab] = useState<string>('map');
  const [dialogue, setDialogue] = useState<ActiveDialogue | null>(null);
  const [nearbyObject, setNearbyObject] = useState<InteractableObject | null>(null);
  const [transitionCard, setTransitionCard] = useState<{ kicker: string; title: string; subtitle: string } | null>(null);
  const [activeEnvelope, setActiveEnvelope] = useState<SurpriseEnvelope | null>(null);
  const [activeNote, setActiveNote] = useState<{ title: string; body: string } | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const playerPosRef = useRef(state.playerPos);

  const pushToast = useCallback((title: string, body: string) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, body }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const addNotification = useCallback((prev: SaveState, item: Omit<NotificationItem, 'id' | 'timestamp'>): SaveState => {
    const entry: NotificationItem = {
      ...item,
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
    };
    return {
      ...prev,
      notifications: [entry, ...prev.notifications].slice(0, 40),
    };
  }, []);

  // Keep audio settings synchronized
  useEffect(() => {
    audioEngine.setSettings(state.settings.musicVolume, state.settings.sfxVolume, state.settings.muted);
  }, [state.settings.musicVolume, state.settings.sfxVolume, state.settings.muted]);

  // Autosave debounced
  useEffect(() => {
    if (!state.started) return;
    const t = window.setTimeout(() => {
      saveAutosave({ ...state, playerPos: playerPosRef.current });
      setHasAutosave(true);
    }, 450);
    return () => clearTimeout(t);
  }, [state]);

  const showTransition = useCallback((kicker: string, title: string, subtitle: string) => {
    if (state.settings.reducedMotion) return;
    setTransitionCard({ kicker, title, subtitle });
    window.setTimeout(() => setTransitionCard(null), 2500);
  }, [state.settings.reducedMotion]);

  const unlockAchievement = useCallback((achId: string) => {
    const def = ACHIEVEMENTS.find((a) => a.id === achId);
    if (!def) return;
    setState((prev) => {
      if (prev.unlockedAchievements.includes(achId)) return prev;
      audioEngine.playSfx('achievement');
      pushToast(`🏆 ${getAchievementTitle(achId)}`, `+${getAchievementReward(achId)} Warmth Coins`);
      return addNotification(
        {
          ...prev,
          unlockedAchievements: [...prev.unlockedAchievements, achId],
          warmthCoins: prev.warmthCoins + def.rewardCoins,
        },
        { title: `Achievement: ${def.title}`, body: def.description, kind: 'achievement' }
      );
    });
  }, [addNotification, pushToast]);

  const unlockMemory = useCallback((memoryId: string) => {
    const def = MEMORIES.find((m) => m.id === memoryId);
    if (!def) return;
    setState((prev) => {
      if (prev.unlockedMemories.includes(memoryId)) return prev;
      audioEngine.playSfx('shutter');
      pushToast('📸 Polaroid Saved', `${def.title} (${def.label})`);
      return addNotification(
        { ...prev, unlockedMemories: [...prev.unlockedMemories, memoryId] },
        { title: `Memory: ${def.title}`, body: def.description, kind: 'memory' }
      );
    });
  }, [addNotification, pushToast]);

  const addCoins = useCallback((amount: number, reason?: string) => {
    if (amount <= 0) return;
    audioEngine.playSfx('coin');
    setState((prev) => {
      const next = { ...prev, warmthCoins: prev.warmthCoins + amount };
      return reason ? addNotification(next, { title: `+${amount} Warmth Coins`, body: reason, kind: 'coin' }) : next;
    });
    if (reason) pushToast(`+${amount} Warmth Coins`, reason);
  }, [addNotification, pushToast]);

  const spendCoins = useCallback((amount: number): boolean => {
    let ok = false;
    setState((prev) => {
      if (prev.warmthCoins < amount) return prev;
      ok = true;
      return { ...prev, warmthCoins: prev.warmthCoins - amount };
    });
    return ok;
  }, []);

  const setFlag = useCallback((key: string, val: boolean | string | number) => {
    setState((prev) => ({ ...prev, flags: { ...prev.flags, [key]: val } }));
  }, []);

  const openModal = useCallback((modal: ModalType, param: string | null = null) => {
    audioEngine.playSfx('click');
    setModalParam(param);
    setActiveModal(modal);
  }, []);

  const closeModal = useCallback(() => {
    audioEngine.playSfx('click');
    setActiveModal('none');
    setModalParam(null);
  }, []);

  const startNewGame = useCallback(() => {
    audioEngine.unlock();
    audioEngine.playSfx('ping');
    const fresh = { ...createDefaultSave(), started: true };
    setState(fresh);
    saveAutosave(fresh);
    setHasAutosave(true);
    setScreen('game');
    setActiveModal('customise');
    audioEngine.startMusic('cozy_room');
    showTransition('Welcome to', 'Everfrost', 'Choose & customise Sansii and Puru');
  }, [showTransition]);

  const continueGame = useCallback(() => {
    audioEngine.unlock();
    audioEngine.playSfx('ping');
    setScreen('game');
    const loc = LOCATIONS[state.currentLocation];
    audioEngine.startMusic(state.currentTrack || loc.musicTrack);
    showTransition('Returning to', loc.name, 'Your story waits right where you left it');
  }, [showTransition, state.currentLocation, state.currentTrack]);

  const switchCharacter = useCallback((id: CharacterId) => {
    audioEngine.playSfx('click');
    setState((prev) => ({ ...prev, activeCharacter: id }));
    pushToast('Switched Character', `Now playing as ${id === 'sansii' ? 'Sansii' : 'Puru'}`);
  }, [pushToast]);

  const updateAppearance = useCallback((id: CharacterId, partial: Partial<CharacterAppearance>, cost = 0, unlockId?: string) => {
    setState((prev) => {
      if (cost > 0 && unlockId && !prev.unlockedCosmetics.includes(unlockId)) {
        if (prev.warmthCoins < cost) {
          pushToast('Not enough coins', `Need ${cost} Warmth Coins to unlock.`);
          return prev;
        }
        audioEngine.playSfx('coin');
        return {
          ...prev,
          warmthCoins: prev.warmthCoins - cost,
          unlockedCosmetics: [...prev.unlockedCosmetics, unlockId],
          appearances: {
            ...prev.appearances,
            [id]: { ...prev.appearances[id], ...partial },
          },
        };
      }
      return {
        ...prev,
        appearances: {
          ...prev.appearances,
          [id]: { ...prev.appearances[id], ...partial },
        },
      };
    });
  }, [pushToast]);

  const travelTo = useCallback((locId: LocationId, spawnX?: number, spawnY?: number) => {
    const loc = LOCATIONS[locId];
    if (!loc) return;
    audioEngine.playSfx('door');
    if (locId === 'secret_attic') {
      setState((prev) => ({
        ...prev,
        currentLocation: locId,
        playerPos: { x: spawnX ?? loc.spawnX, y: spawnY ?? loc.spawnY },
        flags: { ...prev.flags, found_secret_attic: true },
        completedQuests: prev.completedQuests.includes('q_hidden_attic') ? prev.completedQuests : [...prev.completedQuests, 'q_hidden_attic'],
      }));
      unlockAchievement('secret_attic_finder');
      unlockMemory('mem_secret_attic');
      audioEngine.playSfx('secret');
      showTransition('Secret Passage Found!', loc.name, loc.description);
    } else {
      setState((prev) => ({
        ...prev,
        currentLocation: locId,
        playerPos: { x: spawnX ?? loc.spawnX, y: spawnY ?? loc.spawnY },
      }));
      audioEngine.startMusic(loc.musicTrack);
      pushToast(`📍 ${loc.name}`, loc.chapterHint);
    }
    playerPosRef.current = { x: spawnX ?? loc.spawnX, y: spawnY ?? loc.spawnY };
    setActiveModal('none');
    setNearbyObject(null);
  }, [pushToast, showTransition, unlockAchievement, unlockMemory]);

  const runNodeEnter = useCallback((chapterId: ChapterId, nodeId: string) => {
    const ch = CHAPTERS[chapterId];
    const node = ch.nodes.find((n) => n.id === nodeId);
    if (!node) return;
    const e = node.onEnter;
    if (e) {
      setState((prev) => {
        const nextFlags = e.setFlag ? { ...prev.flags, [e.setFlag]: true } : prev.flags;
        const doneCh =
          e.setFlag?.endsWith('_done') && !prev.completedChapters.includes(chapterId)
            ? [...prev.completedChapters, chapterId]
            : prev.completedChapters;
        const nextCh: ChapterId =
          e.setFlag?.endsWith('_done') && ch.nextChapter ? ch.nextChapter : prev.currentChapter;
        return {
          ...prev,
          flags: nextFlags,
          completedChapters: doneCh,
          currentChapter: nextCh,
          warmthCoins: prev.warmthCoins + (e.coins ?? 0),
          awkwardness: Math.max(0, Math.min(100, prev.awkwardness + (e.awkwardnessDelta ?? 0))),
          activeQuests: e.startQuest && !prev.activeQuests.includes(e.startQuest) ? [...prev.activeQuests, e.startQuest] : prev.activeQuests,
          completedQuests: e.completeQuest && !prev.completedQuests.includes(e.completeQuest) ? [...prev.completedQuests, e.completeQuest] : prev.completedQuests,
        };
      });
      if (e.coins) audioEngine.playSfx('coin');
      if (e.unlockMemory) unlockMemory(e.unlockMemory);
      if (e.unlockAchievement) unlockAchievement(e.unlockAchievement);
      if (e.openModal) {
        window.setTimeout(() => openModal(e.openModal!.modal, e.openModal!.param ?? null), 500);
      }
    }
    setDialogue({
      lines: node.lines,
      index: 0,
      choices: node.choices,
      chapterId,
      nodeId,
    });
  }, [openModal, unlockAchievement, unlockMemory]);

  const startChapter = useCallback((chapterId: ChapterId) => {
    const ch = CHAPTERS[chapterId];
    if (!ch) return;
    setActiveModal('none');
    if (state.currentLocation !== ch.location) {
      const loc = LOCATIONS[ch.location];
      setState((prev) => ({
        ...prev,
        currentLocation: ch.location,
        playerPos: { x: loc.spawnX, y: loc.spawnY },
        currentChapter: chapterId,
      }));
      audioEngine.startMusic(loc.musicTrack);
    }
    showTransition(`Chapter ${ch.id}`, ch.title, ch.subtitle);
    window.setTimeout(() => {
      runNodeEnter(chapterId, ch.entryNodeId);
    }, state.settings.reducedMotion ? 50 : 650);
  }, [runNodeEnter, showTransition, state.currentLocation, state.settings.reducedMotion]);

  const advanceDialogue = useCallback(() => {
    if (!dialogue) return;
    if (dialogue.index < dialogue.lines.length - 1) {
      audioEngine.playSfx('click');
      setDialogue({ ...dialogue, index: dialogue.index + 1 });
      return;
    }
    // If there are choices on this node, wait for choice click
    if (dialogue.choices && dialogue.choices.length > 0) return;
    const cb = dialogue.onComplete;
    setDialogue(null);
    if (cb) cb();
  }, [dialogue]);

  const pickDialogueChoice = useCallback((choice: DialogueChoice) => {
    if (!dialogue) return;
    audioEngine.playSfx('click');

    setState((prev) => {
      const nextFlags = choice.setFlag ? { ...prev.flags, [choice.setFlag]: true } : prev.flags;
      const nextWeights = { ...prev.endingWeights };
      if (choice.endingWeights) {
        (Object.keys(choice.endingWeights) as EndingId[]).forEach((k) => {
          nextWeights[k] = (nextWeights[k] ?? 0) + (choice.endingWeights![k] ?? 0);
        });
      }
      const nextDecisions = choice.recordDecision
        ? [
            {
              id: `${Date.now()}_${choice.id}`,
              ...choice.recordDecision,
              character: prev.activeCharacter,
              timestamp: Date.now(),
            },
            ...prev.decisions,
          ]
        : prev.decisions;

      return {
        ...prev,
        flags: nextFlags,
        endingWeights: nextWeights,
        decisions: nextDecisions,
        warmthCoins: prev.warmthCoins + (choice.coins ?? 0),
        friendshipBond: Math.min(100, prev.friendshipBond + (choice.affinity ?? 0)),
        awkwardness: Math.max(0, Math.min(100, prev.awkwardness + (choice.awkwardnessDelta ?? 0))),
      };
    });

    if (choice.coins) audioEngine.playSfx('coin');
    if (choice.unlockMemory) unlockMemory(choice.unlockMemory);
    if (choice.unlockAchievement) unlockAchievement(choice.unlockAchievement);

    const chId = dialogue.chapterId;
    const nextNodeId = choice.next;
    const afterReaction = () => {
      if (chId && nextNodeId) {
        runNodeEnter(chId, nextNodeId);
      } else {
        setDialogue(null);
      }
    };

    if (choice.reaction && choice.reaction.length > 0) {
      setDialogue({
        lines: choice.reaction,
        index: 0,
        onComplete: afterReaction,
      });
    } else {
      afterReaction();
    }
  }, [dialogue, runNodeEnter, unlockAchievement, unlockMemory]);

  const closeDialogue = useCallback(() => setDialogue(null), []);

  const openRandomEnvelope = useCallback(() => {
    const unopened = SURPRISE_ENVELOPES.filter((e) => !state.openedEnvelopes.includes(e.id));
    const pool = unopened.length > 0 ? unopened : SURPRISE_ENVELOPES;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setActiveEnvelope(pick);
    openModal('envelope');
    if (!state.openedEnvelopes.includes(pick.id)) {
      setState((prev) => {
        const nextOpened = [...prev.openedEnvelopes, pick.id];
        return {
          ...prev,
          openedEnvelopes: nextOpened,
          warmthCoins: prev.warmthCoins + pick.coins,
          completedQuests: nextOpened.length >= 3 && !prev.completedQuests.includes('q_hidden_envelopes') ? [...prev.completedQuests, 'q_hidden_envelopes'] : prev.completedQuests,
        };
      });
      audioEngine.playSfx('gift');
    }
  }, [openModal, state.openedEnvelopes]);

  const handleObjectInteract = useCallback((obj: InteractableObject) => {
    if (dialogue) return;
    audioEngine.playSfx('click');

    // Memory Echo check when revisiting!
    const echo = obj.memoryEcho?.find((m) => Boolean(state.flags[m.flag]));
    const act = obj.action;

    if (act.type === 'travel') {
      if (act.target === 'secret_attic' && !state.flags['found_secret_attic']) {
        pushToast('✨ Secret Passage!', 'The burgundy bookshelf swung quietly open!');
      }
      travelTo(act.target, act.spawnX, act.spawnY);
      return;
    }

    if (act.type === 'open_modal') {
      openModal(act.modal, act.param ?? null);
      return;
    }

    if (act.type === 'chapter_start') {
      startChapter(act.chapter);
      return;
    }

    if (act.type === 'envelope') {
      openRandomEnvelope();
      return;
    }

    if (act.type === 'collect_note') {
      setActiveNote({ title: act.title, body: act.body });
      openModal('note_viewer');
      if (!state.foundNotes.includes(act.noteId)) {
        setState((prev) => {
          const nextNotes = [...prev.foundNotes, act.noteId];
          return {
            ...prev,
            foundNotes: nextNotes,
            warmthCoins: prev.warmthCoins + act.coins,
            completedQuests: nextNotes.length >= 2 && !prev.completedQuests.includes('q_side_notes') ? [...prev.completedQuests, 'q_side_notes'] : prev.completedQuests,
          };
        });
        audioEngine.playSfx('secret');
        unlockAchievement('note_collector');
        if (act.unlockMemory) unlockMemory(act.unlockMemory);
      }
      return;
    }

    if (act.type === 'treasure') {
      if (state.foundTreasures.includes(act.treasureId)) {
        pushToast('Already Found', `You already picked up the ${act.label}!`);
        return;
      }
      setState((prev) => {
        const nextTr = [...prev.foundTreasures, act.treasureId];
        return {
          ...prev,
          foundTreasures: nextTr,
          warmthCoins: prev.warmthCoins + act.coins,
          completedQuests: nextTr.length >= 3 && !prev.completedQuests.includes('q_side_treasure') ? [...prev.completedQuests, 'q_side_treasure'] : prev.completedQuests,
        };
      });
      audioEngine.playSfx('achievement');
      pushToast(`💎 Treasure Found: ${act.label}`, `+${act.coins} Warmth Coins!`);
      return;
    }

    if (act.type === 'dialogue' || act.type === 'sit') {
      const lines = [...act.lines];
      if (echo) {
        lines.push({ speaker: echo.speaker ?? 'narrator', emotion: 'cozy', text: echo.text });
      }
      setDialogue({
        lines,
        index: 0,
        onComplete: () => {
          if (act.coins) addCoins(act.coins, act.type === 'sit' ? `Rested at ${act.seatLabel}` : obj.label);
          if (act.type === 'dialogue') {
            if (act.setFlag) setFlag(act.setFlag, true);
            if (act.unlockMemory) unlockMemory(act.unlockMemory);
            if (act.unlockAchievement) unlockAchievement(act.unlockAchievement);
          }
        },
      });
    }
  }, [addCoins, dialogue, openModal, openRandomEnvelope, pushToast, setFlag, startChapter, state.flags, state.foundNotes, state.foundTreasures, travelTo, unlockAchievement, unlockMemory]);

  const saveMemoryNote = useCallback((memoryId: string, note: string) => {
    setState((prev) => ({ ...prev, memoryNotes: { ...prev.memoryNotes, [memoryId]: note } }));
    pushToast('Note Saved', 'Your scrapbook note is kept safely.');
  }, [pushToast]);

  const buyAndSendGift = useCallback((itemId: string, to: CharacterId | 'mr_fluff' | 'both', message: string, delivery: SentGiftRecord['deliveryMoment']) => {
    const item = GIFT_SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) return false;
    if (state.warmthCoins < item.cost) {
      pushToast('Not enough Warmth Coins', `Need ${item.cost} coins.`);
      return false;
    }
    const record: SentGiftRecord = {
      id: `${Date.now()}`,
      itemId,
      from: state.activeCharacter,
      to,
      message: message || 'For a wonderful friend in 2027!',
      deliveryMoment: delivery,
      timestamp: Date.now(),
    };
    audioEngine.playSfx('gift');
    pushToast(`🎁 Sent ${item.name}!`, item.secretNote ?? `Queued for ${to === 'both' ? 'both friends' : to}`);
    setState((prev) => {
      const nextFlags = { ...prev.flags };
      const nextTracks = [...prev.unlockedTracks];
      if (item.triggersSecret === 'secret_attic_open') {
        nextFlags['found_secret_attic'] = true;
        nextFlags['mystery_box_opened'] = true;
      }
      if (item.triggersSecret === 'track_memory_waltz' && !nextTracks.includes('memory_waltz')) {
        nextTracks.push('memory_waltz');
      }
      return {
        ...prev,
        warmthCoins: Math.max(0, prev.warmthCoins - item.cost),
        friendshipBond: Math.min(100, prev.friendshipBond + (item.warmthBonus ?? 5)),
        inventory: prev.inventory.includes(itemId) ? prev.inventory : [...prev.inventory, itemId],
        sentGifts: [record, ...prev.sentGifts],
        flags: nextFlags,
        unlockedTracks: nextTracks,
        endingWeights: { ...prev.endingWeights, thousand_moments: prev.endingWeights.thousand_moments + 1 },
      };
    });
    if (item.id === 'gift_mystery_box') {
      unlockAchievement('mystery_box_secret');
      unlockMemory('mem_secret_attic');
    }
    unlockAchievement('warmth_patron');
    return true;
  }, [pushToast, state.activeCharacter, state.warmthCoins, unlockAchievement, unlockMemory]);

  const buyRoomDecor = useCallback((itemId: string, room: 'sansii_room' | 'puru_room') => {
    const item = GIFT_SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item || state.roomDecor[room].includes(itemId)) return false;
    if (state.warmthCoins < item.cost) {
      pushToast('Not enough Warmth Coins', `Need ${item.cost} coins.`);
      return false;
    }
    audioEngine.playSfx('gift');
    pushToast('Room Decorated!', `Placed ${item.name} in ${room === 'sansii_room' ? "Sansii's Room" : "Puru's Room"}.`);
    setState((prev) => ({
      ...prev,
      warmthCoins: Math.max(0, prev.warmthCoins - item.cost),
      roomDecor: { ...prev.roomDecor, [room]: [...prev.roomDecor[room], itemId] },
    }));
    return true;
  }, [pushToast, state.roomDecor, state.warmthCoins]);

  const updateMrFluff = useCallback((partial: Partial<SaveState['mrFluff']>, cost = 0) => {
    setState((prev) => {
      if (cost > 0 && prev.warmthCoins < cost) {
        pushToast('Need more Warmth Coins', `${cost} coins required.`);
        return prev;
      }
      audioEngine.playSfx('click');
      return {
        ...prev,
        warmthCoins: prev.warmthCoins - cost,
        mrFluff: { ...prev.mrFluff, ...partial },
      };
    });
    unlockAchievement('fluff_bestie');
    unlockMemory('mem_mr_fluff_photo');
  }, [pushToast, unlockAchievement, unlockMemory]);

  const recordMiniGame = useCallback((gameId: string, score: number, coins: number) => {
    setState((prev) => {
      const nextPlayed = { ...prev.miniGamesPlayed, [gameId]: (prev.miniGamesPlayed[gameId] ?? 0) + 1 };
      const best = Math.max(prev.highScores[gameId] ?? 0, score);
      return {
        ...prev,
        miniGamesPlayed: nextPlayed,
        highScores: { ...prev.highScores, [gameId]: best },
        warmthCoins: prev.warmthCoins + coins,
        endingWeights: { ...prev.endingWeights, great_adventure: prev.endingWeights.great_adventure + 0.5 },
      };
    });
    if (coins > 0) {
      audioEngine.playSfx('coin');
      pushToast(`🎮 Game Complete!`, `+${coins} Warmth Coins earned!`);
    }
    if (Object.keys(state.miniGamesPlayed).length + 1 >= 2) {
      unlockAchievement('certified_chaos_duo');
    }
    if (gameId === 'arcade_generic' || gameId === 'racing') {
      unlockMemory('mem_arcade_chaos');
    }
  }, [pushToast, state.miniGamesPlayed, unlockAchievement, unlockMemory]);

  const playTrack = useCallback((trackId: MusicTrackId, unlockCost = 0) => {
    audioEngine.unlock();
    setState((prev) => {
      if (prev.unlockedTracks.includes(trackId)) {
        audioEngine.startMusic(trackId);
        return { ...prev, currentTrack: trackId };
      }
      if (unlockCost > 0 && prev.warmthCoins < unlockCost) {
        pushToast('Not enough coins', `Need ${unlockCost} Warmth Coins.`);
        return prev;
      }
      audioEngine.playSfx('gift');
      audioEngine.startMusic(trackId);
      return {
        ...prev,
        warmthCoins: prev.warmthCoins - unlockCost,
        unlockedTracks: [...prev.unlockedTracks, trackId],
        currentTrack: trackId,
      };
    });
  }, [pushToast]);

  const addWish = useCallback((wishText: string) => {
    setState((prev) => {
      if (prev.wishes.includes(wishText)) return prev;
      audioEngine.playSfx('firework');
      return { ...prev, wishes: [...prev.wishes, wishText] };
    });
  }, []);

  const hangOrnament = useCallback((memoryId: string) => {
    setState((prev) => {
      if (prev.hungOrnaments.includes(memoryId)) return prev;
      audioEngine.playSfx('ping');
      return { ...prev, hungOrnaments: [...prev.hungOrnaments, memoryId] };
    });
  }, []);

  const setEndingScene = useCallback((sceneId: SaveState['chosenEndingScene']) => {
    setState((prev) => ({ ...prev, chosenEndingScene: sceneId }));
  }, []);

  const finishGameWithEnding = useCallback((forcedEnding?: EndingId) => {
    const chosen = forcedEnding ?? determineEnding(state);
    audioEngine.playSfx('firework');
    setState((prev) => ({
      ...prev,
      currentEnding: chosen,
      achievedEndings: prev.achievedEndings.includes(chosen) ? prev.achievedEndings : [...prev.achievedEndings, chosen],
      completedChapters: prev.completedChapters.includes(7) ? prev.completedChapters : [...prev.completedChapters, 7],
      completedQuests: prev.completedQuests.includes('q_ch7_wish') ? prev.completedQuests : [...prev.completedQuests, 'q_ch7_wish'],
    }));
    unlockAchievement('wish_keeper');
    if (chosen === 'winter_we_made') {
      unlockAchievement('winter_we_made_unlock');
    }
    unlockMemory('mem_winter_wish');
    setActiveModal('ending');
  }, [state, unlockAchievement, unlockMemory]);

  const updateSettings = useCallback((partial: Partial<SettingsState>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...partial } }));
  }, []);

  const saveManualSlot = useCallback((slot: 1 | 2 | 3) => {
    saveToSlot(slot, { ...state, playerPos: playerPosRef.current }, `Slot ${slot} — Ch.${state.currentChapter}`);
    pushToast(`Saved to Slot ${slot}`, `${LOCATIONS[state.currentLocation].name}`);
    audioEngine.playSfx('click');
  }, [pushToast, state]);

  const loadManualSlot = useCallback((slot: 1 | 2 | 3) => {
    const loaded = loadFromSlot(slot);
    if (!loaded) return false;
    setState(loaded);
    setScreen('game');
    setActiveModal('none');
    pushToast(`Loaded Slot ${slot}`, `Back at ${LOCATIONS[loaded.currentLocation].name}`);
    return true;
  }, [pushToast]);

  const importSave = useCallback((json: string) => {
    const loaded = importSaveJson(json);
    setState(loaded);
    saveAutosave(loaded);
    setHasAutosave(true);
    setScreen('game');
    setActiveModal('none');
    pushToast('Save Imported!', 'Welcome back to Everfrost.');
  }, [pushToast]);

  const resetGame = useCallback(() => {
    clearAllSaves();
    const fresh = createDefaultSave();
    setState(fresh);
    setHasAutosave(false);
    setActiveModal('none');
    setDialogue(null);
    setScreen('title');
    pushToast('Save Reset', 'Fresh winter awaits.');
  }, [pushToast]);

  const updatePlayerPos = useCallback((x: number, y: number) => {
    playerPosRef.current = { x, y };
  }, []);

  const saveDoodle = useCallback((dataUrl: string) => {
    setState((prev) => ({ ...prev, doodleDataUrl: dataUrl }));
    unlockAchievement('doodle_artist');
    unlockMemory('mem_call_doodle');
    pushToast('Doodle Saved!', 'Added to your Call Room memories!');
  }, [pushToast, unlockAchievement, unlockMemory]);

  const adjustAwkwardness = useCallback((delta: number) => {
    setState((prev) => ({ ...prev, awkwardness: Math.max(0, Math.min(100, prev.awkwardness + delta)) }));
  }, []);

  const value: GameContextValue = {
    state,
    screen,
    hasAutosave,
    activeModal,
    modalParam,
    menuTab,
    dialogue,
    nearbyObject,
    transitionCard,
    activeEnvelope,
    activeNote,
    toasts,
    startNewGame,
    continueGame,
    openModal,
    closeModal,
    setMenuTab,
    switchCharacter,
    updateAppearance,
    travelTo,
    startChapter,
    advanceDialogue,
    pickDialogueChoice,
    closeDialogue,
    handleObjectInteract,
    setNearbyObject,
    addCoins,
    spendCoins,
    unlockMemory,
    saveMemoryNote,
    unlockAchievement,
    setFlag,
    buyAndSendGift,
    buyRoomDecor,
    updateMrFluff,
    openRandomEnvelope,
    recordMiniGame,
    playTrack,
    addWish,
    hangOrnament,
    setEndingScene,
    finishGameWithEnding,
    updateSettings,
    saveManualSlot,
    loadManualSlot,
    importSave,
    resetGame,
    pushToast,
    updatePlayerPos,
    saveDoodle,
    adjustAwkwardness,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
