import React, { useEffect, useRef } from 'react';
import { drawMrFluff, drawPixelPortrait, drawPolaroidScene } from '../engine/pixelArt';
import type { CharacterAppearance, Emotion } from '../types/game';

export const PixelPortrait: React.FC<{
  appearance: CharacterAppearance;
  emotion?: Emotion;
  bgColor?: string;
  size?: number;
}> = ({ appearance, emotion = 'happy', bgColor = '#153b44', size = 64 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (ref.current) {
      drawPixelPortrait(ref.current, appearance, emotion, bgColor);
    }
  }, [appearance, emotion, bgColor]);

  return (
    <canvas
      ref={ref}
      className="pixelated"
      style={{ width: size, height: size, display: 'block', borderRadius: 6 }}
    />
  );
};

export const MrFluffCanvas: React.FC<{
  outfit: string;
  accessory: string;
  size?: number;
}> = ({ outfit, accessory, size = 128 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (ref.current) drawMrFluff(ref.current, outfit, accessory);
  }, [outfit, accessory]);
  return (
    <canvas
      ref={ref}
      className="pixelated"
      style={{ width: size, height: size, display: 'block', borderRadius: 10, border: '3px solid #e6b85c' }}
    />
  );
};

export const PolaroidArt: React.FC<{ artScene: string }> = ({ artScene }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (ref.current) drawPolaroidScene(ref.current, artScene);
  }, [artScene]);
  return (
    <canvas
      ref={ref}
      className="pixelated"
      style={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover' }}
    />
  );
};
