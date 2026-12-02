import { useEffect, useState } from 'react';
import { AlertOctagon, CheckCircle2, Delete, Keyboard, Lock } from 'lucide-react';
import { useFrustration } from '@/context/FrustrationContext';

interface ShuffledConfirmPasswordProps {
  password: string;
  passwordValid: boolean;
  value: string;
  onChange: (val: string) => void;
  onValidChange: (valid: boolean) => void;
}

const BASE_KEYS = [
  '1', '2', '3', '4', '5', '6', '7', '8', '9', '0',
  'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p',
  'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l',
  'z', 'x', 'c', 'v', 'b', 'n', 'm',
  '!', '@', '#', '$', '%', '^', '&', '*', '_', '-', '.', ' ',
  'BACKSPACE',
];

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ShuffledConfirmPassword({
  password,
  passwordValid,
  value,
  onChange,
  onValidChange,
}: ShuffledConfirmPasswordProps) {
  const { recordStart, incrementKeyboardMisclicks, keyboardMisclicks } = useFrustration();
  const [keys, setKeys] = useState<string[]>(() => shuffleArray(BASE_KEYS));
  const [uppercase, setUppercase] = useState(true);
  const [eyeAlert, setEyeAlert] = useState<string | null>(null);
  const [unlockedEdit, setUnlockedEdit] = useState(false);

  const isMatch = passwordValid && value.length > 0 && value === password;

  useEffect(() => {
    if (isMatch) setUnlockedEdit(false);
  }, [isMatch]);

  useEffect(() => {
    onValidChange(isMatch);
  }, [isMatch, onValidChange]);

  const handleVirtualKey = (key: string) => {
    recordStart();
    setEyeAlert(null);

    if (key === 'BACKSPACE') {
      onChange(value.slice(0, -1));
      setKeys(shuffleArray(BASE_KEYS));
      return;
    }

    const char = uppercase && /^[a-z]$/.test(key) ? key.toUpperCase() : key;
    const nextValue = value + char;
    onChange(nextValue);
    setKeys(shuffleArray(BASE_KEYS));

    if (!password || !password.startsWith(nextValue)) {
      incrementKeyboardMisclicks();
      setEyeAlert('Wrong key! Use the shuffled Backspace key to fix it.');
    }
  };

  const handleMouseLeave = () => {
    // Only wipe if the user has started typing and has not completed a valid match yet
    if (value.length > 0 && (!isMatch || unlockedEdit)) {
      onChange('');
      incrementKeyboardMisclicks();
      setEyeAlert('Security Alert: Eye contact lost! Confirm password wiped.');
      setKeys(shuffleArray(BASE_KEYS));
    }
  };

  return (
    <div
      onMouseLeave={handleMouseLeave}
      className={`rounded-md border-2 bg-white p-4 shadow-sm transition-colors ${
        eyeAlert ? 'animate-shake border-[#CC0C39] bg-red-50/30' : 'border-gray-200'
      }`}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <label htmlFor="scam-confirm-password" className="text-sm font-bold text-gray-900">
          4. Confirm Password (Anti-Muscle-Memory Keypad)
        </label>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-gray-500">
            Misclicks/Wipes: {keyboardMisclicks}
          </span>
          {isMatch ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
              <CheckCircle2 size={12} /> Confirmed
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-700">
              <Keyboard size={12} /> Virtual Only
            </span>
          )}
        </div>
      </div>

      <input
        id="scam-confirm-password"
        type="text"
        readOnly
        value={value}
        onKeyDown={(e) => {
          e.preventDefault();
          recordStart();
          incrementKeyboardMisclicks();
          setEyeAlert('Physical keyboard blocked! Use the shuffled keys below.');
        }}
        onPaste={(e) => {
          e.preventDefault();
          recordStart();
          incrementKeyboardMisclicks();
          setEyeAlert('Paste blocked! Nice try, copy-cat.');
        }}
        placeholder="Click keys below without leaving this box..."
        className={`w-full rounded border-2 px-3 py-2 font-mono text-sm outline-none ${
          isMatch
            ? 'border-emerald-500 bg-emerald-50 font-bold text-emerald-900'
            : value && password.startsWith(value)
            ? 'border-[#FF9900] bg-amber-50/40'
            : value
            ? 'border-red-500 bg-red-50'
            : 'border-gray-300 bg-gray-100'
        }`}
      />

      {eyeAlert && (
        <div className="mt-2 flex items-center gap-1.5 rounded border border-red-300 bg-red-100 px-2.5 py-1.5 text-xs font-bold text-red-800">
          <AlertOctagon size={14} className="shrink-0" />
          <span>{eyeAlert}</span>
        </div>
      )}

      {isMatch && !unlockedEdit ? (
        <div className="mt-3 flex items-center justify-between rounded border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
          <span className="flex items-center gap-1.5 font-semibold">
            <Lock size={14} /> Password confirmed & locked! It is now safe to move your cursor outside this box.
          </span>
          <button
            type="button"
            onClick={() => setUnlockedEdit(true)}
            className="text-xs font-bold text-[#007185] underline"
          >
            Re-enter
          </button>
        </div>
      ) : (
        <div className="mt-3 rounded border border-gray-200 bg-gray-50 p-2.5">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => setUppercase((u) => !u)}
              className={`rounded px-2.5 py-1 font-bold transition-colors ${
                uppercase
                  ? 'bg-[#232F3E] text-[#FF9900]'
                  : 'border border-gray-300 bg-white text-gray-700'
              }`}
            >
              Shift: {uppercase ? 'UPPERCASE (A–Z)' : 'lowercase (a–z)'}
            </button>
            <span className="text-[11px] font-medium text-red-700">
              ⚠ Keys shuffle after every click! Do NOT move mouse outside this box!
            </span>
          </div>

          <div className="grid grid-cols-9 gap-1 sm:grid-cols-11">
            {keys.map((k) => {
              const display =
                k === 'BACKSPACE'
                  ? '⌫'
                  : k === ' '
                  ? '␣'
                  : uppercase && /^[a-z]$/.test(k)
                  ? k.toUpperCase()
                  : k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleVirtualKey(k)}
                  title={k === 'BACKSPACE' ? 'Backspace' : k === ' ' ? 'Space' : display}
                  className={`flex h-8 items-center justify-center rounded border text-xs font-bold shadow-sm transition-transform active:scale-95 ${
                    k === 'BACKSPACE'
                      ? 'border-red-300 bg-red-100 text-red-800 hover:bg-red-200'
                      : 'border-gray-300 bg-white text-gray-900 hover:border-[#FF9900] hover:bg-amber-50'
                  }`}
                >
                  {k === 'BACKSPACE' ? <Delete size={13} /> : display}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
