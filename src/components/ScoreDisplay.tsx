import React, { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

interface ScoreDisplayProps {
  score: number;
}

export function ScoreDisplay({ score }: ScoreDisplayProps) {
  const scale = useSharedValue(1);
  const prevScore = React.useRef(score);

  useEffect(() => {
    if (score > prevScore.current) {
      scale.value = withSequence(
        withTiming(1.2, { duration: 150, easing: Easing.out(Easing.ease) }),
        withTiming(1.0, { duration: 150 }),
      );
    }
    prevScore.current = score;
  }, [score]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Text style={styles.label}>점수</Text>
      <Text style={styles.score}>{score}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    fontFamily: 'NotoSansKR-Bold',
  },
  score: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    fontFamily: 'NotoSansKR-Bold',
  },
});
