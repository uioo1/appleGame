# 사과 게임 로직 상세 문서

## 게임 규칙

- **목표**: 그리드에서 숫자가 적힌 과일을 드래그로 선택해 합이 **10**이 되도록 제거
- **시간 제한**: 120초
- **점수**: 한 번에 제거한 과일 개수만큼 점수 추가
- **게임 종료**: 시간 초과 또는 모든 과일 제거 시

---

## 게임 모드

### Easy 모드
- `EasyGridGenerator`로 합이 10이 되는 조합을 미리 배치
- 2~4개 연속 배치 가능 (`allowedSizes: [2, 3, 4]`)
- 50개 그리드 사전 생성 (캐시)

### Hard 모드
- 1~9 랜덤 배치
- 합이 10이 되는 조합을 직접 찾아야 함

---

## 그리드 생성 (Easy 모드)

### EasyGridGenerator 알고리즘 (TypeScript 포팅)

```typescript
// Phase 1: 랜덤 방향 배치 (H 또는 V)
// - 가로 배치가 가능하면 allowedSizes 중 랜덤 크기 선택
// - 불가능하면 세로 배치 시도
// - 그 반대도 동일

// Phase 2: 가로 빈칸 보정
// - 연속된 null 영역 크기가 allowedSizes에 있으면 채움

// Phase 3: 세로 빈칸 보정
// - 동일한 방식으로 세로 null 영역 채움

// Phase 4: 마지막 행 보정
// - null이 1개면 재귀 (불가능 케이스)
// - null이 2개 이상이면 fillRemaining() 실행

// 최종: grid를 1D 배열로 flatten
```

### validCombinations 사전 계산

allowedSizes에 대해 합이 10이 되는 모든 조합을 미리 생성합니다.

예시 (size=2): [1,9], [2,8], [3,7], [4,6], [5,5], [6,4], [7,3], [8,2], [9,1]
예시 (size=3): [1,2,7], [1,3,6], ... 합이 10인 모든 3원소 순열

---

## 타이머 시스템

```typescript
// useGameEngine.ts
const TOTAL_TIME = 120_000; // 120초 (ms)

useEffect(() => {
  if (isPaused || isGameOver) return;
  const interval = setInterval(() => {
    setTimeLeft(prev => {
      if (prev <= 100) {
        // 게임 오버
        clearInterval(interval);
        triggerGameOver();
        return 0;
      }
      return prev - 100;
    });
  }, 100);
  return () => clearInterval(interval);
}, [isPaused, isGameOver]);
```

---

## 선택 및 제거 시스템

### 드래그 → 선택

```typescript
// PanGesture onUpdate 핸들러
const selectionRect = {
  x: Math.min(dragStart.x, dragEnd.x),
  y: Math.min(dragStart.y, dragEnd.y),
  width: Math.abs(dragEnd.x - dragStart.x),
  height: Math.abs(dragEnd.y - dragStart.y),
};

// 각 사과에 대해 교차 검사 (shrink = 0.6)
apples.forEach(apple => {
  const shrink = 0.6;
  const appleRect = {
    x: apple.x - (apple.size * shrink) / 2,
    y: apple.y - (apple.size * shrink) / 2,
    width: apple.size * shrink,
    height: apple.size * shrink,
  };
  apple.isSelected = rectsOverlap(selectionRect, appleRect);
});
```

### 합 검사 → 제거

```typescript
// PanGesture onEnd 핸들러
const selected = apples.filter(a => a.isSelected);
const sum = selected.reduce((acc, a) => acc + a.number, 0);

if (sum === 10) {
  playSfx('pop.mp3');
  selected.forEach(apple => {
    triggerRemoveAnimation(apple.id); // 포물선 애니메이션
  });
  setScore(prev => prev + selected.length);
  setApples(prev => prev.filter(a => !a.isSelected));
}

// 모든 사과가 제거된 경우
if (apples.length === 0) triggerGameOver();
```

---

## 점수 및 최고 점수

```typescript
// 게임 오버 시
const finalScore = useGameStore.getState().score;
const prevBest = await storage.getBestScore();
if (finalScore > prevBest) {
  await storage.setBestScore(finalScore);
  setIsBestScore(true);
}
```

---

## 과일 스킨 시스템

```typescript
// FruitType 정의
type FruitType = 'apple' | 'grape' | 'watermelon';

const FRUIT_ASSETS = {
  apple:      { image: require('../assets/images/apple.png'),      glow: require('../assets/images/apple_glow.png'),      icon: require('../assets/images/apple_icon.png') },
  grape:      { image: require('../assets/images/grape.png'),      glow: require('../assets/images/grape_glow.png'),      icon: require('../assets/images/grape_icon.png') },
  watermelon: { image: require('../assets/images/watermelon.png'), glow: require('../assets/images/watermelon_glow.png'), icon: require('../assets/images/watermelon_icon.png') },
};
```

---

## 화면 방향 처리

```typescript
// orientation.ts
import * as ScreenOrientation from 'expo-screen-orientation';

export async function lockPortrait() {
  await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
}

export async function lockLandscape() {
  await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
}
```

GameScreen에서 `useWindowDimensions`를 통해 현재 화면 크기를 감지하고,
portrait/landscape에 따라 rows/columns를 동적으로 결정합니다.

```typescript
const { width, height } = useWindowDimensions();
const isPortrait = height > width;
const rows = isPortrait ? 16 : 9;
const columns = isPortrait ? 9 : 16;
```
