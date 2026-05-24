import React from 'react';
import { StyleSheet, View } from 'react-native';
import { DragRect } from '../game/types';

interface SelectionRectProps {
  dragRect: DragRect | null;
}

export function SelectionRect({ dragRect }: SelectionRectProps) {
  if (!dragRect) return null;

  const x = Math.min(dragRect.startX, dragRect.endX);
  const y = Math.min(dragRect.startY, dragRect.endY);
  const width = Math.abs(dragRect.endX - dragRect.startX);
  const height = Math.abs(dragRect.endY - dragRect.startY);

  return (
    <View
      pointerEvents="none"
      style={[
        styles.rect,
        { left: x, top: y, width, height },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  rect: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 0, 0.4)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 220, 0, 0.8)',
  },
});
