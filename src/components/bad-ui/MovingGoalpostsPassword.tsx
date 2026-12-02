import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, ShieldAlert, XCircle } from 'lucide-react';
import { useFrustration } from '@/context/FrustrationContext';

interface MovingGoalpostsPasswordProps {
  value: string;
  onChange: (val: string) => void;
  onValidChange: (valid: boolean) => void;
}

const ROMAN_MAP: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
  D: 500,
  M: 1000,
};

const STRICT_ROMAN_REGEX = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;

function parseRomanToken(token: string): number | null {
  if (!token || !STRICT_ROMAN_REGEX.test(token)) return null;
  let total = 0;
  for (let i = 0; i < token.length; i++) {
    const curr = ROMAN_MAP[token[i]];
    const next = i + 1 < token.length ? ROMAN_MAP[token[i + 1]] : 0;
    if (curr < next) {
      total -= curr;
    } else {
      total += curr;
    }
  }
  return total > 0 ? total : null;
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
    const rawTokens = value.match(/[IVXLCDM]+/g) ?? [];
    const parsedTokens = rawTokens.map((token) => ({
      token,
      val: parseRomanToken(token),
    }));
    const rule2 = rawTokens.length > 0;
    const allTokensValid = parsedTokens.length > 0 && parsedTokens.every((t) => t.val !== null);
    const product = parsedTokens.reduce((acc, t) => (t.val !== null ? acc * t.val : acc), 1);
    const rule3 = rule2 && allTokensValid && product === 35;
    const rule4 = value.includes('2026');

    return {
      rule1,
      rule2,
      rule3,
      rule4,
      parsedTokens,
      allTokensValid,
      product,
      allValid: rule1 && rule2 && rule3 && rule4,
    };
  }, [value]);

  useEffect(() => {
    if (analysis.rule1 && unlockedStep < 2) setUnlockedStep(2);
    if (analysis.rule1 && analysis.rule2 && unlockedStep < 3) setUnlockedStep(3);
    if (analysis.rule1 && analysis.rule2 && analysis.rule3 && unlockedStep < 4) setUnlockedStep(4);
  }, [analysis, unlockedStep]);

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
      label: 'Rule 2: Must contain at least one uppercase Roman numeral (I, V, X, L, C, D, M).',
    },
    {
      id: 3,
      passed: analysis.rule3,
      label: 'Rule 3: All uppercase Roman numerals in your password must multiply to 35 (e.g., V and VII).',
    },
    {
      id: 4,
      passed: analysis.rule4,
      label: 'Rule 4: Must include the current year 2026.',
    },
  ];

  return (
    <div className="rounded-md border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <label htmlFor="scam-password" className="text-sm font-bold text-gray-900">
          3. Moving-Goalposts Password
        </label>
        {analysis.allValid ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
            <CheckCircle2 size={12} /> All 4 Rules Satisfied
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
            <ShieldAlert size={12} /> Stage {unlockedStep}/4
          </span>
        )}
      </div>

      <div className="relative">
        <input
          id="scam-password"
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={(e) => {
            recordStart();
            onChange(e.target.value);
          }}
          placeholder="e.g. V_VII_2026"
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
              {rule.id === 3 && analysis.parsedTokens.length > 0 && (
                <div className="mt-0.5 font-mono text-[11px] text-gray-700">
                  Detected:{' '}
                  {analysis.parsedTokens
                    .map((t) => `${t.token}(${t.val ?? 'invalid'})`)
                    .join(' × ')}{' '}
                  = <strong>{analysis.allTokensValid ? analysis.product : 'Invalid'}</strong>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
