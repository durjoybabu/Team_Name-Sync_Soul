import { beforeEach, describe, expect, it } from 'vitest';
import { WORLDS } from '@/levels/worlds';
import { gameState } from '@/systems/GameState';
import { validateLevel } from '@/utils/validateLevel';

describe('cipher shards (GameState)', () => {
  beforeEach(() => gameState.reset());

  it('treats a level without shards as already open', () => {
    gameState.setShardTotal(0);
    expect(gameState.gateOpen).toBe(true);
  });

  it('keeps the gate shut until every shard is collected', () => {
    gameState.setShardTotal(3);
    expect(gameState.gateOpen).toBe(false);
    gameState.addShard();
    gameState.addShard();
    expect(gameState.gateOpen).toBe(false);
    gameState.addShard();
    expect(gameState.gateOpen).toBe(true);
  });

  it('awards score per shard and resets on the next level', () => {
    gameState.setShardTotal(2);
    gameState.addShard();
    expect(gameState.score).toBe(50);
    gameState.startLevel('2-2');
    expect(gameState.levelShards).toBe(0);
    expect(gameState.shardTotal).toBe(0);
  });
});

describe('Frostbyte Peaks levels', () => {
  const frost = WORLDS.find((world) => world.id === 2);

  it('ships at least three levels in world 2', () => {
    expect(frost?.levels.length).toBeGreaterThanOrEqual(3);
  });

  it('every level validates with no errors', () => {
    for (const level of frost?.levels ?? []) {
      const { errors } = validateLevel(level, level.id);
      expect(errors, level.id).toEqual([]);
    }
  });

  it('every level has shards so the encrypted gate matters', () => {
    for (const level of frost?.levels ?? []) {
      const shards = (level.objects ?? []).filter((object) => object.type === 'shard');
      expect(shards.length, level.id).toBeGreaterThanOrEqual(3);
    }
  });
});
