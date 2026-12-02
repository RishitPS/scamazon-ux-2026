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

export interface FrustrationState {
  isAuthenticated: boolean;
  startTime: number | null;
  endTime: number | null;
  mazeAttempts: number;
  rotarySlips: number;
  keyboardMisclicks: number;
  tosViolations: number;
  shyButtonDodges: number;
  userEmail: string;
  emailTiltAngle: number;
  assignedAgeBracket: string;
  phoneNumber: string;
}
