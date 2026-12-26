import { CHARACTERS } from '../data/characters';
import { JUKEBOX_TRACKS } from '../data/items';
import { MEMORIES } from '../data/memories';
import type { SaveState } from '../types/game';

const AUTOSAVE_KEY = 'everfrost_autosave_v1';
const SLOT_PREFIX = 'everfrost_slot_v1_';

export const SAVE_VERSION = 1;

export function createDefaultSave(): SaveState {
  return {
    version: SAVE_VERSION,
    slotLabel: 'Autosave',
    updatedAt: Date.now(),
    started: false,
    activeCharacter: 'sansii',
    appearances: {
      sansii: { ...CHARACTERS.sansii.defaultAppearance },
      puru: { ...CHARACTERS.puru.defaultAppearance },
    },
    unlockedCosmetics: [
      'burgundy_sweater',
      'forest_parka',
      'teal_cardigan',
      'cream_turtleneck',
      'none',
      'glasses',
      'beanie',
      '0',
      '1',
      '2',
      '3',
    ],
    currentLocation: 'sansii_room',
    playerPos: { x: 6, y: 6 },
    currentChapter: 1,
    completedChapters: [],
    warmthCoins: 45,
    friendshipBond: 15,
    awkwardness: 30,
    flags: {},
    decisions: [],
    callbacks: {},
    endingWeights: {
      thousand_moments: 1,
      place_of_peace: 1,
      great_adventure: 1,
      winter_we_made: 0,
    },
    unlockedMemories: MEMORIES.filter((m) => m.unlockedByDefault).map((m) => m.id),
    memoryNotes: {},
    unlockedAchievements: [],
    inventory: ['gift_postcard'],
    sentGifts: [],
    roomDecor: {
      sansii_room: [],
      puru_room: [],
    },
    foundNotes: [],
    foundTreasures: [],
    openedEnvelopes: [],
    completedQuests: [],
    activeQuests: ['q_ch1_hello', 'q_side_notes'],
    miniGamesPlayed: {},
    highScores: {},
    unlockedTracks: JUKEBOX_TRACKS.filter((t) => t.defaultUnlocked).map((t) => t.id),
    currentTrack: 'everfrost_title',
    mrFluff: {
      name: 'Mr. Fluff',
      outfit: 'burgundy_scarf',
      accessory: 'bow',
      roomLocation: 'sansii_room',
      decorItems: [],
      petCount: 0,
      lastReminderIndex: 0,
    },
    wishes: [],
    hungOrnaments: [],
    chosenEndingScene: 'under_tree',
    achievedEndings: [],
    currentEnding: null,
    chatHistory: {},
    doodleDataUrl: null,
    notifications: [
      {
        id: 'welcome_notif',
        title: 'Welcome to Everfrost',
        body: 'Explore both cozy rooms, click objects, or start Chapter 1 from the glowing laptop!',
        kind: 'system',
        timestamp: Date.now(),
      },
    ],
    settings: {
      musicVolume: 0.45,
      sfxVolume: 0.6,
      muted: false,
      weatherOverride: 'auto',
      timeOverride: 'auto',
      textSpeed: 'normal',
      touchControls: 'auto',
      reducedMotion: false,
    },
  };
}

function mergeWithDefaults(parsed: Partial<SaveState>): SaveState {
  const base = createDefaultSave();
  return {
    ...base,
    ...parsed,
    appearances: {
      sansii: { ...base.appearances.sansii, ...(parsed.appearances?.sansii ?? {}) },
      puru: { ...base.appearances.puru, ...(parsed.appearances?.puru ?? {}) },
    },
    endingWeights: { ...base.endingWeights, ...(parsed.endingWeights ?? {}) },
    roomDecor: {
      sansii_room: parsed.roomDecor?.sansii_room ?? [],
      puru_room: parsed.roomDecor?.puru_room ?? [],
    },
    mrFluff: { ...base.mrFluff, ...(parsed.mrFluff ?? {}) },
    settings: { ...base.settings, ...(parsed.settings ?? {}) },
  };
}

export function saveAutosave(state: SaveState): void {
  try {
    const payload: SaveState = { ...state, updatedAt: Date.now(), slotLabel: 'Autosave' };
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(payload));
  } catch {
    // ignore quota errors gracefully
  }
}

export function loadAutosave(): SaveState | null {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    if (!parsed || typeof parsed !== 'object') return null;
    return mergeWithDefaults(parsed);
  } catch {
    return null;
  }
}

export function saveToSlot(slot: 1 | 2 | 3, state: SaveState, label?: string): void {
  try {
    const payload: SaveState = {
      ...state,
      updatedAt: Date.now(),
      slotLabel: label || `Slot ${slot}`,
    };
    localStorage.setItem(`${SLOT_PREFIX}${slot}`, JSON.stringify(payload));
  } catch {
    // ignore
  }
}

export function loadFromSlot(slot: 1 | 2 | 3): SaveState | null {
  try {
    const raw = localStorage.getItem(`${SLOT_PREFIX}${slot}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    return mergeWithDefaults(parsed);
  } catch {
    return null;
  }
}

export function listSlots(): Array<{ slot: 1 | 2 | 3; data: SaveState | null }> {
  return ([1, 2, 3] as const).map((slot) => ({
    slot,
    data: loadFromSlot(slot),
  }));
}

export function clearAllSaves(): void {
  try {
    localStorage.removeItem(AUTOSAVE_KEY);
    for (const s of [1, 2, 3]) {
      localStorage.removeItem(`${SLOT_PREFIX}${s}`);
    }
  } catch {
    // ignore
  }
}

export function exportSaveJson(state: SaveState): string {
  return JSON.stringify({ ...state, updatedAt: Date.now() }, null, 2);
}

export function importSaveJson(raw: string): SaveState {
  const parsed = JSON.parse(raw) as Partial<SaveState>;
  if (!parsed || typeof parsed !== 'object' || typeof parsed.warmthCoins !== 'number') {
    throw new Error('This file does not look like a valid Everfrost save.');
  }
  return mergeWithDefaults(parsed);
}
