import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppleCell, DragRect, FruitType } from '../game/types';
import { SkiaGameCanvas } from './SkiaGameCanvas';

export type AppleAnimState = {
  dx: number;
  dy: number;
  rotateDeg: number;
  opacity: number;
};

interface GameGridProps {
  apples: AppleCell[];
  fruitType: FruitType;
  dragRect: DragRect | null;
  screenWidth: number;
  screenHeight: number;
  fontSize: number;
  /** 제거 중인 사과의 포물선 애니메이션 상태 (id -> 상태) */
  removingAnimStates: Record<string, AppleAnimState>;
}

export function GameGrid({
  apples,
  fruitType,
  dragRect,
  screenWidth,
  screenHeight,
  fontSize,
  removingAnimStates,
}: GameGridProps) {
  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {/* 제거 중인 사과 포함 전체 사과를 동일한 Skia 캔버스에서 렌더링 */}
      <SkiaGameCanvas
        width={screenWidth}
        height={screenHeight}
        apples={apples}
        dragRect={dragRect}
        fruitType={fruitType}
        fontSize={fontSize}
        removingAnimStates={removingAnimStates}
      />
    </View>
  );
}
