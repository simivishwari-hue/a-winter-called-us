import { OUTFIT_OPTIONS } from '../data/characters';
import type { CharacterAppearance, Emotion } from '../types/game';

/**
 * Procedural Crisp Pixel Art Renderer for Everfrost.
 * Renders walking/sitting character sprites, expressive pixel portraits,
 * Mr. Fluff companion bear, and Polaroid memory art scenes — 100% original.
 */

export function getOutfitColor(outfitId: string): string {
  return OUTFIT_OPTIONS.find((o) => o.id === outfitId)?.color ?? '#6e2433';
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/**
 * Draws a 24x32 pixel-art character sprite onto a canvas context.
 */
export function drawCharacterSprite(
  ctx: CanvasRenderingContext2D,
  appearance: CharacterAppearance,
  opts: {
    scale?: number;
    frame?: number; // 0 idle, 1 walkA, 2 walkB
    sitting?: boolean;
    facing?: 'down' | 'up' | 'left' | 'right';
    offsetX?: number;
    offsetY?: number;
  } = {}
) {
  const s = opts.scale ?? 1;
  const frame = opts.frame ?? 0;
  const sitting = opts.sitting ?? false;
  const ox = opts.offsetX ?? 0;
  const oy = opts.offsetY ?? 0;
  const outfitColor = getOutfitColor(appearance.outfitId);
  const bob = !sitting && frame > 0 ? (frame === 1 ? -1 : 0) : 0;

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(s, s);
  ctx.imageSmoothingEnabled = false;

  // Ground shadow
  ctx.fillStyle = 'rgba(13, 38, 45, 0.35)';
  ctx.fillRect(5, 29, 14, 3);

  // Legs / boots
  if (sitting) {
    px(ctx, 7, 23, 4, 4, '#241c1a');
    px(ctx, 13, 23, 4, 4, '#241c1a');
    px(ctx, 7, 26, 4, 2, '#5a3a2c');
    px(ctx, 13, 26, 4, 2, '#5a3a2c');
  } else {
    const leftY = frame === 1 ? 24 : 23;
    const rightY = frame === 2 ? 24 : 23;
    px(ctx, 8, leftY, 3, 5, '#25212a');
    px(ctx, 13, rightY, 3, 5, '#25212a');
    // boots
    px(ctx, 7, leftY + 4, 4, 2, '#4a2e23');
    px(ctx, 13, rightY + 4, 4, 2, '#4a2e23');
  }

  // Torso / winter coat
  px(ctx, 6, 14 + bob, 12, 10, outfitColor);
  // Subtle cream snowflake stripe / buttons
  px(ctx, 11, 16 + bob, 2, 7, '#f5d27e');
  px(ctx, 6, 22 + bob, 12, 2, '#f6efe2');

  // Arms
  const armSwing = frame === 1 ? 1 : frame === 2 ? -1 : 0;
  px(ctx, 4, 15 + bob + armSwing, 2, 6, outfitColor);
  px(ctx, 18, 15 + bob - armSwing, 2, 6, outfitColor);
  // Mittens
  px(ctx, 4, 20 + bob + armSwing, 2, 2, appearance.scarfColor);
  px(ctx, 18, 20 + bob - armSwing, 2, 2, appearance.scarfColor);

  // Scarf wrap
  px(ctx, 6, 13 + bob, 12, 3, appearance.scarfColor);
  px(ctx, 14, 15 + bob, 3, 5, appearance.scarfColor);

  // Head
  px(ctx, 6, 5 + bob, 12, 9, appearance.skinTone);
  // Rosy cozy cheeks
  px(ctx, 7, 11 + bob, 2, 1, 'rgba(210, 105, 105, 0.55)');
  px(ctx, 15, 11 + bob, 2, 1, 'rgba(210, 105, 105, 0.55)');

  // Eyes (unless facing up)
  if (opts.facing !== 'up') {
    const eyeShift = opts.facing === 'left' ? -1 : opts.facing === 'right' ? 1 : 0;
    px(ctx, 9 + eyeShift, 9 + bob, 2, 2, '#241918');
    px(ctx, 13 + eyeShift, 9 + bob, 2, 2, '#241918');
    // tiny highlight
    px(ctx, 9 + eyeShift, 9 + bob, 1, 1, '#fff8ec');
    px(ctx, 13 + eyeShift, 9 + bob, 1, 1, '#fff8ec');
  }

  // Hair styles
  const hc = appearance.hairColor;
  px(ctx, 5, 4 + bob, 14, 3, hc);
  px(ctx, 5, 6 + bob, 2, 5, hc);
  px(ctx, 17, 6 + bob, 2, 5, hc);
  if (appearance.hairStyle === 1) {
    // layered bob
    px(ctx, 5, 10 + bob, 2, 4, hc);
    px(ctx, 17, 10 + bob, 2, 4, hc);
  } else if (appearance.hairStyle === 2) {
    // cozy waves
    px(ctx, 4, 8 + bob, 3, 6, hc);
    px(ctx, 17, 8 + bob, 3, 6, hc);
  } else if (appearance.hairStyle === 3) {
    // messy fringe
    px(ctx, 8, 6 + bob, 3, 2, hc);
    px(ctx, 13, 6 + bob, 2, 2, hc);
  } else if (appearance.hairStyle === 4) {
    // winter bun
    px(ctx, 9, 1 + bob, 6, 3, hc);
  }

  // Accessories
  if (appearance.accessoryId === 'glasses') {
    px(ctx, 8, 9 + bob, 3, 2, 'rgba(246,239,226,0.2)');
    ctx.strokeStyle = '#f5d27e';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(8, 8.5 + bob, 3.5, 3);
    ctx.strokeRect(12.5, 8.5 + bob, 3.5, 3);
  } else if (appearance.accessoryId === 'beanie') {
    px(ctx, 5, 3 + bob, 14, 3, '#6e2433');
    px(ctx, 6, 5 + bob, 12, 1, '#f6efe2');
    px(ctx, 10, 1 + bob, 4, 2, '#f6efe2');
  } else if (appearance.accessoryId === 'earmuffs') {
    px(ctx, 6, 3 + bob, 12, 1, '#241918');
    px(ctx, 4, 8 + bob, 2, 4, '#f6efe2');
    px(ctx, 18, 8 + bob, 2, 4, '#f6efe2');
  } else if (appearance.accessoryId === 'beret') {
    px(ctx, 4, 2 + bob, 14, 3, '#8d3345');
    px(ctx, 11, 1 + bob, 2, 1, '#6e2433');
  } else if (appearance.accessoryId === 'headphones') {
    px(ctx, 6, 2 + bob, 12, 1, '#2b2523');
    px(ctx, 4, 8 + bob, 2, 5, '#e6b85c');
    px(ctx, 18, 8 + bob, 2, 5, '#e6b85c');
  } else if (appearance.accessoryId === 'santa_hat') {
    px(ctx, 5, 3 + bob, 14, 2, '#f6efe2');
    px(ctx, 6, 1 + bob, 11, 2, '#6e2433');
    px(ctx, 16, 2 + bob, 3, 2, '#f6efe2');
  } else if (appearance.accessoryId === 'camera_strap') {
    px(ctx, 9, 17 + bob, 6, 4, '#241918');
    px(ctx, 11, 18 + bob, 2, 2, '#f5d27e');
  }

  ctx.restore();
}

/**
 * Draws a crisp 32x32 expressive pixel portrait for dialogue & call room.
 */
export function drawPixelPortrait(
  canvas: HTMLCanvasElement,
  appearance: CharacterAppearance,
  emotion: Emotion = 'happy',
  bgColor = '#153b44'
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = 32;
  const h = 32;
  canvas.width = w;
  canvas.height = h;
  ctx.imageSmoothingEnabled = false;

  // Background with warm window bokeh dots
  px(ctx, 0, 0, w, h, bgColor);
  px(ctx, 3, 4, 3, 3, 'rgba(245,210,126,0.22)');
  px(ctx, 25, 6, 4, 4, 'rgba(245,210,126,0.18)');
  px(ctx, 6, 22, 2, 2, 'rgba(246,239,226,0.2)');
  px(ctx, 26, 20, 2, 2, 'rgba(246,239,226,0.2)');

  const outfitColor = getOutfitColor(appearance.outfitId);
  // Shoulders
  px(ctx, 6, 24, 20, 8, outfitColor);
  px(ctx, 14, 26, 4, 6, '#f5d27e');
  // Scarf
  px(ctx, 7, 22, 18, 4, appearance.scarfColor);

  // Head
  px(ctx, 8, 8, 16, 15, appearance.skinTone);
  // Hair back
  px(ctx, 6, 5, 20, 5, appearance.hairColor);
  px(ctx, 6, 9, 3, 10, appearance.hairColor);
  px(ctx, 23, 9, 3, 10, appearance.hairColor);
  if (appearance.hairStyle === 1 || appearance.hairStyle === 2) {
    px(ctx, 5, 14, 4, 9, appearance.hairColor);
    px(ctx, 23, 14, 4, 9, appearance.hairColor);
  }
  if (appearance.hairStyle === 4) {
    px(ctx, 11, 2, 10, 4, appearance.hairColor);
  }

  // Cheeks
  px(ctx, 9, 17, 3, 2, 'rgba(220, 105, 115, 0.5)');
  px(ctx, 20, 17, 3, 2, 'rgba(220, 105, 115, 0.5)');

  // Eyes by emotion
  if (emotion === 'laughing' || emotion === 'cozy' || emotion === 'proud') {
    px(ctx, 11, 14, 3, 1, '#241918');
    px(ctx, 10, 15, 1, 1, '#241918');
    px(ctx, 14, 15, 1, 1, '#241918');
    px(ctx, 18, 14, 3, 1, '#241918');
    px(ctx, 17, 15, 1, 1, '#241918');
    px(ctx, 21, 15, 1, 1, '#241918');
  } else if (emotion === 'sleepy') {
    px(ctx, 11, 15, 3, 1, '#241918');
    px(ctx, 18, 15, 3, 1, '#241918');
  } else if (emotion === 'surprised' || emotion === 'excited') {
    px(ctx, 11, 13, 3, 3, '#241918');
    px(ctx, 18, 13, 3, 3, '#241918');
    px(ctx, 11, 13, 1, 1, '#fff8ec');
    px(ctx, 18, 13, 1, 1, '#fff8ec');
  } else {
    px(ctx, 11, 13, 2, 3, '#241918');
    px(ctx, 19, 13, 2, 3, '#241918');
    px(ctx, 11, 13, 1, 1, '#fff8ec');
    px(ctx, 19, 13, 1, 1, '#fff8ec');
  }

  // Brows for teasing/thoughtful/awkward
  if (emotion === 'teasing') {
    px(ctx, 10, 11, 4, 1, appearance.hairColor);
    px(ctx, 18, 12, 4, 1, appearance.hairColor);
  } else if (emotion === 'thoughtful') {
    px(ctx, 11, 11, 3, 1, appearance.hairColor);
    px(ctx, 18, 11, 3, 1, appearance.hairColor);
  }

  // Mouth by emotion
  if (emotion === 'laughing' || emotion === 'excited') {
    px(ctx, 14, 18, 4, 3, '#6e2433');
    px(ctx, 14, 18, 4, 1, '#fff8ec');
  } else if (emotion === 'happy' || emotion === 'cozy' || emotion === 'proud' || emotion === 'empathetic') {
    px(ctx, 14, 19, 4, 1, '#5a322e');
    px(ctx, 13, 18, 1, 1, '#5a322e');
    px(ctx, 18, 18, 1, 1, '#5a322e');
  } else if (emotion === 'surprised') {
    px(ctx, 15, 19, 2, 2, '#6e2433');
  } else if (emotion === 'awkward') {
    px(ctx, 13, 19, 6, 1, '#5a322e');
    // sweat drop
    px(ctx, 22, 10, 2, 3, '#9fe3f5');
  } else if (emotion === 'teasing') {
    px(ctx, 14, 19, 4, 1, '#5a322e');
    px(ctx, 18, 18, 1, 1, '#5a322e');
  } else {
    px(ctx, 14, 19, 4, 1, '#5a322e');
  }

  // Accessory overlay
  if (appearance.accessoryId === 'glasses') {
    ctx.strokeStyle = '#f5d27e';
    ctx.lineWidth = 1;
    ctx.strokeRect(10.5, 12.5, 4.5, 4);
    ctx.strokeRect(17.5, 12.5, 4.5, 4);
    px(ctx, 15, 14, 2, 1, '#f5d27e');
  } else if (appearance.accessoryId === 'beanie') {
    px(ctx, 6, 4, 20, 4, '#6e2433');
    px(ctx, 6, 7, 20, 2, '#f6efe2');
    px(ctx, 13, 1, 6, 3, '#f6efe2');
  } else if (appearance.accessoryId === 'beret') {
    px(ctx, 5, 3, 20, 5, '#8d3345');
  } else if (appearance.accessoryId === 'earmuffs') {
    px(ctx, 5, 12, 3, 6, '#f6efe2');
    px(ctx, 24, 12, 3, 6, '#f6efe2');
  } else if (appearance.accessoryId === 'headphones') {
    px(ctx, 5, 12, 3, 7, '#e6b85c');
    px(ctx, 24, 12, 3, 7, '#e6b85c');
  } else if (appearance.accessoryId === 'santa_hat') {
    px(ctx, 6, 5, 20, 3, '#f6efe2');
    px(ctx, 8, 2, 15, 3, '#6e2433');
    px(ctx, 22, 3, 4, 3, '#f6efe2');
  }
}

/**
 * Draws companion teddy bear Mr. Fluff onto a 32x32 canvas.
 */
export function drawMrFluff(
  canvas: HTMLCanvasElement,
  outfit = 'burgundy_scarf',
  accessory = 'bow'
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = 32;
  canvas.height = 32;
  ctx.imageSmoothingEnabled = false;

  px(ctx, 0, 0, 32, 32, '#241918');
  px(ctx, 2, 2, 28, 28, '#153b44');
  // glow dots
  px(ctx, 4, 5, 2, 2, '#f5d27e');
  px(ctx, 26, 7, 2, 2, '#f5d27e');

  const fur = '#b98253';
  const furLight = '#d9ac7f';

  // Ears
  px(ctx, 8, 5, 5, 5, fur);
  px(ctx, 19, 5, 5, 5, fur);
  px(ctx, 9, 6, 3, 3, furLight);
  px(ctx, 20, 6, 3, 3, furLight);

  // Body
  px(ctx, 9, 17, 14, 11, fur);
  px(ctx, 11, 19, 10, 7, furLight);
  // Legs & arms
  px(ctx, 6, 18, 4, 7, fur);
  px(ctx, 22, 18, 4, 7, fur);
  px(ctx, 8, 26, 5, 4, fur);
  px(ctx, 19, 26, 5, 4, fur);

  // Outfit
  const oColor =
    outfit === 'forest_vest'
      ? '#1f4436'
      : outfit === 'gold_cape'
      ? '#e6b85c'
      : outfit === 'teal_pajamas'
      ? '#286472'
      : outfit === 'classic'
      ? '#f6efe2'
      : '#6e2433';
  px(ctx, 9, 17, 14, 3, oColor);
  if (outfit === 'burgundy_scarf' || outfit === 'classic') {
    px(ctx, 18, 19, 3, 6, oColor);
  } else {
    px(ctx, 9, 18, 14, 8, oColor);
  }

  // Head
  px(ctx, 9, 8, 14, 10, fur);
  px(ctx, 13, 13, 6, 4, furLight);
  // Eyes + button nose
  px(ctx, 12, 11, 2, 2, '#241918');
  px(ctx, 18, 11, 2, 2, '#241918');
  px(ctx, 15, 14, 2, 1, '#241918');
  px(ctx, 14, 16, 4, 1, '#4a2e23');

  // Accessory
  if (accessory === 'bow') {
    px(ctx, 13, 17, 6, 2, '#8d3345');
    px(ctx, 15, 17, 2, 2, '#f5d27e');
  } else if (accessory === 'crown') {
    px(ctx, 11, 3, 10, 4, '#f5d27e');
    px(ctx, 11, 2, 2, 2, '#f5d27e');
    px(ctx, 15, 2, 2, 2, '#f5d27e');
    px(ctx, 19, 2, 2, 2, '#f5d27e');
  } else if (accessory === 'glasses') {
    ctx.strokeStyle = '#f5d27e';
    ctx.lineWidth = 1;
    ctx.strokeRect(11, 10, 4, 3.5);
    ctx.strokeRect(17, 10, 4, 3.5);
  } else if (accessory === 'beanie') {
    px(ctx, 9, 5, 14, 3, '#6e2433');
    px(ctx, 14, 3, 4, 2, '#f6efe2');
  } else if (accessory === 'mug') {
    px(ctx, 24, 20, 4, 4, '#f6efe2');
    px(ctx, 24, 19, 4, 1, '#6b3e26');
  }
}

/**
 * Draws a crisp 64x48 pixel-art Polaroid scene for Memory Museum & cards.
 */
export function drawPolaroidScene(canvas: HTMLCanvasElement, artScene: string) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = 64;
  const h = 48;
  canvas.width = w;
  canvas.height = h;
  ctx.imageSmoothingEnabled = false;

  // Base sky
  px(ctx, 0, 0, w, h, '#153b44');

  const drawStars = () => {
    const pts = [[6, 5], [14, 11], [23, 4], [38, 8], [50, 6], [58, 12], [30, 14], [11, 17]];
    pts.forEach(([x, y], i) => px(ctx, x, y, i % 2 ? 1 : 2, 1, '#f5d27e'));
  };

  switch (artScene) {
    case 'chat_glow': {
      px(ctx, 0, 0, w, h, '#102830');
      drawStars();
      px(ctx, 18, 8, 28, 32, '#2b2321');
      px(ctx, 20, 10, 24, 28, '#173842');
      px(ctx, 22, 14, 14, 5, '#f6efe2');
      px(ctx, 28, 22, 14, 5, '#f5d27e');
      px(ctx, 22, 30, 8, 4, '#8d3345');
      // notification glow
      px(ctx, 41, 7, 6, 6, '#f5d27e');
      break;
    }
    case 'night_call':
    case 'call_doodle': {
      px(ctx, 0, 0, w, h, '#12262e');
      drawStars();
      px(ctx, 8, 14, 22, 22, '#6e2433');
      px(ctx, 34, 14, 22, 22, '#1f4436');
      px(ctx, 14, 19, 10, 10, '#e8c2a0');
      px(ctx, 40, 19, 10, 10, '#dfad86');
      px(ctx, 26, 38, 12, 5, '#f5d27e');
      break;
    }
    case 'station_train': {
      px(ctx, 0, 0, w, h, '#1c3e4a');
      px(ctx, 0, 34, w, 14, '#dce8ee');
      px(ctx, 4, 16, 56, 16, '#6e2433');
      px(ctx, 4, 14, 56, 3, '#f5d27e');
      for (let i = 0; i < 6; i++) px(ctx, 8 + i * 9, 20, 6, 6, '#ffc86b');
      drawStars();
      break;
    }
    case 'cafe_window':
    case 'warm_mug': {
      px(ctx, 0, 0, w, h, '#3d2226');
      px(ctx, 10, 6, 44, 24, '#1b434c');
      px(ctx, 20, 22, 10, 14, '#f6efe2');
      px(ctx, 36, 22, 10, 14, '#e6b85c');
      px(ctx, 22, 15, 2, 5, 'rgba(255,248,236,0.7)');
      px(ctx, 39, 14, 2, 6, 'rgba(255,248,236,0.7)');
      px(ctx, 0, 34, w, 14, '#634435');
      break;
    }
    case 'highway_drive': {
      px(ctx, 0, 0, w, h, '#132730');
      drawStars();
      px(ctx, 0, 28, w, 20, '#2a3438');
      px(ctx, 0, 37, w, 2, '#f5d27e');
      // car silhouette
      px(ctx, 18, 25, 28, 10, '#6e2433');
      px(ctx, 24, 19, 16, 7, '#8d3345');
      px(ctx, 26, 20, 12, 5, '#ffd482');
      px(ctx, 21, 33, 6, 6, '#111');
      px(ctx, 37, 33, 6, 6, '#111');
      break;
    }
    case 'arcade_neon': {
      px(ctx, 0, 0, w, h, '#12262e');
      px(ctx, 10, 10, 18, 30, '#6e2433');
      px(ctx, 36, 10, 18, 30, '#1f4436');
      px(ctx, 13, 14, 12, 10, '#f5d27e');
      px(ctx, 39, 14, 12, 10, '#8fe2d2');
      px(ctx, 15, 28, 8, 4, '#f6efe2');
      px(ctx, 41, 28, 8, 4, '#f6efe2');
      break;
    }
    case 'fireplace': {
      px(ctx, 0, 0, w, h, '#3b241b');
      px(ctx, 16, 12, 32, 30, '#634435');
      px(ctx, 22, 20, 20, 22, '#241410');
      px(ctx, 26, 28, 12, 10, '#e68332');
      px(ctx, 29, 25, 6, 9, '#f5d27e');
      px(ctx, 0, 40, w, 8, '#6e2433');
      break;
    }
    case 'shop_shelves':
    case 'secret_attic': {
      px(ctx, 0, 0, w, h, '#4f222d');
      px(ctx, 4, 8, 56, 4, '#f5d27e');
      for (let i = 0; i < 6; i++) px(ctx, 8 + i * 9, 16, 6, 10, i % 2 ? '#1f4436' : '#e6b85c');
      px(ctx, 12, 32, 40, 10, '#2c1e1a');
      drawStars();
      break;
    }
    case 'music_box': {
      px(ctx, 0, 0, w, h, '#1b3440');
      drawStars();
      px(ctx, 18, 22, 28, 16, '#b9892f');
      px(ctx, 20, 24, 24, 12, '#6e2433');
      px(ctx, 30, 12, 4, 10, '#f5d27e');
      px(ctx, 34, 12, 6, 3, '#f5d27e');
      break;
    }
    case 'mr_fluff': {
      const tmp = document.createElement('canvas');
      drawMrFluff(tmp, 'burgundy_scarf', 'bow');
      ctx.drawImage(tmp, 12, 4, 40, 40);
      return;
    }
    default: {
      // Lantern sky / stargazing / laughing stars
      px(ctx, 0, 0, w, h, '#0f2c35');
      drawStars();
      px(ctx, 0, 35, w, 13, '#1f4436');
      px(ctx, 12, 16, 6, 8, '#f5d27e');
      px(ctx, 30, 10, 8, 10, '#ffb85c');
      px(ctx, 48, 18, 6, 8, '#f5d27e');
      // tiny wishing tree
      px(ctx, 29, 28, 6, 10, '#4a2e23');
      px(ctx, 22, 24, 20, 7, '#2f5e4b');
      px(ctx, 25, 19, 14, 6, '#e6f0f2');
      break;
    }
  }
}
