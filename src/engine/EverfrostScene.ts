import Phaser from 'phaser';
import { LOCATIONS } from '../data/locations';
import type {
  CharacterAppearance,
  CharacterId,
  InteractableObject,
  LocationDef,
  LocationId,
  TimeOfDay,
  WeatherType,
} from '../types/game';
import { audioEngine } from './audio';
import { drawCharacterSprite } from './pixelArt';

export interface SceneCallbacks {
  onInteract: (obj: InteractableObject) => void;
  onNearbyChange: (obj: InteractableObject | null) => void;
  onPlayerMoved: (x: number, y: number) => void;
}

export interface SceneSyncPayload {
  locationId: LocationId;
  activeCharacter: CharacterId;
  appearances: Record<CharacterId, CharacterAppearance>;
  weather: WeatherType;
  timeOfDay: TimeOfDay;
  roomDecor: string[];
  foundNotes: string[];
  foundTreasures: string[];
  hungOrnaments: string[];
  spawnX?: number;
  spawnY?: number;
  paused: boolean;
}

const TILE = 48;

interface Snowflake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
}

export class EverfrostScene extends Phaser.Scene {
  private callbacks: SceneCallbacks;
  private payload: SceneSyncPayload;
  private currentLoc!: LocationDef;
  private worldLayer!: Phaser.GameObjects.Container;
  private playerSprite!: Phaser.GameObjects.Image;
  private companionSprite!: Phaser.GameObjects.Image;
  private playerLabel!: Phaser.GameObjects.Text;
  private companionLabel!: Phaser.GameObjects.Text;
  private tintRect!: Phaser.GameObjects.Rectangle;
  private weatherGfx!: Phaser.GameObjects.Graphics;
  private lampGlowGfx!: Phaser.GameObjects.Graphics;
  private markerSprites: Map<string, Phaser.GameObjects.Container> = new Map();

  private playerX = 6;
  private playerY = 6;
  private compX = 8;
  private compY = 6;
  private facing: 'down' | 'up' | 'left' | 'right' = 'down';
  private walkTarget: { x: number; y: number; interactObj?: InteractableObject } | null = null;
  private touchDir = { x: 0, y: 0 };
  private walkTimer = 0;
  private walkFrame = 0;
  private stepSoundTimer = 0;
  private nearbyObj: InteractableObject | null = null;
  private sitting = false;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyS!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyE!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;

  private snowflakes: Snowflake[] = [];
  private stars: { x: number; y: number; s: number; phase: number }[] = [];
  private blocked: Set<string> = new Set();
  private sparkleTime = 0;
  private initialized = false;

  constructor(callbacks: SceneCallbacks, initialPayload: SceneSyncPayload) {
    super('EverfrostScene');
    this.callbacks = callbacks;
    this.payload = initialPayload;
  }

  public create(): void {
    this.worldLayer = this.add.container(0, 0);
    this.lampGlowGfx = this.add.graphics().setDepth(18);
    this.tintRect = this.add.rectangle(0, 0, 2000, 2000, 0x0b1d28, 0.25).setOrigin(0, 0).setDepth(22).setScrollFactor(0);
    this.weatherGfx = this.add.graphics().setDepth(25).setScrollFactor(0);

    // Input setup
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }

    // Seed weather particles
    for (let i = 0; i < 65; i++) {
      this.snowflakes.push({
        x: Math.random() * 1400,
        y: Math.random() * 900,
        r: Math.random() < 0.35 ? 3 : 2,
        vy: 18 + Math.random() * 28,
        vx: -10 + Math.random() * 20,
        alpha: 0.45 + Math.random() * 0.5,
      });
    }
    for (let i = 0; i < 42; i++) {
      this.stars.push({
        x: Math.random() * 1400,
        y: Math.random() * 900,
        s: Math.random() < 0.3 ? 3 : 2,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Tap/Click to walk or interact
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.payload.paused) return;
      audioEngine.unlock();
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const tx = worldPt.x / TILE;
      const ty = worldPt.y / TILE;

      // Check if clicking near an interactable object
      const hitObj = this.currentLoc.objects.find((o) => {
        const dx = Math.abs(o.x + 0.5 - tx);
        const dy = Math.abs(o.y + 0.5 - ty);
        return dx < 0.95 && dy < 0.95;
      });
      if (hitObj) {
        const dist = Math.hypot(this.playerX - (hitObj.x + 0.5), this.playerY - (hitObj.y + 0.5));
        if (dist < 2.2) {
          this.callbacks.onInteract(hitObj);
          return;
        }
        this.walkTarget = { x: hitObj.x + 0.5, y: Math.min(this.currentLoc.height - 0.8, hitObj.y + 1.15), interactObj: hitObj };
        return;
      }

      this.sitting = false;
      this.walkTarget = {
        x: Phaser.Math.Clamp(tx, 0.8, this.currentLoc.width - 0.8),
        y: Phaser.Math.Clamp(ty, 1.8, this.currentLoc.height - 0.6),
      };
    });

    this.scale.on('resize', () => {
      this.layoutCamera();
    });

