import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Delete, PhoneCall } from 'lucide-react';
import { useFrustration } from '@/context/FrustrationContext';

interface RotaryPhoneInputProps {
  value: string;
  onChange: (val: string) => void;
  onValidChange: (valid: boolean) => void;
}

const DIAL_SIZE = 256;
const CX = DIAL_SIZE / 2;
const CY = DIAL_SIZE / 2;
const RING_OUTER_R = 114;
const RING_INNER_R = 44;
const HOLE_ORBIT_R = 82;
const HOLE_R = 16;
const STOPPER_ANGLE = 0.24 * Math.PI; // ~4 o'clock

// Digits 1..9, 0 arranged counter-clockwise from 1:30 down to 7:30
const DIAL_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((digit, idx) => {
  const restAngle = STOPPER_ANGLE - 0.34 * Math.PI - idx * 0.165 * Math.PI;
  // Clockwise angular distance needed to reach the finger stopper
  const travelToStopper = STOPPER_ANGLE - restAngle;
  return { digit, restAngle, travelToStopper };
});

function normalizeDelta(a: number, b: number): number {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function RotaryPhoneInput({ value, onChange, onValidChange }: RotaryPhoneInputProps) {
  const { recordStart, incrementRotarySlips, rotarySlips } = useFrustration();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotationRef = useRef(0);
  const activeDigitRef = useRef<(typeof DIAL_DIGITS)[number] | null>(null);
  const prevPointerAngleRef = useRef(0);
  const animFrameRef = useRef<number | null>(null);
  const isSpringingRef = useRef(false);
  const valueRef = useRef(value);
  valueRef.current = value;

  const [feedback, setFeedback] = useState('Click a number hole, drag clockwise to the brass stopper, and release.');
  const [isSlipFlash, setIsSlipFlash] = useState(false);

  const isValid = value.length === 10;

  useEffect(() => {
    onValidChange(isValid);
  }, [isValid, onValidChange]);

  const drawDial = useCallback((rot: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, DIAL_SIZE, DIAL_SIZE);

    // Outer base plate
    ctx.fillStyle = '#131A22';
    ctx.beginPath();
    ctx.arc(CX, CY, RING_OUTER_R + 8, 0, Math.PI * 2);
    ctx.fill();

    // Stationary number backdrop
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(CX, CY, RING_OUTER_R, 0, Math.PI * 2);
    ctx.fill();

    // Stationary printed digits
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const item of DIAL_DIGITS) {
      const x = CX + Math.cos(item.restAngle) * HOLE_ORBIT_R;
      const y = CY + Math.sin(item.restAngle) * HOLE_ORBIT_R;
      ctx.fillText(item.digit, x, y);
    }

    // Rotating transparent acrylic wheel with finger holes
    ctx.save();
    ctx.beginPath();
    ctx.arc(CX, CY, RING_OUTER_R - 2, 0, Math.PI * 2);
    ctx.arc(CX, CY, RING_INNER_R, 0, Math.PI * 2, true);
    ctx.fillStyle = 'rgba(35, 47, 62, 0.78)';
    ctx.fill('evenodd');

    // Draw cutout finger holes rotated by `rot`
    for (const item of DIAL_DIGITS) {
      const a = item.restAngle + rot;
      const hx = CX + Math.cos(a) * HOLE_ORBIT_R;
      const hy = CY + Math.sin(a) * HOLE_ORBIT_R;

      ctx.beginPath();
      ctx.arc(hx, hy, HOLE_R, 0, Math.PI * 2);
      ctx.fillStyle =
        activeDigitRef.current?.digit === item.digit
          ? 'rgba(255, 216, 20, 0.35)'
          : 'rgba(255, 255, 255, 0.14)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = activeDigitRef.current?.digit === item.digit ? '#FF9900' : '#94A3B8';
      ctx.stroke();
    }
    ctx.restore();

    // Center hub
    ctx.fillStyle = '#232F3E';
    ctx.beginPath();
    ctx.arc(CX, CY, RING_INNER_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FF9900';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('SCAM', CX, CY - 5);
    ctx.fillStyle = '#FF9900';
    ctx.fillText('DIAL', CX, CY + 8);

    // Metallic finger stopper
    const sx1 = CX + Math.cos(STOPPER_ANGLE) * (RING_INNER_R + 12);
    const sy1 = CY + Math.sin(STOPPER_ANGLE) * (RING_INNER_R + 12);
    const sx2 = CX + Math.cos(STOPPER_ANGLE) * (RING_OUTER_R + 6);
    const sy2 = CY + Math.sin(STOPPER_ANGLE) * (RING_OUTER_R + 6);

    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx1, sy1);
    ctx.lineTo(sx2, sy2);
    ctx.stroke();
  }, []);

  useEffect(() => {
    drawDial(0);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [drawDial]);

  const springBack = (digitToCommit: string | null) => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    isSpringingRef.current = true;

    const step = () => {
      rotationRef.current *= 0.84;
      if (Math.abs(rotationRef.current) < 0.015) {
        rotationRef.current = 0;
        isSpringingRef.current = false;
        drawDial(0);
        if (digitToCommit) {
          const next = (valueRef.current + digitToCommit).slice(0, 10);
          onChange(next);
          setFeedback(`Registered "${digitToCommit}"! (${next.length}/10 digits)`);
        }
        return;
      }
      drawDial(rotationRef.current);
      animFrameRef.current = requestAnimationFrame(step);
    };
    animFrameRef.current = requestAnimationFrame(step);
  };

  const getPointerInfo = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { r: 0, angle: 0, x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * DIAL_SIZE;
    const y = ((e.clientY - rect.top) / rect.height) * DIAL_SIZE;
    const dx = x - CX;
    const dy = y - CY;
    return {
      x,
      y,
      r: Math.hypot(dx, dy),
      angle: Math.atan2(dy, dx),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    recordStart();
    if (isSpringingRef.current) {
      setFeedback('Wait for the mechanical spring to finish returning!');
      return;
    }
    if (value.length >= 10) {
      setFeedback('10 digits already dialed! Use Undo Digit to change.');
      return;
    }

    const { x, y, angle } = getPointerInfo(e);
    for (const item of DIAL_DIGITS) {
      const a = item.restAngle + rotationRef.current;
      const hx = CX + Math.cos(a) * HOLE_ORBIT_R;
      const hy = CY + Math.sin(a) * HOLE_ORBIT_R;
      if (Math.hypot(x - hx, y - hy) <= HOLE_R + 5) {
        activeDigitRef.current = item;
        prevPointerAngleRef.current = angle;
        e.currentTarget.setPointerCapture(e.pointerId);
        setIsSlipFlash(false);
        setFeedback(`Winding "${item.digit}" clockwise toward stopper...`);
        drawDial(rotationRef.current);
        return;
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const active = activeDigitRef.current;
    if (!active) return;

    const { r, angle } = getPointerInfo(e);
    // Slip detection: cursor left the dial track
    if (r < RING_INNER_R - 8 || r > RING_OUTER_R + 10) {
      activeDigitRef.current = null;
      incrementRotarySlips();
      setIsSlipFlash(true);
      setFeedback('SLIP! Cursor wandered off the dial track. Digit cancelled.');
      springBack(null);
      return;
    }

    const delta = normalizeDelta(angle, prevPointerAngleRef.current);
    prevPointerAngleRef.current = angle;

    const nextRot = Math.max(0, Math.min(active.travelToStopper, rotationRef.current + delta));
    rotationRef.current = nextRot;
    drawDial(nextRot);
  };

  const handlePointerUp = () => {
    const active = activeDigitRef.current;
    if (!active) return;
    activeDigitRef.current = null;

    if (rotationRef.current >= active.travelToStopper * 0.85) {
      setFeedback(`Releasing "${active.digit}" — waiting for spring return...`);
      springBack(active.digit);
    } else {
      setFeedback('Did not reach the brass stopper! Springing back empty.');
      springBack(null);
    }
  };

  return (
    <div className="rounded-md border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-2">
        <label htmlFor="scam-phone" className="text-sm font-bold text-gray-900">
          2. Rotary Telephone Number (10 Digits)
        </label>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-gray-500">Slips: {rotarySlips}</span>
          {isValid ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
              <CheckCircle2 size={12} /> 10/10 Dialed
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-700">
              <PhoneCall size={12} /> {value.length}/10
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <div className="w-full flex-1 space-y-2">
          <div className="flex gap-2">
            <input
              id="scam-phone"
              type="text"
              readOnly
              value={value}
              onKeyDown={(e) => {
                e.preventDefault();
                recordStart();
                setFeedback('Keyboard typing disabled! Use the 1974 rotary dial.');
              }}
              placeholder="Spin the dial to enter 10 digits..."
              className={`w-full rounded border-2 bg-gray-100 px-3 py-2 font-mono text-base font-bold tracking-widest text-gray-900 outline-none ${
                isValid ? 'border-emerald-500 bg-emerald-50' : 'border-gray-300'
              }`}
            />
            <button
              type="button"
              onClick={() => onChange(value.slice(0, -1))}
              disabled={value.length === 0}
              className="inline-flex shrink-0 items-center gap-1 rounded border border-gray-300 bg-gray-50 px-3 py-2 text-xs font-bold text-gray-700 hover:bg-gray-200 disabled:opacity-40"
            >
              <Delete size={14} /> Undo Digit
            </button>
          </div>

          <div
            className={`flex items-start gap-1.5 rounded border px-2.5 py-2 text-xs ${
              isSlipFlash
                ? 'animate-shake border-red-300 bg-red-50 font-semibold text-red-700'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            {isSlipFlash && <AlertTriangle size={14} className="mt-0.5 shrink-0" />}
            <span>{feedback}</span>
          </div>
          <p className="text-[11px] text-gray-500">
            Keep your cursor inside the dark ring while dragging clockwise to the gold stopper, then let go.
          </p>
        </div>

        <canvas
          ref={canvasRef}
          width={DIAL_SIZE}
          height={DIAL_SIZE}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="h-[220px] w-[220px] shrink-0 cursor-pointer touch-none rounded-full shadow-md"
        />
      </div>
    </div>
  );
}
