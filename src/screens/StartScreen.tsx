import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../App';
import { AudioManager } from '../utils/audio';
import { SettingsOverlay } from '../overlays/SettingsOverlay';
import { TutorialOverlay } from '../overlays/TutorialOverlay';
import { useGameStore } from '../store/gameStore';
import { GameMode } from '../game/types';

type StartScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Start'>;
};

const MODE_DESCRIPTIONS: Partial<Record<GameMode, string>> = {
  easy: '항상 합이 10이 되는 조합이 존재하도록\n보장된 그리드로 게임을 즐깁니다.',
  hard: '숫자가 완전 랜덤이라 풀 수 없는\n상황도 발생할 수 있습니다.',
};

const CUSTOM_MIN = 6;
const CUSTOM_MAX = 20;

export function StartScreen({ navigation }: StartScreenProps) {
  const [showModeDialog, setShowModeDialog] = useState(false);
  const [showCustomDialog, setShowCustomDialog] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [expandedMode, setExpandedMode] = useState<GameMode | null>(null);
  const [tutorialDismissed, setTutorialDismissed] = useState(false);

  const {
    setGameMode,
    hasSeenTutorial,
    customRows,
    customCols,
    customEasy,
    setCustomRows,
    setCustomCols,
    setCustomEasy,
  } = useGameStore();

  const handleStartPress = () => {
    AudioManager.playSfx('click.mp3');
    setExpandedMode(null);
    setShowModeDialog(true);
  };

  const handleModeSelect = (mode: GameMode) => {
    AudioManager.playSfx('click.mp3');
    if (mode === 'custom') {
      setShowModeDialog(false);
      setShowCustomDialog(true);
      return;
    }
    setGameMode(mode);
    setShowModeDialog(false);
    navigation.navigate('Game', { gameMode: mode });
  };

  const handleCustomStart = () => {
    AudioManager.playSfx('click.mp3');
    setGameMode('custom');
    setShowCustomDialog(false);
    navigation.navigate('Game', { gameMode: 'custom' });
  };

  const handleSettingsPress = () => {
    AudioManager.playSfx('click.mp3');
    setShowSettings(true);
  };

  const toggleInfo = (mode: GameMode) => {
    setExpandedMode((prev) => (prev === mode ? null : mode));
  };

  const clamp = (v: number) => Math.max(CUSTOM_MIN, Math.min(CUSTOM_MAX, v));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🍎 Apple Game</Text>
      <Text style={styles.subtitle}>합이 10이 되도록 과일을 선택하세요!</Text>

      <View style={styles.buttonGroup}>
        <GameButton label="게임 시작" color="#4CAF50" onPress={handleStartPress} />
        <GameButton label="설정" color="#FF9800" onPress={handleSettingsPress} />
      </View>

      {/* 모드 선택 다이얼로그 */}
      <Modal
        visible={showModeDialog}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <View style={styles.backdrop}>
          <View style={styles.dialogBox}>
            <Text style={styles.dialogTitle}>게임 모드를 선택하세요</Text>

            {/* Easy 버튼 + 설명 토글 */}
            <View>
              <View style={styles.modeRow}>
                <Pressable
                  style={[styles.modeBtn, { backgroundColor: '#4CAF50' }]}
                  onPress={() => handleModeSelect('easy')}
                >
                  <View style={styles.buttonInner}>
                    <Text style={styles.buttonEmoji}>🟢</Text>
                    <Text style={styles.buttonText}>Easy</Text>
                  </View>
                </Pressable>
                <Pressable
                  style={styles.infoBtn}
                  onPress={() => toggleInfo('easy')}
                >
                  <Text style={styles.infoBtnText}>
                    {expandedMode === 'easy' ? '▲' : 'ℹ'}
                  </Text>
                </Pressable>
              </View>
              {expandedMode === 'easy' && (
                <View style={styles.descBox}>
                  <Text style={styles.descText}>{MODE_DESCRIPTIONS.easy}</Text>
                </View>
              )}
            </View>

            {/* Hard 버튼 + 설명 토글 */}
            <View>
              <View style={styles.modeRow}>
                <Pressable
                  style={[styles.modeBtn, { backgroundColor: '#F44336' }]}
                  onPress={() => handleModeSelect('hard')}
                >
                  <View style={styles.buttonInner}>
                    <Text style={styles.buttonEmoji}>🔴</Text>
                    <Text style={styles.buttonText}>Hard</Text>
                  </View>
                </Pressable>
                <Pressable
                  style={styles.infoBtn}
                  onPress={() => toggleInfo('hard')}
                >
                  <Text style={styles.infoBtnText}>
                    {expandedMode === 'hard' ? '▲' : 'ℹ'}
                  </Text>
                </Pressable>
              </View>
              {expandedMode === 'hard' && (
                <View style={styles.descBox}>
                  <Text style={styles.descText}>{MODE_DESCRIPTIONS.hard}</Text>
                </View>
              )}
            </View>

            {/* Custom 버튼 */}
            <View style={styles.modeRow}>
              <Pressable
                style={[styles.modeBtn, { backgroundColor: '#7E57C2' }]}
                onPress={() => handleModeSelect('custom')}
              >
                <View style={styles.buttonInner}>
                  <Text style={styles.buttonEmoji}>🟣</Text>
                  <Text style={styles.buttonText}>Custom</Text>
                </View>
              </Pressable>
            </View>

            <GameButton
              label="취소"
              color="#9E9E9E"
              onPress={() => {
                AudioManager.playSfx('click.mp3');
                setShowModeDialog(false);
              }}
            />
          </View>
        </View>
      </Modal>

      {/* Custom 모드 설정 다이얼로그 */}
      <Modal
        visible={showCustomDialog}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <View style={styles.backdrop}>
          <View style={styles.dialogBox}>
            <Text style={styles.dialogTitle}>Custom 모드 설정</Text>

            {/* 세로(행) 설정 */}
            <View style={styles.customRow}>
              <Text style={styles.customLabel}>세로 (행)</Text>
              <View style={styles.counterRow}>
                <Pressable
                  style={styles.counterBtn}
                  onPress={() => setCustomRows(clamp(customRows - 1))}
                >
                  <Text style={styles.counterBtnText}>−</Text>
                </Pressable>
                <Text style={styles.counterValue}>{customRows}</Text>
                <Pressable
                  style={styles.counterBtn}
                  onPress={() => setCustomRows(clamp(customRows + 1))}
                >
                  <Text style={styles.counterBtnText}>+</Text>
                </Pressable>
              </View>
            </View>

            {/* 가로(열) 설정 */}
            <View style={styles.customRow}>
              <Text style={styles.customLabel}>가로 (열)</Text>
              <View style={styles.counterRow}>
                <Pressable
                  style={styles.counterBtn}
                  onPress={() => setCustomCols(clamp(customCols - 1))}
                >
                  <Text style={styles.counterBtnText}>−</Text>
                </Pressable>
                <Text style={styles.counterValue}>{customCols}</Text>
                <Pressable
                  style={styles.counterBtn}
                  onPress={() => setCustomCols(clamp(customCols + 1))}
                >
                  <Text style={styles.counterBtnText}>+</Text>
                </Pressable>
              </View>
            </View>

            <Text style={styles.customHint}>
              범위: {CUSTOM_MIN} ~ {CUSTOM_MAX}
            </Text>

            {/* Easy 그리드 체크박스 */}
            <Pressable
              style={styles.checkRow}
              onPress={() => setCustomEasy(!customEasy)}
            >
              <View style={[styles.checkbox, customEasy && styles.checkboxChecked]}>
                {customEasy && <Text style={styles.checkMark}>✓</Text>}
              </View>
              <View>
                <Text style={styles.checkLabel}>Easy 그리드 사용</Text>
                <Text style={styles.checkSub}>
                  합이 10인 조합이 항상 존재하도록 보장
                </Text>
              </View>
            </Pressable>

            <GameButton label="시작" color="#7E57C2" onPress={handleCustomStart} />
            <GameButton
              label="취소"
              color="#9E9E9E"
              onPress={() => {
                AudioManager.playSfx('click.mp3');
                setShowCustomDialog(false);
                setShowModeDialog(true);
              }}
            />
          </View>
        </View>
      </Modal>

      {/* 설정 */}
      <SettingsOverlay
        visible={showSettings}
        isGameScreen={false}
        onClose={() => setShowSettings(false)}
        onReset={() => setTutorialDismissed(false)}
      />

      {/* 튜토리얼 (처음 실행 또는 초기화 후) */}
      <TutorialOverlay
        visible={!hasSeenTutorial && !tutorialDismissed}
        onClose={() => setTutorialDismissed(true)}
      />
    </View>
  );
}

