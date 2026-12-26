import { ACHIEVEMENTS } from '../data/achievements';
import type { EndingId, SaveState } from '../types/game';

export const ENDING_META: Record<
  EndingId,
  { title: string; subtitle: string; summary: string; badge: string }
> = {
  thousand_moments: {
    title: 'A Thousand Little Moments',
    subtitle: 'Collector of tiny sparks, jokes, and Polaroids',
    summary: 'Every notification, late-night laugh, souvenir, and saved Polaroid stitched itself into a friendship album worth keeping forever.',
    badge: 'Memories & Warmth Ending',
  },
  place_of_peace: {
    title: 'A Little Place of Peace',
    subtitle: 'Steady warmth when the world feels loud',
    summary: 'You chose presence over rushing, kindness over perfection, and gave each other a quiet fireplace in the middle of winter.',
    badge: 'Comfort & Calm Ending',
  },
  great_adventure: {
    title: 'The Great Adventure',
    subtitle: 'Detours, playlists, and arcade rematches',
    summary: 'Highway lights, wrong turns that turned into laughs, and unstoppable co-op energy defined your trip through Everfrost.',
    badge: 'Roadtrip & Joy Ending',
  },
  winter_we_made: {
    title: 'The Winter We Made',
    subtitle: 'Hidden Ending — Secret Attic & Wishing Tree',
    summary: 'You discovered the hidden loft behind the bookshelf, collected precious memories, hung ornaments on the Wishing Tree, and uncovered the quietest magic of Everfrost.',
    badge: 'Secret Ending ✨',
  },
};

export function canUnlockSecretEnding(state: SaveState): boolean {
  const foundAttic = Boolean(state.flags['found_secret_attic']);
  const enoughOrnaments = state.hungOrnaments.length >= 2;
  const enoughMemories = state.unlockedMemories.length >= 6;
  return foundAttic && (enoughOrnaments || enoughMemories);
}

export function determineEnding(state: SaveState): EndingId {
  if (canUnlockSecretEnding(state)) {
    return 'winter_we_made';
  }
  const scores: Array<{ id: EndingId; score: number }> = [
    { id: 'thousand_moments', score: state.endingWeights.thousand_moments + state.unlockedMemories.length * 0.4 + state.sentGifts.length },
    { id: 'place_of_peace', score: state.endingWeights.place_of_peace + (state.flags['ch5_listened'] ? 2 : 0) + (state.flags['ch5_sat_together'] ? 2 : 0) },
    { id: 'great_adventure', score: state.endingWeights.great_adventure + Object.keys(state.miniGamesPlayed).length * 0.8 + state.foundTreasures.length },
  ];
  scores.sort((a, b) => b.score - a.score);
  return scores[0].id;
}

export function getAchievementTitle(id: string): string {
  return ACHIEVEMENTS.find((a) => a.id === id)?.title ?? id;
}

export function getAchievementReward(id: string): number {
  return ACHIEVEMENTS.find((a) => a.id === id)?.rewardCoins ?? 15;
}
