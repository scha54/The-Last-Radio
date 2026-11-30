import { useRef, type KeyboardEvent, type PointerEvent } from 'react';

interface KnobProps {
  label: string;
  value: number;
  min: number;
  max: number;
  /** Keyboard step. */
  step: number;
  /** Value change per pixel of drag. */
  sensitivity: number;
  onChange(v: number): void;
  /** Rotation in degrees. Defaults to a 270 degree sweep across the range. */
  angle?: number;
  valueText?: string;
  size?: number;
}

export function Knob({ label, value, min, max, step, sensitivity, onChange, angle, valueText, size = 88 }: KnobProps) {
  const drag = useRef<{ x: number; y: number; v: number } | null>(null);
  const rotation = angle ?? ((value - min) / (max - min)) * 270 - 135;
  const clamp = (v: number) => Math.min(max, Math.max(min, v));

  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, v: value };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const delta = (e.clientX - d.x) - (e.clientY - d.y);
    onChange(clamp(d.v + delta * sensitivity));
  };
  const up = () => {
    drag.current = null;
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const big = step * 10;
    const map: Record<string, number> = {
      ArrowUp: step, ArrowRight: step, ArrowDown: -step, ArrowLeft: -step, PageUp: big, PageDown: -big,
    };
    if (e.key in map) {
      e.preventDefault();
      onChange(clamp(value + map[e.key]));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onChange(min);
    } else if (e.key === 'End') {
      e.preventDefault();
      onChange(max);
    }
  };

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={valueText}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
        className="knob touch-none cursor-grab active:cursor-grabbing"
        style={{ width: size, height: size }}
      >
        <div className="knob-cap" style={{ transform: `rotate(${rotation}deg)` }}>
          <span className="knob-mark" />
        </div>
      </div>
      <span className="text-[10px] tracking-[0.25em] text-amber-dial/70 uppercase">{label}</span>
    </div>
  );
}
