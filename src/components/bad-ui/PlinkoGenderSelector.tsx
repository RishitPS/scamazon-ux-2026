import { useEffect, useRef, useState } from 'react';
import { Check, RotateCcw, Wind } from 'lucide-react';
import { useFrustration } from '@/context/FrustrationContext';
import type { GenderChoice } from '@/types';

const W = 600;
const H = 330;
const BUCKET_TOP = 276;
const LABELS = ['Male', 'Female', 'Other'] as const;
const COLORS = ['#38bdf8', '#f472b6', '#a78bfa'];
const PEGS = Array.from({ length: 7 }, (_, row) =>
  Array.from({ length: row + 5 }, (_, col) => ({
    x: W / 2 + (col - (row + 4) / 2) * 49,
    y: 72 + row * 29,
    bumper: row === 3 && (col === 3 || col === 5),
  }))
).flat();

interface Puck { x: number; y: number; vx: number; vy: number }

export function PlinkoGenderSelector({ value, onChange }: { value: GenderChoice; onChange: (gender: GenderChoice) => void }) {
  const { incrementPlinkoDrops, incrementFanNudges, recordStart } = useFrustration();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const puckRef = useRef<Puck | null>(null);
  const aimRef = useRef(300);
  const selectedRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const [aim, setAim] = useState(300);
  const [falling, setFalling] = useState(false);
  const [attempts, setAttempts] = useState(0);
  onChangeRef.current = onChange;
  selectedRef.current = value;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * ratio;
    canvas.height = H * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    let frame = 0;
    let raf = 0;
    let previous = 0;

    const draw = (now: number) => {
      const dt = Math.min((now - (previous || now)) / 16.667, 2);
      previous = now;
      frame += dt;
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#101c34'); bg.addColorStop(1, '#22334e');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#46617e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(18, 41); ctx.lineTo(W - 18, 41); ctx.stroke();
      ctx.fillStyle = '#ffb84d'; ctx.fillRect(aimRef.current - 16, 29, 32, 7);
      ctx.fillStyle = '#a9bed5'; ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('AIM RAIL • CLICK TO MOVE', W / 2, 20);

      PEGS.forEach((peg, i) => {
        const shift = peg.bumper ? Math.sin(frame * 0.045 + i) * 9 : 0;
        ctx.beginPath(); ctx.arc(peg.x + shift, peg.y, peg.bumper ? 8 : 5, 0, Math.PI * 2);
        ctx.fillStyle = peg.bumper ? '#fb923c' : '#90a8c2'; ctx.fill();
        if (peg.bumper) { ctx.strokeStyle = '#fed7aa'; ctx.lineWidth = 2; ctx.stroke(); }
      });

      LABELS.forEach((label, index) => {
        ctx.fillStyle = COLORS[index] + '33'; ctx.fillRect(index * 200 + 2, BUCKET_TOP, 196, H - BUCKET_TOP);
        ctx.strokeStyle = COLORS[index]; ctx.lineWidth = 3;
        ctx.strokeRect(index * 200 + 2, BUCKET_TOP, 196, H - BUCKET_TOP);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif';
        ctx.fillText(label, index * 200 + 100, 309);
        if (selectedRef.current === label) {
          ctx.fillStyle = '#86efac'; ctx.font = 'bold 22px sans-serif';
          ctx.fillText('✓', index * 200 + 169, 310);
        }
      });

      const puck = puckRef.current;
      if (puck) {
        puck.vy += 0.19 * dt;
        puck.vx += (Math.sin(frame * 0.017) * 0.025 + 0.008) * dt;
        puck.vx *= Math.pow(0.994, dt);
        puck.x += puck.vx * dt;
        puck.y += puck.vy * dt;
        if (puck.x < 13 || puck.x > W - 13) {
          puck.x = Math.max(13, Math.min(W - 13, puck.x)); puck.vx *= -0.72;
        }
        for (const peg of PEGS) {
          const px = peg.x + (peg.bumper ? Math.sin(frame * 0.045 + PEGS.indexOf(peg)) * 9 : 0);
          const dx = puck.x - px; const dy = puck.y - peg.y;
          const distance = Math.hypot(dx, dy);
          const minimum = (peg.bumper ? 8 : 5) + 8;
          if (distance > 0 && distance < minimum) {
            const nx = dx / distance; const ny = dy / distance;
            puck.x = px + nx * minimum; puck.y = peg.y + ny * minimum;
            const impact = puck.vx * nx + puck.vy * ny;
            if (impact < 0) {
              puck.vx -= 1.68 * impact * nx;
              puck.vy -= 1.68 * impact * ny;
              puck.vx += (Math.random() - 0.5) * (peg.bumper ? 1.3 : 0.5);
            }
          }
        }
        // Divider contact redirects the puck before it is caught.
        if (puck.y + 8 > BUCKET_TOP && puck.y < H - 8) {
          for (const divider of [200, 400]) {
            if (Math.abs(puck.x - divider) < 10) {
              puck.x = divider + (puck.x < divider ? -10 : 10);
              puck.vx *= -0.55;
            }
          }
        }
        const glow = ctx.createRadialGradient(puck.x, puck.y, 2, puck.x, puck.y, 19);
        glow.addColorStop(0, '#fff7bf'); glow.addColorStop(1, '#f59e0b00');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(puck.x, puck.y, 19, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fbbf24'; ctx.strokeStyle = '#fff7d6'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(puck.x, puck.y, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (puck.y >= H - 10) {
          const result = LABELS[Math.min(2, Math.floor(puck.x / 200))];
          puckRef.current = null;
          setFalling(false);
          onChangeRef.current(result);
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const drop = () => {
    if (falling) return;
    recordStart();
    incrementPlinkoDrops();
    onChange('');
    puckRef.current = { x: aimRef.current, y: 48, vx: (Math.random() - 0.5) * 0.8, vy: 0 };
    setAttempts((count) => count + 1);
    setFalling(true);
  };
  const moveAim = (next: number) => {
    aimRef.current = Math.max(28, Math.min(W - 28, next));
    setAim(aimRef.current);
  };
  const nudge = (direction: number) => {
    if (puckRef.current) {
      puckRef.current.vx = Math.max(-7, Math.min(7, puckRef.current.vx + direction * 1.4));
      incrementFanNudges();
    }
  };

  return (
    <section className="rounded-md border border-slate-300 bg-white p-4 shadow-sm">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-gray-900">6. Gender Verification (Drop to Select)</h2>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">Physics decides • {attempts} drop{attempts === 1 ? '' : 's'}</span>
      </div>
      <p className="mb-3 text-xs text-gray-600">Aim for your preferred bucket. Mid-board bumpers and a mysterious breeze may disagree.</p>
      <canvas
        ref={canvasRef}
        className="w-full cursor-crosshair rounded-lg border border-slate-500 shadow-inner"
        style={{ aspectRatio: `${W} / ${H}` }}
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          if (event.clientY - rect.top < rect.height * 0.18) moveAim(((event.clientX - rect.left) / rect.width) * W);
        }}
        aria-label="Plinko board with Male, Female, and Other buckets"
        role="img"
      />
      <label htmlFor="plinko-aim" className="mt-3 flex justify-between text-[11px] font-bold text-slate-600"><span>Left rail</span><span>Aim dropper: {Math.round((aim / W) * 100)}%</span><span>Right rail</span></label>
      <input id="plinko-aim" type="range" min="28" max="572" value={aim} disabled={falling} onChange={(e) => moveAim(Number(e.target.value))} className="w-full accent-amber-500" />
      <div className="mt-2 grid grid-cols-3 gap-2">
        <button type="button" disabled={!falling} onClick={() => nudge(-1)} className="rounded border border-sky-300 bg-sky-50 px-2 py-2 text-xs font-bold text-sky-900 disabled:opacity-40"><Wind size={13} className="mr-1 inline" />Fan Nudge Left</button>
        <button type="button" disabled={falling} onClick={drop} className="rounded bg-[#FFD814] px-2 py-2 text-xs font-extrabold text-slate-900 shadow hover:bg-[#F7CA00] disabled:opacity-50">{falling ? 'Falling…' : value ? 'Appeal Gravity (Drop Again)' : 'Drop Puck'}</button>
        <button type="button" disabled={!falling} onClick={() => nudge(1)} className="rounded border border-purple-300 bg-purple-50 px-2 py-2 text-xs font-bold text-purple-900 disabled:opacity-40">Fan Nudge Right <Wind size={13} className="ml-1 inline" /></button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {LABELS.map((label, index) => <span key={label} className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-bold ${value === label ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-slate-50 text-slate-500'}`}><span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[index] }} />{value === label && <Check size={12} />}{label}</span>)}
        {value && <span className="ml-auto rounded bg-slate-900 px-2 py-1 text-[11px] font-extrabold text-white">Assigned by Gravity: {value} ✓</span>}
      </div>
      {value && <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-500"><RotateCcw size={11} /> Wrong bucket? Appeal Gravity to try again.</p>}
    </section>
  );
}
