// Mini-game content data (original, fictional, cozy friendship tone)

export const TWO_TRUTHS_ROUNDS = [
  {
    prompt: 'Sansii’s Everfrost Round — spot the lie!',
    options: [
      { text: 'I keep a folder of funny screenshots for rough days.', isLie: false },
      { text: 'I once ate ice cream outside during a blizzard and defended my choice.', isLie: false },
      { text: 'I have never typed a reply, deleted it three times, and still sent "lol".', isLie: true },
    ],
    reveal: 'Caught instantly! Deleting three drafts before sending "lol" is basically a full-time hobby.',
  },
  {
    prompt: 'Puru’s Everfrost Round — spot the lie!',
    options: [
      { text: 'I can turn any serious moment into a tiny comedy sketch.', isLie: false },
      { text: 'I always lose arcade games on purpose to be polite.', isLie: true },
      { text: 'Hot cocoa tastes twice as good after a cold walk.', isLie: false },
    ],
    reveal: 'Puru definitely plays to win at the arcade — polite losing is strictly fictional!',
  },
];

export const EMOJI_DETECTIVE = [
  { emojis: '🚂 ❄️ 🧣', answer: 'Winter train arrival', options: ['Winter train arrival', 'Late night gaming', 'Ski race', 'Baking cookies'] },
  { emojis: '☕ 🪟 🌨️', answer: 'Hot cocoa by a snowy window', options: ['Mountain hike', 'Hot cocoa by a snowy window', 'Arcade marathon', 'Road trip snack'] },
  { emojis: '🚗 🎵 🌙', answer: 'Late-night highway drive', options: ['Library study', 'Late-night highway drive', 'Train ticket', 'Gift wrapping'] },
  { emojis: '🐻 🎀 📸', answer: 'Mr. Fluff’s Polaroid shoot', options: ['Mr. Fluff’s Polaroid shoot', 'Fishing trip', 'Morning alarm', 'Ice skating'] },
  { emojis: '🏮 ✨ 🎄', answer: 'Lanterns in the Wish Garden', options: ['Fire drill', 'Lanterns in the Wish Garden', 'Rainy bus stop', 'Coffee spill'] },
];

export const GUESS_FAVOURITE = [
  {
    question: 'In Everfrost, what’s the undisputed cozy winter snack?',
    options: ['Warm cinnamon buns', 'Plain dry toast', 'Mystery pickles', 'Iced celery'],
    answer: 0,
    note: 'Warm cinnamon buns win by a landslide — zero debate allowed.',
  },
  {
    question: 'Best seat on a rainy/snowy evening road trip?',
    options: ['Window seat + DJ control', 'Trunk next to luggage', 'Roof rack (freezing)', 'Back-middle seat'],
    answer: 0,
    note: 'Window seat plus playlist control is peak friendship power.',
  },
  {
    question: 'What belongs inside the ideal Christmas mug?',
    options: ['Spiced hot cocoa + extra marshmallows', 'Warm sparkling water', 'Leftover soup', 'Just steam'],
    answer: 0,
    note: 'Extra marshmallows is non-negotiable in Everfrost.',
  },
];

export const RANDOM_QUESTIONS = [
  'If we had a 24-hour teleport pass to one snowy village, what’s the very first thing we’d do?',
  'Which fictional mascot would be our chaotic third teammate: a polite owl, a sleepy bear, or a dramatic penguin?',
  'What’s one small habit that instantly makes a weird day 10% better?',
  'If our friendship had a loading-screen tip, what would it say?',
  'Would you rather live in a lighthouse overlooking the sea or a cabin beside a snowy pine lake?',
];

