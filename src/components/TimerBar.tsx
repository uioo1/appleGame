import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TOTAL_TIME_MS } from '../game/types';

interface TimerBarProps {
  timeLeftMs: number;
  isPortrait: boolean;
}

function lerpColor(hex1: string, hex2: string, t: number): string {
  const parse = (hex: string) => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
  const [r1, g1, b1] = parse(hex1);
  const [r2, g2, b2] = parse(hex2);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r},${g},${b})`;
}

function getTimerColor(ratio: number): string {
  const r = Math.max(0, Math.min(1, ratio));
  if (r >= 0.75) return '#4CAF50';
  if (r >= 0.5) return lerpColor('#FFEB3B', '#4CAF50', (r - 0.5) / 0.25);
  if (r >= 0.25) return lerpColor('#FFC107', '#FFEB3B', (r - 0.25) / 0.25);
  if (r >= 0.1) return lerpColor('#F44336', '#FFC107', (r - 0.1) / 0.15);
  return '#F44336';
}

function formatTime(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function TimerBar({ timeLeftMs, isPortrait }: TimerBarProps) {
  const ratio = timeLeftMs / TOTAL_TIME_MS;
  const color = getTimerColor(ratio);
  const progress = Math.max(0, Math.min(1, ratio));

  return (
    <View style={isPortrait ? styles.portraitWrapper : styles.landscapeWrapper}>
      <Text style={styles.timeText}>{formatTime(timeLeftMs)}</Text>
      <View style={[
        isPortrait ? styles.portraitBar : styles.landscapeBar,
        styles.barContainer,
      ]}>
        {isPortrait ? (
          <View style={[styles.fillH, { width: `${progress * 100}%`, backgroundColor: color }]} />
        ) : (
          <View style={[styles.fillV, { height: `${progress * 100}%`, backgroundColor: color }]} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  portraitWrapper: {
    alignItems: 'center',
    gap: 4,
  },
  landscapeWrapper: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
    justifyContent: 'center',
  },
  timeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'NotoSansKR-Bold',
  },
  barContainer: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#1B6E32',
    borderRadius: 4,
    overflow: 'hidden',
  },
  portraitBar: {
    width: 160,
    height: 18,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  landscapeBar: {
    width: 20,
    height: 100,
    flexDirection: 'column-reverse',
    alignItems: 'center',
  },
  fillH: {
    height: '100%',
  },
  fillV: {
    width: '100%',
  },
});
