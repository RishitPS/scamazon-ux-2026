import type { LucideIcon } from 'lucide-react';

export interface Product {
  id: string;
  name: string;
  basePrice: number;
  originalPrice: number;
  rating: number;
  ratingLabel: string;
  category: string;
  icon: LucideIcon;
  iconClass: string;
  badge?: string;
  description: string;
  deliveryPromise: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type GenderChoice = 'Male' | 'Female' | 'Other' | '';

export interface FrustrationState {
  isAuthenticated: boolean;
  startTime: number | null;
  endTime: number | null;
  mazeAttempts: number;
  rotarySlips: number;
  keyboardMisclicks: number;
  passwordTugFailures: number;
  tosViolations: number;
  shyButtonDodges: number;
  plinkoDrops: number;
  fanNudges: number;
  warrantyDeclineAttempts: number;
  couponAttempts: number;
  productViewCounts: Record<string, number>;
  couponScamTriggered: boolean;
  userEmail: string;
  emailTiltAngle: number;
  assignedAgeBracket: string;
  estimatedBirthYear: number | null;
  assignedGender: GenderChoice;
  phoneNumber: string;
}
