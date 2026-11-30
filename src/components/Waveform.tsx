import { useEffect, useRef } from 'react';
import { useRadio } from '../state/RadioContext';

/** Phosphor oscilloscope. Reads the audio analyser, or draws a faint idle trace when audio is unavailable. */
export function Waveform({ active, className = '' }: { active: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { audio } = useRadio();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext?.('2d');
    if (!canvas || !ctx) return;
    let raf = 0;
    let phase = 0;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const buf = new Uint8Array(1024);

    const draw = () => {
      const { width: w, height: h } = canvas;
      ctx.fillStyle = 'rgba(5, 15, 9, 0.35)';
      ctx.fillRect(0, 0, w, h);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#39ff8a';
      ctx.shadowColor = '#39ff8a';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      const analyser = audio.getAnalyser();
      if (analyser && active) {
        analyser.getByteTimeDomainData(buf);
        for (let x = 0; x < w; x++) {
          const v = buf[Math.floor((x / w) * buf.length)] / 128 - 1;
          const y = h / 2 + v * (h / 2) * 0.95;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      } else {
        phase += 0.04;
        for (let x = 0; x < w; x++) {
          const y = h / 2 + (active ? Math.sin(x * 0.05 + phase) * 4 : 0) + (Math.random() - 0.5) * (active ? 3 : 1);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [audio, active]);

  return <canvas ref={ref} width={600} height={90} aria-hidden className={`crt w-full rounded ${className}`} />;
}
