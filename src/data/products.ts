import {
  Bluetooth,
  BrickWall,
  Cable,
  Droplets,
  Hammer,
  Headphones,
  Highlighter,
  Wrench,
} from 'lucide-react';
import type { Product } from '@/types';

export const categories = [
  'All Departments',
  'Useless Hardware',
  'Suspicious Hydration',
  'Questionable Tech',
  'Office Regrets',
];

export const products: Product[] = [
  {
    id: 'left-handed-screwdriver',
    name: 'Precision Left-Handed Screwdriver (Ergonomic Counter-Clockwise Edition)',
    basePrice: 699,
    originalPrice: 1499,
    rating: 3.4,
    reviewCount: 4821,
    category: 'Useless Hardware',
    icon: Wrench,
    iconClass: 'text-amber-700',
    badge: "Scamazon's Choice-ish",
    description:
      'Engineered exclusively for left-handed rotations. Right-handed users will experience spontaneous furniture disassembly and mild existential dread.',
    deliveryPromise: 'Delivered by a guy who lost the manual',
  },
  {
    id: 'dehydrated-water',
    name: 'Organic Dehydrated Water (100% Dry Powder — Just Add Water!)',
    basePrice: 449,
    originalPrice: 999,
    rating: 4.8,
    reviewCount: 19302,
    category: 'Suspicious Hydration',
    icon: Droplets,
    iconClass: 'text-sky-600',
    badge: 'Bestseller in Denial',
    description:
      'Save 100% on shipping weight! Empty tin packed with authentic dry air. Simply stir in 500ml of regular tap water for instant, fresh water.',
    deliveryPromise: 'Arrives bone dry within 45–90 business days',
  },
  {
    id: 'wifi-cable',
    name: 'Gold-Plated Cat-9 Wireless Wi-Fi Cable (1.5m Invisible Mesh)',
    basePrice: 1299,
    originalPrice: 2999,
    rating: 2.2,
    reviewCount: 7310,
    category: 'Questionable Tech',
    icon: Cable,
    iconClass: 'text-indigo-700',
    badge: 'Lightning Regret',
    description:
      'Upgrade your wireless signal by physically tethering your router to thin air. Features zero copper, zero fiber, and maximum placebo bandwidth.',
    deliveryPromise: 'Ships whenever your router stops blinking',
  },
  {
    id: 'wireless-brick',
    name: 'Premium Wireless Smart Brick (Pro Max — Zero Battery Needed)',
    basePrice: 899,
    originalPrice: 1999,
    rating: 4.9,
    reviewCount: 12473,
    category: 'Useless Hardware',
    icon: BrickWall,
    iconClass: 'text-red-800',
    badge: 'CEO Approved',
    description:
      'Timeless clay architecture, completely wire-free. Never asks for firmware updates, never drops a call, and pairs effortlessly with windows.',
    deliveryPromise: 'Dropped gently over your fence',
  },
  {
    id: 'bluetooth-bottle',
    name: 'Bluetooth Water Bottle Without Bluetooth (v0.0 Legacy Edition)',
    basePrice: 799,
    originalPrice: 1699,
    rating: 1.9,
    reviewCount: 8421,
    category: 'Suspicious Hydration',
    icon: Bluetooth,
    iconClass: 'text-blue-700',
    badge: 'Trending Misleadingly',
    description:
      'Named strictly for SEO accuracy. Connects to nothing, tracks zero hydration metrics, and refuses to pair with your emotional state.',
    deliveryPromise: 'Eventually, maybe',
  },
  {
    id: 'silence-pods',
    name: 'Acoustic Noise-Canceling Silence Pods (No Speakers Installed)',
    basePrice: 2499,
    originalPrice: 5499,
    rating: 4.1,
    reviewCount: 3190,
    category: 'Questionable Tech',
    icon: Headphones,
    iconClass: 'text-slate-700',
    description:
      'Pure, uninterrupted silence because we forgot to put drivers inside. Enjoy 0Hz–0Hz studio-grade nothingness all day long.',
    deliveryPromise: 'Silent doorstep toss included',
  },
  {
    id: 'glass-hammer',
    name: 'Shatter-Prone Tempered Glass Safety Hammer (Single Use Only)',
    basePrice: 599,
    originalPrice: 1199,
    rating: 1.3,
    reviewCount: 912,
    category: 'Useless Hardware',
    icon: Hammer,
    iconClass: 'text-cyan-700',
    badge: 'Final Sale Forever',
    description:
      'Designed to teach humility. Guaranteed to lose every argument against a moderately firm nail. Safety goggles not included.',
    deliveryPromise: 'Packed in zero bubble wrap',
  },
  {
    id: 'invisible-highlighter',
    name: 'Stealth Clear-Ink Study Highlighter (100% Zero Visibility)',
    basePrice: 299,
    originalPrice: 599,
    rating: 4.5,
    reviewCount: 5640,
    category: 'Office Regrets',
    icon: Highlighter,
    iconClass: 'text-emerald-700',
    description:
      'Keep textbooks pristine while pretending to study. Leaves completely undetectable strokes so every sentence feels equally unimportant.',
    deliveryPromise: 'Arrives in an unmarked envelope',
  },
];

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
