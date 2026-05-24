/**
 * Easy 모드 그리드 생성기
 * Flutter의 EasyGridGenerator를 TypeScript로 포팅
 * 합이 10이 되는 조합을 2~4개 단위로 그리드에 배치
 */

const ALLOWED_SIZES = [2, 3, 4];

type Grid = (number | null)[][];

function buildValidCombinations(allowedSizes: number[]): Map<number, number[][]> {
  const result = new Map<number, number[][]>();

  for (const size of allowedSizes) {
    const combos: number[][] = [];

    function build(current: number[]): void {
      if (current.length === size) {
        const sum = current.reduce((a, b) => a + b, 0);
        if (sum === 10) {
          combos.push([...current]);
        }
        return;
      }
      for (let i = 1; i <= 9; i++) {
        current.push(i);
        build(current);
        current.pop();
      }
    }

    build([]);
    result.set(size, combos);
  }

  return result;
}

const precomputedCombinations = buildValidCombinations(ALLOWED_SIZES);

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function canPlaceHorizontal(grid: Grid, r: number, c: number, size: number, cols: number): boolean {
  if (c + size > cols) return false;
  for (let i = 0; i < size; i++) {
    if (grid[r][c + i] !== null) return false;
  }
  return true;
}

function canPlaceVertical(grid: Grid, r: number, c: number, size: number, rows: number): boolean {
  if (r + size > rows) return false;
  for (let i = 0; i < size; i++) {
    if (grid[r + i][c] !== null) return false;
  }
  return true;
}

function placeHorizontal(grid: Grid, r: number, c: number, size: number): void {
  const combos = precomputedCombinations.get(size)!;
  const combo = randomElement(combos);
  for (let i = 0; i < size; i++) {
    grid[r][c + i] = combo[i];
  }
}

function placeVertical(grid: Grid, r: number, c: number, size: number): void {
  const combos = precomputedCombinations.get(size)!;
  const combo = randomElement(combos);
  for (let i = 0; i < size; i++) {
    grid[r + i][c] = combo[i];
  }
}

function countNullsInLastRow(grid: Grid): number {
  return grid[grid.length - 1].filter((e) => e === null).length;
}

function fillRemaining(grid: Grid, r: number, allowedSizes: number[]): void {
  const indices = grid[r]
    .map((val, i) => (val === null ? i : -1))
    .filter((i) => i !== -1);
  const count = indices.length;
  if (count < 2) return;

  const splits: number[][] = [];

  function backtrack(remain: number, path: number[]): void {
    if (remain === 0) {
      splits.push([...path]);
      return;
    }
    for (const size of allowedSizes) {
      if (size <= remain) backtrack(remain - size, [...path, size]);
    }
  }

  backtrack(count, []);
  if (splits.length === 0) return;

  const selected = randomElement(splits);
  let cursor = 0;
  for (const size of selected) {
    const combos = precomputedCombinations.get(size)!;
    const combo = randomElement(combos);
    for (let i = 0; i < size; i++) {
      grid[r][indices[cursor + i]] = combo[i];
    }
    cursor += size;
  }
}

export function generateEasyModeNumbers(rows: number, cols: number): number[] {
  const grid: Grid = Array.from({ length: rows }, () => Array(cols).fill(null));

  // Phase 1: 랜덤 방향 배치
  for (let r = 0; r < rows; r++) {
    let c = 0;
    while (c < cols) {
      if (grid[r][c] !== null) {
        c++;
        continue;
      }

      const orientation = Math.random() < 0.5 ? 'H' : 'V';

      if (orientation === 'H') {
        const possibleSizes = ALLOWED_SIZES.filter((size) =>
          canPlaceHorizontal(grid, r, c, size, cols)
        );
        if (possibleSizes.length > 0) {
          const size = randomElement(possibleSizes);
          placeHorizontal(grid, r, c, size);
          c += size;
        } else {
          const fallbackSizes = ALLOWED_SIZES.filter((size) =>
            canPlaceVertical(grid, r, c, size, rows)
          );
          if (fallbackSizes.length > 0) {
            const size = randomElement(fallbackSizes);
            placeVertical(grid, r, c, size);
          }
          c += 1;
        }
      } else {
        const possibleSizes = ALLOWED_SIZES.filter((size) =>
          canPlaceVertical(grid, r, c, size, rows)
        );
        if (possibleSizes.length > 0) {
          const size = randomElement(possibleSizes);
          placeVertical(grid, r, c, size);
        } else {
          const fallbackSizes = ALLOWED_SIZES.filter((size) =>
            canPlaceHorizontal(grid, r, c, size, cols)
          );
          if (fallbackSizes.length > 0) {
            const size = randomElement(fallbackSizes);
            placeHorizontal(grid, r, c, size);
            c += size;
            continue;
          }
        }
        c += 1;
      }
    }
  }

  // 마지막 행 null이 1개면 재귀 (해결 불가 케이스)
  if (countNullsInLastRow(grid) === 1) {
    return generateEasyModeNumbers(rows, cols);
  }

  // Phase 2: 가로 빈칸 보정
  for (let r = 0; r < rows; r++) {
    let c = 0;
    while (c < cols) {
      if (grid[r][c] === null) {
        const start = c;
        while (c < cols && grid[r][c] === null) c++;
        const gapSize = c - start;
        if (ALLOWED_SIZES.includes(gapSize)) {
          const combos = precomputedCombinations.get(gapSize)!;
          const combo = randomElement(combos);
          for (let offset = 0; offset < gapSize; offset++) {
            grid[r][start + offset] = combo[offset];
          }
        }
      } else {
        c++;
      }
    }
  }

  // Phase 3: 세로 빈칸 보정
  for (let c = 0; c < cols; c++) {
    let r = 0;
    while (r < rows) {
      if (grid[r][c] === null) {
        const start = r;
        while (r < rows && grid[r][c] === null) r++;
        const gap = r - start;
        if (ALLOWED_SIZES.includes(gap)) {
          placeVertical(grid, start, c, gap);
        }
      } else {
        r++;
      }
    }
  }

  // Phase 4: 마지막 행 null 보정
  const remaining = countNullsInLastRow(grid);
  if (remaining === 1) {
    return generateEasyModeNumbers(rows, cols);
  } else if (remaining >= 2) {
    fillRemaining(grid, rows - 1, ALLOWED_SIZES);
  }

  // 남은 null은 랜덤 1~9로 채움 (fallback)
  return grid.flat().map((v) => (v === null ? Math.floor(Math.random() * 9) + 1 : v));
}
