import { useEffect, useState } from 'react';
import { ShieldCheck, Sparkles, Timer } from 'lucide-react';
import { useFrustration } from '@/context/FrustrationContext';
import { DomainGravityEmail } from '@/components/bad-ui/DomainGravityEmail';
import { RotaryPhoneInput } from '@/components/bad-ui/RotaryPhoneInput';
import { MovingGoalpostsPassword } from '@/components/bad-ui/MovingGoalpostsPassword';
import { ShuffledConfirmPassword } from '@/components/bad-ui/ShuffledConfirmPassword';
import { AgeTriviaSelector } from '@/components/bad-ui/AgeTriviaSelector';
import { SpeedLockedToS } from '@/components/bad-ui/SpeedLockedToS';
import { ShySubmitButton } from '@/components/bad-ui/ShySubmitButton';
import { PlinkoGenderSelector } from '@/components/bad-ui/PlinkoGenderSelector';
import type { GenderChoice } from '@/types';

export function LoginPage() {
  const {
    startTime,
    totalFrustrationEvents,
    completeLogin,
    skipToStorefrontDemo,
  } = useFrustration();

  const [email, setEmail] = useState('');
  const [emailTiltAngle, setEmailTiltAngle] = useState(0);
  const [emailValid, setEmailValid] = useState(false);

  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneValid, setPhoneValid] = useState(false);

  const [password, setPassword] = useState('');
  const [passwordValid, setPasswordValid] = useState(false);

  const [confirmValid, setConfirmValid] = useState(false);

  const [ageBracket, setAgeBracket] = useState('');
  const [estimatedBirthYear, setEstimatedBirthYear] = useState<number | null>(null);
  const [gender, setGender] = useState<GenderChoice>('');
  const [tosAgreed, setTosAgreed] = useState(false);

  const [liveSeconds, setLiveSeconds] = useState(0);

  useEffect(() => {
    if (!startTime) {
      setLiveSeconds(0);
      return;
    }
    const tick = () => setLiveSeconds(Math.max(0, Math.floor((Date.now() - startTime) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startTime]);

  const missingItems: string[] = [];
  if (!emailValid) missingItems.push('Email & Leveling');
  if (!phoneValid) missingItems.push('10-digit Rotary Phone');
  if (!passwordValid) missingItems.push('Password Rules');
  if (!confirmValid) missingItems.push('Confirm Password');
  if (!ageBracket) missingItems.push('Age Trivia');
  if (!gender) missingItems.push('Gender Plinko');
  if (!tosAgreed) missingItems.push('Terms of Service');

  const allValid = missingItems.length === 0;

  const handleLoginSubmit = () => {
    completeLogin({
      userEmail: email.trim(),
      emailTiltAngle,
      assignedAgeBracket: ageBracket,
      estimatedBirthYear,
      assignedGender: gender,
      phoneNumber,
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-16 font-sans text-gray-900">
      {/* Top corporate deception banner */}
      <div className="bg-[#131A22] px-4 py-1.5 text-center text-[11px] italic text-gray-300">
        Scamazon Prime VIP Gate — Security through mild psychological friction.
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#232F3E] text-white shadow-md">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-extrabold tracking-tight text-white">
              Scam<span className="text-[#FF9900]">azon</span>
              <span className="align-super text-[10px] font-normal">.in</span>
            </span>
            <span className="rounded bg-[#37475A] px-2 py-0.5 text-[11px] font-bold text-[#FF9900]">
              PRIME VIP GATE
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1 rounded bg-[#131A22] px-2.5 py-1 text-gray-200">
              <Timer size={13} className="text-[#FF9900]" />
              <span>Elapsed: {liveSeconds}s</span>
            </div>
            <div className="rounded bg-[#CC0C39] px-2.5 py-1 font-bold text-white">
              Suffering Score: {totalFrustrationEvents}
            </div>
          </div>
        </div>
      </header>

      {/* Main Sign-Up Card */}
      <main className="mx-auto mt-6 max-w-3xl px-4">
        <div className="rounded-sm border border-gray-300 bg-white p-5 shadow-md sm:p-7">
          <div className="mb-5 border-b border-gray-200 pb-4">
            <div className="inline-flex items-center gap-1.5 rounded-sm bg-[#232F3E] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FF9900]">
              <Sparkles size={12} /> Mandatory Onboarding Verification
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
              Scamazon Prime VIP Sign-Up &amp; Login
            </h1>
            <p className="mt-1 text-xs text-gray-600 sm:text-sm">
              Complete all 7 ultra-secure human verification challenges to unlock Earth&apos;s Least Customer-Centric
              Storefront.
            </p>
          </div>

          <div className="space-y-4">
            <DomainGravityEmail
              value={email}
              onChange={setEmail}
              tiltAngle={emailTiltAngle}
              onTiltChange={setEmailTiltAngle}
              onValidChange={setEmailValid}
            />

            <RotaryPhoneInput
              value={phoneNumber}
              onChange={setPhoneNumber}
              onValidChange={setPhoneValid}
            />

            <MovingGoalpostsPassword
              value={password}
              onChange={(next) => { setPassword(next); setConfirmValid(false); }}
              onValidChange={setPasswordValid}
            />

            <ShuffledConfirmPassword
              password={password}
              passwordValid={passwordValid}
              onValidChange={setConfirmValid}
            />

            <AgeTriviaSelector value={ageBracket} onChange={(badge, year) => { setAgeBracket(badge); setEstimatedBirthYear(year); }} />

            <PlinkoGenderSelector value={gender} onChange={setGender} />

            <SpeedLockedToS agreed={tosAgreed} onAgreedChange={setTosAgreed} />

            <div className="pt-2">
              <ShySubmitButton
                allValid={allValid}
                missingItems={missingItems}
                onSubmitSuccess={handleLoginSubmit}
              />
            </div>
          </div>

          <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-gray-200 pt-4 text-[11px] text-gray-500">
            <ShieldCheck size={14} className="text-[#007185]" />
            <span>
              Protected by Scamazon Anti-Convenience™. All frustration metrics are recorded for your Receipt of Shame.
            </span>
          </div>
        </div>
      </main>

      {/* Subtle Demo Dev Bypass */}
      <button
        type="button"
        onClick={skipToStorefrontDemo}
        className="fixed bottom-3 right-3 z-40 rounded border border-gray-300 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-gray-500 shadow-sm backdrop-blur transition-colors hover:border-[#232F3E] hover:bg-white hover:text-gray-900"
      >
        Skip to Storefront (Demo Dev)
      </button>
    </div>
  );
}
