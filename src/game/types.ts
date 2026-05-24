export type FruitType = 'apple' | 'grape' | 'watermelon';

export type GameMode = 'easy' | 'hard' | 'custom';

export interface AppleCell {
  id: string;
  number: number;
  row: number;
  col: number;
  x: number;
  y: number;
  size: number;
  isSelected: boolean;
  isRemoving: boolean;
}

export interface GridConfig {
  rows: number;
  columns: number;
  appleSize: number;
  spacing: number;
  gridX: number;
  gridY: number;
}

export interface DragRect {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

export interface GameSettings {
  isBgmOn: boolean;
  isSfxOn: boolean;
  bgmVolume: number;
  sfxVolume: number;
  fruitType: FruitType;
  isPortrait: boolean;
}

export const FRUIT_DISPLAY_NAMES: Record<FruitType, string> = {
  apple: '사과',
  grape: '포도',
  watermelon: '수박',
};

export const FRUIT_ASSETS: Record<FruitType, {
  image: ReturnType<typeof require>;
  glow: ReturnType<typeof require>;
  icon: ReturnType<typeof require>;
}> = {
  apple: {
    image: require('../../assets/images/apple.png'),
    glow: require('../../assets/images/apple_glow.png'),
    icon: require('../../assets/images/apple_icon.png'),
  },
  grape: {
    image: require('../../assets/images/grape.png'),
    glow: require('../../assets/images/grape_glow.png'),
    icon: require('../../assets/images/grape_icon.png'),
  },
  watermelon: {
    image: require('../../assets/images/watermelon.png'),
    glow: require('../../assets/images/watermelon_glow.png'),
    icon: require('../../assets/images/watermelon_icon.png'),
  },
};

export const TOTAL_TIME_MS = 120_000;
export const GRID_PADDING_RATIO = 0.05;
export const SELECTION_SHRINK = 0.6;
export const PORTRAIT_ROWS = 16;
export const PORTRAIT_COLS = 9;
export const LANDSCAPE_ROWS = 9;
export const LANDSCAPE_COLS = 16;