function GameButton({
  label,
  emoji,
  color,
  onPress,
}: {
  label: string;
  emoji?: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: color, opacity: pressed ? 0.85 : 1 },
      ]}
      onPress={onPress}
    >
      <View style={styles.buttonInner}>
        {emoji ? <Text style={styles.buttonEmoji}>{emoji}</Text> : null}
        <Text style={styles.buttonText}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#DFFFD8',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#2E7D32',
    fontFamily: 'NotoSansKR-Bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#4CAF50',
    fontFamily: 'NotoSansKR-Bold',
    marginBottom: 32,
  },
  buttonGroup: {
    gap: 16,
    width: 220,
  },
  button: {
    height: 60,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  buttonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  buttonEmoji: {
    fontSize: 20,
  },
  buttonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'NotoSansKR-Bold',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogBox: {
    width: 300,
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    gap: 10,
  },
  dialogTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    textAlign: 'center',
    marginBottom: 8,
    fontFamily: 'NotoSansKR-Bold',
  },
  // 모드 행 (버튼 + ℹ 아이콘)
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modeBtn: {
    flex: 1,
    height: 54,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  infoBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoBtnText: {
    fontSize: 16,
    color: '#424242',
  },
  descBox: {
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    padding: 10,
    marginTop: 4,
  },
  descText: {
    fontSize: 13,
    color: '#555',
    fontFamily: 'NotoSansKR-Regular',
    lineHeight: 20,
  },
  // Custom 다이얼로그
  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  customLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#212121',
    fontFamily: 'NotoSansKR-Bold',
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  counterBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#7E57C2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnText: {
    fontSize: 20,
    color: '#FFF',
    fontWeight: 'bold',
    lineHeight: 24,
  },
  counterValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    fontFamily: 'NotoSansKR-Bold',
    minWidth: 28,
    textAlign: 'center',
  },
  customHint: {
    fontSize: 12,
    color: '#9E9E9E',
    textAlign: 'center',
    fontFamily: 'NotoSansKR-Regular',
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 4,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#9E9E9E',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    marginTop: 1,
  },
  checkboxChecked: {
    borderColor: '#7E57C2',
    backgroundColor: '#7E57C2',
  },
  checkMark: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  checkLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#212121',
    fontFamily: 'NotoSansKR-Bold',
  },
  checkSub: {
    fontSize: 11,
    color: '#757575',
    fontFamily: 'NotoSansKR-Regular',
    marginTop: 2,
  },
});
