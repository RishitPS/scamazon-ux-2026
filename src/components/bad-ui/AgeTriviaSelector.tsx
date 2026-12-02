import { useState } from 'react';
import { CalendarClock, CheckCircle2, RotateCcw } from 'lucide-react';
import { useFrustration } from '@/context/FrustrationContext';

interface AgeTriviaSelectorProps {
  value: string;
  onChange: (bracket: string) => void;
}

interface TriviaNode {
  question: string;
  left: { label: string; sub: string; next?: string; result?: string };
  right: { label: string; sub: string; next?: string; result?: string };
}

const TRIVIA_TREE: Record<string, TriviaNode> = {
  root: {
    question: 'Round 1/3: Were you born closer to the First Moon Landing (1969) or Google’s Launch (1998)?',
    left: { label: 'Moon Landing (1969)', sub: 'Before 1984', next: 'pre1984' },
    right: { label: 'Launch of Google (1998)', sub: '1984 or later', next: 'post1984' },
  },
  pre1984: {
    question: 'Round 2/3: Closer to Woodstock (1969) or The First Macintosh (1984)?',
    left: { label: 'Woodstock (1969)', sub: '1948–1976', next: 'woodstock' },
    right: { label: 'First Macintosh (1984)', sub: '1977–1983', next: 'macintosh' },
  },
  post1984: {
    question: 'Round 2/3: Closer to Windows 95 (1995) or The First iPhone (2007)?',
    left: { label: 'Windows 95 (1995)', sub: '1984–2000', next: 'win95' },
    right: { label: 'First iPhone (2007)', sub: '2001–2018', next: 'iphone' },
  },
  woodstock: {
    question: 'Round 3/3: Closer to Color TV Broadcasts (1954) or The Beatles on Ed Sullivan (1964)?',
    left: {
      label: 'Color TV (1954)',
      sub: '1948–1958',
      result: 'Boomer Prime Candidate (1948–1958)',
    },
    right: {
      label: 'Beatles on TV (1964)',
      sub: '1959–1968',
      result: 'Late Boomer Legend (1959–1968)',
    },
  },
  macintosh: {
    question: 'Round 3/3: Closer to Peak Disco (1977) or MTV’s Launch (1981)?',
    left: {
      label: 'Peak Disco (1977)',
      sub: '1969–1978',
      result: 'Gen-X Analog Survivor (1969–1978)',
    },
    right: {
      label: 'MTV Launch (1981)',
      sub: '1979–1983',
      result: 'Xennial Oregon Trail Veteran (1979–1983)',
    },
  },
  win95: {
    question: 'Round 3/3: Closer to Fall of the Berlin Wall (1989) or Dial-Up Boom (1996)?',
    left: {
      label: 'Berlin Wall (1989)',
      sub: '1984–1991',
      result: 'Elder Millennial — Back Pain Tier (1984–1991)',
    },
    right: {
      label: 'Dial-Up Internet (1996)',
      sub: '1992–2000',
      result: 'Vintage Millennial (1992–2000)',
    },
  },
  iphone: {
    question: 'Round 3/3: Closer to the First iPhone (2007) or GTA V (2013)?',
    left: {
      label: 'First iPhone (2007)',
      sub: '2001–2009',
      result: 'Gen-Z Digital Native (2001–2009)',
    },
    right: {
      label: 'GTA V (2013)',
      sub: '2010–2018',
      result: 'iPad Kid Prime (2010–2018)',
    },
  },
};

export function AgeTriviaSelector({ value, onChange }: AgeTriviaSelectorProps) {
  const { recordStart } = useFrustration();
  const [nodeKey, setNodeKey] = useState<string>('root');
  const [history, setHistory] = useState<string[]>([]);

  const currentNode = TRIVIA_TREE[nodeKey];

  const handleChoice = (choice: TriviaNode['left']) => {
    recordStart();
    setHistory((h) => [...h, choice.label]);
    if (choice.result) {
      onChange(choice.result);
    } else if (choice.next) {
      setNodeKey(choice.next);
    }
  };

  const resetTrivia = () => {
    setNodeKey('root');
    setHistory([]);
    onChange('');
  };

  return (
    <div className="rounded-md border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-gray-900">
          5. Age Verification (3-Round Historical Binary Search)
        </span>
        {value ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
            <CheckCircle2 size={12} /> Bracket Assigned
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-700">
            <CalendarClock size={12} /> Round {history.length + 1} of 3
          </span>
        )}
      </div>

      {value ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-emerald-300 bg-emerald-50 p-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
              Official Scamazon Demographic Classification
            </p>
            <p className="text-base font-extrabold text-gray-900">{value}</p>
            <p className="mt-0.5 text-[11px] text-gray-600">Path: {history.join(' → ')}</p>
          </div>
          <button
            type="button"
            onClick={resetTrivia}
            className="inline-flex items-center gap-1 rounded border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-100"
          >
            <RotateCcw size={12} /> Re-verify
          </button>
        </div>
      ) : (
        <div className="rounded border border-gray-200 bg-gray-50 p-3">
          <p className="mb-3 text-xs font-bold text-gray-900">{currentNode.question}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {[currentNode.left, currentNode.right].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => handleChoice(opt)}
                className="rounded border-2 border-gray-300 bg-white px-3 py-2.5 text-left transition-all hover:border-[#FF9900] hover:bg-amber-50 active:scale-[0.98]"
              >
                <div className="text-xs font-bold text-gray-900">{opt.label}</div>
                <div className="text-[11px] text-gray-500">Narrows window: {opt.sub}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
