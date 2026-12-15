import { memo } from 'react';
import s from './room.module.css';

export type Practice = 'breathe' | 'ground' | 'focus';

const count = 132;
const { sin, cos, PI } = Math;

// The open centre of the line print keeps exercise instructions legible.
function stroke(i: number, mode: Practice) {
  const t = (2 * PI * i) / count;
  const ground = mode === 'ground';
  const focus = mode === 'focus';
  const petals = ground ? 5 : focus ? 8 : 3;
  const wave = sin(petals * t - 0.8);
  const hue = (ground ? 196 : focus ? 22 : 159) + (focus ? 15 : 10) * sin(t);
  const light = (ground ? 43 : focus ? 49 : 35) + 10 * sin(t - 1.2) + 6 * sin(3 * t + 1);
  const radius = 208 + 6 * wave;
  const width = 36 + 8 * sin(petals * t + 0.6);
  const height = 77 + 14 * wave;
  const tilt = 13 * cos(petals * t + 0.4);
  return {
    transform:
      'translate(' +
      (radius * cos(t)).toFixed(2) +
      'px,' +
      (radius * sin(t)).toFixed(2) +
      'px) rotate(' +
      ((360 * i) / count + tilt).toFixed(2) +
      'deg) scale(' +
      (width / 80).toFixed(4) +
      ',' +
      (height / 100).toFixed(4) +
      ')',
    stroke: 'hsl(' + Math.round(hue) + ' ' + (focus ? 60 : 42) + '% ' + Math.round(light) + '%)',
  };
}

export default memo(function LinePrint({ mode }: { mode: Practice }) {
  return (
    <svg viewBox="-275 -275 550 550" fill="none" aria-hidden="true" className={s.engraving}>
      {Array.from({ length: count }, (_, i) => (
        <ellipse key={i} rx="80" ry="100" strokeWidth={1.75} style={stroke(i, mode)} />
      ))}
    </svg>
  );
});
