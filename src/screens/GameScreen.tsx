import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, LayoutChangeEvent, PanResponder, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '../../App';

import { useGameEngine } from '../game/useGameEngine';
import { useGameStore } from '../store/gameStore';
import { AudioManager } from '../utils/audio';

import { GameGrid } from '../components/GameGrid';
import { ScoreDisplay } from '../components/ScoreDisplay';
import { TimerBar } from '../components/TimerBar';
import { CountdownOverlay } from '../overlays/CountdownOverlay';
import { PauseOverlay } from '../overlays/PauseOverlay';
import { GameOverOverlay } from '../overlays/GameOverOverlay';
import { SettingsOverlay } from '../overlays/SettingsOverlay';
import { gridCacheManager } from '../game/gridCache';
import { lockLandscape, lockPortrait } from '../utils/orientation';

type GameScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Game'>;
  route: RouteProp<RootStackParamList, 'Game'>;
};

export function GameScreen({ navigation, route }: GameScreenProps) {
  const { gameMode } = route.params;
  const { width, height } = useWindowDimensions();

  const {
    fruitType,
    isBgmOn,
    isPortrait,
    bestScore,
    updateBestScore,
    customRows,
    customCols,
    customEasy,
  } = useGameStore();

  const isPortraitScreen = height > width;

  // onLayout으로 실제 렌더링 크기를 정확히 측정 (상태표시줄 등 시스템 UI 자동 반영)
  const [gameAreaSize, setGameAreaSize] = useState<{ width: number; height: number } | null>(null);
  const handleGameAreaLayout = useCallback((e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    if (w > 0 && h > 0) {
      setGameAreaSize((prev) => {
        if (prev?.width === w && prev?.height === h) return prev;
        return { width: w, height: h };
      });
    }
  }, []);

  const gameWidth = gameAreaSize?.width ?? Math.max(1, width);
  const gameHeight = gameAreaSize?.height ?? Math.max(1, height);

  const [showCountdown, setShowCountdown] = useState(true);
  const [isPauseVisible, setIsPauseVisible] = useState(false);
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [showNoSolutionMsg, setShowNoSolutionMsg] = useState(false);
  const [gameOverData, setGameOverData] = useState<{
    score: number;
    isBest: boolean;
  } | null>(null);

  const hasStarted = useRef(false);

  const handleGameOver = useCallback(async (finalScore: number) => {
    AudioManager.stopBgm();
    AudioManager.playSfx('game_over.mp3');
    const isBest = await updateBestScore(finalScore);
    setGameOverData({ score: finalScore, isBest });
  }, [updateBestScore]);

  const handleNoSolution = useCallback((score: number) => {
    setShowNoSolutionMsg(true);
    setTimeout(() => {
      setShowNoSolutionMsg(false);
      handleGameOver(score);
    }, 1500);
  }, [handleGameOver]);

  const {
    apples,
    score,
    timeLeftMs,
    isPaused,
    gridConfig,
    dragRect,
    startGame,
    pauseGame,
    resumeGame,
    prepareRestart,
    handleDragStart,
    handleDragUpdate,
    handleDragEnd,
  } = useGameEngine({
    screenWidth: gameWidth,
    screenHeight: gameHeight,
    isPortrait: isPortraitScreen,
    gameMode,
    fruitType,
    onGameOver: handleGameOver,
    onNoSolution: handleNoSolution,
    customRows,
    customCols,
    customEasy,
  });

  // PanResponder: 최신 핸들러를 ref로 유지해 PanResponder 재생성 없이 항상 최신 함수 호출
  const dragStartRef = useRef(handleDragStart);
  const dragUpdateRef = useRef(handleDragUpdate);
  const dragEndRef = useRef(handleDragEnd);
  dragStartRef.current = handleDragStart;
  dragUpdateRef.current = handleDragUpdate;
  dragEndRef.current = handleDragEnd;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        dragStartRef.current(e.nativeEvent.locationX, e.nativeEvent.locationY);
      },
      onPanResponderMove: (e) => {
        dragUpdateRef.current(e.nativeEvent.locationX, e.nativeEvent.locationY);
      },
      onPanResponderRelease: () => {
        dragEndRef.current();
      },
      onPanResponderTerminate: () => {
        dragEndRef.current();
      },
    }),
  ).current;

  // 화면 방향 잠금 (isPortrait ref로 unmount 시 최신값 복원)
  const isPortraitRef = useRef(isPortrait);
  isPortraitRef.current = isPortrait;

  useEffect(() => {
    if (isPortrait) lockPortrait();
    else lockLandscape();

    return () => {
      // 언마운트 시 저장된 방향 설정으로 복원
      if (isPortraitRef.current) lockPortrait();
      else lockLandscape();
    };
  }, [isPortrait]);

  // 카운트다운 완료 후 게임 시작
  const handleCountdownComplete = useCallback(() => {
    setShowCountdown(false);
    if (!hasStarted.current) {
      hasStarted.current = true;
      startGame();
      if (isBgmOn) AudioManager.playBgm();
    }
  }, [startGame, isBgmOn]);

  // 그리드 캐시 워밍업 (백그라운드)
  useEffect(() => {
    if (gameMode === 'easy') {
      gridCacheManager.warmUp();
    }
  }, [gameMode]);

  const handlePause = useCallback(() => {
    pauseGame();
    setIsPauseVisible(true);
    AudioManager.pauseBgm();
    AudioManager.playSfx('click.mp3');
  }, [pauseGame]);

  // 하드웨어 뒤로가기 버튼: 오버레이가 없으면 일시정지, 있으면 기본 동작
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (isPauseVisible || isSettingsVisible || gameOverData !== null || showCountdown) {
        return false; // 오버레이가 열려있으면 기본 동작(오버레이 닫기 등) 허용
      }
      handlePause();
      return true; // 뒤로가기 기본 동작(화면 이탈) 차단
    });
    return () => subscription.remove();
  }, [isPauseVisible, isSettingsVisible, gameOverData, showCountdown, handlePause]);

  const handleResume = () => {
    setIsPauseVisible(false);
    resumeGame();
    if (isBgmOn) AudioManager.resumeBgm();
  };

  const handleRestart = () => {
    setIsPauseVisible(false);
    setGameOverData(null);
    // 타이머 중단 + 그리드 즉시 비우기 (apples=[] → useEffect가 애니메이션 자동 정리)
    // 카운트다운 완료 후 handleCountdownComplete에서 startGame()이 새 그리드를 생성함
    prepareRestart();
    setShowCountdown(true);
    hasStarted.current = false;
    AudioManager.stopBgm();
  };

  const handleMainMenu = () => {
    AudioManager.stopBgm();
    navigation.goBack();
  };

  const handleSettingsClose = () => {
    setIsSettingsVisible(false);
    setIsPauseVisible(true);
  };

  // Skia 캔버스용 폰트 크기 (gridConfig에서 계산)
  const fontSize = Math.max(8, Math.min(48, gridConfig.appleSize * 0.45));

  // ─── 제거 애니메이션: 포물선 물리 계산 ───
  type ApplePhysics = {
    vx: number; vy: number; gravity: number;
    startTime: number; totalRotateDeg: number; durationMs: number;
  };
  type AppleAnimState = {
    dx: number; dy: number; rotateDeg: number; opacity: number;
  };

  const removingPhysicsRef = useRef<Record<string, ApplePhysics>>({});
  const animLoopRef = useRef<ReturnType<typeof requestAnimationFrame> | null>(null);
  // applesRef: 클로저 stale 방지용 최신 apples 참조
  const applesRef = useRef(apples);
  applesRef.current = apples;

  const [removingAnimStates, setRemovingAnimStates] = useState<Record<string, AppleAnimState>>({});
  const prevHasRemovingRef = useRef(false);

  useEffect(() => {
    const hasRemoving = apples.some((a) => a.isRemoving);

    if (hasRemoving && !prevHasRemovingRef.current) {
      // 새 제거 배치: 각 사과에 물리 파라미터 초기화
      apples.filter((a) => a.isRemoving).forEach((apple) => {
        if (!removingPhysicsRef.current[apple.id]) {
          const angleDeg = -180 + Math.random() * 180; // 윗방향 반원 (중력으로 낙하)
          const angleRad = (angleDeg * Math.PI) / 180;
          const speed = 650 + Math.random() * 900;
          removingPhysicsRef.current[apple.id] = {
            vx: Math.cos(angleRad) * speed,
            vy: Math.sin(angleRad) * speed,
            gravity: 1000 + Math.random() * 7000,
            startTime: Date.now(),
            totalRotateDeg: (Math.random() - 0.5) * 120,
            durationMs: 2000,
          };
        }
      });

      const animate = () => {
        const now = Date.now();
        const newStates: Record<string, AppleAnimState> = {};
        let anyActive = false;

        Object.entries(removingPhysicsRef.current).forEach(([id, p]) => {
          const elapsed = now - p.startTime;
          const t = elapsed / p.durationMs;
          const tC = Math.min(t, 1);
          const sec = elapsed / 1000;
          newStates[id] = {
            dx: p.vx * sec,
            dy: p.vy * sec + 0.5 * p.gravity * sec * sec,
            rotateDeg: p.totalRotateDeg * tC,
            opacity: 1,
          };
          if (t < 1) anyActive = true;
        });

        setRemovingAnimStates({ ...newStates });

        const stillRemoving = applesRef.current.some((a) => a.isRemoving);
        if (anyActive && stillRemoving) {
          animLoopRef.current = requestAnimationFrame(animate);
        } else {
          animLoopRef.current = null;
        }
      };

      if (animLoopRef.current) cancelAnimationFrame(animLoopRef.current);
      animLoopRef.current = requestAnimationFrame(animate);

    } else if (!hasRemoving && prevHasRemovingRef.current) {
      // 게임엔진이 사과 배열에서 제거 완료
      if (animLoopRef.current) {
        cancelAnimationFrame(animLoopRef.current);
        animLoopRef.current = null;
      }
      removingPhysicsRef.current = {};
      setRemovingAnimStates({});
    }

    prevHasRemovingRef.current = hasRemoving;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apples]);

  const modeLabel =
    gameMode === 'easy' ? 'Easy Mode' :
    gameMode === 'hard' ? 'Hard Mode' :
    `Custom (${customRows}×${customCols})`;

  const scoreBar = (
    <View
      style={[
        isPortraitScreen ? styles.scoreBarPortrait : styles.scoreBarLandscape,
      ]}
    >
      <Text style={styles.modeLabel}>{modeLabel}</Text>
      <ScoreDisplay score={score} />
      <TimerBar timeLeftMs={timeLeftMs} isPortrait={isPortraitScreen} />
      <Pressable
        style={({ pressed }) => [styles.pauseBtn, { opacity: pressed ? 0.8 : 1 }]}
        onPress={handlePause}
      >
        <Text style={styles.pauseIcon}>⏸</Text>
      </Pressable>
    </View>
  );

  const gameGridEl = (
    <View
      style={styles.gameAreaFlex}
      onLayout={handleGameAreaLayout}
      {...panResponder.panHandlers}
    >
      {gameAreaSize && (
        <GameGrid
          apples={apples}
          fruitType={fruitType}
          dragRect={dragRect}
          screenWidth={gameWidth}
          screenHeight={gameHeight}
          fontSize={fontSize}
          removingAnimStates={removingAnimStates}
        />
      )}
    </View>
  );

  return (
    <View style={styles.root}>
      {isPortraitScreen ? (
        <>
          {scoreBar}
          {gameGridEl}
        </>
      ) : (
        <View style={styles.landscapeLayout}>
          {gameGridEl}
          {scoreBar}
        </View>
      )}

      {showCountdown && (
        <CountdownOverlay onComplete={handleCountdownComplete} />
      )}

      <PauseOverlay
        visible={isPauseVisible}
        onResume={handleResume}
        onRestart={handleRestart}
        onSettings={() => {
          setIsPauseVisible(false);
          setIsSettingsVisible(true);
        }}
        onMainMenu={handleMainMenu}
      />

      <GameOverOverlay
        visible={gameOverData !== null}
        score={gameOverData?.score ?? 0}
        bestScore={bestScore}
        isBestScore={gameOverData?.isBest ?? false}
        onRestart={handleRestart}
        onMainMenu={handleMainMenu}
      />

      <SettingsOverlay
        visible={isSettingsVisible}
        isGameScreen
        onClose={handleSettingsClose}
        onOrientationChange={handleRestart}
      />

      {showNoSolutionMsg && (
        <View style={styles.noSolutionOverlay} pointerEvents="none">
          <View style={styles.noSolutionBox}>
            <Text style={styles.noSolutionText}>
              더 이상 합이 10이 되는{'\n'}조합이 없습니다
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#1B6E32',
    flexDirection: 'column',
  },
  gameAreaFlex: {
    flex: 1,
    overflow: 'hidden',
  },
  landscapeLayout: {
    flex: 1,
    flexDirection: 'row',
  },
  scoreBarPortrait: {
    height: 70,
    backgroundColor: 'rgba(46, 125, 50, 0.85)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 12,
  },
  scoreBarLandscape: {
    width: 90,
    backgroundColor: 'rgba(46, 125, 50, 0.85)',
    flexDirection: 'column',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 10,
  },
  modeLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: 'rgba(255,255,255,0.8)',
    fontFamily: 'NotoSansKR-Bold',
    flex: 1,
  },
  pauseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pauseIcon: {
    fontSize: 20,
  },
  noSolutionOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  noSolutionBox: {
    backgroundColor: 'rgba(30,30,30,0.92)',
    paddingHorizontal: 28,
    paddingVertical: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FF9800',
  },
  noSolutionText: {
    color: '#FFE082',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'NotoSansKR-Bold',
    textAlign: 'center',
    lineHeight: 28,
  },
});
