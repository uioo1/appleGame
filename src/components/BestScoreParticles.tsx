import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { Canvas, Circle } from '@shopify/react-native-skia';

const PARTICLE_COUNT = 75;
const PARTICLE_COLORS = [
  '#F44336', '#E91E63', '#9C27B0', '#673AB7',
  '#3F51B5', '#2196F3', '#03A9F4', '#00BCD4',
  '#009688', '#4CAF50', '#8BC34A', '#CDDC39',
  '#FFEB3B', '#FFC107', '#FF9800', '#FF5722',
];

interface ParticleState {
  x: number;
  y: number;
  dx: number;
  dy: number;
  life: number;
  color: string;
  radius: number;
}

interface BestScoreParticlesProps {
  visible: boolean;
}

export function BestScoreParticles({ visible }: BestScoreParticlesProps) {
  const { width, height } = useWindowDimensions();
  const [particles, setParticles] = useState<ParticleState[]>([]);
  const rafRef = useRef<number | null>(null);
  const startedRef = useRef(false);

  const centerX = width / 2;
  const centerY = height * 0.3;

  useEffect(() => {
    if (!visible) {
      setParticles([]);
      startedRef.current = false;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    if (startedRef.current) return;
    startedRef.current = true;

    const initial: ParticleState[] = Array.from({ length: PARTICLE_COUNT }, () => {
      const angle = Math.random() * 2 * Math.PI;
      const speed = Math.random() * 0.3 + 0.1;
      return {
        x: 0,
        y: 0,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed,
        life: 1.0,
        color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
        radius: Math.random() * 2 + 2,
      };
    });

    let current = initial;

    const tick = () => {
      current = current
        .map((p) => ({
          ...p,
          x: p.x + p.dx,
          y: p.y + p.dy,
          life: p.life - 0.008,
        }))
        .filter((p) => p.life > 0);

      setParticles([...current]);

      if (current.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [visible]);

  if (!visible || particles.length === 0) return null;

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map((p, i) => {
        const alpha = Math.max(0, Math.min(1, p.life));
        const hex = p.color + Math.round(alpha * 255).toString(16).padStart(2, '0');
        return (
          <Circle
            key={i}
            cx={centerX + p.x * 40}
            cy={centerY + p.y * 40}
            r={p.radius}
            color={hex}
          />
        );
      })}
    </Canvas>
  );
}
