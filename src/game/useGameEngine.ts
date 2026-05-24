import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppleCell,
  DragRect,
  FruitType,
  GameMode,
  GridConfig,
  GRID_PADDING_RATIO,
  LANDSCAPE_COLS,
  LANDSCAPE_ROWS,
  PORTRAIT_COLS,
  PORTRAIT_ROWS,
  SELECTION_SHRINK,
  TOTAL_TIME_MS,
} from './types';
import { gridCacheManager } from './gridCache';
import { AudioManager } from '../utils/audio';

interface UseGameEngineOptions {
  screenWidth: number;
  screenHeight: number;
  isPortrait: boolean;
  gameMode: GameMode;
  fruitType: FruitType;
  onGameOver: (score: number) => void;
  onScoreChange?: (score: number) => void;
  onNoSolution?: (score: number) => void;
  customRows?: number;
  customCols?: number;
  customEasy?: boolean;
}

interface UseGameEngineReturn {
  apples: AppleCell[];
  score: number;
  timeLeftMs: number;
  isPaused: boolean;
  gridConfig: GridConfig;
  dragRect: DragRect | null;
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  restartGame: () => void;
  /** 타이머를 멈추고 그리드를 비웁니다. 카운트다운 후 startGame()으로 게임을 시작합니다. */
  prepareRestart: () => void;
  handleDragStart: (x: number, y: number) => void;
  handleDragUpdate: (x: number, y: number) => void;
  handleDragEnd: () => void;
  triggerRemoveIds: string[];
  clearRemoveId: (id: string) => void;
}

/**
 * 드래그로 선택 가능한 직사각형 범위 내 사과 합이 10이 되는 경우가
 * 하나라도 존재하는지 검사 (2D 부분배열 합 탐색, O(rows² × cols²))
 */
function hasSolution(apples: AppleCell[]): boolean {
  const active = apples.filter((a) => !a.isRemoving);
  if (active.length === 0) return false;

  const maxRow = Math.max(...active.map((a) => a.row));
  const maxCol = Math.max(...active.map((a) => a.col));

  // 그리드 구성 (빈 자리는 0)
  const grid: number[][] = Array.from({ length: maxRow + 1 }, () =>
    new Array(maxCol + 1).fill(0),
  );
  for (const a of active) {
    grid[a.row][a.col] = a.number;
  }

  // 모든 행 쌍 (r1, r2)에 대해 열 누적합 구한 뒤 1D 범위합 탐색
  for (let r1 = 0; r1 <= maxRow; r1++) {
    const colSum = new Array(maxCol + 1).fill(0);
    for (let r2 = r1; r2 <= maxRow; r2++) {
      for (let c = 0; c <= maxCol; c++) {
        colSum[c] += grid[r2][c];
      }
      // 열 범위 [c1, c2]의 합이 10인지 확인
      // 값이 모두 ≥ 0이므로 누적합이 10 초과 시 조기 종료 가능
      for (let c1 = 0; c1 <= maxCol; c1++) {
        let sum = 0;
        for (let c2 = c1; c2 <= maxCol; c2++) {
          sum += colSum[c2];
          if (sum === 10) return true;
          if (sum > 10) break;
        }
      }
    }
  }
  return false;
}

