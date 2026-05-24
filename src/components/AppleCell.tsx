import React, { useEffect, useRef } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { AppleCell as AppleCellType, FRUIT_ASSETS, FruitType } from '../game/types';

interface AppleCellProps {
  apple: AppleCellType;
  fruitType: FruitType;
  shouldRemove: boolean;
  onRemoveAnimDone: (id: string) => void;
}

export function AppleCell({ apple, fruitType, shouldRemove, onRemoveAnimDone }: AppleCellProps) {
  const scale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const rotate = useSharedValue(0);
  const opacity = useSharedValue(1);
  const hasTriggeredRemove = useRef(false);

  // 선택 애니메이션 (스케일 바운스)
  useEffect(() => {
    if (apple.isSelected) {
      scale.value = withSequence(
        withTiming(1.1, { duration: 120 }),
        withTiming(1.0, { duration: 120 }),
      );
    }
  }, [apple.isSelected]);

  // 포물선 제거 애니메이션
  useEffect(() => {
    if (shouldRemove && !hasTriggeredRemove.current) {
      hasTriggeredRemove.current = true;

      const angleDeg = -180 + Math.random() * 180;
      const angleRad = (angleDeg * Math.PI) / 180;
      const speed = 650 + Math.random() * 900;
      const gravity = 3000 + Math.random() * 8000;
      const duration = 800;

      const vx = Math.cos(angleRad) * speed;
      const vy = Math.sin(angleRad) * speed;
      const finalX = vx * 0.8;
      const finalY = vy * 0.8 + 0.5 * gravity * 0.64;
      const rotateDeg = (Math.random() - 0.5) * 120;

      translateX.value = withTiming(finalX, { duration });
      translateY.value = withTiming(finalY, { duration });
      rotate.value = withTiming(rotateDeg, { duration: duration / 2 });
      opacity.value = withTiming(
        0,
        { duration: 250 },
        (finished) => {
          if (finished) {
            runOnJS(onRemoveAnimDone)(apple.id);
          }
        },
      );
    }
  }, [shouldRemove]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` },
    ],
    opacity: opacity.value,
  }));

  const assets = FRUIT_ASSETS[fruitType];
  const fontSize = Math.max(8, Math.min(48, apple.size * 0.42));

  return (
    <Animated.View
      style={[
        styles.container,
        {
          left: apple.x - apple.size / 2,
          top: apple.y - apple.size / 2,
          width: apple.size,
          height: apple.size,
        },
        animatedStyle,
      ]}
    >
      <Image
        source={assets.image}
        style={StyleSheet.absoluteFill}
        resizeMode="stretch"
      />
      {apple.isSelected && (
        <Image
          source={assets.glow}
          style={StyleSheet.absoluteFill}
          resizeMode="stretch"
        />
      )}
      <View style={styles.labelContainer} pointerEvents="none">
        <Text
          style={[
            styles.label,
            { fontSize },
            fruitType === 'watermelon' ? styles.labelWatermelon : styles.labelDefault,
          ]}
        >
          {apple.number}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
  },
  labelContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: 'NotoSansKR-Bold',
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  labelDefault: {
    marginTop: '8%',
  },
  labelWatermelon: {
    marginTop: '-4%',
  },
});
