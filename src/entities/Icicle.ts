import Phaser from 'phaser';
import { DEPTH } from '@/config/game';
import { playSfx } from '@/core/sfx';
import { TEX } from '@/core/textures';
import type { GameScene } from '@/scenes/GameScene';

/**
 * A hanging icicle. It trembles when the player walks underneath, then
 * drops. It shatters on the floor and grows back, so it is a timing hazard
 * rather than a one-shot trap.
 */
export class Icicle extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  private phase: 'hanging' | 'warning' | 'falling' | 'regrow' = 'hanging';
  private readonly homeX: number;
  private readonly homeY: number;

  constructor(scene: GameScene, x: number, y: number) {
    super(scene, x, y, TEX.icicle);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(DEPTH.hazards);

    scene.groups.icicles.add(this);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    // Only the pointy lower part hurts.
    this.body.setSize(10, 26);
    this.body.setOffset(5, 8);

    this.homeX = x;
    this.homeY = y;
  }

  override preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    // Failsafe: an icicle that fell into a pit must still regrow.
    if (this.phase === 'falling' && this.y > this.homeY + 700) this.shatter();
    if (this.phase !== 'hanging') return;

    const player = (this.scene as GameScene).player;
    if (!player?.body) return;

    const dx = Math.abs(player.x - this.homeX);
    const below = player.y > this.homeY;
    if (dx < 46 && below && player.y - this.homeY < 420) this.warn();
  }

  private warn(): void {
    this.phase = 'warning';
    this.scene.tweens.add({
      targets: this,
      x: { from: this.homeX - 2, to: this.homeX + 2 },
      duration: 40,
      yoyo: true,
      repeat: 5,
      onComplete: () => this.drop(),
    });
  }

  private drop(): void {
    if (!this.scene) return;
    this.setX(this.homeX);
    this.phase = 'falling';
    this.body.setAllowGravity(true);
    this.body.setImmovable(false);
    this.body.setGravityY(700);
  }

  /** Called by GameScene when the icicle touches the ground. */
  shatter(): void {
    if (this.phase !== 'falling') return;
    this.phase = 'regrow';
    playSfx('shatter');
    this.body.setVelocity(0, 0);
    this.body.enable = false;

    const emitter = this.scene.add.particles(this.x, this.y + 10, TEX.particle, {
      speed: { min: 50, max: 170 },
      angle: { min: 200, max: 340 },
      lifespan: 450,
      gravityY: 600,
      scale: { start: 0.7, end: 0 },
      tint: 0xd7f4ff,
      emitting: false,
    });
    emitter.setDepth(DEPTH.effects);
    emitter.explode(9);
    this.scene.time.delayedCall(650, () => emitter.destroy());

    this.setAlpha(0);
    this.scene.time.delayedCall(2600, () => this.regrow());
  }

  private regrow(): void {
    if (!this.scene) return;
    this.body.reset(this.homeX, this.homeY);
    this.body.enable = true;
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.setPosition(this.homeX, this.homeY);
    this.phase = 'hanging';
    this.scene.tweens.add({ targets: this, alpha: { from: 0, to: 1 }, duration: 500 });
  }
}
