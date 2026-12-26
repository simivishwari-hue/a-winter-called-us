export type CharacterId = 'sansii' | 'puru';

export type Emotion =
  | 'happy'
  | 'laughing'
  | 'teasing'
  | 'surprised'
  | 'sleepy'
  | 'cozy'
  | 'thoughtful'
  | 'awkward'
  | 'proud'
  | 'empathetic'
  | 'excited'
  | 'neutral';

export type WeatherType = 'snowy' | 'cloudy' | 'starry' | 'clear';
export type TimeOfDay = 'dawn' | 'day' | 'golden' | 'twilight' | 'night';

export type LocationId =
  | 'sansii_room'
  | 'puru_room'
  | 'everfrost_square'
  | 'railway_station'
  | 'comfort_cafe'
  | 'christmas_market'
  | 'arcade'
  | 'music_room'
  | 'highway_stop'
  | 'mountain_viewpoint'
  | 'lakeside_cabin'
  | 'stargazing_hill'
  | 'memory_shop'
  | 'secret_attic'
  | 'wish_garden';

export type MemoryCategory =
  | 'captured'
  | 'words'
  | 'sounds'
  | 'collected';

export type MemoryLabel = 'Real' | 'Everfrost story';

export type EndingId =
  | 'thousand_moments'
  | 'place_of_peace'
  | 'great_adventure'
  | 'winter_we_made';

export type EndingSceneId =
  | 'under_tree'
  | 'hill_snowfall'
  | 'scrapbook'
  | 'mystery_gift'
  | 'village_walk';

export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface CharacterAppearance {
  hairStyle: number;
  hairColor: string;
  skinTone: string;
  outfitId: string;
  scarfColor: string;
  accessoryId: string;
}

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  fullName: string;
  subtitle: string;
  personality: string;
  favoriteDrink: string;
  favoriteColor: string;
  defaultAppearance: CharacterAppearance;
  homeLocation: LocationId;
  accentColor: string;
  quirks: string[];
}

export interface CustomOption {
  id: string;
  label: string;
  color?: string;
  cost: number; // 0 = free starter
  description?: string;
}

export interface InteractableObject {
  id: string;
  label: string;
  kind:
    | 'computer'
    | 'photo'
    | 'decor'
    | 'belonging'
    | 'note'
    | 'door'
    | 'secret_door'
    | 'npc'
    | 'shop'
    | 'jukebox'
    | 'arcade'
    | 'bench'
    | 'tree'
    | 'lamp'
    | 'bed'
    | 'fireplace'
    | 'cocoa'
    | 'book'
    | 'teddy'
    | 'camera'
    | 'sign'
    | 'car'
    | 'telescope'
    | 'train'
    | 'stall'
    | 'museum'
    | 'mailbox';
  x: number; // tile x
  y: number; // tile y
  w?: number; // tile width
  h?: number; // tile height
  solid?: boolean;
  hiddenUntilFlag?: string;
  prompt?: string;
  action: ObjectAction;
  memoryEcho?: {
    flag: string;
    text: string;
    speaker?: CharacterId | 'narrator';
  }[];
  artVariant?: string;
}

export type ObjectAction =
  | { type: 'dialogue'; lines: DialogueLine[]; setFlag?: string; coins?: number; unlockMemory?: string; completeQuest?: string; unlockAchievement?: string }
  | { type: 'travel'; target: LocationId; spawnX?: number; spawnY?: number; requiresFlag?: string; lockedText?: string; label?: string }
  | { type: 'open_modal'; modal: ModalType; param?: string }
  | { type: 'sit'; seatLabel: string; lines: DialogueLine[]; coins?: number }
  | { type: 'chapter_start'; chapter: ChapterId }
  | { type: 'collect_note'; noteId: string; title: string; body: string; coins: number; unlockMemory?: string }
  | { type: 'treasure'; treasureId: string; label: string; coins: number; itemId?: string }
  | { type: 'envelope' };

