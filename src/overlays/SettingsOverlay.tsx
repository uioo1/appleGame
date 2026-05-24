import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { FRUIT_ASSETS, FRUIT_DISPLAY_NAMES, FruitType } from '../game/types';
import { useGameStore } from '../store/gameStore';
import { AudioManager } from '../utils/audio';
import { lockLandscape, lockPortrait } from '../utils/orientation';

const FRUIT_TYPES: FruitType[] = ['apple', 'grape', 'watermelon'];

interface SettingsOverlayProps {
  visible: boolean;
  isGameScreen?: boolean;
  onClose: () => void;
  onOrientationChange?: () => void;
  onReset?: () => void;
}

export function SettingsOverlay({
  visible,
  isGameScreen = false,
  onClose,
  onOrientationChange,
  onReset,
}: SettingsOverlayProps) {
  const { width, height } = useWindowDimensions();
  const isPortraitScreen = height > width;

  const {
    fruitType,
    isBgmOn,
    isSfxOn,
    bgmVolume,
    sfxVolume,
    isPortrait,
    setFruitType,
    setBgmOn,
    setSfxOn,
    setBgmVolume,
    setSfxVolume,
    setPortrait,
    resetSettings,
  } = useGameStore();

  const handleBgmToggle = (value: boolean) => {
    setBgmOn(value);
    AudioManager.setIsBgmOn(value);
    if (isGameScreen) {
      if (value) AudioManager.resumeBgm();
      else AudioManager.pauseBgm();
    }
  };

  const handleBgmVolume = (value: number) => {
    setBgmVolume(value);
    AudioManager.setBgmVolume(value);
  };

  const handleSfxToggle = (value: boolean) => {
    setSfxOn(value);
    AudioManager.setIsSfxOn(value);
  };

  const handleSfxVolume = (value: number) => {
    setSfxVolume(value);
    AudioManager.setSfxVolume(value);
  };

  const handleOrientationChange = async (portrait: boolean) => {
    setPortrait(portrait);
    if (portrait) await lockPortrait();
    else await lockLandscape();
    onOrientationChange?.();
    onClose();
  };

  const handleReset = () => {
    Alert.alert(
      '설정 초기화',
      '최고 기록과 모든 설정이 기본값으로 초기화됩니다.\n계속하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '초기화',
          style: 'destructive',
          onPress: async () => {
            await resetSettings();
            onReset?.();
          },
        },
      ],
    );
  };

  const popupWidth = isPortraitScreen ? width * 0.9 : width * 0.8;
  const popupHeight = isPortraitScreen ? height * 0.82 : height * 0.88;

  const audioSection = (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>⚙ 설정</Text>

      <AudioControl
        label="배경음악 (BGM)"
        isOn={isBgmOn}
        volume={bgmVolume}
        onToggle={handleBgmToggle}
        onVolume={handleBgmVolume}
      />

      <AudioControl
        label="효과음 (SFX)"
        isOn={isSfxOn}
        volume={sfxVolume}
        onToggle={handleSfxToggle}
        onVolume={handleSfxVolume}
      />

      {!isGameScreen && (
        <View style={styles.orientationRow}>
          <Text style={styles.label}>화면 방향</Text>
          <View style={styles.orientationButtons}>
            <Pressable
              style={[
                styles.orientBtn,
                !isPortrait && styles.orientBtnActive,
              ]}
              onPress={() => handleOrientationChange(false)}
            >
              <Text style={styles.orientIcon}>⬛↔</Text>
              <Text style={styles.orientLabel}>가로</Text>
            </Pressable>
            <Pressable
              style={[
                styles.orientBtn,
                isPortrait && styles.orientBtnActive,
              ]}
              onPress={() => handleOrientationChange(true)}
            >
              <Text style={styles.orientIcon}>⬛↕</Text>
              <Text style={styles.orientLabel}>세로</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );

  const fruitSection = (
    <View style={styles.section}>
      <Text style={styles.label}>과일 종류</Text>
      <View style={styles.fruitGrid}>
        {FRUIT_TYPES.map((fruit) => (
          <Pressable
            key={fruit}
            style={[
              styles.fruitItem,
              fruitType === fruit && styles.fruitItemSelected,
            ]}
            onPress={() => setFruitType(fruit)}
          >
            <Image
              source={FRUIT_ASSETS[fruit].icon}
              style={styles.fruitIcon}
              resizeMode="contain"
            />
            <Text style={styles.fruitName}>{FRUIT_DISPLAY_NAMES[fruit]}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        <View style={[styles.popup, { width: popupWidth, maxHeight: popupHeight }]}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {isPortraitScreen ? (
              <View style={styles.portraitContent}>
                {audioSection}
                <View style={styles.divider} />
                {fruitSection}
              </View>
            ) : (
              <View style={styles.landscapeContent}>
                <View style={styles.landscapeLeft}>{audioSection}</View>
                <View style={styles.dividerV} />
                <View style={styles.landscapeRight}>{fruitSection}</View>
              </View>
            )}
          </ScrollView>

          {!isGameScreen && (
            <Pressable
              style={({ pressed }) => [styles.resetBtn, { opacity: pressed ? 0.8 : 1 }]}
              onPress={handleReset}
            >
              <Text style={styles.resetBtnText}>↺  초기화</Text>
            </Pressable>
          )}
          <Pressable
            style={({ pressed }) => [styles.closeBtn, { opacity: pressed ? 0.8 : 1 }]}
            onPress={onClose}
          >
            <Text style={styles.closeBtnText}>✕  닫기</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function AudioControl({
  label,
  isOn,
  volume,
  onToggle,
  onVolume,
}: {
  label: string;
  isOn: boolean;
  volume: number;
  onToggle: (v: boolean) => void;
  onVolume: (v: number) => void;
}) {
  return (
    <View style={styles.audioControl}>
      <View style={styles.audioRow}>
        <Text style={styles.label}>{label}</Text>
        <Switch
          value={isOn}
          onValueChange={onToggle}
          trackColor={{ true: '#4CAF50', false: '#BDBDBD' }}
          thumbColor="#FFFFFF"
        />
      </View>
      <Slider
        value={volume}
        onValueChange={onVolume}
        minimumValue={0}
        maximumValue={1}
        minimumTrackTintColor="#2E7D32"
        maximumTrackTintColor="#C8E6C9"
        thumbTintColor="#4CAF50"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  popup: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    elevation: 16,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  portraitContent: {
    gap: 16,
  },
  landscapeContent: {
    flexDirection: 'row',
    gap: 16,
  },
  landscapeLeft: {
    flex: 1,
  },
  landscapeRight: {
    flex: 1,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#4CAF50',
    fontFamily: 'NotoSansKR-Bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
  },
  dividerV: {
    width: 1,
    backgroundColor: '#E0E0E0',
  },
  audioControl: {
    gap: 0,
  },
  audioRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#212121',
    fontFamily: 'NotoSansKR-Bold',
  },
  orientationRow: {
    gap: 8,
  },
  orientationButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  orientBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    alignItems: 'center',
    gap: 4,
  },
  orientBtnActive: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E9',
  },
  orientIcon: {
    fontSize: 20,
  },
  orientLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#424242',
    fontFamily: 'NotoSansKR-Bold',
  },
  fruitGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  fruitItem: {
    padding: 8,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    gap: 4,
    minWidth: 70,
  },
  fruitItemSelected: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E9',
  },
  fruitIcon: {
    width: 36,
    height: 36,
  },
  fruitName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#424242',
    fontFamily: 'NotoSansKR-Bold',
  },
  resetBtn: {
    marginTop: 12,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FF5722',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetBtnText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'NotoSansKR-Bold',
  },
  closeBtn: {
    marginTop: 8,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'NotoSansKR-Bold',
  },
});
