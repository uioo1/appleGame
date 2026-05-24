import { Audio } from 'expo-av';
import { Sound } from 'expo-av/build/Audio';

type SfxName = 'click.mp3' | 'pop.mp3' | 'game_over.mp3';

const SFX_SOURCES: Record<SfxName, ReturnType<typeof require>> = {
  'click.mp3': require('../../assets/audio/click.mp3'),
  'pop.mp3': require('../../assets/audio/pop.mp3'),
  'game_over.mp3': require('../../assets/audio/game_over.mp3'),
};

let bgmSound: Sound | null = null;
let isBgmOn = true;
let isSfxOn = true;
let bgmVolume = 1.0;
let sfxVolume = 1.0;

export const AudioManager = {
  async init(): Promise<void> {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      staysActiveInBackground: false,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
    });
  },

  setIsBgmOn(value: boolean): void {
    isBgmOn = value;
  },

  setIsSfxOn(value: boolean): void {
    isSfxOn = value;
  },

  setBgmVolume(value: number): void {
    bgmVolume = value;
    bgmSound?.setVolumeAsync(value).catch(() => {});
  },

  setSfxVolume(value: number): void {
    sfxVolume = value;
  },

  async playBgm(): Promise<void> {
    if (!isBgmOn) return;
    try {
      if (bgmSound) {
        await bgmSound.stopAsync();
        await bgmSound.unloadAsync();
        bgmSound = null;
      }
      const { sound } = await Audio.Sound.createAsync(
        require('../../assets/audio/bgm.mp3'),
        { isLooping: true, volume: bgmVolume },
      );
      bgmSound = sound;
      await bgmSound.playAsync();
    } catch {
      // 오디오 재생 실패 무시
    }
  },

  async stopBgm(): Promise<void> {
    try {
      if (bgmSound) {
        await bgmSound.stopAsync();
        await bgmSound.unloadAsync();
        bgmSound = null;
      }
    } catch {
      // 정지 실패 무시
    }
  },

  async pauseBgm(): Promise<void> {
    try {
      await bgmSound?.pauseAsync();
    } catch {
      // 무시
    }
  },

  async resumeBgm(): Promise<void> {
    if (!isBgmOn) return;
    try {
      await bgmSound?.playAsync();
    } catch {
      // 무시
    }
  },

  async playSfx(name: SfxName): Promise<void> {
    if (!isSfxOn) return;
    try {
      const { sound } = await Audio.Sound.createAsync(SFX_SOURCES[name], {
        volume: sfxVolume,
      });
      await sound.playAsync();
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          sound.unloadAsync().catch(() => {});
        }
      });
    } catch {
      // 효과음 재생 실패 무시
    }
  },
};