export interface MapDecoration {
  type: 'pine' | 'house' | 'lamp' | 'fence' | 'snowman' | 'table' | 'chair' | 'rug' | 'shelf' | 'plant' | 'window' | 'fairy_lights' | 'gift_pile' | 'counter' | 'arcade_cab' | 'jukebox_deco' | 'fireplace_deco' | 'lantern' | 'train_deco' | 'stall_deco' | 'car_deco' | 'bench_deco' | 'wish_tree' | 'pond' | 'rock' | 'bed_deco' | 'desk_deco' | 'poster' | 'garland' | 'piano' | 'couch';
  x: number;
  y: number;
  w?: number;
  h?: number;
  color?: string;
  solid?: boolean;
  label?: string;
}

export interface LocationDef {
  id: LocationId;
  name: string;
  chapterHint: string;
  theme: 'room_sansii' | 'room_puru' | 'snow_town' | 'station' | 'cafe' | 'market' | 'arcade' | 'music' | 'highway' | 'mountain' | 'cabin' | 'stargaze' | 'shop' | 'secret' | 'garden';
  width: number; // tiles
  height: number; // tiles
  spawnX: number;
  spawnY: number;
  companionSpawnX: number;
  companionSpawnY: number;
  defaultWeather: WeatherType;
  defaultTime: TimeOfDay;
  musicTrack: MusicTrackId;
  description: string;
  indoor: boolean;
  mapX: number; // 0..100 for World Map UI
  mapY: number; // 0..100 for World Map UI
  objects: InteractableObject[];
  decorations: MapDecoration[];
  floorTint: string;
  wallTint?: string;
  ambientGlow?: string;
  requiresFlag?: string;
}

export interface DialogueChoice {
  id: string;
  text: string;
  tone?: 'funny' | 'sarcastic' | 'sweet' | 'curious' | 'unexpected' | 'supportive' | 'calm' | 'bold';
  next?: string; // node id or end
  reaction?: DialogueLine[];
  setFlag?: string;
  recordDecision?: {
    topic: string;
    choiceLabel: string;
    chapter: ChapterId;
    impact: string;
  };
  coins?: number;
  affinity?: number;
  awkwardnessDelta?: number;
  endingWeights?: Partial<Record<EndingId, number>>;
  unlockMemory?: string;
  unlockAchievement?: string;
  grantItem?: string;
  callbackKey?: string;
  callbackText?: string;
}

export interface DialogueLine {
  speaker: CharacterId | 'narrator' | 'system' | 'mr_fluff' | 'barista' | 'shopkeeper';
  speakerName?: string;
  emotion?: Emotion;
  text: string;
  callbackIf?: {
    flag: string;
    altText: string;
    altEmotion?: Emotion;
  };
}

export interface StoryNode {
  id: string;
  lines: DialogueLine[];
  choices?: DialogueChoice[];
  next?: string;
  onEnter?: {
    setFlag?: string;
    coins?: number;
    unlockMemory?: string;
    unlockAchievement?: string;
    completeQuest?: string;
    startQuest?: string;
    moveTo?: LocationId;
    openModal?: { modal: ModalType; param?: string };
    weather?: WeatherType;
    timeOfDay?: TimeOfDay;
    endingWeights?: Partial<Record<EndingId, number>>;
    awkwardnessDelta?: number;
  };
}

export interface ChapterDef {
  id: ChapterId;
  title: string;
  subtitle: string;
  location: LocationId;
  achievementId: string;
  summary: string;
  nodes: StoryNode[];
  entryNodeId: string;
  nextChapter?: ChapterId;
  activityHint?: string;
}

export interface DecisionRecord {
  id: string;
  chapter: ChapterId;
  topic: string;
  choiceLabel: string;
  impact: string;
  character: CharacterId;
  timestamp: number;
}

export interface MemoryItem {
  id: string;
  title: string;
  category: MemoryCategory;
  label: MemoryLabel;
  chapter: ChapterId | 0;
  description: string;
  note: string;
  artScene: string;
  isPlaceholder?: boolean;
  soundTrack?: MusicTrackId;
  replayChapter?: ChapterId;
  unlockedByDefault?: boolean;
}

