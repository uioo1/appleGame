import React from 'react';
import {
  Canvas,
  Fill,
  Group,
  Image,
  Rect,
  Text,
  useFont,
  useImage,
} from '@shopify/react-native-skia';
import { AppleCell, DragRect, FRUIT_ASSETS, FruitType } from '../game/types';
import type { AppleAnimState } from './GameGrid';

interface SkiaGameCanvasProps {
  width: number;
  height: number;
  /** isRemoving=true인 사과 포함 전체 배열 */
  apples: AppleCell[];
  dragRect: DragRect | null;
  fruitType: FruitType;
  fontSize: number;
  /** 제거 중인 사과의 포물선 애니메이션 상태 */
  removingAnimStates: Record<string, AppleAnimState>;
}

export function SkiaGameCanvas({
  width,
  height,
  apples,
  dragRect,
  fruitType,
  fontSize,
  removingAnimStates,
}: SkiaGameCanvasProps) {
  const assets = FRUIT_ASSETS[fruitType];
  const appleImage = useImage(assets.image);
  const glowImage = useImage(assets.glow);
  const font = useFont(require('../../assets/fonts/NotoSansKR-Bold.ttf'), fontSize);

  return (
    <Canvas style={{ width, height }}>
      {/* 배경 */}
      <Fill color="#DFFFD8" />

      {/* 테두리 */}
      <Rect
        x={0}
        y={0}
        width={width}
        height={height}
        color="#2A9D4B"
        style="stroke"
        strokeWidth={10}
      />

      {/* 사과 이미지 렌더링 */}
      {appleImage &&
        apples.map((apple) => {
          const left = apple.x - apple.size / 2;
          const top = apple.y - apple.size / 2;

          if (apple.isRemoving) {
            // 제거 중인 사과: 포물선 궤도 + 회전 + 페이드
            const anim = removingAnimStates[apple.id];
            if (!anim) return null;

            const rotateRad = (anim.rotateDeg * Math.PI) / 180;
            // 원래 중심(apple.x, apple.y)을 기준으로 회전 후 (dx, dy) 이동
            // 변환 배열은 왼쪽→오른쪽 순서로 행렬 곱 적용
            // M = T(dx,dy) · T(ax,ay) · R(angle) · T(-ax,-ay)
            const removeTransform = [
              { translateX: anim.dx },
              { translateY: anim.dy },
              { translateX: apple.x },
              { translateY: apple.y },
              { rotate: rotateRad },
              { translateX: -apple.x },
              { translateY: -apple.y },
            ];

            return (
              <Group key={apple.id} transform={removeTransform}>
                <Image
                  image={appleImage}
                  x={left}
                  y={top}
                  width={apple.size}
                  height={apple.size}
                  fit="fill"
                />
              </Group>
            );
          }

          // 일반(active) 사과: 선택 시 1.08배 확대
          const scaleTransform = apple.isSelected
            ? [
                { translateX: apple.x },
                { translateY: apple.y },
                { scale: 1.08 },
                { translateX: -apple.x },
                { translateY: -apple.y },
              ]
            : undefined;

          return (
            <Group key={apple.id} transform={scaleTransform}>
              <Image
                image={appleImage}
                x={left}
                y={top}
                width={apple.size}
                height={apple.size}
                fit="fill"
              />
              {apple.isSelected && glowImage && (
                <Image
                  image={glowImage}
                  x={left}
                  y={top}
                  width={apple.size}
                  height={apple.size}
                  fit="fill"
                />
              )}
            </Group>
          );
        })}

      {/* 숫자 텍스트 */}
      {font &&
        apples.map((apple) => {
          if (apple.isRemoving) {
            // 제거 중인 사과: 사과 이미지와 동일한 transform 적용
            const anim = removingAnimStates[apple.id];
            if (!anim) return null;

            const textStr = (apple.number ?? 1).toString();
            const bounds = font.measureText(textStr);
            const offsetY =
              fruitType === 'watermelon' ? -apple.size * 0.04 : apple.size * 0.075;
            const textX = apple.x - bounds.x - bounds.width / 2;
            const textY = apple.y + offsetY - bounds.y - bounds.height / 2;
            const rotateRad = (anim.rotateDeg * Math.PI) / 180;

            const removeTransform = [
              { translateX: anim.dx },
              { translateY: anim.dy },
              { translateX: apple.x },
              { translateY: apple.y },
              { rotate: rotateRad },
              { translateX: -apple.x },
              { translateY: -apple.y },
            ];

            return (
              <Text
                key={`t-${apple.id}`}
                x={textX}
                y={textY}
                text={textStr}
                font={font}
                color="white"
                transform={removeTransform}
              />
            );
          }

          // 일반 사과 숫자
          const textStr = (apple.number ?? 1).toString();
          const bounds = font.measureText(textStr);
          const offsetY =
            fruitType === 'watermelon' ? -apple.size * 0.04 : apple.size * 0.075;
          const textX = apple.x - bounds.x - bounds.width / 2;
          const textY = apple.y + offsetY - bounds.y - bounds.height / 2;

          return (
            <Text
              key={`t-${apple.id}`}
              x={textX}
              y={textY}
              text={textStr}
              font={font}
              color="white"
            />
          );
        })}

      {/* 선택 직사각형 */}
      {dragRect && (
        <Group>
          <Rect
            x={Math.min(dragRect.startX, dragRect.endX)}
            y={Math.min(dragRect.startY, dragRect.endY)}
            width={Math.abs(dragRect.endX - dragRect.startX)}
            height={Math.abs(dragRect.endY - dragRect.startY)}
            color="rgba(255,255,0,0.35)"
          />
          <Rect
            x={Math.min(dragRect.startX, dragRect.endX)}
            y={Math.min(dragRect.startY, dragRect.endY)}
            width={Math.abs(dragRect.endX - dragRect.startX)}
            height={Math.abs(dragRect.endY - dragRect.startY)}
            color="rgba(255,220,0,0.85)"
            style="stroke"
            strokeWidth={2}
          />
        </Group>
      )}
    </Canvas>
  );
}
