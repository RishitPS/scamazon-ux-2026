import { useState } from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import { useFrustration } from '@/context/FrustrationContext';

interface ShySubmitButtonProps {
  allValid: boolean;
  missingItems: string[];
  onSubmitSuccess: () => void;
}

const DODGE_POSITIONS = [
  { x: -115, y: -18 },
  { x: 115, y: 18 },
  { x: -100, y: 20 },
  { x: 105, y: -20 },
];

const DODGE_TAUNTS = [
  'Too slow! Catch me if you want Prime VIP.',
  'Missed again! Nice hand-eye coordination.',
  'Almost! Corporate is enjoying this.',
  'One last dodge for the analytics team...',
];

export function ShySubmitButton({
  allValid,
  missingItems,
  onSubmitSuccess,
}: ShySubmitButtonProps) {
  const { incrementShyButtonDodges } = useFrustration();
  const [dodges, setDodges] = useState(0);
  const [isTired, setIsTired] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const triggerDodge = () => {
    if (!allValid || isTired) return;
    if (dodges < 4) {
      const nextDodge = dodges + 1;
      setDodges(nextDodge);
      incrementShyButtonDodges();
      setOffset(DODGE_POSITIONS[nextDodge - 1]);
      return;
    }
    // Attempt 5: gets tired and settles back so the user can click it
    setIsTired(true);
    setOffset({ x: 0, y: 0 });
  };

  const handleClick = () => {
    if (!allValid) return;
    if (!isTired) {
      triggerDodge();
      return;
    }
    onSubmitSuccess();
  };

  return (
    <div className="space-y-2">
      {!allValid && missingItems.length > 0 && (
        <div className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <span className="font-bold">Still locked:</span> {missingItems.join(' • ')}
        </div>
      )}

      <div className="relative flex h-24 w-full items-center justify-center overflow-hidden rounded-md border border-dashed border-gray-300 bg-gray-100">
        <button
          type="button"
          disabled={!allValid}
          onMouseEnter={triggerDodge}
          onClick={handleClick}
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px)`,
          }}
          className={`inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-extrabold shadow-md transition-transform duration-150 ${
            !allValid
              ? 'cursor-not-allowed bg-gray-300 text-gray-500 shadow-none'
              : isTired
              ? 'cursor-pointer bg-emerald-500 text-white hover:bg-emerald-600'
              : 'cursor-pointer bg-[#FFD814] text-gray-900 hover:bg-[#F7CA00]'
          }`}
        >
          {!allValid ? (
            <>
              <Lock size={15} /> Complete All 6 Challenges
            </>
          ) : isTired ? (
            <>
              😮‍💨 Okay fine, I&apos;m exhausted — Enter Storefront <ArrowRight size={15} />
            </>
          ) : (
            <>
              Enter Scamazon Prime VIP <ArrowRight size={15} />
            </>
          )}
        </button>
      </div>

      {allValid && (
        <p className="text-center text-xs font-semibold text-gray-600">
          {isTired
            ? 'The Submit button is too tired to run away. Click now!'
            : dodges > 0
            ? `${DODGE_TAUNTS[dodges - 1]} (Dodges: ${dodges}/4)`
            : 'Ready to submit! Hover over the button to continue...'}
        </p>
      )}
    </div>
  );
}
