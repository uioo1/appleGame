import React, { useEffect } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { BestScoreParticles } from '../components/BestScoreParticles';

interface GameOverOverlayProps {
  visible: boolean;
  score: number;
  bestScore: number;
  isBestScore: boolean;
  onRestart: () => void;
  onMainMenu: () => void;
}

export function GameOverOverlay({
  visible,
  score,
  bestScore,
  isBestScore,
  onRestart,
  onMainMenu,
}: GameOverOverlayProps) {
  const badgeScale = useSharedValue(0);

  useEffect(() => {
    if (visible && isBestScore) {
      badgeScale.value = 0;
      badgeScale.value = withSpring(1, {
        damping: 8,
        stiffness: 100,
        mass: 0.8,
      });
    } else {
      badgeScale.value = 0;
    }
  }, [visible, isBestScore]);

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
  }));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        {isBestScore && <BestScoreParticles visible={visible} />}
        <View style={styles.container}>
          <Text style={styles.title}>게임 오버</Text>

          <Text style={styles.scoreText}>점수: {score}</Text>
          <Text style={styles.bestScoreText}>최고 점수: {bestScore}</Text>

          {isBestScore && (
            <Animated.View style={[styles.badge, badgeStyle]}>
              <Text style={styles.badgeText}>🎉 최고 점수 갱신!</Text>
            </Animated.View>
          )}

          <View style={styles.buttons}>
            <Pressable
              style={({ pressed }) => [
                styles.button,
                styles.restartBtn,
                { opacity: pressed ? 0.8 : 1 },
              ]}
              onPress={onRestart}
            >
              <Text style={styles.buttonText}>↺  다시 시작</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.button,
                styles.menuBtn,
                { opacity: pressed ? 0.8 : 1 },
              ]}
              onPress={onMainMenu}
            >
              <Text style={styles.buttonText}>⌂  메인 메뉴</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    width: 300,
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#F44336',
    marginBottom: 4,
    fontFamily: 'NotoSansKR-Bold',
  },
  scoreText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    fontFamily: 'NotoSansKR-Bold',
  },
  bestScoreText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#9E9E9E',
    fontFamily: 'NotoSansKR-Bold',
  },
  badge: {
    marginTop: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FFF8E1',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FFC107',
  },
  badgeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E65100',
    fontFamily: 'NotoSansKR-Bold',
  },
  buttons: {
    width: '100%',
    marginTop: 16,
    gap: 12,
  },
  button: {
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restartBtn: {
    backgroundColor: '#4CAF50',
  },
  menuBtn: {
    backgroundColor: '#9E9E9E',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'NotoSansKR-Bold',
  },
});
