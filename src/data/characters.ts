import type { CharacterId, CharacterProfile, CustomOption } from '../types/game';

export const CHARACTERS: Record<CharacterId, CharacterProfile> = {
  sansii: {
    id: 'sansii',
    name: 'Sansii',
    fullName: 'Sansii',
    subtitle: 'Story-keeper & Late-Night Conversationalist',
    personality: 'Thoughtful, gently sarcastic, notices small details, saves good moments like Polaroids.',
    favoriteDrink: 'Spiced hot chocolate with extra marshmallows',
    favoriteColor: '#6e2433',
    homeLocation: 'sansii_room',
    accentColor: '#8d3345',
    defaultAppearance: {
      hairStyle: 1,
      hairColor: '#2c1e1a',
      skinTone: '#e8c2a0',
      outfitId: 'burgundy_sweater',
      scarfColor: '#e6b85c',
      accessoryId: 'none',
    },
    quirks: [
      'Types three replies, deletes two, sends the funny one',
      'Keeps screenshots of good jokes for rainy days',
      'Always brings an extra pen and a random question',
    ],
  },
  puru: {
    id: 'puru',
    name: 'Puru',
    fullName: 'Puru (Pushkar)',
    subtitle: 'Co-Adventurer & Certified Good-Vibes Chaos',
    personality: 'Warm, quick-witted, unexpectedly funny, steady when things get noisy, great at turning ordinary days memorable.',
    favoriteDrink: 'Hot cocoa or chai on a chilly evening',
    favoriteColor: '#1f4436',
    homeLocation: 'puru_room',
    accentColor: '#2f5e4b',
    defaultAppearance: {
      hairStyle: 0,
      hairColor: '#1e1918',
      skinTone: '#dfad86',
      outfitId: 'forest_parka',
      scarfColor: '#f6efe2',
      accessoryId: 'none',
    },
    quirks: [
      'Drops the most iconic one-liner right when you least expect it',
      'Makes long conversations feel like five minutes',
      'Secretly competitive at tiny arcade mini-games',
    ],
  },
};

export const HAIR_STYLES: CustomOption[] = [
  { id: '0', label: 'Classic Short', cost: 0 },
  { id: '1', label: 'Layered Bob', cost: 0 },
  { id: '2', label: 'Cozy Waves', cost: 0 },
  { id: '3', label: 'Messy Fringe', cost: 0 },
  { id: '4', label: 'Winter Bun', cost: 15 },
];

export const HAIR_COLORS = [
  { id: '#1e1918', label: 'Espresso Black' },
  { id: '#2c1e1a', label: 'Dark Chestnut' },
  { id: '#4e3124', label: 'Warm Walnut' },
  { id: '#6e2433', label: 'Plum Berry' },
  { id: '#8b5e34', label: 'Toffee' },
  { id: '#b7894a', label: 'Honey Gold' },
];

export const SKIN_TONES = [
  { id: '#f5d9bf', label: 'Porcelain' },
  { id: '#e8c2a0', label: 'Warm Ivory' },
  { id: '#dfad86', label: 'Sandstone' },
  { id: '#c68d65', label: 'Golden Honey' },
  { id: '#a66e4a', label: 'Caramel' },
  { id: '#7c4c33', label: 'Deep Cocoa' },
];

export const OUTFIT_OPTIONS: CustomOption[] = [
  { id: 'burgundy_sweater', label: 'Burgundy Knit Sweater', color: '#6e2433', cost: 0, description: 'Soft wool with a cream snowflake stripe.' },
  { id: 'forest_parka', label: 'Forest Pine Coat', color: '#1f4436', cost: 0, description: 'Weather-proof winter coat built for Everfrost winds.' },
  { id: 'teal_cardigan', label: 'Deep Teal Cardigan', color: '#153b44', cost: 0, description: 'Over-layered comfort for café booths and long calls.' },
  { id: 'cream_turtleneck', label: 'Cream Fireside Knit', color: '#efe4cf', cost: 0, description: 'Warm oatmeal knit with gold buttons.' },
  { id: 'gold_duffle', label: 'Mustard Duffle Coat', color: '#c49134', cost: 25, description: 'Bright enough to spot across a snowy railway platform.' },
  { id: 'starlight_hoodie', label: 'Starlight Everfrost Hoodie', color: '#203b54', cost: 35, description: 'Embroidered with tiny gold constellations.' },
];

export const SCARF_COLORS = [
  { id: '#e6b85c', label: 'Warm Gold' },
  { id: '#f6efe2', label: 'Winter Cream' },
  { id: '#8d3345', label: 'Cranberry' },
  { id: '#2f5e4b', label: 'Evergreen' },
  { id: '#286472', label: 'Frost Teal' },
  { id: '#b56e4b', label: 'Cinnamon' },
];

export const ACCESSORY_OPTIONS: CustomOption[] = [
  { id: 'none', label: 'None', cost: 0 },
  { id: 'glasses', label: 'Round Glasses', cost: 0 },
  { id: 'beanie', label: 'Pom-Pom Beanie', cost: 0 },
  { id: 'earmuffs', label: 'Fluffy Earmuffs', cost: 20 },
  { id: 'beret', label: 'Burgundy Beret', cost: 25 },
  { id: 'headphones', label: 'Retro Headphones', cost: 30 },
  { id: 'santa_hat', label: 'Everfrost Cap', cost: 20 },
  { id: 'camera_strap', label: 'Polaroid Strap', cost: 35 },
];
