import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { playSfx } from '@/core/sfx';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

export interface CrumbleOptions {
  /** How long it holds after being stepped on, ms. */
  holdMs?: number;
  /** How long it stays gone before re-forming, ms. */
  respawnMs?: number;
}

type Phase = 'solid' | 'shaking' | 'gone';

/**
 * Thin ice. It shakes when you land on it, crumbles shortly after, and
 * re-forms a few seconds later so a missed jump is never a softlock.
 */
export class CrumblePlatform extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  private phase: Phase = 'solid';
  private readonly holdMs: number;
  private readonly respawnMs: number;
  private readonly homeY: number;

  constructor(scene: GameScene, x: number, y: number, options: CrumbleOptions = {}) {
    super(scene, x, y, TEX.ice);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.platforms);

    // Join the group first: a Physics Group resets body flags on add.
    scene.groups.platforms.add(this);

    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(64, 18);
    this.body.setOffset(0, 3);

    this.holdMs = options.holdMs ?? 520;
    this.respawnMs = options.respawnMs ?? 2600;
    this.homeY = y;
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    if (this.phase !== 'solid') return;

    const player = (this.scene as GameScene).player;
    if (!player?.body || !player.body.enable) return;

    const standing =
      player.body.blocked.down &&
      Math.abs(player.body.bottom - this.body.top) <= 6 &&
      player.body.right > this.body.left &&
      player.body.left < this.body.right;

    if (standing) this.startCrumble();
  }

  private startCrumble(): void {
    this.phase = 'shaking';
    playSfx('crumble');

    this.scene.tweens.add({
      targets: this,
      x: { from: this.x - 2, to: this.x + 2 },
      duration: 45,
      yoyo: true,
      repeat: Math.max(1, Math.floor(this.holdMs / 90)),
    });

    this.scene.time.delayedCall(this.holdMs, () => this.breakAway());
  }

  private breakAway(): void {
    if (!this.scene) return;
    this.phase = 'gone';
    this.body.enable = false;
    playSfx('shatter');

    const emitter = this.scene.add.particles(this.x, this.y, TEX.particle, {
      speed: { min: 40, max: 140 },
      angle: { min: 20, max: 160 },
      lifespan: 500,
      gravityY: 700,
      scale: { start: 0.8, end: 0 },
      tint: 0xbdeaff,
      emitting: false,
    });
    emitter.setDepth(DEPTH.effects);
    emitter.explode(10);
    this.scene.time.delayedCall(700, () => emitter.destroy());

    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      y: this.homeY + 14,
      duration: 220,
    });

    this.scene.time.delayedCall(this.respawnMs, () => this.reform());
  }

  private reform(): void {
    if (!this.scene) return;
    this.y = this.homeY;
    this.body.reset(this.x, this.homeY);
    this.body.enable = true;
    this.phase = 'solid';
    this.scene.tweens.add({ targets: this, alpha: { from: 0.2, to: 1 }, duration: 350 });
  }
}