export interface GiftItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  icon: string;
  kind: 'gift' | 'decor' | 'fluff' | 'music' | 'outfit' | 'accessory';
  triggersSecret?: string;
  secretNote?: string;
  warmthBonus?: number;
}

export interface SentGiftRecord {
  id: string;
  itemId: string;
  from: CharacterId;
  to: CharacterId | 'mr_fluff' | 'both';
  message: string;
  deliveryMoment: 'right_now' | 'cafe_visit' | 'stargazing' | 'new_year';
  timestamp: number;
}

export interface MrFluffState {
  name: string;
  outfit: string;
  accessory: string;
  roomLocation: LocationId;
  decorItems: string[];
  petCount: number;
  lastReminderIndex: number;
}

export interface SurpriseEnvelope {
  id: string;
  kind: 'question' | 'appreciation' | 'compliment' | 'reminder' | 'new_year';
  title: string;
  body: string;
  from: string;
  coins: number;
}

export interface QuestDef {
  id: string;
  title: string;
  description: string;
  kind: 'main' | 'side' | 'hidden';
  chapter: ChapterId | 0;
  location?: LocationId;
  rewardCoins: number;
  hint: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  hidden?: boolean;
  rewardCoins: number;
}

export type MusicTrackId =
  | 'everfrost_title'
  | 'cozy_room'
  | 'late_night_lofi'
  | 'station_snow'
  | 'christmas_market'
  | 'arcade_chip'
  | 'highway_breeze'
  | 'fireplace_hymn'
  | 'memory_waltz'
  | 'wish_garden';

export type ModalType =
  | 'none'
  | 'customise'
  | 'menu'
  | 'chat'
  | 'call_room'
  | 'drive'
  | 'minigame'
  | 'shop'
  | 'museum'
  | 'fluff'
  | 'jukebox'
  | 'wish_garden'
  | 'ending'
  | 'envelope'
  | 'note_viewer'
  | 'transition';

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  kind: 'coin' | 'achievement' | 'memory' | 'quest' | 'story' | 'gift' | 'system';
  timestamp: number;
  read?: boolean;
}

export interface SettingsState {
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
  weatherOverride: WeatherType | 'auto';
  timeOverride: TimeOfDay | 'auto';
  textSpeed: 'slow' | 'normal' | 'fast';
  touchControls: 'auto' | 'on' | 'off';
  reducedMotion: boolean;
}

export interface SaveState {
  version: number;
  slotLabel?: string;
  updatedAt: number;
  started: boolean;
  activeCharacter: CharacterId;
  appearances: Record<CharacterId, CharacterAppearance>;
  unlockedCosmetics: string[];
  currentLocation: LocationId;
  playerPos: { x: number; y: number };
  currentChapter: ChapterId;
  completedChapters: ChapterId[];
  warmthCoins: number;
  friendshipBond: number;
  awkwardness: number; // 0..100 for Ch3
  flags: Record<string, boolean | string | number>;
  decisions: DecisionRecord[];
  callbacks: Record<string, string>;
  endingWeights: Record<EndingId, number>;
  unlockedMemories: string[];
  memoryNotes: Record<string, string>;
  unlockedAchievements: string[];
  inventory: string[];
  sentGifts: SentGiftRecord[];
  roomDecor: Record<'sansii_room' | 'puru_room', string[]>;
  foundNotes: string[];
  foundTreasures: string[];
  openedEnvelopes: string[];
  completedQuests: string[];
  activeQuests: string[];
  miniGamesPlayed: Record<string, number>;
  highScores: Record<string, number>;
  unlockedTracks: MusicTrackId[];
  currentTrack: MusicTrackId;
  mrFluff: MrFluffState;
  wishes: string[];
  hungOrnaments: string[];
  chosenEndingScene: EndingSceneId;
  achievedEndings: EndingId[];
  currentEnding: EndingId | null;
  chatHistory: Record<string, { sender: string; text: string; time: string }[]>;
  doodleDataUrl: string | null;
  notifications: NotificationItem[];
  settings: SettingsState;
}
