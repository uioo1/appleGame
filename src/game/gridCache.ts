/**
 * EasyGridCacheManager 포팅
 * 그리드를 미리 생성하여 캐싱 → 게임 시작 시 즉시 사용
 */

import { generateEasyModeNumbers } from './gridGenerator';

const CACHE_SIZE = 50;

class GridCacheManager {
  private portraitCache: number[][] = [];
  private landscapeCache: number[][] = [];

  private portraitRows = 16;
  private portraitCols = 9;
  private landscapeRows = 9;
  private landscapeCols = 16;

  async warmUp(): Promise<void> {
    this.portraitCache = [];
    this.landscapeCache = [];

    for (let i = 0; i < CACHE_SIZE; i++) {
      this.portraitCache.push(generateEasyModeNumbers(this.portraitRows, this.portraitCols));
    }
    for (let i = 0; i < CACHE_SIZE; i++) {
      this.landscapeCache.push(generateEasyModeNumbers(this.landscapeRows, this.landscapeCols));
    }
  }

  getNextGrid(rows: number, cols: number): number[] {
    const needed = rows * cols;
    const isPortrait = rows > cols;
    const cache = isPortrait ? this.portraitCache : this.landscapeCache;

    // 캐시된 그리드의 크기가 정확히 일치할 때만 사용
    if (cache.length > 0 && cache[0].length === needed) {
      const grid = cache.shift()!;
      // 비동기로 하나 더 추가
      setTimeout(() => {
        cache.push(generateEasyModeNumbers(rows, cols));
      }, 0);
      return grid;
    }

    return generateEasyModeNumbers(rows, cols);
  }
}

export const gridCacheManager = new GridCacheManager();
