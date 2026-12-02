import { useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, Lock } from 'lucide-react';
import { TOS_SECTIONS, TOS_WORD_COUNT } from '@/data/tosText';
import { useFrustration } from '@/context/FrustrationContext';

interface SpeedLockedToSProps {
  agreed: boolean;
  onAgreedChange: (val: boolean) => void;
}

const MAX_WPM = 700;

export function SpeedLockedToS({ agreed, onAgreedChange }: SpeedLockedToSProps) {
  const { recordStart, incrementTosViolations, tosViolations } = useFrustration();
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const samplesRef = useRef<{ time: number; top: number }[]>([]);

  const [currentWpm, setCurrentWpm] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [violationMsg, setViolationMsg] = useState<string | null>(null);

  const handleScroll = () => {
    const el = scrollBoxRef.current;
    if (!el) return;
    recordStart();

    const now = performance.now();
    const top = el.scrollTop;
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
    setProgressPct(Math.min(100, Math.round((top / maxScroll) * 100)));

    // Rolling 280ms velocity window so single gentle notches stay fair while wheel flicks trigger >700 WPM
    const samples = samplesRef.current;
    samples.push({ time: now, top });
    while (samples.length > 2 && now - samples[0].time > 280) {
      samples.shift();
    }

    if (samples.length >= 2) {
      const oldest = samples[0];
      const dtSec = Math.max(0.18, (now - oldest.time) / 1000);
      const dy = top - oldest.top;

      if (dy > 0) {
        // Calibrated so calm scrolling (~180 px/s, finishing in ~9s) reads ~480 WPM,
        // and rapid wheel flicks / scrollbar drags (>260 px/s) exceed 700 WPM.
        const pxPerSec = dy / dtSec;
        const estimatedWpm = Math.round(pxPerSec * 2.65);
        setCurrentWpm(estimatedWpm);

        if (estimatedWpm > MAX_WPM && !unlocked) {
          el.scrollTop = 0;
          samplesRef.current = [];
          setProgressPct(0);
          setCurrentWpm(estimatedWpm);
          incrementTosViolations();
          setViolationMsg(
            `Slow down! Eye-tracking detected you aren't reading (${estimatedWpm} WPM > ${MAX_WPM} WPM limit).`
          );
          return;
        }
      }
    }

    if (top + el.clientHeight >= el.scrollHeight - 10) {
      setUnlocked(true);
      setViolationMsg(null);
    }
  };

  return (
    <div className="rounded-md border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-gray-900">
          6. Speed-Locked Terms of Service ({TOS_WORD_COUNT.toLocaleString()} words)
        </span>
        <div className="flex items-center gap-2 text-[11px]">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold ${
              currentWpm > MAX_WPM
                ? 'bg-red-100 text-red-700'
                : currentWpm > 500
                ? 'bg-amber-100 text-amber-800'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Eye size={12} /> {currentWpm} / {MAX_WPM} WPM
          </span>
          <span className="font-semibold text-gray-500">Speeding Tickets: {tosViolations}</span>
        </div>
      </div>

      {violationMsg && (
        <div className="mb-2 flex items-center gap-1.5 rounded border border-red-300 bg-red-100 px-3 py-2 text-xs font-bold text-red-800">
          <AlertTriangle size={14} className="shrink-0" />
          <span>{violationMsg}</span>
        </div>
      )}

      <div className="mb-1.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          className={`h-full transition-all duration-100 ${
            unlocked ? 'bg-emerald-500' : 'bg-[#FF9900]'
          }`}
          style={{ width: `${unlocked ? 100 : progressPct}%` }}
        />
      </div>

      <div
        ref={scrollBoxRef}
        onScroll={handleScroll}
        className="h-48 overflow-y-auto rounded border border-gray-300 bg-gray-50 p-3 text-xs leading-relaxed text-gray-700"
      >
        {TOS_SECTIONS.map((sec) => (
          <div key={sec.title} className="mb-3">
            <h4 className="mb-1 font-bold text-gray-900">{sec.title}</h4>
            {sec.paragraphs.map((p, idx) => (
              <p key={idx} className="mb-2">
                {p}
              </p>
            ))}
          </div>
        ))}
        <div className="mt-4 rounded border border-emerald-300 bg-emerald-50 p-2 text-center font-bold text-emerald-800">
          END OF LEGAL DOCUMENT — YOU SURVIVED!
        </div>
      </div>

      <label
        className={`mt-3 flex items-center gap-2.5 rounded border px-3 py-2 text-xs font-semibold ${
          unlocked
            ? 'cursor-pointer border-emerald-300 bg-emerald-50 text-gray-900'
            : 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400'
        }`}
      >
        <input
          type="checkbox"
          disabled={!unlocked}
          checked={agreed}
          onChange={(e) => {
            recordStart();
            onAgreedChange(e.target.checked);
          }}
          className="h-4 w-4 accent-[#FF9900]"
        />
        {unlocked ? (
          <span className="flex items-center gap-1 text-emerald-900">
            <CheckCircle2 size={14} className="text-emerald-600" />I Agree to Surrender My Dignity &amp; Proceed
          </span>
        ) : (
          <span className="flex items-center gap-1">
            <Lock size={13} /> Scroll calmly to the bottom ({progressPct}%) to unlock checkbox
          </span>
        )}
      </label>
    </div>
  );
}
