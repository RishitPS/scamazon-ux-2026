import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { CheckCircle2, LockKeyhole, MousePointer2, ShieldAlert, Zap } from 'lucide-react';
import { useFrustration } from '@/context/FrustrationContext';

interface ShuffledConfirmPasswordProps {
  password: string;
  passwordValid: boolean;
  onValidChange: (valid: boolean) => void;
}

const WALL = 80;
const REQUIRED_BOOSTS = 5;

export function ShuffledConfirmPassword({ password, passwordValid, onValidChange }: ShuffledConfirmPasswordProps) {
  const { recordStart, incrementPasswordTugFailures, passwordTugFailures } = useFrustration();
  const [progress, setProgress] = useState(0);
  const [atWall, setAtWall] = useState(false);
  const [boosts, setBoosts] = useState(0);
  const [holding, setHolding] = useState(false);
  const [locked, setLocked] = useState(false);
  const [message, setMessage] = useState('');
  const heldRef = useRef(false);
  const lockedRef = useRef(false);
  const wallRef = useRef(false);
  const progressRef = useRef(0);
  const boostsRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);
  const frameRef = useRef<number | null>(null);
  const lastFrameRef = useRef(0);

  const stopFrame = useCallback(() => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
  }, []);

  const failHold = useCallback(() => {
    if (!heldRef.current || lockedRef.current) return;
    heldRef.current = false;
    pointerIdRef.current = null;
    stopFrame();
    progressRef.current = 0;
    boostsRef.current = 0;
    wallRef.current = false;
    setHolding(false);
    setProgress(0);
    setBoosts(0);
    setAtWall(false);
    setMessage('Commitment failed! You let go too soon.');
    incrementPasswordTugFailures();
  }, [incrementPasswordTugFailures, stopFrame]);

  const lockIn = useCallback(() => {
    lockedRef.current = true;
    heldRef.current = false;
    pointerIdRef.current = null;
    stopFrame();
    progressRef.current = 100;
    setProgress(100);
    setHolding(false);
    setLocked(true);
    setMessage('Password Locked In Against Its Will');
    onValidChange(true);
  }, [onValidChange, stopFrame]);

  const boost = useCallback(() => {
    if (!heldRef.current || !wallRef.current || lockedRef.current) return;
    const next = boostsRef.current + 1;
    boostsRef.current = next;
    setBoosts(next);
    if (next >= REQUIRED_BOOSTS) {
      lockIn();
    } else {
      progressRef.current = Math.min(99, WALL + next * 5);
      setProgress(progressRef.current);
      setMessage(`${REQUIRED_BOOSTS - next} more boost${REQUIRED_BOOSTS - next === 1 ? '' : 's'} to defeat doubt!`);
    }
  }, [lockIn]);

  useEffect(() => {
    const handlePointerEnd = (event: PointerEvent) => {
      if (event.pointerId === pointerIdRef.current) failHold();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || !heldRef.current) return;
      event.preventDefault();
      if (!event.repeat) boost();
    };
    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('blur', failHold);
    return () => {
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('blur', failHold);
      stopFrame();
    };
  }, [boost, failHold, stopFrame]);

  useEffect(() => {
    heldRef.current = false;
    lockedRef.current = false;
    wallRef.current = false;
    progressRef.current = 0;
    boostsRef.current = 0;
    pointerIdRef.current = null;
    stopFrame();
    setProgress(0);
    setBoosts(0);
    setAtWall(false);
    setHolding(false);
    setLocked(false);
    setMessage('');
    onValidChange(false);
  }, [password, passwordValid, onValidChange, stopFrame]);

  const startHold = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!passwordValid || heldRef.current || lockedRef.current) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    recordStart();
    heldRef.current = true;
    pointerIdRef.current = event.pointerId;
    lastFrameRef.current = performance.now();
    setHolding(true);
    setMessage('Hold steady. Scamazon is measuring your commitment.');

    const tick = (now: number) => {
      if (!heldRef.current || lockedRef.current) return;
      const elapsed = Math.min(0.05, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;
      if (!wallRef.current) {
        progressRef.current = Math.min(WALL, progressRef.current + elapsed * 40);
        if (progressRef.current >= WALL) {
          wallRef.current = true;
          setAtWall(true);
          setMessage('DOUBT DETECTED! Keep holding mouse + Mash SPACEBAR 5 times to force lock-in!');
        }
      } else if (boostsRef.current === 0) {
        progressRef.current = Math.max(76, progressRef.current - elapsed * 4);
      }
      setProgress(progressRef.current);
      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
  };

  return (
    <section className={`rounded-md border-2 bg-white p-4 shadow-sm transition-colors ${locked ? 'border-emerald-400' : atWall ? 'border-[#CC0C39]' : 'border-gray-200'}`}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-gray-900">4. Confirm Password (Commitment Tug-of-War)</h2>
        {locked ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800"><CheckCircle2 size={13} /> Locked In</span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600"><ShieldAlert size={13} /> Slips: {passwordTugFailures}</span>
        )}
      </div>
      <p className="mb-3 text-xs text-gray-600">{passwordValid ? 'Hold the button to build commitment. At the doubt wall, keep holding and hammer Space or tap Boost with another finger.' : 'Satisfy all 6 Moving Goalposts Password rules above to unlock this challenge.'}</p>
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
        <div className="mb-1 flex items-center justify-between gap-2 text-xs font-bold text-slate-700">
          <span>{locked ? 'Commitment sealed' : atWall ? 'Doubt Meter 💦' : 'Commitment strength'}</span>
          <span aria-live="polite" className="font-mono text-sm">{Math.floor(progress)}%</span>
        </div>
        <div className="relative h-6 overflow-hidden rounded-full border border-slate-300 bg-slate-200 shadow-inner" role="progressbar" aria-valuenow={Math.floor(progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Password commitment progress">
          <div className={`h-full rounded-full transition-[width] duration-75 ${locked ? 'bg-emerald-500' : atWall ? 'bg-gradient-to-r from-amber-500 to-rose-600' : 'bg-gradient-to-r from-[#FF9900] to-[#FFD814]'}`} style={{ width: `${progress}%` }} />
          <div className="absolute inset-y-0 left-[80%] w-0.5 bg-[#CC0C39]" />
        </div>
        <div className="mt-1 flex justify-between text-[10px] font-semibold text-slate-500"><span>0% • No commitment</span><span>80% • Doubt wall</span><span>100% • Locked</span></div>
      </div>
      {atWall && !locked && (
        <div className="tug-doubt-shake mt-3 rounded border-2 border-rose-400 bg-rose-50 px-3 py-2 text-center text-xs font-extrabold text-rose-900" role="alert">
          DOUBT DETECTED! Keep holding mouse + Mash SPACEBAR 5 times to force lock-in!
          <span className="mt-1 block text-[11px]">💦 Doubt Meter resisting • {boosts}/{REQUIRED_BOOSTS} boosts</span>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" disabled={!passwordValid || locked} onPointerDown={startHold} onContextMenu={(event) => event.preventDefault()} className={`min-h-11 flex-1 select-none rounded-full px-5 py-2.5 text-sm font-extrabold shadow transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${holding ? 'bg-[#CC0C39] text-white' : 'bg-[#FFD814] text-gray-900 hover:bg-[#F7CA00]'}`} style={{ touchAction: 'none' }}><MousePointer2 size={16} className="mr-1 inline" />{holding ? 'Keep Holding!' : locked ? 'Password Locked' : 'Hold to Lock In Password'}</button>
        <button type="button" disabled={!atWall || !holding || locked} onClick={boost} className="min-h-11 rounded-full bg-[#232F3E] px-5 py-2.5 text-xs font-extrabold text-white shadow hover:bg-[#37475A] disabled:cursor-not-allowed disabled:opacity-40"><Zap size={14} className="mr-1 inline" />Boost!</button>
      </div>
      {message && <p role="status" className={`mt-3 flex items-center gap-1.5 text-xs font-bold ${locked ? 'text-emerald-800' : atWall ? 'text-[#CC0C39]' : 'text-slate-700'}`}>{locked && <LockKeyhole size={14} />}{message}</p>}
    </section>
  );
}