export const PERSONALITY_QUIZ = [
  {
    q: 'It’s 11:45 PM and someone sends "quick question". You:',
    options: [
      { label: 'Answer immediately with curiosity', archetype: 'Story-Keeper' },
      { label: 'Reply "depends, is it chaos?"', archetype: 'Chaos Co-Pilot' },
      { label: 'Make tea and prepare for a 2-hour talk', archetype: 'Cozy Anchor' },
    ],
  },
  {
    q: 'In the Everfrost Market, you gravitate first toward:',
    options: [
      { label: 'Handwritten postcards & Polaroids', archetype: 'Story-Keeper' },
      { label: 'The retro arcade booth', archetype: 'Chaos Co-Pilot' },
      { label: 'The spiced cocoa & cinnamon stall', archetype: 'Cozy Anchor' },
    ],
  },
  {
    q: 'Best way to celebrate New Year 2027:',
    options: [
      { label: 'Looking back at saved notes & writing wishes', archetype: 'Story-Keeper' },
      { label: 'Night drive with a loud singalong playlist', archetype: 'Chaos Co-Pilot' },
      { label: 'Quiet lanterns, fireplace, and good friends', archetype: 'Cozy Anchor' },
    ],
  },
];

export const QUICK_QUIZ = [
  { q: 'What is the name of the town in this story?', options: ['Frostvale', 'Everfrost', 'Pinehaven', 'Snowbell'], answer: 1 },
  { q: 'What is the companion teddy bear’s name?', options: ['Sir Snuggles', 'Mr. Fluff', 'Baron Cocoa', 'Patch'], answer: 1 },
  { q: 'Which winter activity is strictly NOT allowed in Everfrost?', options: ['Stargazing', 'Snowball fights', 'Drinking cocoa', 'Hanging lanterns'], answer: 1 },
  { q: 'What currency do you earn by playing and exploring?', options: ['Frost Bits', 'Warmth Coins', 'Gold Stars', 'Pine Tokens'], answer: 1 },
  { q: 'What year is this friendship gift celebrating?', options: ['2025', '2026', '2027', '2028'], answer: 2 },
];

export const WHO_KNOWS_WHOM = [
  { q: 'Who is more likely to say "okay last round" and play 5 more rounds?', options: ['Sansii', 'Puru', 'Definitely both'], answer: 2 },
  { q: 'Who notices tiny aesthetic details like string lights and warm color palettes?', options: ['Sansii', 'Puru', 'Mr. Fluff'], answer: 0 },
  { q: 'Who drops the surprise one-liner that ruins everyone’s straight face?', options: ['Puru', 'The train conductor', 'A lamp post'], answer: 0 },
  { q: 'Who wins the official "Most Likely to Over-Plan Snacks" award?', options: ['Sansii', 'Puru', 'Equal partnership'], answer: 2 },
];

export const SONG_GUESS_TUNES = [
  {
    id: 'tune_everfrost',
    title: 'Snowfall Over Everfrost',
    hint: 'Gentle opening celesta melody (title screen)',
    notes: [523, 659, 784, 659, 698, 587, 523],
    options: ['Snowfall Over Everfrost', 'Certified Chaos 8-Bit', 'Platform 7 in December', 'Headlights Through the Pines'],
  },
  {
    id: 'tune_arcade',
    title: 'Certified Chaos 8-Bit',
    hint: 'Bouncy retro arcade beep-boop riff',
    notes: [392, 494, 587, 784, 587, 494, 659],
    options: ['Embers & Hot Cocoa', 'Certified Chaos 8-Bit', 'Lanterns for 2027', 'The Little Memory Waltz'],
  },
  {
    id: 'tune_waltz',
    title: 'The Little Memory Waltz',
    hint: 'Three-beat music-box sway from the Memory Shop',
    notes: [440, 523, 659, 587, 523, 494, 440],
    options: ['Headlights Through the Pines', 'Snowfall Over Everfrost', 'The Little Memory Waltz', 'Three Dots After Midnight'],
  },
];

export const DECORATION_MATCH_SETS = [
  { id: 'wreath', symbol: '🌲', label: 'Pine Wreath' },
  { id: 'lantern', symbol: '🏮', label: 'Amber Lantern' },
  { id: 'star', symbol: '⭐', label: 'Gold Star' },
  { id: 'cocoa', symbol: '☕', label: 'Cocoa Mug' },
  { id: 'bell', symbol: '🔔', label: 'Brass Bell' },
  { id: 'ribbon', symbol: '🎀', label: 'Burgundy Bow' },
];