function rectsOverlap(
  ax: number, ay: number, aw: number, ah: number,
  bx: number, by: number, bw: number, bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function computeGridConfig(
  screenWidth: number,
  screenHeight: number,
  rows: number,
  columns: number,
): GridConfig {
  const safeWidth = Math.max(1, screenWidth);
  const safeHeight = Math.max(1, screenHeight);

  const spacing = Math.min(safeWidth, safeHeight) * 0.003;
  const paddingX = safeWidth * GRID_PADDING_RATIO;
  const paddingY = safeHeight * GRID_PADDING_RATIO;

  const appleWidth = (safeWidth - spacing * (columns - 1) - paddingX * 2) / columns;
  const appleHeight = (safeHeight - spacing * (rows - 1) - paddingY * 2) / rows;
  const appleSize = Math.max(1, Math.min(appleWidth, appleHeight));

  const gridWidth = columns * appleSize + spacing * (columns - 1);
  const gridHeight = rows * appleSize + spacing * (rows - 1);

  const gridX = (safeWidth - gridWidth) / 2;
  const gridY = (safeHeight - gridHeight) / 2;

  return { rows, columns, appleSize, spacing, gridX, gridY };
}

function generateApples(
  config: GridConfig,
  numbers: number[],
  fruitType: FruitType,
): AppleCell[] {
  const { rows, columns, appleSize, spacing, gridX, gridY } = config;
  const apples: AppleCell[] = [];
  let index = 0;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const x = gridX + col * (appleSize + spacing) + appleSize / 2;
      const y = gridY + row * (appleSize + spacing) + appleSize / 2;

      apples.push({
        id: `${row}-${col}-${Date.now()}-${index}`,
        number: numbers[index++] ?? (Math.floor(Math.random() * 9) + 1),
        row,
        col,
        x,
        y,
        size: appleSize,
        isSelected: false,
        isRemoving: false,
      });
    }
  }

  return apples;
}

