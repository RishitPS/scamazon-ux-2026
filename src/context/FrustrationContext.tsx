import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { FrustrationState, GenderChoice } from '@/types';

const STORAGE_KEY = 'scamazon_frustration_v1';

const defaultState: FrustrationState = {
  isAuthenticated: false,
  startTime: null,
  endTime: null,
  mazeAttempts: 0,
  rotarySlips: 0,
  keyboardMisclicks: 0,
  passwordTugFailures: 0,
  tosViolations: 0,
  shyButtonDodges: 0,
  plinkoDrops: 0,
  fanNudges: 0,
  warrantyDeclineAttempts: 0,
  couponAttempts: 0,
  productViewCounts: {},
  couponScamTriggered: false,
  userEmail: '',
  emailTiltAngle: 0,
  assignedAgeBracket: '',
  estimatedBirthYear: null,
  assignedGender: '',
  phoneNumber: '',
};

interface LoginPayload {
  userEmail: string;
  emailTiltAngle: number;
  assignedAgeBracket: string;
  estimatedBirthYear: number | null;
  assignedGender: GenderChoice;
  phoneNumber: string;
}

interface FrustrationContextValue extends FrustrationState {
  recordStart: () => void;
  incrementMazeAttempts: () => void;
  incrementRotarySlips: () => void;
  incrementKeyboardMisclicks: () => void;
  incrementPasswordTugFailures: () => void;
  incrementTosViolations: () => void;
  incrementShyButtonDodges: () => void;
  incrementPlinkoDrops: () => void;
  incrementFanNudges: () => void;
  incrementWarrantyDeclineAttempts: () => void;
  incrementCouponAttempts: () => void;
  incrementProductView: (productId: string) => void;
  setAgeVerification: (badge: string, estimatedYear: number | null) => void;
  markCouponScamTriggered: () => void;
  completeLogin: (payload: LoginPayload) => void;
  skipToStorefrontDemo: () => void;
  resetSession: () => void;
  totalFrustrationEvents: number;
  elapsedLoginSeconds: number;
}

const FrustrationContext = createContext<FrustrationContextValue | null>(null);

function loadPersistedState(): FrustrationState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<FrustrationState>;
    return {
      ...defaultState,
      ...parsed,
    };
  } catch {
    return defaultState;
  }
}

