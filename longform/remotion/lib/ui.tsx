// Screen-space Arabic UI for long-form scenes: labels, big counters, end card. Cairo Black, right to left.
import React from 'react';
import {clamp, eout, ramp} from './core';

export const FONT = "'Cairo', sans-serif";
export const GOLD = '#FFD23F';
export const RED = '#FF5A4E';

// small label: dark pill, gold bar on its right (reading start), slides in from the right
export const Label: React.FC<{text: string; t: number; at: number; out?: number; x: number; y: number; size?: number;
  color?: string; bar?: string; anchor?: 'left' | 'right' | 'center'}> = ({text, t, at, out = 1e9, x, y, size = 46, color = '#fff', bar = GOLD, anchor = 'right'}) => {
  const k = ramp(t, at, at + 0.35, eout) * (1 - ramp(t, out, out + 0.25));
  if (k <= 0) return null;
  const tx = anchor === 'right' ? '-100%' : anchor === 'center' ? '-50%' : '0';
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(${tx}, -50%) translateX(${(1 - k) * 40}px)`, opacity: clamp(k * 1.4),
      direction: 'rtl', fontFamily: FONT, fontWeight: 900, fontSize: size, color, whiteSpace: 'nowrap', lineHeight: 1.25,
      background: 'rgba(8,12,28,0.78)', borderRight: `10px solid ${bar}`, borderRadius: 14, padding: `${size * 0.12}px ${size * 0.45}px`,
      boxShadow: '0 8px 30px rgba(0,0,0,0.45)'}}>
      {text}
    </div>
  );
};

// a number that rolls up (Western digits with commas), with an Arabic unit after it (right to left)
export const Counter: React.FC<{t: number; a: number; b: number; to: number; unit?: string; x: number; y: number; size?: number;
  color?: string; pop?: boolean}> = ({t, a, b, to, unit, x, y, size = 120, color = GOLD, pop = true}) => {
  if (t < a) return null;
  const k = ramp(t, a, b, eout);
  const n = Math.round(to * k);
  const s = pop ? 1 + 0.18 * Math.max(0, 1 - (t - a) / 0.18) * (t - a < 0.18 ? 1 : 0) : 1;
  const land = t >= b ? 1 + 0.08 * Math.max(0, 1 - (t - b) / 0.2) : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s * land})`, direction: 'rtl',
      display: 'flex', alignItems: 'baseline', gap: size * 0.22, fontFamily: FONT, fontWeight: 900, whiteSpace: 'nowrap',
      textShadow: '0 0 30px rgba(0,0,0,0.9), 0 6px 0 rgba(0,0,0,0.6)', WebkitTextStroke: `${size * 0.03}px #10142a`, paintOrder: 'stroke'}}>
      <span style={{fontSize: size, color, direction: 'ltr', fontVariantNumeric: 'tabular-nums'}}>{n.toLocaleString('en-US')}</span>
      {unit && <span style={{fontSize: size * 0.55, color: '#fff'}}>{unit}</span>}
    </div>
  );
};

export const EndCard: React.FC<{t: number; at: number; text: string}> = ({t, at, text}) => {
  const k = ramp(t, at, at + 0.6, eout);
  if (k <= 0) return null;
  return (
    <div style={{position: 'absolute', inset: 0, background: `rgba(4,6,16,${0.55 * k})`}}>
      <div style={{position: 'absolute', left: 960, top: 520, transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * k})`, opacity: k,
        direction: 'rtl', fontFamily: FONT, fontWeight: 900, fontSize: 150, color: '#fff', whiteSpace: 'nowrap',
        textShadow: '0 0 40px rgba(0,0,0,0.9)'}}>
        {text}
      </div>
      <div style={{position: 'absolute', left: 960 + 150 - 300 * k, top: 640, width: 300 * k, height: 10, background: GOLD, borderRadius: 5}} />
    </div>
  );
};
