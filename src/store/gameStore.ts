import { create } from 'zustand';
import { FruitType, GameMode } from '../game/types';
import { getItem, setItem, removeItem } from '../utils/storage';
import { AudioManager } from '../utils/audio';

const STORAGE_KEYS = {
  BEST_SCORE: 'best_score',
  FRUIT_TYPE: 'fruit_type',
  IS_BGM_ON: 'is_bgm_on',
  IS_SFX_ON: 'is_sfx_on',
  BGM_VOLUME: 'bgm_volume',
  SFX_VOLUME: 'sfx_volume',
  IS_PORTRAIT: 'is_portrait',
  HAS_SEEN_TUTORIAL: 'has_seen_tutorial',
  CUSTOM_ROWS: 'custom_rows',
  CUSTOM_COLS: 'custom_cols',
  CUSTOM_EASY: 'custom_easy',
} as const;

const DEFAULTS = {
  fruitType: 'apple' as FruitType,
  isBgmOn: true,
  isSfxOn: true,
  bgmVolume: 1.0,
  sfxVolume: 1.0,
  isPortrait: true,
  bestScore: 0,
  hasSeenTutorial: false,
  customRows: 10,
  customCols: 10,
  customEasy: false,
};

interface GameStore {
  fruitType: FruitType;
  isBgmOn: boolean;
  isSfxOn: boolean;
  bgmVolume: number;
  sfxVolume: number;
  isPortrait: boolean;
  gameMode: GameMode;
  bestScore: number;
  hasSeenTutorial: boolean;
  customRows: number;
  customCols: number;
  customEasy: boolean;

  setFruitType: (type: FruitType) => void;
  setBgmOn: (on: boolean) => void;
  setSfxOn: (on: boolean) => void;
  setBgmVolume: (vol: number) => void;
  setSfxVolume: (vol: number) => void;
  setPortrait: (portrait: boolean) => void;
  setGameMode: (mode: GameMode) => void;
  setHasSeenTutorial: (v: boolean) => void;
  setCustomRows: (n: number) => void;
  setCustomCols: (n: number) => void;
  setCustomEasy: (v: boolean) => void;
  updateBestScore: (score: number) => Promise<boolean>;
  loadSettings: () => Promise<void>;
  resetSettings: () => Promise<void>;
}

export const useGameStore = create<GameStore>((set, get) => ({
  fruitType: DEFAULTS.fruitType,
  isBgmOn: DEFAULTS.isBgmOn,
  isSfxOn: DEFAULTS.isSfxOn,
  bgmVolume: DEFAULTS.bgmVolume,
  sfxVolume: DEFAULTS.sfxVolume,
  isPortrait: DEFAULTS.isPortrait,
  gameMode: 'easy',
  bestScore: DEFAULTS.bestScore,
  hasSeenTutorial: DEFAULTS.hasSeenTutorial,
  customRows: DEFAULTS.customRows,
  customCols: DEFAULTS.customCols,
  customEasy: DEFAULTS.customEasy,

  setFruitType: (type) => {
    set({ fruitType: type });
    setItem(STORAGE_KEYS.FRUIT_TYPE, type);
  },

  setBgmOn: (on) => {
    set({ isBgmOn: on });
    setItem(STORAGE_KEYS.IS_BGM_ON, String(on));
  },

  setSfxOn: (on) => {
    set({ isSfxOn: on });
    setItem(STORAGE_KEYS.IS_SFX_ON, String(on));
  },

  setBgmVolume: (vol) => {
    set({ bgmVolume: vol });
    setItem(STORAGE_KEYS.BGM_VOLUME, String(vol));
  },

  setSfxVolume: (vol) => {
    set({ sfxVolume: vol });
    setItem(STORAGE_KEYS.SFX_VOLUME, String(vol));
  },

  setPortrait: (portrait) => {
    set({ isPortrait: portrait });
    setItem(STORAGE_KEYS.IS_PORTRAIT, String(portrait));
  },

  setGameMode: (mode) => {
    set({ gameMode: mode });
  },

  setHasSeenTutorial: (v) => {
    set({ hasSeenTutorial: v });
    setItem(STORAGE_KEYS.HAS_SEEN_TUTORIAL, String(v));
  },

  setCustomRows: (n) => {
    set({ customRows: n });
    setItem(STORAGE_KEYS.CUSTOM_ROWS, String(n));
  },

  setCustomCols: (n) => {
    set({ customCols: n });
    setItem(STORAGE_KEYS.CUSTOM_COLS, String(n));
  },

  setCustomEasy: (v) => {
    set({ customEasy: v });
    setItem(STORAGE_KEYS.CUSTOM_EASY, String(v));
  },

  updateBestScore: async (score) => {
    const current = get().bestScore;
    if (score > current) {
      set({ bestScore: score });
      await setItem(STORAGE_KEYS.BEST_SCORE, String(score));
      return true;
    }
    return false;
  },

  loadSettings: async () => {
    const [
      bestScore,
      fruitType,
      isBgmOn,
      isSfxOn,
      bgmVolume,
      sfxVolume,
      isPortrait,
      hasSeenTutorial,
      customRows,
      customCols,
      customEasy,
    ] = await Promise.all([
      getItem(STORAGE_KEYS.BEST_SCORE),
      getItem(STORAGE_KEYS.FRUIT_TYPE),
      getItem(STORAGE_KEYS.IS_BGM_ON),
      getItem(STORAGE_KEYS.IS_SFX_ON),
      getItem(STORAGE_KEYS.BGM_VOLUME),
      getItem(STORAGE_KEYS.SFX_VOLUME),
      getItem(STORAGE_KEYS.IS_PORTRAIT),
      getItem(STORAGE_KEYS.HAS_SEEN_TUTORIAL),
      getItem(STORAGE_KEYS.CUSTOM_ROWS),
      getItem(STORAGE_KEYS.CUSTOM_COLS),
      getItem(STORAGE_KEYS.CUSTOM_EASY),
    ]);

    set({
      bestScore: bestScore ? parseInt(bestScore, 10) : DEFAULTS.bestScore,
      fruitType: (fruitType as FruitType) || DEFAULTS.fruitType,
      isBgmOn: isBgmOn !== 'false',
      isSfxOn: isSfxOn !== 'false',
      bgmVolume: bgmVolume ? parseFloat(bgmVolume) : DEFAULTS.bgmVolume,
      sfxVolume: sfxVolume ? parseFloat(sfxVolume) : DEFAULTS.sfxVolume,
      isPortrait: isPortrait !== 'false',
      hasSeenTutorial: hasSeenTutorial === 'true',
      customRows: customRows ? parseInt(customRows, 10) : DEFAULTS.customRows,
      customCols: customCols ? parseInt(customCols, 10) : DEFAULTS.customCols,
      customEasy: customEasy === 'true',
    });
  },

  resetSettings: async () => {
    // AsyncStorage 키 전체 삭제
    await Promise.all(
      Object.values(STORAGE_KEYS).map((key) => removeItem(key)),
    );
    // 상태를 기본값으로 복원
    set({ ...DEFAULTS, gameMode: 'easy' });
    // AudioManager에 기본값 동기화
    AudioManager.setIsBgmOn(DEFAULTS.isBgmOn);
    AudioManager.setIsSfxOn(DEFAULTS.isSfxOn);
    AudioManager.setBgmVolume(DEFAULTS.bgmVolume);
    AudioManager.setSfxVolume(DEFAULTS.sfxVolume);
  },
}));