    this.buildLocation(this.payload.locationId, this.payload.spawnX, this.payload.spawnY);
    this.initialized = true;
  }

  public syncState(next: SceneSyncPayload): void {
    if (!this.initialized || !this.worldLayer) {
      this.payload = next;
      return;
    }
    const locChanged = !this.currentLoc || next.locationId !== this.currentLoc.id;
    const appearanceChanged =
      JSON.stringify(next.appearances) !== JSON.stringify(this.payload.appearances) ||
      next.activeCharacter !== this.payload.activeCharacter;
    const decorChanged =
      next.roomDecor.length !== this.payload.roomDecor.length ||
      next.foundNotes.length !== this.payload.foundNotes.length ||
      next.foundTreasures.length !== this.payload.foundTreasures.length ||
      next.hungOrnaments.length !== this.payload.hungOrnaments.length;

    this.payload = next;

    if (locChanged) {
      this.buildLocation(next.locationId, next.spawnX, next.spawnY);
    } else if (decorChanged) {
      this.buildLocation(next.locationId, this.playerX, this.playerY);
    } else if (appearanceChanged) {
      this.rebuildCharacterTextures();
      this.updateCharacterSprites();
    }

    this.updateTimeAndWeatherTint();
  }

  public setTouchDirection(dx: number, dy: number): void {
    this.touchDir = { x: dx, y: dy };
    if (dx !== 0 || dy !== 0) {
      this.walkTarget = null;
      this.sitting = false;
    }
  }

  public triggerInteract(): void {
    if (this.nearbyObj && !this.payload.paused) {
      this.callbacks.onInteract(this.nearbyObj);
    }
  }

  public toggleSit(): void {
    this.sitting = !this.sitting;
    this.updateCharacterSprites();
  }

  private getAppearanceTexture(key: string, appearance: CharacterAppearance, frame: number, sitting: boolean, facing: string): string {
    const texKey = `char_${key}_${frame}_${sitting ? 1 : 0}_${facing}_${appearance.hairStyle}_${appearance.hairColor}_${appearance.outfitId}_${appearance.scarfColor}_${appearance.accessoryId}_${appearance.skinTone}`;
    if (this.textures.exists(texKey)) return texKey;
    const canvas = document.createElement('canvas');
    canvas.width = 48;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    drawCharacterSprite(ctx, appearance, {
      scale: 2,
      frame,
      sitting,
      facing: facing as 'down' | 'up' | 'left' | 'right',
    });
    this.textures.addCanvas(texKey, canvas);
    return texKey;
  }

  private rebuildCharacterTextures(): void {
    // Textures are keyed directly by appearance traits
  }

  private buildLocation(locId: LocationId, spawnX?: number, spawnY?: number): void {
    const loc = LOCATIONS[locId];
    this.currentLoc = loc;
    this.worldLayer.removeAll(true);
    this.markerSprites.clear();
    this.blocked.clear();
    this.walkTarget = null;
    this.sitting = false;

    const worldW = loc.width * TILE;
    const worldH = loc.height * TILE;

    const bg = this.add.graphics();

    // Base floor tiles (crisp checkerboard shading for cozy pixel feel)
    const floorBase = Phaser.Display.Color.HexStringToColor(loc.floorTint).color;
    const floorAlt = Phaser.Display.Color.IntegerToColor(floorBase).darken(loc.indoor ? 10 : 6).color;

    for (let y = 0; y < loc.height; y++) {
      for (let x = 0; x < loc.width; x++) {
        bg.fillStyle((x + y) % 2 === 0 ? floorBase : floorAlt, 1);
        bg.fillRect(x * TILE, y * TILE, TILE, TILE);
        // subtle plank/snow pixel detail
        if (loc.indoor && y >= 2) {
          bg.fillStyle(0x000000, 0.08);
          bg.fillRect(x * TILE, y * TILE + TILE - 2, TILE, 2);
        } else if (!loc.indoor && (x * 7 + y * 13) % 9 === 0) {
          bg.fillStyle(0xffffff, 0.25);
          bg.fillRect(x * TILE + 10, y * TILE + 14, 6, 4);
        }
      }
    }

    // Top wall for indoor spaces or horizon treeline for outdoor
    if (loc.indoor) {
      const wallCol = Phaser.Display.Color.HexStringToColor(loc.wallTint ?? '#5b2230').color;
      bg.fillStyle(wallCol, 1);
      bg.fillRect(0, 0, worldW, TILE * 2);
      // Warm wainscoting trim
      bg.fillStyle(0xe6b85c, 0.8);
      bg.fillRect(0, TILE * 2 - 6, worldW, 4);
      bg.fillStyle(0x2b1915, 0.45);
      bg.fillRect(0, TILE * 2 - 2, worldW, 4);
      // Border frame
      bg.lineStyle(4, 0x0d262d, 1);
      bg.strokeRect(2, 2, worldW - 4, worldH - 4);
    } else {
      // Soft path across town squares
      bg.fillStyle(0x8d7a69, 0.24);
      bg.fillRect(TILE * 2, TILE * 5, worldW - TILE * 4, TILE * 2);
      bg.fillRect(Math.floor(loc.width / 2 - 1) * TILE, TILE * 2, TILE * 2, worldH - TILE * 3);
      if (loc.theme === 'highway') {
        bg.fillStyle(0x20272a, 0.9);
        bg.fillRect(0, TILE * 2.6, worldW, TILE * 2.4);
        bg.fillStyle(0xf5d27e, 0.9);
        for (let i = 0; i < loc.width; i += 2) {
          bg.fillRect(i * TILE + 8, TILE * 3.75, 24, 5);
        }
      }
    }

    this.worldLayer.add(bg);

    // Draw decorations
    for (const d of loc.decorations) {
      const dw = (d.w ?? 1) * TILE;
      const dh = (d.h ?? 1) * TILE;
      const px = d.x * TILE;
      const py = d.y * TILE;
      const g = this.add.graphics();

      if (d.solid) {
        for (let iy = 0; iy < (d.h ?? 1); iy++) {
          for (let ix = 0; ix < (d.w ?? 1); ix++) {
            this.blocked.add(`${d.x + ix},${d.y + iy}`);
          }
        }
      }

      switch (d.type) {
        case 'rug':
          g.fillStyle(Phaser.Display.Color.HexStringToColor(d.color ?? '#6e2433').color, 0.92);
          g.fillRect(px + 4, py + 4, dw - 8, dh - 8);
          g.lineStyle(4, 0xf5d27e, 0.75);
          g.strokeRect(px + 10, py + 10, dw - 20, dh - 20);
          break;
        case 'window':
          g.fillStyle(0x132f3a, 1);
          g.fillRect(px + 4, py + 4, dw - 8, dh - 10);
          g.fillStyle(0xf5d27e, 0.55);
          g.fillRect(px + 12, py + 10, 4, 4);
          g.fillRect(px + dw - 24, py + 14, 3, 3);
          g.lineStyle(4, 0xede1cc, 1);
          g.strokeRect(px + 4, py + 4, dw - 8, dh - 10);
          g.fillStyle(0xede1cc, 1);
          g.fillRect(px + dw / 2 - 2, py + 4, 4, dh - 10);
          break;
        case 'fairy_lights':
          g.lineStyle(2, 0x2b1d18, 0.9);
          g.beginPath();
          g.moveTo(px, py + 10);
          g.lineTo(px + dw, py + 10);
          g.strokePath();
          for (let i = 0; i < dw; i += 22) {
            const col = i % 44 === 0 ? 0xffd77e : 0xf6efe2;
            g.fillStyle(col, 1);
            g.fillCircle(px + i + 8, py + 12 + (i % 44 === 0 ? 3 : 0), 4);
          }
          break;
        case 'bed_deco':
          g.fillStyle(0x4a2e23, 1);
          g.fillRect(px + 4, py + 4, dw - 8, dh - 8);
          g.fillStyle(Phaser.Display.Color.HexStringToColor(d.color ?? '#8d3345').color, 1);
          g.fillRect(px + 8, py + 32, dw - 16, dh - 40);
          g.fillStyle(0xf6efe2, 1);
          g.fillRect(px + 10, py + 10, dw - 20, 22);
          break;
        case 'desk_deco':
          g.fillStyle(0x5a3a28, 1);
          g.fillRect(px + 4, py + 12, dw - 8, dh - 20);
          g.fillStyle(0x3a2418, 1);
          g.fillRect(px + 8, py + dh - 12, 10, 10);
          g.fillRect(px + dw - 18, py + dh - 12, 10, 10);
          // glowing laptop screen
          g.fillStyle(0x21292e, 1);
          g.fillRect(px + dw / 2 - 18, py + 2, 36, 24);
          g.fillStyle(0xf5d27e, 0.9);
          g.fillRect(px + dw / 2 - 14, py + 6, 28, 16);
          break;
        case 'shelf':
          g.fillStyle(0x5b3526, 1);
          g.fillRect(px + 2, py, dw - 4, dh + 6);
          for (let i = 6; i < dw - 10; i += 12) {
            const c = [0x6e2433, 0x1f4436, 0xe6b85c, 0x286472][Math.floor(i / 12) % 4];
            g.fillStyle(c, 1);
            g.fillRect(px + i, py + 8, 9, 18);
            g.fillStyle(0xf6efe2, 0.5);
            g.fillRect(px + i + 2, py + 12, 5, 3);
          }
          break;
        case 'pine':
          g.fillStyle(0x4a2e23, 1);
          g.fillRect(px + 18, py + 32, 12, 14);
          g.fillStyle(0x142c23, 1);
          g.fillTriangle(px + 24, py + 2, px + 4, py + 36, px + 44, py + 36);
          g.fillStyle(0x1f4436, 1);
          g.fillTriangle(px + 24, py - 4, px + 8, py + 24, px + 40, py + 24);
          // snow cap
          g.fillStyle(0xeef5f8, 0.92);
          g.fillTriangle(px + 24, py - 4, px + 14, py + 10, px + 34, py + 10);
          break;
        case 'wish_tree':
          g.fillStyle(0x4a2e23, 1);
          g.fillRect(px + dw / 2 - 18, py + dh - 44, 36, 46);
          g.fillStyle(0x18382c, 1);
          g.fillTriangle(px + dw / 2, py - 18, px + 12, py + dh - 30, px + dw - 12, py + dh - 30);
          g.fillStyle(0x275743, 1);
          g.fillTriangle(px + dw / 2, py - 26, px + 26, py + dh - 64, px + dw - 26, py + dh - 64);
          // glowing ornaments (more as player hangs them!)
          const ornamentCount = Math.max(4, 4 + this.payload.hungOrnaments.length * 2);
          for (let i = 0; i < ornamentCount; i++) {
            const ox = px + dw / 2 + Math.sin(i * 2.1) * (20 + (i % 3) * 18);
            const oy = py + 12 + (i * 12) % (dh - 44);
            g.fillStyle(i % 2 === 0 ? 0xf5d27e : 0xff7e67, 1);
            g.fillCircle(ox, oy, 5);
          }
          break;
        case 'house':
          g.fillStyle(Phaser.Display.Color.HexStringToColor(d.color ?? '#6e2433').color, 1);
          g.fillRect(px + 4, py + 18, dw - 8, dh - 14);
          // snowy roof
          g.fillStyle(0x2b1d1a, 1);
          g.fillTriangle(px + dw / 2, py - 14, px - 4, py + 24, px + dw + 4, py + 24);
          g.fillStyle(0xeef5f8, 0.92);
          g.fillTriangle(px + dw / 2, py - 14, px + 10, py + 14, px + dw - 10, py + 14);
          // glowing windows & door
          g.fillStyle(0xffcb6b, 1);
          g.fillRect(px + 18, py + 38, 22, 22);
          g.fillRect(px + dw - 40, py + 38, 22, 22);
          g.fillStyle(0x3a2418, 1);
          g.fillRect(px + dw / 2 - 14, py + dh - 36, 28, 40);
          if (d.label) {
            const t = this.add.text(px + dw / 2, py + 26, d.label, {
              fontFamily: 'Silkscreen, monospace',
              fontSize: '9px',
              color: '#f5d27e',
              backgroundColor: '#0d262d',
              padding: { x: 4, y: 2 },
            }).setOrigin(0.5);
            this.worldLayer.add(t);
          }
          break;
        case 'stall_deco':
          g.fillStyle(0x5a3a28, 1);
          g.fillRect(px + 4, py + 22, dw - 8, dh - 24);
          g.fillStyle(Phaser.Display.Color.HexStringToColor(d.color ?? '#6e2433').color, 1);
          g.fillRect(px, py + 4, dw, 22);
          g.fillStyle(0xf6efe2, 0.85);
          for (let i = 0; i < dw; i += 24) g.fillRect(px + i, py + 4, 12, 22);
          if (d.label) {
            const st = this.add.text(px + dw / 2, py + dh - 20, d.label, {
              fontFamily: 'Silkscreen, monospace',
              fontSize: '10px',
              color: '#f5d27e',
            }).setOrigin(0.5);
            this.worldLayer.add(st);
          }
          break;
        case 'train_deco':
          g.fillStyle(0x6e2433, 1);
          g.fillRect(px + 4, py + 12, dw - 8, dh - 18);
          g.fillStyle(0xf5d27e, 1);
          g.fillRect(px + 4, py + 12, dw - 8, 6);
          for (let i = 20; i < dw - 30; i += 52) {
            g.fillStyle(0xffd27a, 0.95);
            g.fillRect(px + i, py + 28, 34, 24);
          }
          g.fillStyle(0x241918, 1);
          g.fillRect(px, py + dh - 8, dw, 6);
          break;
        case 'car_deco':
          g.fillStyle(0x6e2433, 1);
          g.fillRect(px + 8, py + 22, dw - 16, 42);
          g.fillStyle(0x8d3345, 1);
          g.fillRect(px + 34, py + 4, dw - 68, 28);
          g.fillStyle(0xffd27a, 0.85);
          g.fillRect(px + 42, py + 8, dw - 84, 18);
          g.fillStyle(0x1b1918, 1);
          g.fillCircle(px + 34, py + 62, 14);
          g.fillCircle(px + dw - 34, py + 62, 14);
          // glowing headlights
          g.fillStyle(0xf5d27e, 0.95);
          g.fillRect(px + dw - 12, py + 32, 10, 12);
          break;
        case 'arcade_cab':
          g.fillStyle(Phaser.Display.Color.HexStringToColor(d.color ?? '#6e2433').color, 1);
          g.fillRect(px + 6, py - 4, 36, 52);
          g.fillStyle(0x8fe2d2, 0.95);
          g.fillRect(px + 11, py + 6, 26, 20);
          g.fillStyle(0xf5d27e, 1);
          g.fillRect(px + 10, py + 30, 28, 8);
          break;
        case 'jukebox_deco':
          g.fillStyle(0xb9892f, 1);
          g.fillRoundedRect(px + 12, py, dw - 24, dh, 20);
          g.fillStyle(0x6e2433, 1);
          g.fillRect(px + 22, py + 14, dw - 44, dh - 28);
          g.fillStyle(0xf5d27e, 0.9);
          g.fillRect(px + 28, py + 24, dw - 56, 22);
          break;
        case 'fireplace_deco':
          g.fillStyle(0x634435, 1);
          g.fillRect(px + 4, py + 2, dw - 8, dh - 4);
          g.fillStyle(0x211410, 1);
          g.fillRect(px + 12, py + 18, dw - 24, dh - 20);
          g.fillStyle(0xe67e22, 1);
          g.fillCircle(px + dw / 2, py + dh - 14, 12);
          g.fillStyle(0xf5d27e, 1);
          g.fillCircle(px + dw / 2, py + dh - 12, 7);
          break;
        case 'lamp':
        case 'lantern':
          g.fillStyle(0x241918, 1);
          g.fillRect(px + 22, py + 12, 5, 32);
          g.fillStyle(0xf5d27e, 1);
          g.fillRect(px + 16, py + 2, 17, 14);
          break;
        case 'snowman':
          g.fillStyle(0xf6efe2, 1);
          g.fillCircle(px + 24, py + 32, 13);
          g.fillCircle(px + 24, py + 16, 9);
          g.fillStyle(0x6e2433, 1);
          g.fillRect(px + 16, py + 22, 16, 4);
          g.fillStyle(0x241918, 1);
          g.fillRect(px + 20, py + 13, 2, 2);
          g.fillRect(px + 26, py + 13, 2, 2);
          break;
        case 'bench_deco':
        case 'couch':
          g.fillStyle(d.type === 'couch' ? 0x6e2433 : 0x5c3c28, 1);
          g.fillRect(px + 4, py + 10, dw - 8, 28);
          g.fillStyle(0x3a2418, 0.9);
          g.fillRect(px + 4, py + 6, dw - 8, 8);
          break;
        case 'counter':
          g.fillStyle(0x613d29, 1);
          g.fillRect(px + 2, py + 8, dw - 4, dh - 12);
          g.fillStyle(0xede1cc, 1);
          g.fillRect(px + 2, py + 6, dw - 4, 8);
          break;
        case 'table':
          g.fillStyle(0x613d29, 1);
          g.fillCircle(px + 24, py + 24, 18);
          g.fillStyle(0xf6efe2, 1);
          g.fillCircle(px + 20, py + 20, 5);
          break;
        case 'piano':
          g.fillStyle(0x241918, 1);
          g.fillRect(px + 4, py + 6, 40, 36);
          g.fillStyle(0xf6efe2, 1);
          g.fillRect(px + 8, py + 28, 32, 8);
          break;
        case 'plant':
          g.fillStyle(0x8d4c32, 1);
          g.fillRect(px + 14, py + 28, 20, 14);
          g.fillStyle(0x2f5e4b, 1);
          g.fillCircle(px + 24, py + 20, 12);
          break;
        case 'gift_pile':
          g.fillStyle(0x6e2433, 1);
          g.fillRect(px + 6, py + 22, 18, 18);
          g.fillStyle(0xf5d27e, 1);
          g.fillRect(px + 13, py + 22, 4, 18);
          g.fillStyle(0x1f4436, 1);
          g.fillRect(px + 24, py + 16, 18, 24);
          g.fillStyle(0xf6efe2, 1);
          g.fillRect(px + 31, py + 16, 4, 24);
          break;
        case 'pond':
          g.fillStyle(0x4b8ea3, 0.85);
          g.fillRoundedRect(px + 4, py + 4, dw - 8, dh - 8, 18);
          g.fillStyle(0xeef5f8, 0.45);
          g.fillRect(px + 14, py + 14, 20, 6);
          break;
        case 'rock':
          g.fillStyle(0x7c8a91, 1);
          g.fillRoundedRect(px + 6, py + 14, 36, 26, 10);
          g.fillStyle(0xeef5f8, 0.8);
          g.fillRect(px + 10, py + 14, 24, 6);
          break;
        case 'fence':
          g.fillStyle(0x5c3c28, 1);
          g.fillRect(px, py + 22, dw, 6);
          for (let i = 0; i < dw; i += 24) g.fillRect(px + i + 6, py + 12, 6, 28);
          break;
        default:
          break;
      }

      this.worldLayer.add(g);
    }

    // Room purchased decor items!
    if ((loc.id === 'sansii_room' || loc.id === 'puru_room') && this.payload.roomDecor.length > 0) {
      const dg = this.add.graphics();
      if (this.payload.roomDecor.includes('decor_mini_tree')) {
        dg.fillStyle(0x1f4436, 1);
        dg.fillTriangle(TILE * 12.5, TILE * 6.4, TILE * 12.0, TILE * 7.6, TILE * 13.0, TILE * 7.6);
        dg.fillStyle(0xf5d27e, 1);
        dg.fillCircle(TILE * 12.5, TILE * 6.4, 4);
      }
      if (this.payload.roomDecor.includes('decor_star_lamp')) {
        dg.fillStyle(0xf5d27e, 0.45);
        dg.fillCircle(TILE * 4.5, TILE * 3.5, 22);
      }
      if (this.payload.roomDecor.includes('decor_polaroid_wall')) {
        for (let i = 0; i < 4; i++) {
          dg.fillStyle(0xfffcf6, 1);
          dg.fillRect(TILE * (4 + i * 0.9), TILE * 1.15, 16, 20);
          dg.fillStyle(0x153b44, 1);
          dg.fillRect(TILE * (4 + i * 0.9) + 2, TILE * 1.15 + 2, 12, 12);
        }
      }
      this.worldLayer.add(dg);
    }

    // Draw interactive markers
    for (const obj of loc.objects) {
      const alreadyDone =
        (obj.action.type === 'collect_note' && this.payload.foundNotes.includes(obj.action.noteId)) ||
        (obj.action.type === 'treasure' && this.payload.foundTreasures.includes(obj.action.treasureId));
      const c = this.add.container(obj.x * TILE + TILE / 2, obj.y * TILE + TILE / 2);

      // Subtle glowing pad on floor
      const pad = this.add.graphics();
      if (obj.kind === 'door') {
        pad.fillStyle(0xf5d27e, 0.38);
        pad.fillRoundedRect(-18, -10, 36, 22, 6);
        pad.lineStyle(2, 0xf5d27e, 0.9);
        pad.strokeRoundedRect(-18, -10, 36, 22, 6);
      } else if (obj.kind === 'secret_door') {
        pad.fillStyle(0xe6b85c, 0.25);
        pad.fillCircle(0, 0, 14);
      } else if (!alreadyDone) {
        pad.fillStyle(0xf5d27e, 0.28);
        pad.fillCircle(0, 6, 16);
      }
      c.add(pad);

      // Floating badge icon
      const iconText =
        obj.kind === 'door'
          ? '🚪'
          : obj.kind === 'secret_door'
          ? '✨'
          : obj.kind === 'computer'
          ? '💻'
          : obj.kind === 'shop'
          ? '🎁'
          : obj.kind === 'teddy'
          ? '🧸'
          : obj.kind === 'jukebox'
          ? '🎵'
          : obj.kind === 'arcade'
          ? '🎮'
          : obj.kind === 'car'
          ? '🚗'
          : obj.kind === 'tree'
          ? '🎄'
          : obj.kind === 'mailbox'
          ? '✉️'
          : obj.kind === 'photo' || obj.kind === 'camera'
          ? '📸'
          : obj.kind === 'cocoa'
          ? '☕'
          : obj.kind === 'note'
          ? alreadyDone
            ? '✓'
            : '📝'
          : obj.kind === 'telescope'
          ? '🔭'
          : obj.kind === 'train'
          ? '🚂'
          : obj.kind === 'fireplace'
          ? '🔥'
          : obj.kind === 'bench' || obj.kind === 'bed'
          ? '🪑'
          : alreadyDone
          ? '✓'
          : '✦';

      const bubble = this.add.text(0, -14, iconText, {
        fontSize: '18px',
        padding: { x: 2, y: 2 },
      }).setOrigin(0.5);
      c.add(bubble);

      this.worldLayer.add(c);
      this.markerSprites.set(obj.id, c);
    }

    // Spawn player & companion
    this.playerX = spawnX ?? loc.spawnX;
    this.playerY = spawnY ?? loc.spawnY;
    this.compX = loc.companionSpawnX;
    this.compY = loc.companionSpawnY;

    const activeId = this.payload.activeCharacter;
    const compId: CharacterId = activeId === 'sansii' ? 'puru' : 'sansii';

    const pKey = this.getAppearanceTexture(activeId, this.payload.appearances[activeId], 0, false, 'down');
    const cKey = this.getAppearanceTexture(compId, this.payload.appearances[compId], 0, false, 'down');

    this.playerSprite = this.add.image(this.playerX * TILE, this.playerY * TILE, pKey).setOrigin(0.5, 0.85).setDepth(12);
    this.companionSprite = this.add.image(this.compX * TILE, this.compY * TILE, cKey).setOrigin(0.5, 0.85).setDepth(11);

    this.playerLabel = this.add.text(this.playerX * TILE, this.playerY * TILE - 58, activeId === 'sansii' ? 'Sansii' : 'Puru', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: '9px',
      color: '#fff8ec',
      backgroundColor: activeId === 'sansii' ? '#6e2433' : '#1f4436',
      padding: { x: 4, y: 2 },
    }).setOrigin(0.5).setDepth(15);

    this.companionLabel = this.add.text(this.compX * TILE, this.compY * TILE - 58, compId === 'sansii' ? 'Sansii' : 'Puru', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: '9px',
      color: '#f6efe2',
      backgroundColor: 'rgba(13,38,45,0.78)',
      padding: { x: 4, y: 2 },
    }).setOrigin(0.5).setDepth(14);

    this.worldLayer.add([this.companionSprite, this.playerSprite, this.companionLabel, this.playerLabel]);
    this.layoutCamera();
    this.updateTimeAndWeatherTint();
  }

  private layoutCamera(): void {
    if (!this.currentLoc) return;
    const worldW = this.currentLoc.width * TILE;
    const worldH = this.currentLoc.height * TILE;
    const viewW = this.scale.width;
    const viewH = this.scale.height;

    const zoomX = viewW / (worldW + 24);
    const zoomY = viewH / (worldH + 24);
    const zoom = Phaser.Math.Clamp(Math.min(zoomX, zoomY) * 1.04, 0.65, 1.35);

    this.cameras.main.setZoom(zoom);
    this.cameras.main.centerOn(worldW / 2, worldH / 2);
    this.tintRect.setSize(viewW + 40, viewH + 40);
  }

  private updateTimeAndWeatherTint(): void {
    const t = this.payload.timeOfDay;
    const map: Record<TimeOfDay, { col: number; alpha: number }> = {
      dawn: { col: 0xffb38a, alpha: 0.14 },
      day: { col: 0xffffff, alpha: 0 },
      golden: { col: 0xf5b85d, alpha: 0.16 },
      twilight: { col: 0x1b3b52, alpha: 0.24 },
      night: { col: 0x0b1c29, alpha: 0.36 },
    };
    const cfg = map[t] ?? map.twilight;
    this.tintRect.setFillStyle(cfg.col, cfg.alpha);
  }

  private updateCharacterSprites(): void {
    if (!this.playerSprite || !this.companionSprite) return;
    const activeId = this.payload.activeCharacter;
    const compId: CharacterId = activeId === 'sansii' ? 'puru' : 'sansii';

    const pKey = this.getAppearanceTexture(activeId, this.payload.appearances[activeId], this.walkFrame, this.sitting, this.facing);
    const cKey = this.getAppearanceTexture(compId, this.payload.appearances[compId], 0, false, 'down');

    this.playerSprite.setTexture(pKey);
    this.companionSprite.setTexture(cKey);
    this.playerLabel.setText(activeId === 'sansii' ? 'Sansii' : 'Puru');
    this.playerLabel.setBackgroundColor(activeId === 'sansii' ? '#6e2433' : '#1f4436');
    this.companionLabel.setText(compId === 'sansii' ? 'Sansii' : 'Puru');
  }

  private isBlocked(nx: number, ny: number): boolean {
    if (nx < 0.5 || ny < 1.6 || nx > this.currentLoc.width - 0.5 || ny > this.currentLoc.height - 0.4) return true;
    const key = `${Math.floor(nx)},${Math.floor(ny)}`;
    return this.blocked.has(key);
  }

  public update(_time: number, delta: number): void {
    if (!this.currentLoc || !this.playerSprite) return;
    const dt = delta / 1000;
    this.sparkleTime += dt;

    // Movement input
    let dx = 0;
    let dy = 0;
    if (!this.payload.paused) {
      if (this.cursors?.left.isDown || this.keyA?.isDown) dx -= 1;
      if (this.cursors?.right.isDown || this.keyD?.isDown) dx += 1;
      if (this.cursors?.up.isDown || this.keyW?.isDown) dy -= 1;
      if (this.cursors?.down.isDown || this.keyS?.isDown) dy += 1;
      if (this.touchDir.x !== 0 || this.touchDir.y !== 0) {
        dx = this.touchDir.x;
        dy = this.touchDir.y;
      }

      if (Phaser.Input.Keyboard.JustDown(this.keyE) || Phaser.Input.Keyboard.JustDown(this.keySpace)) {
        this.triggerInteract();
      }

      if (dx !== 0 || dy !== 0) {
        this.walkTarget = null;
        this.sitting = false;
      } else if (this.walkTarget) {
        const vx = this.walkTarget.x - this.playerX;
        const vy = this.walkTarget.y - this.playerY;
        const dist = Math.hypot(vx, vy);
        if (dist < 0.16) {
          const obj = this.walkTarget.interactObj;
          this.walkTarget = null;
          if (obj) this.callbacks.onInteract(obj);
        } else {
          dx = vx / dist;
          dy = vy / dist;
        }
      }
    }

    const moving = Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01;
    if (moving) {
      const len = Math.hypot(dx, dy) || 1;
      const speed = 3.9;
      const nx = this.playerX + (dx / len) * speed * dt;
      const ny = this.playerY + (dy / len) * speed * dt;

      if (!this.isBlocked(nx, this.playerY)) this.playerX = nx;
      if (!this.isBlocked(this.playerX, ny)) this.playerY = ny;

      if (Math.abs(dx) > Math.abs(dy)) {
        this.facing = dx > 0 ? 'right' : 'left';
      } else {
        this.facing = dy > 0 ? 'down' : 'up';
      }

      this.walkTimer += dt;
      if (this.walkTimer > 0.16) {
        this.walkTimer = 0;
        this.walkFrame = this.walkFrame === 1 ? 2 : 1;
      }
      this.stepSoundTimer += dt;
      if (this.stepSoundTimer > 0.32) {
        this.stepSoundTimer = 0;
        audioEngine.playSfx('step');
      }
    } else {
      this.walkFrame = 0;
    }

    // Companion gently follows at cozy distance
    const targetCompX = this.playerX - (this.facing === 'right' ? 1.1 : -1.1);
    const targetCompY = this.playerY + 0.15;
    const cdist = Math.hypot(targetCompX - this.compX, targetCompY - this.compY);
    if (cdist > 0.35) {
      this.compX = Phaser.Math.Linear(this.compX, targetCompX, Math.min(1, dt * 2.4));
      this.compY = Phaser.Math.Linear(this.compY, targetCompY, Math.min(1, dt * 2.4));
    }

    this.playerSprite.setPosition(this.playerX * TILE, this.playerY * TILE);
    this.companionSprite.setPosition(this.compX * TILE, this.compY * TILE);
    this.playerLabel.setPosition(this.playerX * TILE, this.playerY * TILE - 60);
    this.companionLabel.setPosition(this.compX * TILE, this.compY * TILE - 60);
    this.playerSprite.setDepth(10 + this.playerY * 0.1);
    this.companionSprite.setDepth(10 + this.compY * 0.1);
    this.updateCharacterSprites();

    // Nearby interactable check
    let closest: InteractableObject | null = null;
    let bestDist = 1.9;
    for (const obj of this.currentLoc.objects) {
      const dist = Math.hypot(this.playerX - (obj.x + 0.5), this.playerY - (obj.y + 0.5));
      if (dist < bestDist) {
        bestDist = dist;
        closest = obj;
      }
    }
    if (closest?.id !== this.nearbyObj?.id) {
      this.nearbyObj = closest;
      this.callbacks.onNearbyChange(closest);
    }

    // Bob markers gently
    this.markerSprites.forEach((c, id) => {
      const obj = this.currentLoc.objects.find((o) => o.id === id);
      if (obj) {
        c.y = obj.y * TILE + TILE / 2 + Math.sin(this.sparkleTime * 3 + obj.x) * 3;
      }
    });

    // Warm lamp halos
    this.lampGlowGfx.clear();
    if (this.payload.timeOfDay !== 'day') {
      for (const d of this.currentLoc.decorations) {
        if (d.type === 'lamp' || d.type === 'lantern' || d.type === 'fireplace_deco' || d.type === 'wish_tree') {
          const lx = (d.x + (d.w ?? 1) / 2) * TILE;
          const ly = (d.y + (d.h ?? 1) / 2) * TILE;
          const pulse = 1 + Math.sin(this.sparkleTime * 2.5 + d.x) * 0.08;
          this.lampGlowGfx.fillStyle(0xffd27a, 0.11);
          this.lampGlowGfx.fillCircle(lx, ly, (d.type === 'wish_tree' ? 92 : 52) * pulse);
        }
      }
    }

    // Ensure full-viewport day-night tint covers camera worldView
    const cam = this.cameras.main;
    const wv = cam.worldView;
    const vx = wv.x - 40;
    const vy = wv.y - 40;
    const vw = Math.max(wv.width + 80, this.scale.width);
    const vh = Math.max(wv.height + 80, this.scale.height);
    this.tintRect.setScrollFactor(1).setPosition(vx, vy).setSize(vw, vh);

    // Weather overlay (edge-to-edge in camera worldView)
    this.weatherGfx.setScrollFactor(1).clear();
    if (this.payload.weather === 'snowy') {
      for (const s of this.snowflakes) {
        s.y += s.vy * dt;
        s.x += (s.vx + Math.sin(this.sparkleTime + s.y * 0.01) * 10) * dt;
        if (s.y > vh) {
          s.y = 0;
          s.x = Math.random() * vw;
        }
        if (s.x < 0) s.x = vw;
        if (s.x > vw) s.x = 0;
        this.weatherGfx.fillStyle(0xffffff, s.alpha * (this.currentLoc.indoor ? 0.2 : 0.85));
        this.weatherGfx.fillRect(vx + s.x, vy + s.y, s.r, s.r);
      }
    } else if (this.payload.weather === 'starry' && !this.currentLoc.indoor) {
      for (const st of this.stars) {
        const a = 0.4 + 0.55 * Math.abs(Math.sin(this.sparkleTime * 1.8 + st.phase));
        this.weatherGfx.fillStyle(0xf5d27e, a);
        this.weatherGfx.fillRect(vx + (st.x % vw), vy + (st.y % (vh * 0.55)), st.s, st.s);
      }
    } else if (this.payload.weather === 'cloudy') {
      this.weatherGfx.fillStyle(0xd9e4eb, 0.08);
      this.weatherGfx.fillRect(vx, vy, vw, vh);
    }

    if (moving) {
      this.callbacks.onPlayerMoved(Number(this.playerX.toFixed(2)), Number(this.playerY.toFixed(2)));
    }
  }
}
