import { bus } from '@/core/EventBus';

/**
 * Run state that must survive a scene restart: lives, coins, score.
 *
 * Kept as a module singleton on purpose — restarting the GameScene (death,
 * retry) should not wipe the run.
 */
class GameState {
  lives = 3;
  /** Coins collected across the whole run (shown in the HUD). */
  coins = 0;
  score = 0;
  /** Coins collected in the current level (saved as the level best). */
  levelCoins = 0;
  /** Cipher shards collected / present in the current level. */
  levelShards = 0;
  shardTotal = 0;
  currentLevelId = '';

  startRun(levelId: string): void {
    this.lives = 3;
    this.coins = 0;
    this.score = 0;
    this.startLevel(levelId);
  }

  /** Entering a new level keeps lives/score, resets per-level counters. */
  startLevel(levelId: string): void {
    this.currentLevelId = levelId;
    this.levelCoins = 0;
    this.levelShards = 0;
    this.shardTotal = 0;
  }

  /** Called once the level is built, with how many shards it contains. */
  setShardTotal(total: number): void {
    this.shardTotal = total;
    this.levelShards = 0;
    bus.emit('shards:changed', { shards: 0, total });
  }

  addShard(): void {
    this.levelShards += 1;
    this.addScore(50);
    bus.emit('shards:changed', { shards: this.levelShards, total: this.shardTotal });
  }

  /** True when the level has no shards, or all of them are collected. */
  get gateOpen(): boolean {
    return this.shardTotal === 0 || this.levelShards >= this.shardTotal;
  }

  addCoin(): void {
    this.coins += 1;
    this.levelCoins += 1;
    this.addScore(10);
    bus.emit('coins:changed', { coins: this.coins });
  }

  addScore(points: number): void {
    this.score += points;
    bus.emit('score:changed', { score: this.score });
  }

  /** Returns true when the player still has lives left. */
  loseLife(): boolean {
    this.lives = Math.max(0, this.lives - 1);
    bus.emit('lives:changed', { lives: this.lives });
    return this.lives > 0;
  }

  reset(): void {
    this.lives = 3;
    this.coins = 0;
    this.score = 0;
    this.levelCoins = 0;
    this.levelShards = 0;
    this.shardTotal = 0;
    this.currentLevelId = '';
  }
}

export const gameState = new GameState();
