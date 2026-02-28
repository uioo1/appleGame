# 사과 게임 React Native 아키텍처 문서

## 개요

Flutter/Flame 기반 사과 퍼즐 게임을 React Native(Expo) 프로젝트로 마이그레이션한 프로젝트입니다.

---

## 기술 스택

| Flutter (원본) | React Native (마이그레이션) | 역할 |
|---|---|---|
| Flame 게임 엔진 | react-native-reanimated v3 + react-native-skia | 렌더링 및 애니메이션 |
| Flame ScaleEffect | Reanimated `withSpring` / `withTiming` | 스케일 애니메이션 |
| Flutter CustomPainter | @shopify/react-native-skia Canvas | 파티클 효과 |
| ValueNotifier | zustand | 전역 상태 관리 |
| SharedPreferences | @react-native-async-storage/async-storage | 로컬 영구 저장소 |
| flame_audio | expo-av | BGM / SFX 오디오 재생 |
| SystemChrome (방향) | expo-screen-orientation | 화면 방향 고정/전환 |
| Flutter Navigator | @react-navigation/native (Stack) | 화면 전환 |
| GestureDetector (PanUpdate) | react-native-gesture-handler PanGesture | 드래그 제스처 |

---

## 프로젝트 구조

```
apple_game/
├── docs/
│   ├── architecture.md      ← 이 문서
│   ├── game-logic.md        ← 게임 로직 상세
│   └── animation-guide.md   ← 애니메이션 구현 가이드
├── src/
│   ├── game/
│   │   ├── types.ts              # 타입 정의 (Apple, GridCell, GameMode, FruitType)
│   │   ├── gridGenerator.ts      # Easy 모드 그리드 생성 (EasyGridGenerator 포팅)
│   │   ├── gridCache.ts          # 그리드 사전 캐싱 (EasyGridCacheManager 포팅)
│   │   └── useGameEngine.ts      # 핵심 게임 훅 (타이머, 선택, 점수, 드래그)
│   ├── store/
│   │   └── gameStore.ts          # zustand 스토어
│   ├── components/
│   │   ├── AppleCell.tsx         # 개별 사과 셀 컴포넌트
│   │   ├── GameGrid.tsx          # 그리드 + 드래그 제스처 컨테이너
│   │   ├── SelectionRect.tsx     # 드래그 선택 사각형
│   │   ├── TimerBar.tsx          # 타이머 진행 바
│   │   ├── ScoreDisplay.tsx      # 점수 표시 (애니메이션 포함)
│   │   └── BestScoreParticles.tsx# 최고 점수 파티클 효과 (Skia)
│   ├── overlays/
│   │   ├── CountdownOverlay.tsx  # Ready → Go! 카운트다운
│   │   ├── PauseOverlay.tsx      # 일시정지 팝업
│   │   ├── GameOverOverlay.tsx   # 게임 오버 팝업
│   │   └── SettingsOverlay.tsx   # 설정 팝업
│   ├── screens/
│   │   ├── StartScreen.tsx       # 시작 화면
│   │   └── GameScreen.tsx        # 게임 화면 (portrait/landscape 통합)
│   └── utils/
│       ├── audio.ts              # expo-av 오디오 래퍼
│       ├── storage.ts            # AsyncStorage 래퍼
│       └── orientation.ts        # expo-screen-orientation 래퍼
├── assets/
│   ├── images/                   # 과일 이미지 (flutter 프로젝트에서 복사)
│   └── audio/                    # 오디오 파일 (flutter 프로젝트에서 복사)
├── App.tsx                        # 앱 진입점, Navigation 설정
├── app.json                       # Expo 설정
└── package.json
```

---

## 상태 관리 아키텍처

```
zustand gameStore
├── score: number                  # 현재 점수
├── bestScore: number              # 최고 점수 (AsyncStorage 동기화)
├── timeLeft: number               # 남은 시간 (ms)
├── isGameOver: boolean
├── isPaused: boolean
├── isEasyMode: boolean
├── fruitType: FruitType           # 선택된 과일 스킨
├── isBgmOn: boolean
├── isSfxOn: boolean
├── bgmVolume: number
├── sfxVolume: number
└── isPortrait: boolean            # 화면 방향
```

---

## 화면 흐름

```
App (NavigationContainer)
  └── Stack Navigator
        ├── StartScreen         ← 시작 화면 (게임 모드 선택)
        └── GameScreen          ← 게임 화면
              ├── GameGrid       (사과 그리드 + 드래그)
              ├── ScoreOverlay   (점수 + 타이머 바)
              ├── CountdownOverlay (Ready → Go!)
              ├── PauseOverlay   (모달)
              ├── GameOverOverlay (모달)
              └── SettingsOverlay (모달)
```

---

## 그리드 레이아웃 계산

Flutter 원본과 동일한 로직을 useGameEngine 훅에서 계산합니다.

- Portrait (세로): 16행 × 9열
- Landscape (가로): 9행 × 16열
- spacing: `min(screenWidth, screenHeight) * 0.003`
- paddingRatio: 5% (좌우, 상하)
- appleSize: `min(appleWidth, appleHeight)` (spacing 포함 계산)
- gridPosition: 화면 정중앙 배치

---

## 드래그 선택 시스템

```
PanGesture (react-native-gesture-handler)
  onBegin  → dragStart 위치 저장
  onUpdate → dragEnd 업데이트 → 각 사과와 교차 계산 (shrink 0.6)
  onEnd    → checkSelectedSum() 실행 → 합=10이면 제거
```

교차 계산: `selectionRect.overlaps(appleRect)` → RN에서 AABB 계산으로 구현
