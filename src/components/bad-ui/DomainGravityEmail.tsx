import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Compass, Lock } from 'lucide-react';
import { useFrustration } from '@/context/FrustrationContext';

interface DomainGravityEmailProps {
  value: string;
  onChange: (val: string) => void;
  tiltAngle: number;
  onTiltChange: (angle: number) => void;
  onValidChange: (valid: boolean) => void;
}

interface WallRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const MAZE_W = 340;
const MAZE_H = 164;
const BALL_RADIUS = 8;
const START_POS = { x: 26, y: 28 };
const GOAL_POS = { x: 312, y: 136 };
const GOAL_RADIUS = 17;

// Deterministic S-curve corridor maze (~38px wide lanes)
const MAZE_WALLS: WallRect[] = [
  // Outer border walls
  { x: 0, y: 0, w: MAZE_W, h: 6 },
  { x: 0, y: MAZE_H - 6, w: MAZE_W, h: 6 },
  { x: 0, y: 0, w: 6, h: MAZE_H },
  { x: MAZE_W - 6, y: 0, w: 6, h: MAZE_H },
  // Interior barriers creating 3 crisp turns
  { x: 64, y: 6, w: 16, h: 108 },
  { x: 142, y: 50, w: 16, h: 108 },
  { x: 222, y: 6, w: 16, h: 108 },
];

function pointHitsWall(px: number, py: number): boolean {
  for (const wall of MAZE_WALLS) {
    const closestX = Math.max(wall.x, Math.min(px, wall.x + wall.w));
    const closestY = Math.max(wall.y, Math.min(py, wall.y + wall.h));
    const dx = px - closestX;
    const dy = py - closestY;
    if (dx * dx + dy * dy < BALL_RADIUS * BALL_RADIUS) {
      return true;
    }
  }
  return false;
}

function segmentHitsWall(x1: number, y1: number, x2: number, y2: number): boolean {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const steps = Math.max(1, Math.ceil(dist / 3));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    if (pointHitsWall(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)) {
      return true;
    }
  }
  return false;
}