export function useGameEngine({
  screenWidth,
  screenHeight,
  isPortrait,
  gameMode,
  fruitType,
  onGameOver,
  onScoreChange,
  onNoSolution,
  customRows,
  customCols,
  customEasy,
}: UseGameEngineOptions): UseGameEngineReturn {
  const rows = gameMode === 'custom' ? (customRows ?? 10) : isPortrait ? PORTRAIT_ROWS : LANDSCAPE_ROWS;
  const columns = gameMode === 'custom' ? (customCols ?? 10) : isPortrait ? PORTRAIT_COLS : LANDSCAPE_COLS;

  const gridConfig = useMemo(
    () => computeGridConfig(screenWidth, screenHeight, rows, columns),
    [screenWidth, screenHeight, rows, columns],
  );

  const [apples, setApples] = useState<AppleCell[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(TOTAL_TIME_MS);
  const [isPaused, setIsPaused] = useState(false);
  const [dragRect, setDragRect] = useState<DragRect | null>(null);
  const [triggerRemoveIds, setTriggerRemoveIds] = useState<string[]>([]);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isGameOverRef = useRef(false);
  const isPausedRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const applesRef = useRef<AppleCell[]>([]);
  const scoreRef = useRef(0);

  applesRef.current = apples;

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const triggerGameOver = useCallback(
    (currentScore: number) => {
      isGameOverRef.current = true;
      stopTimer();
      onGameOver(currentScore);
    },
    [stopTimer, onGameOver],
  );

  const startTimer = useCallback(() => {
    stopTimer();
    timerRef.current = setInterval(() => {
      if (isPausedRef.current) return;

      setTimeLeftMs((prev) => {
        if (prev <= 100) {
          setScore((s) => {
            triggerGameOver(s);
            return s;
          });
          return 0;
        }
        return prev - 100;
      });
    }, 100);
  }, [stopTimer, triggerGameOver]);

  const initGrid = useCallback(() => {
    const useEasyGrid =
      gameMode === 'easy' || (gameMode === 'custom' && customEasy);
    const numbers = useEasyGrid
      ? gridCacheManager.getNextGrid(rows, columns)
      : Array.from({ length: rows * columns }, () => Math.floor(Math.random() * 9) + 1);

    const newApples = generateApples(gridConfig, numbers, fruitType);
    setApples(newApples);
    scoreRef.current = 0;
    setScore(0);
    setTimeLeftMs(TOTAL_TIME_MS);
    isGameOverRef.current = false;
    isPausedRef.current = false;
    setIsPaused(false);
    setDragRect(null);
    setTriggerRemoveIds([]);
  }, [gameMode, rows, columns, gridConfig, fruitType, customEasy]);

  const startGame = useCallback(() => {
    initGrid();
    startTimer();
  }, [initGrid, startTimer]);

  const restartGame = useCallback(() => {
    stopTimer();
    startGame();
  }, [stopTimer, startGame]);

  /** 타이머 중단 + 그리드 즉시 비우기. startGame()은 카운트다운 완료 후 별도 호출 필요. */
  const prepareRestart = useCallback(() => {
    stopTimer();
    setApples([]);
    scoreRef.current = 0;
    setScore(0);
    setTimeLeftMs(TOTAL_TIME_MS);
    isGameOverRef.current = false;
    isPausedRef.current = false;
    setIsPaused(false);
    setDragRect(null);
    setTriggerRemoveIds([]);
  }, [stopTimer]);

  const pauseGame = useCallback(() => {
    isPausedRef.current = true;
    setIsPaused(true);
  }, []);

  const resumeGame = useCallback(() => {
    isPausedRef.current = false;
    setIsPaused(false);
  }, []);

  const handleDragStart = useCallback((x: number, y: number) => {
    if (isGameOverRef.current || isPausedRef.current) return;
    dragStartRef.current = { x, y };
    setDragRect({ startX: x, startY: y, endX: x, endY: y });
  }, []);

  const handleDragUpdate = useCallback((x: number, y: number) => {
    if (isGameOverRef.current || isPausedRef.current) return;
    if (!dragStartRef.current) return;

    const { x: startX, y: startY } = dragStartRef.current;
    const selX = Math.min(startX, x);
    const selY = Math.min(startY, y);
    const selW = Math.abs(x - startX);
    const selH = Math.abs(y - startY);

    setDragRect({ startX, startY, endX: x, endY: y });

    setApples((prev) =>
      prev.map((apple) => {
        const shrinkSize = apple.size * SELECTION_SHRINK;
        const ax = apple.x - shrinkSize / 2;
        const ay = apple.y - shrinkSize / 2;
        const isSelected = rectsOverlap(selX, selY, selW, selH, ax, ay, shrinkSize, shrinkSize);
        if (apple.isSelected === isSelected) return apple;
        return { ...apple, isSelected };
      }),
    );
  }, []);

  const handleDragEnd = useCallback(() => {
    if (isGameOverRef.current || isPausedRef.current) return;
    dragStartRef.current = null;
    setDragRect(null);

    setApples((prev) => {
      const selected = prev.filter((a) => a.isSelected && !a.isRemoving);
      const sum = selected.reduce((acc, a) => acc + a.number, 0);

      if (sum === 10) {
        const removeIds = selected.map((a) => a.id);
        setTriggerRemoveIds((r) => [...r, ...removeIds]);

        const newApples = prev.map((a) =>
          a.isSelected
            ? { ...a, isRemoving: true, isSelected: false }
            : { ...a, isSelected: false },
        );

        const newScore = scoreRef.current + selected.length;
        scoreRef.current = newScore;
        setScore(newScore);
        onScoreChange?.(newScore);
        AudioManager.playSfx('pop.mp3');

        // 800ms 후 실제 제거
        setTimeout(() => {
          setApples((curr) => {
            const remaining = curr.filter((a) => !a.isRemoving);
            if (remaining.length === 0) {
              triggerGameOver(newScore);
            } else if (!hasSolution(remaining)) {
              // 남은 사과 중 합이 10인 조합이 없으면 알림 후 게임 종료
              onNoSolution?.(newScore);
            }
            return remaining;
          });
        }, 800);

        return newApples;
      }

      return prev.map((a) => ({ ...a, isSelected: false }));
    });
  }, [onScoreChange, triggerGameOver, onNoSolution]);

  const clearRemoveId = useCallback((id: string) => {
    setTriggerRemoveIds((prev) => prev.filter((rid) => rid !== id));
  }, []);

  // 컴포넌트 언마운트 시 타이머 정리
  useEffect(() => {
    return () => {
      stopTimer();
    };
  }, [stopTimer]);

  return {
    apples,
    score,
    timeLeftMs,
    isPaused,
    gridConfig,
    dragRect,
    startGame,
    pauseGame,
    resumeGame,
    restartGame,
    prepareRestart,
    handleDragStart,
    handleDragUpdate,
    handleDragEnd,
    triggerRemoveIds,
    clearRemoveId,
  };
}
