import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, ShieldAlert, XCircle } from 'lucide-react';
import { useFrustration } from '@/context/FrustrationContext';

interface MovingGoalpostsPasswordProps {
  value: string;
  onChange: (val: string) => void;
  onValidChange: (valid: boolean) => void;
}

const ENDANGERED_ANIMALS = [
  'panda',
  'tiger',
  'rhino',
  'axolotl',
  'orangutan',
  'snowleopard',
  'snow leopard',
  'cheetah',
  'gorilla',
  'koala',
  'elephant',
  'whale',
  'lemur',
  'pangolin',
  'vaquita',
  'saola',
  'jaguar',
  'leopard',
  'manatee',
  'condor',
];

const HEX_COLOR_REGEX = /#([0-9a-fA-F]{6})(?![0-9a-fA-F])|#([0-9a-fA-F]{6})/;

function extractHexColor(val: string): string | null {
  const match = val.match(HEX_COLOR_REGEX);
  return match ? `#${match[1] ?? match[2]}` : null;
}

function hasValidChessMove(val: string): boolean {
  if (/checkmate/i.test(val)) return true;

  // Strip matched hex color so lowercase hex fragments like #f102a3 don't masquerade as a3/f1
  const stripped = val.replace(/#[0-9a-fA-F]{6}/g, ' ');

  // Castling (O-O or O-O-O)
  if (/O-O(-O)?/.test(stripped)) return true;

  // Piece move: Nf3, Bb5, Qxd5, Rxe4+, Nbd2, etc.
  if (/[KQRBN][a-h]?[1-8]?x?[a-h][1-8](=[QRBN])?[+#]?/.test(stripped)) return true;

  // Pawn capture or push: exd5, e4, d4+, e8=Q#
  if (/(?:^|[^a-zA-Z])([a-h]x)?[a-h][1-8](=[QRBN])?[+#]?(?![0-9])/.test(stripped)) return true;

  return false;
}

function findRepeatedCharPair(val: string): string | null {
  const match = val.match(/(.)\1/);
  return match ? match[0] : null;
}

export function MovingGoalpostsPassword({
  value,
  onChange,
  onValidChange,
}: MovingGoalpostsPasswordProps) {
  const { recordStart } = useFrustration();
  const [showPassword, setShowPassword] = useState(true);
  const [unlockedStep, setUnlockedStep] = useState(1);

  const analysis = useMemo(() => {
    const rule1 = value.length >= 8;
    const rule2 = /[A-Z]/.test(value) && /[!@#$%^&*]/.test(value);
    const hexColor = extractHexColor(value);
    const rule3 = hexColor !== null;

    const lower = value.toLowerCase();
    const matchedAnimal = ENDANGERED_ANIMALS.find((animal) => lower.includes(animal)) ?? null;
    const rule4 = matchedAnimal !== null;

    const rule5 = hasValidChessMove(value);
    const repeatedPair = findRepeatedCharPair(value);
    const rule6 = value.length > 0 && repeatedPair === null;

    const statuses = [rule1, rule2, rule3, rule4, rule5, rule6];
    const allValid = statuses.every(Boolean);

    return {
      rule1,
      rule2,
      rule3,
      rule4,
      rule5,
      rule6,
      hexColor,
      matchedAnimal,
      repeatedPair,
      statuses,
      allValid,
    };
  }, [value]);

  useEffect(() => {
    // Only reveal Rule N+1 once Rules 1..N are all currently satisfied
    let nextStep = unlockedStep;
    while (nextStep < 6 && analysis.statuses.slice(0, nextStep).every(Boolean)) {
      nextStep += 1;
    }
    if (nextStep !== unlockedStep) {
      setUnlockedStep(nextStep);
    }
  }, [analysis.statuses, unlockedStep]);

  useEffect(() => {
    onValidChange(analysis.allValid);
  }, [analysis.allValid, onValidChange]);

  const rules = [
    {
      id: 1,
      passed: analysis.rule1,
      label: 'Rule 1: Must be at least 8 characters long.',
    },
    {
      id: 2,
      passed: analysis.rule2,
      label: 'Rule 2: Must include at least one uppercase letter AND one special symbol (!@#$%^&*).',
    },
    {
      id: 3,
      passed: analysis.rule3,
      label: 'Rule 3: Must contain a valid 6-digit hex color code (e.g., #FF0000 or #123ABC).',
    },
    {
      id: 4,
      passed: analysis.rule4,
      label:
        'Rule 4: Must include an endangered animal (e.g., "panda", "tiger", "rhino", "axolotl", "orangutan", "snowleopard").',
    },
    {
      id: 5,
      passed: analysis.rule5,
      label:
        'Rule 5: Must contain a valid chess move in algebraic notation (e.g., "Nf3", "e4", "O-O", "Qxd5") OR "checkmate".',
    },
    {
      id: 6,
      passed: analysis.rule6,
      label:
        'Rule 6: Must NOT contain any repeated consecutive characters (e.g., "aa" or "11" is forbidden — change #FF0000 to e.g. #F102A3!).',
    },
  ];

  return (
    <div className="rounded-md border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-2">
        <label htmlFor="scam-password" className="text-sm font-bold text-gray-900">
          3. Moving-Goalposts Password
        </label>
        {analysis.allValid ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
            <CheckCircle2 size={12} /> All 6 Rules Satisfied
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
            <ShieldAlert size={12} /> Stage {unlockedStep}/6
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <input
            id="scam-password"
            type={showPassword ? 'text' : 'password'}
            value={value}
            onChange={(e) => {
              recordStart();
              onChange(e.target.value);
            }}
            placeholder="e.g. #F102A3_panda_Nf3"
            className={`w-full rounded border-2 py-2 pl-3 pr-10 font-mono text-sm outline-none ${
              analysis.allValid
                ? 'border-emerald-500 bg-emerald-50/40'
                : 'border-gray-300 bg-gray-50 focus:border-[#FF9900]'
            }`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label="Toggle password visibility"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        {/* Live Mini Color Swatch */}
        <div
          title={
            analysis.hexColor
              ? `Detected hex color: ${analysis.hexColor}`
              : 'No hex color detected yet'
          }
          className="flex shrink-0 items-center gap-1.5 rounded border border-gray-300 bg-gray-50 px-2 py-1.5"
        >
          <span
            className="h-6 w-6 rounded-sm border border-gray-400 shadow-inner transition-colors"
            style={{ backgroundColor: analysis.hexColor ?? '#E5E7EB' }}
          />
          <span className="hidden font-mono text-[11px] font-bold text-gray-700 sm:inline">
            {analysis.hexColor ?? '#??????'}
          </span>
        </div>
      </div>

      <ul className="mt-3 space-y-1.5">
        {rules.slice(0, unlockedStep).map((rule) => (
          <li
            key={rule.id}
            className={`flex items-start gap-2 rounded px-2.5 py-1.5 text-xs ${
              rule.passed
                ? 'bg-emerald-50 text-emerald-800'
                : 'border border-red-200 bg-red-50 font-medium text-red-800'
            }`}
          >
            {rule.passed ? (
              <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" />
            ) : (
              <XCircle size={14} className="mt-0.5 shrink-0 text-red-600" />
            )}
            <div>
              <span>{rule.label}</span>
              {rule.id === 3 && analysis.hexColor && (
                <span className="ml-1.5 inline-flex items-center gap-1 rounded bg-white/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-gray-800">
                  Swatch: {analysis.hexColor}
                </span>
              )}
              {rule.id === 4 && analysis.matchedAnimal && (
                <span className="ml-1.5 rounded bg-white/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-900">
                  Saved: {analysis.matchedAnimal}
                </span>
              )}
              {rule.id === 6 && analysis.repeatedPair && (
                <div className="mt-0.5 font-mono text-[11px] font-bold text-red-700">
                  Forbidden consecutive duplicate found: &ldquo;{analysis.repeatedPair}&rdquo;
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
