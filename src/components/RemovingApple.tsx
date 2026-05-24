import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet } from 'react-native';
import { AppleCell, FRUIT_ASSETS, FruitType } from '../game/types';

interface RemovingAppleProps {
  apple: AppleCell;
  fruitType: FruitType;
  onDone: (id: string) => void;
}

export function RemovingApple({ apple, fruitType, onDone }: RemovingAppleProps) {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  // 컴포넌트 생성 시 한 번만 랜덤값 계산
  const paramsRef = useRef<{
    finalX: number;
    finalY: number;
    rotateDeg: number;
  } | null>(null);

  if (!paramsRef.current) {
    const angleDeg = -180 + Math.random() * 180;
    const angleRad = (angleDeg * Math.PI) / 180;
    const speed = 650 + Math.random() * 900;
    const gravity = 3000 + Math.random() * 8000;
    const vx = Math.cos(angleRad) * speed;
    const vy = Math.sin(angleRad) * speed;
    paramsRef.current = {
      finalX: vx * 0.8,
      finalY: vy * 0.8 + 0.5 * gravity * 0.64,
      rotateDeg: (Math.random() - 0.5) * 120,
    };
  }

  const { finalX, finalY, rotateDeg } = paramsRef.current;

  // useNativeDriver=true 사용을 위해 rotate는 interpolate로 string 변환
  const rotateStr = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', `${rotateDeg}deg`],
  });

  useEffect(() => {
    const doneCallback = onDone;
    const appleId = apple.id;
    const duration = 800;

    Animated.parallel([
      Animated.timing(translateX, {
        toValue: finalX,
        duration,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: finalY,
        duration,
        useNativeDriver: true,
      }),
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: duration / 2,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) doneCallback(appleId);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const assets = FRUIT_ASSETS[fruitType];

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
        {
          transform: [
            { translateX },
            { translateY },
            { rotate: rotateStr },
          ],
          opacity,
        },
      ]}
    >
      <Image
        source={assets.image}
        style={StyleSheet.absoluteFill}
        resizeMode="stretch"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
  },
});
