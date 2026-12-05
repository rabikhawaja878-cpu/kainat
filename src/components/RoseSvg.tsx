import React from 'react';
import Svg, { Circle, G, Path } from 'react-native-svg';

type Props = { size?: number; color?: string; leaves?: boolean };

function clamp(n: number) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

export function shade(hex: string, amount: number): string {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const num = parseInt(full, 16);
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;
  if (amount >= 0) {
    r += (255 - r) * amount;
    g += (255 - g) * amount;
    b += (255 - b) * amount;
  } else {
    r *= 1 + amount;
    g *= 1 + amount;
    b *= 1 + amount;
  }
  return '#' + [r, g, b].map((v) => clamp(v).toString(16).padStart(2, '0')).join('');
}

function ring(angles: number[], radius: number) {
  return angles.map((a) => {
    const rad = ((a - 90) * Math.PI) / 180;
    return { cx: 50 + Math.cos(rad) * radius, cy: 46 + Math.sin(rad) * radius };
  });
}

const OUTER = ring([0, 72, 144, 216, 288], 21);
const MID = ring([36, 126, 216, 306], 11);

function RoseSvg({ size = 80, color = '#FF8FA3', leaves = true }: Props) {
  const dark = shade(color, -0.22);
  const mid = shade(color, -0.08);
  const light = shade(color, 0.28);
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {leaves && (
        <G>
          <Path d="M50 70 C30 66 14 76 8 94 C30 96 46 88 50 70 Z" fill="#6FB584" stroke="#4E965F" strokeWidth={1.2} />
          <Path d="M50 70 C70 66 86 76 92 94 C70 96 54 88 50 70 Z" fill="#6FB584" stroke="#4E965F" strokeWidth={1.2} />
          <Path d="M50 72 L20 90 M50 72 L80 90" stroke="#4E965F" strokeWidth={1} fill="none" />
        </G>
      )}
      {OUTER.map((p, i) => (
        <Circle key={'o' + i} cx={p.cx} cy={p.cy} r={19} fill={color} stroke={dark} strokeWidth={1.2} />
      ))}
      {MID.map((p, i) => (
        <Circle key={'m' + i} cx={p.cx} cy={p.cy} r={13} fill={mid} stroke={dark} strokeWidth={1.2} />
      ))}
      <Circle cx={50} cy={46} r={11} fill={light} stroke={dark} strokeWidth={1.2} />
      <Path
        d="M50 46 C50 41 56 41 56 46 C56 52 46 53 45 46 C44 38 56 35 61 43"
        stroke={dark}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export default React.memo(RoseSvg);
