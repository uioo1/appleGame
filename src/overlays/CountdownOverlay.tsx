import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

interface CountdownOverlayProps {
  onComplete: () => void;
}

export function CountdownOverlay({ onComplete }: CountdownOverlayProps) {
  const [phase, setPhase] = useState<'ready' | 'go'>('ready');
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const startGoPhase = () => {
    setPhase('go');
  };

  const finishCountdown = () => {
    onComplete();
  };

  useEffect(() => {
    // Ready 페이즈
    scale.value = 1;
    opacity.value = 1;
    scale.value = withTiming(1.5, { duration: 600 });
    opacity.value = withDelay(500, withTiming(0, { duration: 150 }, () => {
      runOnJS(startGoPhase)();
    }));
  }, []);

  useEffect(() => {
    if (phase !== 'go') return;
    // Go! 페이즈
    scale.value = 1;
    opacity.value = 1;
    scale.value = withTiming(1.5, { duration: 500 });
    opacity.value = withDelay(400, withTiming(0, { duration: 150 }, () => {
      runOnJS(finishCountdown)();
    }));
  }, [phase]);

  return (
    <View style={styles.container} pointerEvents="none">
      <Animated.Text style={[styles.text, animatedStyle]}>
        {phase === 'ready' ? 'Ready' : 'Go!'}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
    zIndex: 10,
  },
  text: {
    fontSize: 64,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'NotoSansKR-Bold',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
});