export function DomainGravityEmail({
  value,
  onChange,
  tiltAngle,
  onTiltChange,
  onValidChange,
}: DomainGravityEmailProps) {
  const { recordStart, incrementMazeAttempts, mazeAttempts } = useFrustration();
  const [mazeOpen, setMazeOpen] = useState(false);
  const [mazeStatus, setMazeStatus] = useState<'idle' | 'dragging' | 'bonk' | 'won'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [counterweight, setCounterweight] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ballRef = useRef({ ...START_POS });
  const draggingRef = useRef(false);
  const cursorPosRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const hasHeavyDomain = /\.(com|in|org)(\b|$)/i.test(value);
  const baseTilt = hasHeavyDomain ? 15 : 0;
  const effectiveTilt = hasHeavyDomain ? baseTilt + counterweight : 0;

  useEffect(() => {
    onTiltChange(effectiveTilt);
  }, [effectiveTilt, onTiltChange]);

  const isEmailSyntaxValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
  const isBalanced = !hasHeavyDomain || Math.abs(effectiveTilt) <= 1;
  const isValid = isEmailSyntaxValid && isBalanced;

  useEffect(() => {
    onValidChange(isValid);
  }, [isValid, onValidChange]);

  const drawMaze = useCallback((status: 'idle' | 'dragging' | 'bonk' | 'won') => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, MAZE_W, MAZE_H);

    // Background
    ctx.fillStyle = status === 'bonk' ? '#FEE2E2' : '#F8FAFC';
    ctx.fillRect(0, 0, MAZE_W, MAZE_H);

    // Subtle grid
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    for (let gx = 20; gx < MAZE_W; gx += 20) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, MAZE_H);
      ctx.stroke();
    }
    for (let gy = 20; gy < MAZE_H; gy += 20) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(MAZE_W, gy);
      ctx.stroke();
    }

    // Start zone
    ctx.fillStyle = '#DBEAFE';
    ctx.beginPath();
    ctx.arc(START_POS.x, START_POS.y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1E40AF';
    ctx.font = 'bold 8px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('START', START_POS.x, START_POS.y + 22);

    // Goal @ pocket
    ctx.fillStyle = status === 'won' ? '#DCFCE7' : '#FEF3C7';
    ctx.strokeStyle = '#FF9900';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(GOAL_POS.x, GOAL_POS.y, GOAL_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#B45309';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('@', GOAL_POS.x, GOAL_POS.y + 1);
    ctx.textBaseline = 'alphabetic';

    // Walls
    ctx.fillStyle = status === 'bonk' ? '#DC2626' : '#232F3E';
    for (const wall of MAZE_WALLS) {
      ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
    }

    // Ball
    const { x, y } = ballRef.current;
    ctx.fillStyle = status === 'dragging' ? '#FF9900' : '#F59E0B';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }, []);

  useEffect(() => {
    if (mazeOpen) {
      ballRef.current = { ...START_POS };
      draggingRef.current = false;
      setMazeStatus('idle');
      requestAnimationFrame(() => drawMaze('idle'));
    }
  }, [mazeOpen, drawMaze]);

  const openMazeForAt = (caretPos: number | null) => {
    cursorPosRef.current = caretPos;
    setMazeOpen(true);
    setStatusMessage('Drag the orange ball to the @ pocket without touching any walls!');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    recordStart();
    if (e.key === '@') {
      e.preventDefault();
      if (!value.includes('@')) {
        openMazeForAt(e.currentTarget.selectionStart);
      } else {
        setStatusMessage('You already have one @. Do not get greedy.');
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    recordStart();
    const raw = e.target.value;
    // Block sneaking @ in via IME/autocomplete if not already present
    if (!value.includes('@') && raw.includes('@')) {
      const stripped = raw.replace(/@/g, '');
      onChange(stripped);
      openMazeForAt(e.target.selectionStart ? e.target.selectionStart - 1 : stripped.length);
      return;
    }
    onChange(raw);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (pasted.includes('@') && !value.includes('@')) {
      e.preventDefault();
      openMazeForAt(e.currentTarget.selectionStart);
      setStatusMessage('Nice try pasting "@"! Complete the mini-maze to earn it.');
    }
  };

  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * MAZE_W,
      y: ((e.clientY - rect.top) / rect.height) * MAZE_H,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = getCanvasCoords(e);
    const dist = Math.hypot(x - ballRef.current.x, y - ballRef.current.y);
    if (dist <= 22) {
      draggingRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setMazeStatus('dragging');
      drawMaze('dragging');
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return;
    const { x, y } = getCanvasCoords(e);
    const prev = ballRef.current;

    if (segmentHitsWall(prev.x, prev.y, x, y)) {
      draggingRef.current = false;
      ballRef.current = { ...START_POS };
      setMazeStatus('bonk');
      setStatusMessage('BONK! Wall collision detected. Back to START.');
      incrementMazeAttempts();
      drawMaze('bonk');
      return;
    }

    ballRef.current = { x, y };
    drawMaze('dragging');

    const distToGoal = Math.hypot(x - GOAL_POS.x, y - GOAL_POS.y);
    if (distToGoal <= GOAL_RADIUS) {
      draggingRef.current = false;
      setMazeStatus('won');
      drawMaze('won');
      const pos = cursorPosRef.current ?? value.length;
      const updated = value.slice(0, pos) + '@' + value.slice(pos);
      onChange(updated);
      setStatusMessage('Symbol "@" unlocked and inserted!');
      setTimeout(() => {
        setMazeOpen(false);
        inputRef.current?.focus();
      }, 320);
    }
  };

  const handlePointerUp = () => {
    if (draggingRef.current) {
      draggingRef.current = false;
      setMazeStatus('idle');
      drawMaze('idle');
    }
  };

  // Gravity character sliding effect
  const gravityPaddingLeft = effectiveTilt > 0 ? Math.min(180, 12 + effectiveTilt * 7.5) : 12;
  const gravityPaddingRight = effectiveTilt < 0 ? Math.min(180, 12 + Math.abs(effectiveTilt) * 7.5) : 12;

  return (
    <div className="rounded-md border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-2">
        <label htmlFor="scam-email" className="text-sm font-bold text-gray-900">
          1. Corporate Email Address
        </label>
        <div className="flex items-center gap-2">
          {!value.includes('@') && (
            <button
              type="button"
              onClick={() => openMazeForAt(value.length)}
              className="rounded bg-[#232F3E] px-2 py-0.5 text-[11px] font-semibold text-[#FF9900] hover:bg-[#37475A]"
            >
              Type @ (Opens Maze)
            </button>
          )}
          {isValid ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
              <CheckCircle2 size={12} /> Level & Valid
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
              <Lock size={12} /> Required
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div
          className="relative flex-1 transition-transform duration-150 ease-out"
          style={{
            transform: `rotate(${tiltAngle}deg)`,
            transformOrigin: 'center center',
          }}
        >
          <input
            ref={inputRef}
            id="scam-email"
            type="text"
            inputMode="email"
            value={value}
            onKeyDown={handleKeyDown}
            onChange={handleChange}
            onPaste={handlePaste}
            placeholder="victim.name@scamazon.in"
            style={{
              paddingLeft: `${gravityPaddingLeft}px`,
              paddingRight: `${gravityPaddingRight}px`,
              textAlign: effectiveTilt > 3 ? 'right' : 'left',
            }}
            className={`w-full rounded border-2 bg-gray-50 py-2.5 text-sm font-medium text-gray-900 outline-none transition-all ${
              isValid
                ? 'border-emerald-500 bg-emerald-50/40'
                : hasHeavyDomain
                ? 'border-[#CC0C39] bg-amber-50/40'
                : 'border-gray-300 focus:border-[#FF9900]'
            }`}
          />
          {hasHeavyDomain && (
            <span className="pointer-events-none absolute -top-2.5 right-2 rounded bg-[#CC0C39] px-1.5 py-0.5 text-[10px] font-bold text-white shadow">
              Domain Gravity: {effectiveTilt > 0 ? `+${effectiveTilt.toFixed(1)}°` : `${effectiveTilt.toFixed(1)}°`}
            </span>
          )}
        </div>

        {hasHeavyDomain && (
          <div className="w-full rounded border border-amber-300 bg-amber-50 p-2.5 md:w-56">
            <div className="mb-1 flex items-center justify-between text-xs font-bold text-gray-800">
              <span className="flex items-center gap-1">
                <Compass size={14} className="text-[#C7511F]" /> Counterweight
              </span>
              <span className={isBalanced ? 'text-emerald-700' : 'text-[#CC0C39]'}>
                {effectiveTilt >= 0 ? `+${effectiveTilt.toFixed(1)}°` : `${effectiveTilt.toFixed(1)}°`}
              </span>
            </div>
            <input
              type="range"
              min={-20}
              max={20}
              step={0.5}
              value={counterweight}
              onChange={(e) => {
                recordStart();
                setCounterweight(parseFloat(e.target.value));
              }}
              aria-label="Email domain counterweight slider"
              className="w-full accent-[#FF9900]"
            />
            <div className="mt-1 flex justify-between text-[10px] text-gray-600">
              <span>-20°</span>
              <span className="font-semibold">
                {isBalanced ? 'Balanced (±1°)' : 'Set near -15° to level!'}
              </span>
              <span>+20°</span>
            </div>
          </div>
        )}
      </div>

      <p className="mt-2 text-[11px] text-gray-500">
        Note: The <code className="rounded bg-gray-100 px-1 font-bold text-gray-800">@</code> key is under security
        lockdown. Heavy domains (<code>.com</code>, <code>.in</code>, <code>.org</code>) induce +15° structural tilt.
      </p>

      {mazeOpen && (
        <div className="mt-3 rounded-md border-2 border-[#232F3E] bg-slate-900 p-3 text-white shadow-lg">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-bold text-[#FF9900]">
              @ SECURITY MINI-MAZE (Wall Hits: {mazeAttempts})
            </span>
            <button
              type="button"
              onClick={() => setMazeOpen(false)}
              className="rounded bg-slate-700 px-2 py-0.5 text-[11px] text-gray-200 hover:bg-slate-600"
            >
              Abort
            </button>
          </div>
          <canvas
            ref={canvasRef}
            width={MAZE_W}
            height={MAZE_H}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="mx-auto block w-full max-w-[340px] cursor-grab touch-none rounded border border-slate-700 active:cursor-grabbing"
          />
          {statusMessage && (
            <p
              className={`mt-2 flex items-center justify-center gap-1 text-center text-xs font-medium ${
                mazeStatus === 'bonk'
                  ? 'text-red-400'
                  : mazeStatus === 'won'
                  ? 'text-emerald-400'
                  : 'text-amber-300'
              }`}
            >
              {mazeStatus === 'bonk' && <AlertTriangle size={13} />}
              {statusMessage}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
