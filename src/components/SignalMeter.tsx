const SEGMENTS = 14;

export function SignalMeter({ strength, powered }: { strength: number; powered: boolean }) {
  const lit = powered ? Math.round(strength * SEGMENTS) : 0;
  return (
    <div role="meter" aria-label="Signal strength" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(strength * 100)}>
      <div className="flex gap-[3px]">
        {Array.from({ length: SEGMENTS }, (_, i) => {
          const on = i < lit;
          const color = i < 8 ? 'bg-phosphor shadow-[0_0_6px_#39ff8a]' : i < 12 ? 'bg-amber-dial shadow-[0_0_6px_#ffb000]' : 'bg-red-500 shadow-[0_0_6px_#ef4444]';
          return <span key={i} className={`h-5 w-2 rounded-[1px] ${on ? color : 'bg-char-600'}`} />;
        })}
      </div>
      <div className="mt-1 flex justify-between text-[9px] tracking-widest text-amber-dial/60">
        <span>S1</span>
        <span>S5</span>
        <span>S9</span>
        <span>+40</span>
      </div>
    </div>
  );
}
