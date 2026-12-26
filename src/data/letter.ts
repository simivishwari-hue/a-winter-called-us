/**
 * ============================================================
 * EDITABLE NEW YEAR 2027 LETTER — FROM SANSII TO PURU (PUSHKAR)
 * ============================================================
 * Sansii: edit any paragraph below before gifting the game.
 * Sections marked with [EDITABLE] are placeholders where you
 * can add your own exact words if you want, while the letter
 * already reads warmly as a complete friendship letter.
 */

export interface NewYearLetter {
  title: string;
  dateLabel: string;
  salutation: string;
  paragraphs: string[];
  wishesList: string[];
  closing: string;
  signature: string;
  psNote: string;
  isPlaceholderNotice: string;
}

export const NEW_YEAR_LETTER: NewYearLetter = {
  title: 'A New Year 2027 Letter for Puru',
  dateLabel: 'Everfrost — New Year 2027',
  salutation: 'Dear Puru (Pushkar),',
  isPlaceholderNotice:
    'Note for Sansii: You can personalize this letter anytime inside src/data/letter.ts (look for the editable sections below).',
  paragraphs: [
    'Happy New Year 2027! I built this tiny snowy town called Everfrost as a small gift — somewhere warm and pixel-lit that celebrates a really good friendship.',
    'Thank you for being someone easy to talk to, funny when days feel too quiet, and genuinely kind without ever making a big show of it. Somewhere along the way, simple conversations turned into the kind of moments worth keeping.',
    '[EDITABLE — Sansii: Add a short note here about a real moment from the past year that made you laugh or appreciate Puru’s friendship.]',
    'As 2027 begins, I wish you a long, healthy, peaceful, and truly successful life. I hope your mornings feel lighter, your hard days feel gentler, and your wins feel big enough that you pause and smile at how far you have come.',
    'May you always be surrounded by good people who respect your energy, opportunities that excite you, adventures worth remembering, and a hundred small reasons to laugh every week.',
    '[EDITABLE — Sansii: Add one personal wish or inside joke you only share as friends.]',
    'No matter how busy the years get, I hope you always keep a little place of peace for yourself — and know you have a friend cheering loudly for every chapter ahead.',
  ],
  wishesList: [
    'Good health & unhurried, peaceful mornings',
    'Courage for new beginnings & big dreams',
    'Steady growth in education, career & craft',
    'Kind people in your corner wherever you go',
    'Unexpected adventures & easy laughter',
    'Warmth that stays long after winter fades',
  ],
  closing: 'Wishing you the very best of 2027 and every year after — always with warmth and friendship,',
  signature: '— Sansii',
  psNote: 'P.S. Try finding the Secret Attic behind the Memory Shop if you haven’t already, and don’t forget to say hi to Mr. Fluff. Happy 2027!',
};
