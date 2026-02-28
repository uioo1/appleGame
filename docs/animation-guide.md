# 사과 게임 애니메이션 구현 가이드

## 개요

Flutter/Flame의 Effect 시스템을 React Native Reanimated v3로 대응합니다.

---

## 1. 사과 선택 애니메이션 (ScaleEffect)

### Flutter 원본
```dart
add(ScaleEffect.to(
  Vector2.all(1.1),
  EffectController(duration: 0.12, reverseDuration: 0.12, alternate: true),
));
```

### React Native (Reanimated)
```typescript
// AppleCell.tsx
const scale = useSharedValue(1);

useEffect(() => {
  if (isSelected) {
    scale.value = withSequence(
      withTiming(1.1, { duration: 120 }),
      withTiming(1.0, { duration: 120 }),
    );
  }
}, [isSelected]);

const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ scale: scale.value }],
}));
```

---

## 2. 사과 제거 포물선 애니메이션 (LaunchParabolaEffect)

### Flutter 원본 수식
```
position.x = startX + Vx * t
position.y = startY + Vy * t + 0.5 * gravity * t²
rotation   = startRotation + rotateAmount * (t / duration)
```
- angle: -180° ~ 0° (랜덤)
- speed: 650~1550 (랜덤)
- gravity: 3000~11000 (랜덤)
- duration: 1.0초, 800ms 후 제거

### React Native (Reanimated Worklet)
```typescript
// useAppleRemoveAnimation.ts
export function useFallAnimation(startX: number, startY: number) {
  const x = useSharedValue(startX);
  const y = useSharedValue(startY);
  const rotate = useSharedValue(0);
  const opacity = useSharedValue(1);

  const trigger = (onDone: () => void) => {
    const angleDeg = -180 + Math.random() * 180;
    const angleRad = (angleDeg * Math.PI) / 180;
    const speed = 650 + Math.random() * 900;
    const gravity = 3000 + Math.random() * 8000;
    const duration = 800; // ms

    // Worklet으로 포물선 계산
    x.value = withTiming(startX + Math.cos(angleRad) * speed * 0.8, { duration });
    y.value = withTiming(startY + Math.sin(angleRad) * speed * 0.8 + 0.5 * gravity * 0.64, { duration });
    rotate.value = withTiming((Math.random() - 0.5) * 90, { duration: duration / 2 });
    opacity.value = withDelay(600, withTiming(0, { duration: 200 }, () => {
      runOnJS(onDone)();
    }));
  };

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.value - startX },
      { translateY: y.value - startY },
      { rotate: `${rotate.value}deg` },
    ],
    opacity: opacity.value,
  }));

  return { style, trigger };
}
```

> 참고: Reanimated의 `withTiming`은 선형 보간이므로 정확한 포물선을 구현하려면
> `withDecay` 또는 커스텀 `withFrameCallback`을 사용할 수 있습니다.
> 시각적 효과로는 `withTiming` 접근으로 충분합니다.

---

## 3. 점수 스케일 애니메이션

### Flutter 원본
```dart
_scaleAnimation = Tween<double>(begin: 1.0, end: 1.2).animate(
  CurvedAnimation(parent: _controller, curve: Curves.easeOut),
);
// 점수 증가 시:
_controller.forward(from: 0);
```

### React Native (Reanimated)
```typescript
// ScoreDisplay.tsx
const scale = useSharedValue(1);

const triggerScoreAnim = () => {
  scale.value = withSequence(
    withTiming(1.2, { duration: 150, easing: Easing.out(Easing.ease) }),
    withTiming(1.0, { duration: 150 }),
  );
};

const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ scale: scale.value }],
}));
```

---

## 4. 타이머 바 색상 전환

### Flutter 원본 `getTimerColor(double ratio)` 로직
```
ratio >= 0.75          → Colors.green
0.50 <= ratio < 0.75  → lerp(yellow, green, t)
0.25 <= ratio < 0.50  → lerp(amber, yellow, t)
0.10 <= ratio < 0.25  → lerp(red, amber, t)
ratio < 0.10          → Colors.red
```

### React Native
```typescript
// TimerBar.tsx
function getTimerColor(ratio: number): string {
  ratio = Math.max(0, Math.min(1, ratio));
  if (ratio >= 0.75) return '#4CAF50'; // green
  if (ratio >= 0.50) return lerpColor('#FFEB3B', '#4CAF50', (ratio - 0.5) / 0.25); // yellow→green
  if (ratio >= 0.25) return lerpColor('#FFC107', '#FFEB3B', (ratio - 0.25) / 0.25); // amber→yellow
  if (ratio >= 0.10) return lerpColor('#F44336', '#FFC107', (ratio - 0.1) / 0.15);  // red→amber
  return '#F44336'; // red
}
```

---

## 5. 파티클 효과 (BestScoreParticles)

### Flutter 원본
- 75개 파티클, 랜덤 각도/속도
- CustomPainter로 캔버스에 직접 그림
- 3초 AnimationController (life -= 0.01 per frame)
- 중심: `Offset(size.width / 2, size.height * 0.3)`
- 퍼짐: `center.translate(p.x * 40, p.y * 40)`

### React Native (react-native-skia)
```typescript
// BestScoreParticles.tsx
import { Canvas, Circle, useValue, useComputedValue, useTiming } from '@shopify/react-native-skia';

// 75개 파티클 초기화
const particles = useMemo(() => Array.from({ length: 75 }, () => ({
  angle: Math.random() * 2 * Math.PI,
  speed: Math.random() * 0.3 + 0.1,
  color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
})), []);

// Skia Canvas 에서 Circle로 렌더링
// life 값이 줄어들며 opacity 감소
```

---

## 6. 카운트다운 애니메이션 (Ready → Go!)

### React Native
```typescript
// CountdownOverlay.tsx
const scale = useSharedValue(1);
const opacity = useSharedValue(1);

const showText = (text: string, onDone: () => void) => {
  scale.value = 1;
  opacity.value = 1;
  scale.value = withTiming(1.5, { duration: 600 });
  opacity.value = withDelay(400, withTiming(0, { duration: 200 }, () => {
    runOnJS(onDone)();
  }));
};
```

시퀀스: `'Ready' → (0.6s) → 'Go!'`

---

## 7. 글로우(선택 효과) 렌더링

Flutter에서는 `SpriteComponent`로 glow 이미지를 overlay로 추가했습니다.
React Native에서는 `isSelected` 상태에 따라 Image 컴포넌트를 절대 위치로 overlay합니다.

```typescript
// AppleCell.tsx
{isSelected && (
  <Image
    source={FRUIT_ASSETS[fruitType].glow}
    style={StyleSheet.absoluteFill}
    resizeMode="cover"
  />
)}
```