export function FrustrationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<FrustrationState>(loadPersistedState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [state]);

  const recordStart = useCallback(() => {
    setState((prev) => (prev.startTime !== null ? prev : { ...prev, startTime: Date.now() }));
  }, []);

  const incrementMazeAttempts = useCallback(() => {
    setState((prev) => ({
      ...prev,
      startTime: prev.startTime ?? Date.now(),
      mazeAttempts: prev.mazeAttempts + 1,
    }));
  }, []);

  const incrementRotarySlips = useCallback(() => {
    setState((prev) => ({
      ...prev,
      startTime: prev.startTime ?? Date.now(),
      rotarySlips: prev.rotarySlips + 1,
    }));
  }, []);

  const incrementKeyboardMisclicks = useCallback(() => {
    setState((prev) => ({
      ...prev,
      startTime: prev.startTime ?? Date.now(),
      keyboardMisclicks: prev.keyboardMisclicks + 1,
    }));
  }, []);

  const incrementPasswordTugFailures = useCallback(() => {
    setState((prev) => ({
      ...prev,
      startTime: prev.startTime ?? Date.now(),
      passwordTugFailures: prev.passwordTugFailures + 1,
    }));
  }, []);

  const incrementTosViolations = useCallback(() => {
    setState((prev) => ({
      ...prev,
      startTime: prev.startTime ?? Date.now(),
      tosViolations: prev.tosViolations + 1,
    }));
  }, []);

  const incrementShyButtonDodges = useCallback(() => {
    setState((prev) => ({
      ...prev,
      startTime: prev.startTime ?? Date.now(),
      shyButtonDodges: prev.shyButtonDodges + 1,
    }));
  }, []);

  const incrementPlinkoDrops = useCallback(() => {
    setState((prev) => ({
      ...prev,
      startTime: prev.startTime ?? Date.now(),
      plinkoDrops: prev.plinkoDrops + 1,
    }));
  }, []);

  const incrementFanNudges = useCallback(() => setState((prev) => ({ ...prev, fanNudges: prev.fanNudges + 1 })), []);
  const incrementWarrantyDeclineAttempts = useCallback(() => setState((prev) => ({ ...prev, warrantyDeclineAttempts: prev.warrantyDeclineAttempts + 1 })), []);
  const incrementCouponAttempts = useCallback(() => setState((prev) => ({ ...prev, couponAttempts: prev.couponAttempts + 1 })), []);
  const incrementProductView = useCallback((productId: string) => setState((prev) => ({
    ...prev,
    productViewCounts: { ...prev.productViewCounts, [productId]: (prev.productViewCounts?.[productId] ?? 0) + 1 },
  })), []);
  const setAgeVerification = useCallback((badge: string, estimatedYear: number | null) => {
    setState((prev) => ({ ...prev, assignedAgeBracket: badge, estimatedBirthYear: estimatedYear }));
  }, []);

  const markCouponScamTriggered = useCallback(() => {
    setState((prev) => ({
      ...prev,
      couponScamTriggered: true,
    }));
  }, []);

  const completeLogin = useCallback((payload: LoginPayload) => {
    setState((prev) => {
      const now = Date.now();
      return {
        ...prev,
        isAuthenticated: true,
        startTime: prev.startTime ?? now,
        endTime: now,
        userEmail: payload.userEmail,
        emailTiltAngle: payload.emailTiltAngle,
        assignedAgeBracket: payload.assignedAgeBracket,
        estimatedBirthYear: payload.estimatedBirthYear,
        assignedGender: payload.assignedGender,
        phoneNumber: payload.phoneNumber,
      };
    });
  }, []);

  const skipToStorefrontDemo = useCallback(() => {
    setState((prev) => {
      const now = Date.now();
      return {
        ...prev,
        isAuthenticated: true,
        startTime: prev.startTime ?? now - 42000,
        endTime: now,
        userEmail: prev.userEmail || 'demo.victim@scamazon.in',
        emailTiltAngle: prev.userEmail ? prev.emailTiltAngle : 15,
        assignedAgeBracket: prev.assignedAgeBracket || 'Vintage Millennial (1992–2000)',
        estimatedBirthYear: prev.estimatedBirthYear ?? 1996,
        assignedGender: prev.assignedGender || 'Female',
        phoneNumber: prev.phoneNumber || '9876543210',
      };
    });
  }, []);

  const resetSession = useCallback(() => {
    setState(defaultState);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const totalFrustrationEvents =
    state.mazeAttempts +
    state.rotarySlips +
    state.keyboardMisclicks +
    state.passwordTugFailures +
    state.tosViolations +
    state.shyButtonDodges +
    state.plinkoDrops +
    state.fanNudges +
    state.warrantyDeclineAttempts +
    state.couponAttempts;

  const elapsedLoginSeconds = useMemo(() => {
    if (!state.startTime) return 0;
    const end = state.endTime ?? Date.now();
    return Math.max(1, Math.round((end - state.startTime) / 1000));
  }, [state.startTime, state.endTime]);

  const value: FrustrationContextValue = {
    ...state,
    recordStart,
    incrementMazeAttempts,
    incrementRotarySlips,
    incrementKeyboardMisclicks,
    incrementPasswordTugFailures,
    incrementTosViolations,
    incrementShyButtonDodges,
    incrementPlinkoDrops,
    incrementFanNudges,
    incrementWarrantyDeclineAttempts,
    incrementCouponAttempts,
    incrementProductView,
    setAgeVerification,
    markCouponScamTriggered,
    completeLogin,
    skipToStorefrontDemo,
    resetSession,
    totalFrustrationEvents,
    elapsedLoginSeconds,
  };

  return <FrustrationContext.Provider value={value}>{children}</FrustrationContext.Provider>;
}

export function useFrustration(): FrustrationContextValue {
  const ctx = useContext(FrustrationContext);
  if (!ctx) {
    throw new Error('useFrustration must be used inside a FrustrationProvider');
  }
  return ctx;
}
