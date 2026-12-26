import type { GiftItem, MusicTrackId, SurpriseEnvelope } from '../types/game';

export const GIFT_SHOP_ITEMS: GiftItem[] = [
  {
    id: 'gift_teddy',
    name: 'Mini Teddy Plush',
    description: 'A stitched Everfrost cousin of Mr. Fluff that fits on any bookshelf.',
    cost: 30,
    icon: 'bear',
    kind: 'gift',
    warmthBonus: 8,
  },
  {
    id: 'gift_cocoa',
    name: 'Spiced Hot Chocolate Kit',
    description: 'Cinnamon sticks, dark cocoa, and absurdly tiny marshmallows.',
    cost: 20,
    icon: 'mug',
    kind: 'gift',
    warmthBonus: 6,
  },
  {
    id: 'gift_music_box',
    name: 'Brass Music Box',
    description: 'Wind it twice to play the original Everfrost celesta waltz.',
    cost: 45,
    icon: 'music',
    kind: 'gift',
    triggersSecret: 'track_memory_waltz',
    secretNote: 'Unlocks "Memory Waltz" in the Jukebox!',
    warmthBonus: 10,
  },
  {
    id: 'gift_snow_globe',
    name: 'Everfrost Snow Globe',
    description: 'Shakes up tiny golden stars and miniature pine trees.',
    cost: 35,
    icon: 'globe',
    kind: 'gift',
    warmthBonus: 9,
  },
  {
    id: 'gift_bracelet',
    name: 'Braided Friendship Bracelet',
    description: 'Burgundy, forest green, and gold thread — pure friendship energy.',
    cost: 25,
    icon: 'bracelet',
    kind: 'gift',
    warmthBonus: 10,
  },
  {
    id: 'gift_postcard',
    name: 'Winter Postcard Set',
    description: 'Hand-stamped cards from the Railway Station and Stargazing Hill.',
    cost: 15,
    icon: 'postcard',
    kind: 'gift',
    warmthBonus: 5,
  },
  {
    id: 'gift_lantern',
    name: 'Paper Wishing Lantern',
    description: 'Glows with warm amber light during the Winter Wish finale.',
    cost: 30,
    icon: 'lantern',
    kind: 'gift',
    warmthBonus: 8,
  },
  {
    id: 'gift_letter',
    name: 'Wax-Sealed Letter Kit',
    description: 'Cream parchment and burgundy wax for notes worth keeping.',
    cost: 20,
    icon: 'letter',
    kind: 'gift',
    warmthBonus: 7,
  },
  {
    id: 'gift_frame',
    name: 'Polaroid Photo Frame',
    description: 'A walnut desk frame for your favorite Captured Moment.',
    cost: 25,
    icon: 'frame',
    kind: 'gift',
    warmthBonus: 7,
  },
  {
    id: 'gift_mystery_box',
    name: 'The Mystery Box',
    description: 'Tied with deep-teal ribbon. The shopkeeper just smiles mysteriously.',
    cost: 55,
    icon: 'mystery',
    kind: 'gift',
    triggersSecret: 'secret_attic_open',
    secretNote: 'Inside is a brass key stamped "ATTIC" — it unlocks the Secret Attic behind the bookshelf!',
    warmthBonus: 15,
  },
  // Room Decor
  {
    id: 'decor_fairy_lights',
    name: 'Warm Fairy String Lights',
    description: 'Soft golden bulbs to drape across either cozy bedroom.',
    cost: 25,
    icon: 'lights',
    kind: 'decor',
  },
  {
    id: 'decor_mini_tree',
    name: 'Tabletop Pine Tree',
    description: 'A little frosted tree with cream ribbons.',
    cost: 30,
    icon: 'tree',
    kind: 'decor',
  },
  {
    id: 'decor_star_lamp',
    name: 'Stargazer Desk Lamp',
    description: 'Projects tiny teal constellations onto the bedroom wall.',
    cost: 35,
    icon: 'lamp',
    kind: 'decor',
  },
  {
    id: 'decor_polaroid_wall',
    name: 'Twine Polaroid Garland',
    description: 'Pins extra memories above the computer desk.',
    cost: 25,
    icon: 'garland',
    kind: 'decor',
  },
];

export const MR_FLUFF_OUTFITS = [
  { id: 'classic', label: 'Classic Cream Ribbon', color: '#f6efe2', cost: 0 },
  { id: 'burgundy_scarf', label: 'Burgundy Knit Scarf', color: '#6e2433', cost: 0 },
  { id: 'forest_vest', label: 'Forest Ranger Vest', color: '#1f4436', cost: 15 },
  { id: 'gold_cape', label: 'Golden Starlight Cape', color: '#e6b85c', cost: 25 },
  { id: 'teal_pajamas', label: 'Cozy Teal Pajamas', color: '#153b44', cost: 20 },
];

export const MR_FLUFF_ACCESSORIES = [
  { id: 'none', label: 'Just Ears', cost: 0 },
  { id: 'bow', label: 'Tiny Bowtie', cost: 0 },
  { id: 'glasses', label: 'Professor Specs', cost: 10 },
  { id: 'crown', label: 'Paper Crown', cost: 20 },
  { id: 'beanie', label: 'Snowflake Beanie', cost: 15 },
  { id: 'mug', label: 'Mini Cocoa Mug', cost: 15 },
];

