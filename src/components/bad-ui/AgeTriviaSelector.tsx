import { useState } from 'react';
import { CalendarClock, CheckCircle2, RotateCcw } from 'lucide-react';
import { useFrustration } from '@/context/FrustrationContext';

interface AgeTriviaSelectorProps {
  value: string;
  onChange: (badge: string, estimatedYear: number | null) => void;
}

interface EraEvent { year: number; name: string }

const FIRST_YEAR = 1960;
const LAST_YEAR = 2023; // 64 years: six binary choices always end at one year.
const ROUNDS = 6;

const EVENTS: EraEvent[] = [
  { year: 1960, name: 'the first televised US presidential debate' },
  { year: 1962, name: 'the first Spider-Man comic' },
  { year: 1964, name: 'Beatlemania on Ed Sullivan' },
  { year: 1966, name: 'Star Trek’s first broadcast' },
  { year: 1968, name: '2001: A Space Odyssey' },
  { year: 1969, name: 'the Moon Landing' },
  { year: 1971, name: 'the first commercial microprocessor' },
  { year: 1972, name: 'Pong' },
  { year: 1974, name: 'the Rubik’s Cube' },
  { year: 1977, name: 'the first Star Wars film' },
  { year: 1979, name: 'the Walkman' },
  { year: 1981, name: 'MTV’s launch' },
  { year: 1983, name: 'the NES launch' },
  { year: 1984, name: 'the first Macintosh' },
  { year: 1985, name: 'Super Mario Bros.' },
  { year: 1987, name: 'The Simpsons debut' },
  { year: 1989, name: 'the Game Boy' },
  { year: 1991, name: 'Sonic the Hedgehog' },
  { year: 1993, name: 'Jurassic Park' },
  { year: 1995, name: 'Windows 95' },
  { year: 1996, name: 'Pokémon Red/Blue' },
  { year: 1998, name: 'Google’s launch' },
  { year: 2000, name: 'the PS2 launch' },
  { year: 2001, name: 'Wikipedia’s launch' },
  { year: 2003, name: 'MySpace' },
  { year: 2004, name: 'Facebook’s launch' },
  { year: 2005, name: 'YouTube’s launch' },
  { year: 2007, name: 'the first iPhone' },
  { year: 2009, name: 'Minecraft’s first release' },
  { year: 2011, name: 'Skyrim' },
  { year: 2013, name: 'GTA V' },
  { year: 2015, name: 'the first Apple Watch' },
  { year: 2016, name: 'Pokémon GO' },
  { year: 2018, name: 'the Fortnite dance era' },
  { year: 2020, name: 'COVID lockdowns' },
  { year: 2021, name: 'the Wordle craze' },
  { year: 2022, name: 'the AI chatbot boom' },
  { year: 2023, name: 'Barbenheimer summer' },
];

function nearbyEvent(minYear: number, maxYear: number, excludedYear?: number): EraEvent {
  const target = (minYear + maxYear) / 2;
  return EVENTS.filter((event) => event.year !== excludedYear)
    .reduce((best, event) => Math.abs(event.year - target) < Math.abs(best.year - target) ? event : best);
}

function demographicBadge(year: number): string {
  if (year < 1965) return `Analog Original Prime (Est. ${year})`;
  if (year < 1981) return `Gen-X Dial-Up Escape Artist (Est. ${year})`;
  if (year < 1997) return `Millennial Back-Pain Subscriber (Est. ${year})`;
  if (year < 2013) return `Gen-Z Algorithm Survivor (Est. ${year})`;
  return `Screen-Time Royalty (Est. ${year})`;
}

export function AgeTriviaSelector({ value, onChange }: AgeTriviaSelectorProps) {
  const { recordStart, setAgeVerification } = useFrustration();
  const [range, setRange] = useState<[number, number]>([FIRST_YEAR, LAST_YEAR]);
  const [round, setRound] = useState(1);
  const [history, setHistory] = useState<string[]>([]);
  const [minYear, maxYear] = range;
  const midYear = Math.floor((minYear + maxYear) / 2);
  const leftRange: [number, number] = [minYear, midYear];
  const rightRange: [number, number] = [midYear + 1, maxYear];
  const leftEvent = nearbyEvent(...leftRange);
  const rightEvent = nearbyEvent(...rightRange, leftEvent.year);

  const choose = (nextRange: [number, number], event: EraEvent) => {
    recordStart();
    setHistory((previous) => [...previous, `${nextRange[0]}–${nextRange[1]} (${event.name})`]);
    setRange(nextRange);
    if (round === ROUNDS) {
      const badge = demographicBadge(nextRange[0]);
      setAgeVerification(badge, nextRange[0]);
      onChange(badge, nextRange[0]);
    }
    else setRound((previous) => previous + 1);
  };

  const resetTrivia = () => {
    setRange([FIRST_YEAR, LAST_YEAR]);
    setRound(1);
    setHistory([]);
    setAgeVerification('', null);
    onChange('', null);
  };

  return (
    <section className="rounded-md border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-gray-900">5. Age Verification (6-Round Historical Binary Search)</h2>
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${value ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-700'}`}>
          {value ? <><CheckCircle2 size={12} /> Year Assigned</> : <><CalendarClock size={12} /> Round {round} of {ROUNDS}</>}
        </span>
      </div>
      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-[#FF9900] transition-all" style={{ width: `${(history.length / ROUNDS) * 100}%` }} /></div>
      {value ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-emerald-300 bg-emerald-50 p-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">Official Scamazon Demographic Classification</p>
            <p className="text-base font-extrabold text-gray-900">{value}</p>
            <p className="mt-0.5 text-[11px] text-gray-600">Estimated birth year: <strong>{minYear}</strong> • Six rounds complete</p>
            <p className="mt-1 text-[10px] text-gray-500">Path: {history.join(' → ')}</p>
          </div>
          <button type="button" onClick={resetTrivia} className="inline-flex items-center gap-1 rounded border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-100"><RotateCcw size={12} /> Re-verify</button>
        </div>
      ) : (
        <div className="rounded border border-gray-200 bg-gray-50 p-3">
          <p className="text-xs font-bold text-gray-900">Round {round} of {ROUNDS}: Which half contains your birth year?</p>
          <p className="mt-1 text-[11px] text-gray-600">Current estimate: <strong>{minYear}–{maxYear}</strong> • Split at {midYear}/{midYear + 1}. The events are deliberately distracting hints.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {[
              { nextRange: leftRange, event: leftEvent },
              { nextRange: rightRange, event: rightEvent },
            ].map(({ nextRange, event }) => (
              <button key={nextRange[0]} type="button" onClick={() => choose(nextRange, event)} className="rounded border-2 border-gray-300 bg-white px-3 py-3 text-left transition-all hover:border-[#FF9900] hover:bg-amber-50 active:scale-[0.98]">
                <span className="block text-xs font-extrabold text-gray-900">{nextRange[0]}–{nextRange[1]}</span>
                <span className="mt-1 block text-[11px] text-gray-600">Near {event.name} ({event.year})</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
