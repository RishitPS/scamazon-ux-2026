import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { FrustrationState } from '@/types';

const STORAGE_KEY = 'scamazon_frustration_v1';

const defaultState: FrustrationState = {
  isAuthenticated: false,
  startTime: null,
  endTime: null,
  mazeAttempts: 0,
  rotarySlips: 0,
  keyboardMisclicks: 0,
  tosViolations: 0,
  shyButtonDodges: 0,
  userEmail: '',
  emailTiltAngle: 0,
  assignedAgeBracket: '',
  phoneNumber: '',
};

interface LoginPayload {
  userEmail: string;
  emailTiltAngle: number;
  assignedAgeBracket: string;
  phoneNumber: string;
}

interface FrustrationContextValue extends FrustrationState {
  recordStart: () => void;
  incrementMazeAttempts: () => void;
  incrementRotarySlips: () => void;
  incrementKeyboardMisclicks: () => void;
  incrementTosViolations: () => void;
  incrementShyButtonDodges: () => void;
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
        assignedAgeBracket: prev.assignedAgeBracket || 'Vintage Millennial (1990–1995)',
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
    state.tosViolations +
    state.shyButtonDodges;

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
    incrementTosViolations,
    incrementShyButtonDodges,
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