export const MR_FLUFF_REMINDERS = [
  'Mr. Fluff clears his throat: "Drink a sip of water before your next joke, champion."',
  'Mr. Fluff adjusts his scarf: "Reminder: good friends are basically portable fireplaces."',
  'Mr. Fluff stares solemnly: "If you lost Rock-Paper-Scissors, demand a dramatic rematch."',
  'Mr. Fluff whispers: "You are doing way better than you give yourself credit for today."',
  'Mr. Fluff waves a paw: "No snowball fights allowed in Everfrost — only snacks and questionable playlists."',
  'Mr. Fluff announces: "Important 2027 forecast: 100% chance of tea, music, and unscheduled laughter."',
  'Mr. Fluff nods wisely: "Stretch your shoulders! Even pixel-art heroes need posture checks."',
  'Mr. Fluff grins: "Puru and Sansii officially tied for Chief Chaos Coordinator."',
];

export const SURPRISE_ENVELOPES: SurpriseEnvelope[] = [
  {
    id: 'env_1',
    kind: 'question',
    title: 'Envelope #1 — Random Question',
    body: 'If you two could open a tiny café in Everfrost for one winter, what bizarre signature drink would you put on the chalkboard?',
    from: 'Everfrost Post',
    coins: 10,
  },
  {
    id: 'env_2',
    kind: 'appreciation',
    title: 'Envelope #2 — Little Appreciation',
    body: 'Some friendships feel loud like fireworks; the best ones can be loud OR quiet like warm cocoa after snow. Glad this town has both.',
    from: 'Sansii',
    coins: 12,
  },
  {
    id: 'env_3',
    kind: 'compliment',
    title: 'Envelope #3 — Certified Compliment',
    body: 'Official notice from Everfrost Town Hall: Puru (Pushkar) is hereby awarded Five Stars for being genuinely kind, sharp, and easy to laugh with.',
    from: 'Everfrost Town Hall',
    coins: 12,
  },
  {
    id: 'env_4',
    kind: 'reminder',
    title: 'Envelope #4 — Gentle Reminder',
    body: 'Heavy days pass, noisy thoughts quiet down, and you never have to solve all of tomorrow tonight. Take the next small cozy step.',
    from: 'Mr. Fluff',
    coins: 10,
  },
  {
    id: 'env_5',
    kind: 'new_year',
    title: 'Envelope #5 — New Year 2027 Note',
    body: 'Here is to a 2027 full of calm mornings, exciting doors opening, sturdy health, big wins, and unexpected good stories.',
    from: 'Wish Garden Post',
    coins: 15,
  },
  {
    id: 'env_6',
    kind: 'question',
    title: 'Envelope #6 — Midnight Debate',
    body: 'Be honest: window seat on the snowy train, or aisle seat closest to the snack cart?',
    from: 'Railway Clerk',
    coins: 10,
  },
];

export const JUKEBOX_TRACKS: {
  id: MusicTrackId;
  title: string;
  mood: string;
  cost: number;
  defaultUnlocked: boolean;
}[] = [
  { id: 'everfrost_title', title: 'Snowfall Over Everfrost', mood: 'Celesta & warm pads', cost: 0, defaultUnlocked: true },
  { id: 'cozy_room', title: 'Lamp Light & Sweater Weather', mood: 'Soft music box', cost: 0, defaultUnlocked: true },
  { id: 'late_night_lofi', title: 'Three Dots After Midnight', mood: 'Chill electric piano', cost: 0, defaultUnlocked: true },
  { id: 'station_snow', title: 'Platform 7 in December', mood: 'Wistful chimes', cost: 0, defaultUnlocked: true },
  { id: 'christmas_market', title: 'Cinnamon & Fairy Lights', mood: 'Festive waltz', cost: 0, defaultUnlocked: true },
  { id: 'arcade_chip', title: 'Certified Chaos 8-Bit', mood: 'Retro chip groove', cost: 20, defaultUnlocked: false },
  { id: 'highway_breeze', title: 'Headlights Through the Pines', mood: 'Night drive synth', cost: 20, defaultUnlocked: false },
  { id: 'fireplace_hymn', title: 'Embers & Hot Cocoa', mood: 'Gentle acoustic bells', cost: 20, defaultUnlocked: false },
  { id: 'memory_waltz', title: 'The Little Memory Waltz', mood: 'Brass music box', cost: 25, defaultUnlocked: false },
  { id: 'wish_garden', title: 'Lanterns for 2027', mood: 'Starlit finale', cost: 0, defaultUnlocked: true },
];

export const WISHING_TREE_WISHES = [
  { id: 'health', label: 'Good Health', note: 'Steady energy, restful sleep, and feeling strong through every season.' },
  { id: 'happiness', label: 'Real Happiness', note: 'Unforced smiles and light-hearted moments on ordinary Tuesdays.' },
  { id: 'peaceful_mornings', label: 'Peaceful Mornings', note: 'Slow sips, calm skies, and zero panic before noon.' },
  { id: 'courage', label: 'Courage', note: 'Bravery to try bold things even when they feel a bit scary at first.' },
  { id: 'education', label: 'Education & Curiosity', note: 'Sharp focus, exciting ideas, and teachers or mentors who inspire.' },
  { id: 'career', label: 'Career & Craft', note: 'Work that respects your effort and celebrates what you build.' },
  { id: 'opportunities', label: 'New Opportunities', note: 'Right-time doors opening in places you didn’t even expect.' },
  { id: 'new_experiences', label: 'New Experiences', note: 'New cities, new playlists, good food, and stories worth retelling.' },
  { id: 'laughter', label: 'Endless Laughter', note: 'Inside jokes, funny detours, and belly-laughs that fix bad moods.' },
  { id: 'friendship', label: 'Lasting Friendship', note: 'Good people in your corner — and a warm Everfrost welcome anytime.' },
];
