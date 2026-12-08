import { TEX } from '@/core/textures';
import { Enemy } from '@/entities/Enemy';
import type { GameScene } from '@/scenes/GameScene';

export interface GlitchOptions {
  /** Horizontal patrol radius in tiles. */
  range?: number;
  /** Vertical bob amplitude in px. */
  amp?: number;
}

/**
 * A corrupted data-bat. It ignores gravity, patrols a horizontal band and
 * bobs on a sine wave, so you have to time your stomp instead of walking
 * under it. Stompable like any other enemy.
 */
export class Glitch extends Enemy {
  private dir = -1;
  private readonly startX: number;
  private readonly range: number;
  private readonly amp: number;
  private readonly phase: number;

  constructor(scene: GameScene, x: number, y: number, options: GlitchOptions = {}) {
    super(scene, x, y, TEX.glitch, 0);
    this.body.setSize(22, 20);
    this.body.setOffset(5, 6);
    this.body.setAllowGravity(false);
    this.speed = 70;
    this.points = 250;
    this.startX = x;
    this.range = (options.range ?? 4) * 32;
    this.amp = options.amp ?? 34;
    this.phase = Math.random() * Math.PI * 2;
    this.play('glitch-flap');
    scene.groups.enemies.add(this);
    // Joining the group re-enables gravity on some Phaser versions.
    this.body.setAllowGravity(false);
  }

  protected tick(time: number, _delta: number): void {
    if (this.x > this.startX + this.range) this.dir = -1;
    if (this.x < this.startX - this.range) this.dir = 1;
    if (this.body.blocked.left) this.dir = 1;
    if (this.body.blocked.right) this.dir = -1;

    const freq = 2.4;
    const t = time / 1000 + this.phase;
    this.setVelocityX(this.dir * this.speed);
    this.setVelocityY(this.amp * freq * Math.cos(freq * t));
    this.setFlipX(this.dir > 0);
  }
}
