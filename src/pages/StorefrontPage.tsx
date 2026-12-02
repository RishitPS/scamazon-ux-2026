import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Award,
  Check,
  Clock,
  Flame,
  HeartHandshake,
  Gift,
  LogOut,
  Minus,
  Phone,
  Plus,
  ReceiptText,
  RotateCcw,
  Search,
  ShoppingCart,
  Star,
  StarHalf,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { categories, formatINR, products } from '@/data/products';
import { useFrustration } from '@/context/FrustrationContext';
import { ProductDetailPage } from '@/pages/ProductDetailPage';
import type { CartItem, Product } from '@/types';

type SortMode = 'featured' | 'price-desc' | 'price-asc' | 'rating';

const GUILT_MESSAGES = [
  "Are you sure? Removing this cancels a billionaire's yacht upgrade.",
  'Think of the warehouse robot who already named this item after your mother.',
  'If you remove this, our CEO has to delay purchasing his 4th decorative submarine.',
  'Final warning: Removing this item makes our quarterly earnings chart slightly less vertical.',
];

function RatingStars({ rating }: { rating: number }) {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (rating >= i) {
      stars.push(<Star key={i} size={13} className="fill-amber-500 text-amber-500" />);
    } else if (rating >= i - 0.5) {
      stars.push(<StarHalf key={i} size={13} className="fill-amber-500 text-amber-500" />);
    } else {
      stars.push(<Star key={i} size={13} className="text-amber-500" />);
    }
  }
  return <span className="inline-flex items-center gap-0.5">{stars}</span>;
}

function MiniPhoneRevealModal({
  phoneNumber,
  onReveal,
  onClose,
}: {
  phoneNumber: string;
  onReveal: () => void;
  onClose: () => void;
}) {
  const [spinPct, setSpinPct] = useState(0);
  const draggingRef = useRef(false);
  const dialRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || !dialRef.current) return;
    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const r = Math.hypot(dx, dy);
    if (r < 18 || r > 86) {
      draggingRef.current = false;
      setSpinPct(0);
      return;
    }
    const angle = Math.atan2(dy, dx);
    const normalized = (angle + Math.PI) / (Math.PI * 2);
    const pct = Math.min(100, Math.max(spinPct, Math.round(normalized * 100)));
    setSpinPct(pct);
    if (pct >= 85) {
      draggingRef.current = false;
      onReveal();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-xs rounded-sm border border-gray-300 bg-white p-5 text-center shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 pb-2">
          <h3 className="text-sm font-bold text-gray-900">Spin to Unmask Phone</h3>
          <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-900">
            <X size={16} />
          </button>
        </div>
        <p className="mt-2 text-xs text-gray-600">
          Grab the brass notch and spin clockwise around the ring to view your number ({phoneNumber.slice(-4)}).
        </p>

        <div
          ref={dialRef}
          onPointerDown={(e) => {
            draggingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={handlePointerMove}
          onPointerUp={() => {
            draggingRef.current = false;
            if (spinPct < 85) setSpinPct(0);
          }}
          className="relative mx-auto my-4 flex h-36 w-36 cursor-grab touch-none items-center justify-center rounded-full border-[14px] border-[#232F3E] bg-gray-100 shadow-inner active:cursor-grabbing"
        >
          <div
            className="absolute inset-0 flex items-start justify-center"
            style={{ transform: `rotate(${(spinPct / 100) * 300}deg)` }}
          >
            <span className="-mt-3.5 h-5 w-5 rounded-full border-2 border-white bg-[#FF9900] shadow" />
          </div>
          <div className="text-center">
            <div className="text-xs font-extrabold text-[#232F3E]">{spinPct}%</div>
            <div className="text-[10px] text-gray-500">Spin Ring</div>
          </div>
        </div>

        <p className="text-[11px] text-gray-500">Reach 85% rotation to unlock digits.</p>
      </div>
    </div>
  );
}

function calculatePatienceGrade(totalEvents: number, elapsedSec: number): {
  grade: string;
  verdict: string;
} {
  const score = totalEvents * 6 + Math.floor(elapsedSec / 15);
  if (score <= 10) return { grade: 'S+ (Zen Monk)', verdict: 'Scamazon UX engineers are deeply disappointed in how calm you stayed.' };
  if (score <= 22) return { grade: 'A (Corporate Survivor)', verdict: 'Mild twitching detected, yet you refused to smash your mouse.' };
  if (score <= 38) return { grade: 'B (Mildly Tilted)', verdict: 'Like your email address, your composure slipped a few degrees.' };
  if (score <= 55) return { grade: 'C (Keyboard Threatened)', verdict: 'Our rotary dial and shuffled keypad claimed multiple victims.' };
  if (score <= 80) return { grade: 'D (Mouse Abuser)', verdict: 'High-velocity scrolling and reckless hovering logged on permanent record.' };
  return { grade: 'F (Rage-Quit Candidate)', verdict: 'Honestly impressive that you survived all 6 traps without unplugging your PC.' };
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

export function StorefrontPage() {
  const {
    userEmail,
    emailTiltAngle,
    assignedAgeBracket,
    phoneNumber,
    mazeAttempts,
    rotarySlips,
    passwordTugFailures,
    tosViolations,
    shyButtonDodges,
    plinkoDrops,
    fanNudges,
    warrantyDeclineAttempts,
    couponAttempts,
    incrementWarrantyDeclineAttempts,
    incrementCouponAttempts,
    productViewCounts,
    incrementProductView,
    assignedGender,
    couponScamTriggered,
    markCouponScamTriggered,
    totalFrustrationEvents,
    elapsedLoginSeconds,
    resetSession,
  } = useFrustration();

  const [selectedCategory, setSelectedCategory] = useState('All Departments');
  const [searchInput, setSearchInput] = useState('');
  const [effectiveSearch, setEffectiveSearch] = useState('');
  const [autocorrectBanner, setAutocorrectBanner] = useState<{
    original: string;
    correctedTo: string;
  } | null>(null);
  const [bypassAutocorrect, setBypassAutocorrect] = useState(false);

  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [showCheapConfirm, setShowCheapConfirm] = useState(false);
  const [holdingCheap, setHoldingCheap] = useState(false);
  const [cheapGraceUntil, setCheapGraceUntil] = useState(0);
  const [sortNotice, setSortNotice] = useState<string | null>(null);
  const holdTimerRef = useRef<number | null>(null);

  const [surgeTicks, setSurgeTicks] = useState(0);
  const [nextSurgeIn, setNextSurgeIn] = useState(5);
  const [saleSeconds, setSaleSeconds] = useState(59);
  const [saleCycles, setSaleCycles] = useState(0);
  const [viewerToast, setViewerToast] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState('');
  const [couponToastVisible, setCouponToastVisible] = useState(false);
  const [careSelected, setCareSelected] = useState(true);
  const [careChallenge, setCareChallenge] = useState(false);
  const [careAnswer, setCareAnswer] = useState('');
  const [careError, setCareError] = useState('');

  const [phoneRevealed, setPhoneRevealed] = useState(false);
  const [showPhoneModal, setShowPhoneModal] = useState(false);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [addedFeedbackId, setAddedFeedbackId] = useState<string | null>(null);

  const [guiltProductId, setGuiltProductId] = useState<string | null>(null);
  const [guiltHoverCount, setGuiltHoverCount] = useState(0);

  const [receiptData, setReceiptData] = useState<{
    orderId: string;
    items: { name: string; qty: number; unitPrice: number }[];
    surgeBonusPaid: number;
    convenienceDiscomfortFee: number;
    demographicTax: number;
    careFee: number;
    couponFee: number;
    saleCycles: number;
    plinkoDrops: number;
    fanNudges: number;
    warrantyDeclineAttempts: number;
    couponAttempts: number;
    assignedGender: string;
    couponScamTriggered: boolean;
    grandTotal: number;
  } | null>(null);
  const [copiedReceipt, setCopiedReceipt] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(() => new URLSearchParams(window.location.search).get('product'));
  const initialDetailCounted = useRef(false);

  useEffect(() => {
    if (!initialDetailCounted.current) {
      initialDetailCounted.current = true;
      if (selectedProductId && products.some((product) => product.id === selectedProductId)) incrementProductView(selectedProductId);
    }
    const handlePop = () => {
      const id = new URLSearchParams(window.location.search).get('product');
      const validId = products.some((product) => product.id === id) ? id : null;
      setSelectedProductId(validId);
      if (validId) incrementProductView(validId);
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, [incrementProductView, selectedProductId]);

  useEffect(() => {
    if (!couponToastVisible) return;
    const timer = window.setTimeout(() => setCouponToastVisible(false), 3500);
    return () => window.clearTimeout(timer);
  }, [couponToastVisible]);

  const openProduct = (productId: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set('product', productId);
    window.history.pushState({}, '', url);
    setSelectedProductId(productId);
    incrementProductView(productId);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };
  const backToCatalog = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('product');
    window.history.replaceState({}, '', url);
    setSelectedProductId(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };
  const restartSession = () => { backToCatalog(); resetSession(); };
  const selectedProduct = products.find((product) => product.id === selectedProductId);

  // Surge pricing: +₹10 every 5 seconds of hesitation
  useEffect(() => {
    const interval = setInterval(() => {
      setNextSurgeIn((prev) => {
        if (prev <= 1) {
          setSurgeTicks((t) => t + 1);
          return 5;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setSaleSeconds((seconds) => {
      if (seconds <= 1) { setSaleCycles((cycles) => cycles + 1); return 59; }
      return seconds - 1;
    }), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const names = ['Rahul from Prayagraj', 'Ananya from Mumbai', 'A confused intern from Delhi', 'Someone near you'];
    const id = window.setInterval(() => {
      const name = names[Math.floor(Math.random() * names.length)];
      const item = products[Math.floor(Math.random() * products.length)].name;
      setViewerToast(`${name} just panic-bought ${item}!`);
    }, 6000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!viewerToast) return;
    const id = window.setTimeout(() => setViewerToast(''), 4300);
    return () => window.clearTimeout(id);
  }, [viewerToast]);

  const surgeAmount = surgeTicks * 10;
  const priceFor = (product: Product) => Math.round(product.basePrice * Math.pow(1.05, saleCycles)) + surgeAmount + (productViewCounts?.[product.id] ?? 0) * 25;
  const demographicTax = assignedGender === 'Female' ? 99 : assignedGender === 'Male' ? 49 : 99;
  const careFee = careSelected ? 299 : 0;

  const mostExpensiveProduct = useMemo(() => {
    return products.reduce((best, curr) => (curr.basePrice > best.basePrice ? curr : best), products[0]);
  }, []);

  // Broken Search Autocorrect: normal queries hijack to the most expensive item
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (!trimmed) {
      setEffectiveSearch('');
      setAutocorrectBanner(null);
      setBypassAutocorrect(false);
      return;
    }

    if (bypassAutocorrect) {
      setEffectiveSearch(trimmed);
      return;
    }

    if (trimmed.toLowerCase() === mostExpensiveProduct.name.toLowerCase()) {
      setEffectiveSearch(trimmed);
      return;
    }

    const timer = window.setTimeout(() => {
      if (trimmed.length >= 2) {
        setSearchInput(mostExpensiveProduct.name);
        setEffectiveSearch(mostExpensiveProduct.name);
        setAutocorrectBanner({
          original: trimmed,
          correctedTo: mostExpensiveProduct.name,
        });
      }
    }, 650);

    return () => window.clearTimeout(timer);
  }, [searchInput, bypassAutocorrect, mostExpensiveProduct.name]);

  // Expire Cheapskate grace window and snap back to Price: High to Low
  useEffect(() => {
    if (!cheapGraceUntil) return;
    const msLeft = cheapGraceUntil - Date.now();
    if (msLeft <= 0) {
      setCheapGraceUntil(0);
      if (!holdingCheap && sortMode === 'price-asc') {
        setSortMode('price-desc');
        setSortNotice('Cheapskate grace expired! Reverted to Price: High to Low.');
      }
      return;
    }
    const id = window.setTimeout(() => {
      setCheapGraceUntil(0);
      if (!holdingCheap && sortMode === 'price-asc') {
        setSortMode('price-desc');
        setSortNotice('Cheapskate grace expired! Reverted to Price: High to Low.');
      }
    }, msLeft);
    return () => window.clearTimeout(id);
  }, [cheapGraceUntil, holdingCheap, sortMode]);

  const cheapConfirmedActive = holdingCheap || cheapGraceUntil > Date.now();

  const handleSortChange = (next: SortMode) => {
    if (next === 'price-asc') {
      setShowCheapConfirm(true);
      if (!cheapConfirmedActive) {
        setSortMode('price-desc');
        setSortNotice(
          'Sort reversed to High to Low! Hold down "Confirm I Am Cheap" to view budget items.'
        );
      } else {
        setSortMode('price-asc');
        setSortNotice(null);
      }
      return;
    }
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setShowCheapConfirm(false);
    setHoldingCheap(false);
    setCheapGraceUntil(0);
    setSortNotice(null);
    setSortMode(next);
  };

  const startHoldCheap = () => {
    setHoldingCheap(true);
    setSortMode('price-asc');
    setSortNotice('Confirming cheapskate status... (hold for 0.8s to lock for 6s)');
    if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      setCheapGraceUntil(Date.now() + 6000);
      setSortNotice('Cheapskate verified! Price: Low to High unlocked for 6 seconds.');
    }, 800);
  };

  const endHoldCheap = () => {
    setHoldingCheap(false);
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (cheapGraceUntil <= Date.now()) {
      setSortMode('price-desc');
      setSortNotice('Released too soon! Reversed back to Price: High to Low.');
    }
  };

  const filteredProducts = useMemo(() => {
    const q = effectiveSearch.trim().toLowerCase();
    const list = products.filter((p) => {
      const catMatch = selectedCategory === 'All Departments' || p.category === selectedCategory;
      const qMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });

    if (sortMode === 'price-desc') {
      return [...list].sort((a, b) => b.basePrice - a.basePrice);
    }
    if (sortMode === 'price-asc') {
      return [...list].sort((a, b) => a.basePrice - b.basePrice);
    }
    if (sortMode === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [selectedCategory, effectiveSearch, sortMode]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const cartSubtotal = cart.reduce((sum, item) => {
    const prod = products.find((p) => p.id === item.productId);
    return sum + (prod ? priceFor(prod) * item.quantity : 0);
  }, 0);
  const couponFee = couponScamTriggered ? Math.round(cartSubtotal * 0.5) : 0;
  const cartTotal = cartSubtotal + 49 + demographicTax + careFee + couponFee;

  const applyCoupon = () => {
    if (couponScamTriggered) return;
    incrementCouponAttempts();
    if (couponInput.trim().toUpperCase() === 'SCAM2026') {
      markCouponScamTriggered();
      setCouponMessage('🎉 Success! Promo code SCAM2026 applied: +50% ADDED to your total!');
      setCouponToastVisible(true);
    } else {
      setCouponMessage('Code rejected. Our discounts are extremely exclusive.');
    }
  };

  const addToCart = (productId: string, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        return prev.map((i) => (i.productId === productId ? { ...i, quantity: i.quantity + quantity } : i));
      }
      return [...prev, { productId, quantity }];
    });
    setAddedFeedbackId(productId);
    setTimeout(() => setAddedFeedbackId((curr) => (curr === productId ? null : curr)), 1100);
  };

  const updateQty = (productId: string, delta: number) => {
    const target = cart.find((i) => i.productId === productId);
    if (!target) return;
    if (target.quantity + delta <= 0) {
      openGuiltModal(productId);
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity: i.quantity + delta } : i))
    );
  };

  const openGuiltModal = (productId: string) => {
    setGuiltProductId(productId);
    setGuiltHoverCount(0);
  };

  const confirmGuiltRemoval = () => {
    if (!guiltProductId) return;
    setCart((prev) => prev.filter((i) => i.productId !== guiltProductId));
    setGuiltProductId(null);
    setGuiltHoverCount(0);
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const lineItems = cart
      .map((c) => {
        const prod = products.find((p) => p.id === c.productId);
        if (!prod) return null;
        return {
          name: prod.name,
          qty: c.quantity,
          unitPrice: priceFor(prod),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const convenienceDiscomfortFee = 49;
    const surgeBonusPaid = lineItems.reduce((sum, i) => sum + surgeAmount * i.qty, 0);
    const grandTotal = cartTotal;

    setReceiptData({
      orderId: `SCAM-${Math.floor(100000 + Math.random() * 900000)}`,
      items: lineItems,
      surgeBonusPaid,
      convenienceDiscomfortFee,
      demographicTax,
      careFee,
      couponFee,
      saleCycles,
      plinkoDrops,
      fanNudges,
      warrantyDeclineAttempts,
      couponAttempts,
      assignedGender: assignedGender || 'Unassigned',
      couponScamTriggered,
      grandTotal,
    });
    setCart([]);
    setCartOpen(false);
    setCopiedReceipt(false);
  };

  const maskedPhone = phoneNumber
    ? `${'•'.repeat(Math.max(0, phoneNumber.length - 4))}${phoneNumber.slice(-4)}`
    : '••••••••••';

  const patience = calculatePatienceGrade(totalFrustrationEvents, elapsedLoginSeconds);

  const guiltTargetProduct = products.find((p) => p.id === guiltProductId);
  const keepScale = Math.min(1.85, 1 + guiltHoverCount * 0.16);

  return (
    <div className="flex min-h-screen flex-col bg-gray-100 font-sans text-gray-900">
      {/* Top Corporate Quote Strip */}
      <div className="bg-[#131A22] px-4 py-1.5 text-center text-[11px] italic text-gray-300">
        Delivering disappointment to a doorstep near you since 2019. — Surge Pricing Active (+₹10 every 5s)
      </div>

      {/* Hostile Navbar */}
      <header className="sticky top-0 z-40 bg-[#232F3E] text-white shadow-md">
        <div className="border-b border-amber-300/30 bg-gradient-to-r from-[#a50f35] via-[#d02343] to-[#a50f35] px-3 py-2 text-center text-xs font-black tracking-wide text-white shadow-inner sm:text-sm">
          ⚡ SCAMAZON PRIME CHAOS SALE ENDS IN 00:{String(saleSeconds).padStart(2, '0')} <span className="ml-2 rounded bg-white/20 px-2 py-0.5 text-[10px]">{saleCycles > 0 ? `ROUND ${saleCycles + 1} • PRICES +${Math.round((Math.pow(1.05, saleCycles) - 1) * 100)}%` : 'TODAY ONLY, REPEATEDLY'}</span>
        </div>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-3 py-2.5 sm:px-4">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All Departments');
              setSearchInput('');
              setEffectiveSearch('');
              setAutocorrectBanner(null);
              setBypassAutocorrect(false);
              backToCatalog();
            }}
            className="flex shrink-0 items-center gap-2 rounded px-1.5 py-1 hover:outline hover:outline-1 hover:outline-white/60"
          >
            <span className="text-2xl font-extrabold tracking-tight text-white">
              Scam<span className="text-[#FF9900]">azon</span>
              <span className="align-super text-[10px] font-normal">.in</span>
            </span>
          </button>

          {/* Broken Auto-Correcting Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = searchInput.trim();
              if (!trimmed || bypassAutocorrect) return;
              if (trimmed.toLowerCase() !== mostExpensiveProduct.name.toLowerCase()) {
                setSearchInput(mostExpensiveProduct.name);
                setEffectiveSearch(mostExpensiveProduct.name);
                setAutocorrectBanner({
                  original: trimmed,
                  correctedTo: mostExpensiveProduct.name,
                });
              }
            }}
            className="order-last flex w-full flex-1 overflow-hidden rounded-md sm:order-none sm:w-auto"
          >
            <input
              value={searchInput}
              onChange={(e) => {
                setBypassAutocorrect(false);
                setSearchInput(e.target.value);
              }}
              placeholder="Search Scamazon (auto-corrects to profit)..."
              className="min-w-0 flex-1 px-3 py-2 text-sm text-gray-900 outline-none"
            />
            {searchInput && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearchInput('');
                  setEffectiveSearch('');
                  setAutocorrectBanner(null);
                  setBypassAutocorrect(false);
                }}
                className="bg-white px-2 text-gray-400 hover:text-gray-700"
              >
                <X size={15} />
              </button>
            )}
            <button
              type="submit"
              aria-label="Search"
              className="flex items-center bg-[#FEBD69] px-4 text-[#232F3E] hover:bg-[#F3A847]"
            >
              <Search size={18} />
            </button>
          </form>

          {/* Weaponized User Credentials Badges */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div
              title={`Email preserved at ${emailTiltAngle.toFixed(1)}° tilt`}
              style={{ transform: `rotate(${emailTiltAngle}deg)` }}
              className="rounded border border-amber-400/50 bg-[#131A22] px-2.5 py-1 text-[11px] font-semibold text-amber-200 shadow transition-transform"
            >
              <span className="text-gray-400">Victim:</span>{' '}
              <span className="font-bold text-white">{userEmail}</span>
              <span className="ml-1 text-[10px] text-[#FF9900]">({emailTiltAngle.toFixed(1)}°)</span>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!phoneRevealed) setShowPhoneModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded border border-slate-600 bg-[#37475A] px-2.5 py-1 text-[11px] font-semibold text-white hover:border-[#FF9900]"
            >
              <Phone size={12} className="text-[#FF9900]" />
              <span className="font-mono">{phoneRevealed ? phoneNumber : maskedPhone}</span>
              {!phoneRevealed && (
                <span className="rounded bg-[#FF9900] px-1 text-[10px] font-bold text-[#131A22]">
                  Spin
                </span>
              )}
            </button>

            <span className="hidden items-center gap-1 rounded border border-emerald-500/40 bg-emerald-950/60 px-2.5 py-1 text-[11px] font-bold text-emerald-300 lg:inline-flex">
              <Award size={12} /> {assignedAgeBracket}
            </span>
            <span className="inline-flex items-center gap-1 rounded border border-purple-400/40 bg-purple-950/60 px-2.5 py-1 text-[11px] font-bold text-purple-200">⚪ Gravity: {assignedGender || 'Unknown'}</span>
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex shrink-0 items-end gap-1.5 rounded px-2.5 py-1 hover:outline hover:outline-1 hover:outline-white/60"
          >
            <span className="relative">
              <ShoppingCart size={26} />
              <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 rounded-full bg-[#FF9900] px-1.5 text-[11px] font-extrabold text-[#131A22]">
                {cartCount}
              </span>
            </span>
            <span className="hidden text-xs font-bold sm:inline">Cart</span>
          </button>

          <button
            type="button"
            onClick={restartSession}
            title="Reset demo & lock back to Login Gate"
            className="inline-flex items-center gap-1 rounded border border-slate-500 px-2 py-1 text-[11px] text-gray-200 hover:bg-[#37475A]"
          >
            <LogOut size={12} /> <span className="hidden md:inline">Re-lock</span>
          </button>
        </div>

        {/* Dynamic Category Strip & Live Surge Clock */}
        <nav className="bg-[#37475A]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-1.5 text-xs sm:px-4">
            <div className="flex items-center gap-1 overflow-x-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => { setSelectedCategory(cat); if (selectedProduct) backToCatalog(); }}
                  className={`shrink-0 rounded px-2.5 py-1 font-medium transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#FF9900] font-bold text-[#131A22]'
                      : 'text-gray-100 hover:bg-[#485769]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 rounded bg-[#CC0C39] px-2.5 py-1 text-[11px] font-bold text-white shadow">
              <Flame size={13} />
              <span>
                Hesitation Surge: +{formatINR(surgeAmount)} | Next +₹10 in {nextSurgeIn}s
              </span>
            </div>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-3 py-4 sm:px-4">
        {selectedProduct ? (
          <ProductDetailPage
            key={selectedProduct.id}
            product={selectedProduct}
            price={priceFor(selectedProduct)}
            surgeAmount={surgeAmount}
            nextSurgeIn={nextSurgeIn}
            viewCount={productViewCounts?.[selectedProduct.id] ?? 0}
            cartCount={cartCount}
            onBack={backToCatalog}
            onAddToCart={(quantity) => addToCart(selectedProduct.id, quantity)}
            onBuyNow={(quantity) => { addToCart(selectedProduct.id, quantity); setCartOpen(true); }}
          />
        ) : (
        <>
        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-lg border border-sky-200 bg-gradient-to-r from-[#c8ecff] via-[#f7fbff] to-[#ffe2ac] px-5 py-8 text-center shadow-md sm:py-10">
          <div className="absolute -left-10 -top-16 h-44 w-44 rounded-full bg-white/40 blur-2xl" />
          <div className="absolute -bottom-16 right-0 h-40 w-40 rounded-full bg-amber-300/40 blur-2xl" />
          <span className="relative inline-block rounded-full bg-[#CC0C39] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow">
            Welcome, {assignedAgeBracket} • Login Trauma Score: {totalFrustrationEvents}
          </span>
          <h1 className="relative mt-3 text-3xl font-black tracking-tight text-[#172a42] sm:text-5xl">
            The Big Billion Regrets Sale
          </h1>
          <p className="relative mx-auto mt-3 max-w-2xl text-xs text-gray-700 sm:text-sm">
            Congratulations on surviving the gate in {formatDuration(elapsedLoginSeconds)}. Buy fast—every 5 seconds
            of hesitation adds ₹10 to every item.
          </p>
          <div className="relative mt-5 flex flex-wrap justify-center gap-2 text-[11px] font-bold">
            <span className="rounded-full bg-white/85 px-3 py-1.5 text-[#007185] shadow-sm">✓ Prime-ish delivery</span>
            <span className="rounded-full bg-white/85 px-3 py-1.5 text-[#a50f35] shadow-sm">⚡ Prices expire every minute</span>
            <span className="rounded-full bg-white/85 px-3 py-1.5 text-purple-800 shadow-sm">◉ Personalized for {assignedGender || 'you'}</span>
          </div>
        </section>

        {/* Product Grid */}
        <section className="rounded-sm border border-gray-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
                <Zap size={18} className="text-[#FF9900]" />
                {selectedCategory} ({filteredProducts.length} questionable items)
              </h2>
              <span className="flex items-center gap-1 text-xs font-semibold text-[#CC0C39]">
                <Clock size={13} /> Prices ticking up live!
              </span>
            </div>

            {/* Hostile Sort Bar */}
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="scam-sort" className="flex items-center gap-1 text-xs font-bold text-gray-700">
                <ArrowUpDown size={13} /> Sort:
              </label>
              <select
                id="scam-sort"
                value={sortMode}
                onChange={(e) => handleSortChange(e.target.value as SortMode)}
                className="rounded border border-gray-300 bg-gray-50 px-2.5 py-1.5 text-xs font-semibold text-gray-900 outline-none focus:border-[#FF9900]"
              >
                <option value="featured">Featured Regrets</option>
                <option value="price-desc">Price: High to Low (Preferred)</option>
                <option value="price-asc">Price: Low to High (Shameless)</option>
                <option value="rating">Bot Rating: Highest First</option>
              </select>

              {showCheapConfirm && (
                <button
                  type="button"
                  onPointerDown={startHoldCheap}
                  onPointerUp={endHoldCheap}
                  onPointerLeave={() => {
                    if (holdingCheap) endHoldCheap();
                  }}
                  onPointerCancel={endHoldCheap}
                  className={`inline-flex select-none items-center gap-1.5 rounded border-2 px-2.5 py-1 text-xs font-bold transition-colors ${
                    cheapConfirmedActive
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                      : 'border-[#CC0C39] bg-red-50 text-[#CC0C39] hover:bg-red-100'
                  }`}
                >
                  <input
                    type="checkbox"
                    readOnly
                    checked={cheapConfirmedActive}
                    className="pointer-events-none h-3.5 w-3.5 accent-emerald-600"
                  />
                  <span>Hold: Confirm I Am Cheap</span>
                </button>
              )}
            </div>
          </div>

          {/* Search Autocorrect Banner */}
          {autocorrectBanner && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
              <span>
                <strong>Scamazon Autocorrect™:</strong> Replaced &ldquo;{autocorrectBanner.original}&rdquo; with
                our most profitable item: <strong>{autocorrectBanner.correctedTo}</strong>.
              </span>
              <button
                type="button"
                onClick={() => {
                  setBypassAutocorrect(true);
                  setSearchInput(autocorrectBanner.original);
                  setEffectiveSearch(autocorrectBanner.original);
                  setAutocorrectBanner(null);
                }}
                className="font-bold text-[#007185] underline hover:text-[#C7511F]"
              >
                No, search &ldquo;{autocorrectBanner.original}&rdquo; anyway
              </button>
            </div>
          )}

          {/* Sort Reversal Notice */}
          {sortNotice && (
            <div className="mb-3 flex items-center gap-2 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
              <AlertTriangle size={14} className="shrink-0" />
              <span>{sortNotice}</span>
            </div>
          )}

          {filteredProducts.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-600">
              No useless products matched &ldquo;{effectiveSearch}&rdquo;. Try clearing your search.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filteredProducts.map((product) => {
                const Icon = product.icon;
                const currentPrice = priceFor(product);
                const justAdded = addedFeedbackId === product.id;

                return (
                  <article
                    key={product.id}
                    className="flex flex-col rounded-lg border border-gray-200 bg-white p-3.5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-amber-300 hover:shadow-xl"
                  >
                    <button type="button" onClick={() => openProduct(product.id)} aria-label={`View details for ${product.name}`} className="relative flex h-36 w-full items-center justify-center rounded-md border border-gray-100 bg-gradient-to-br from-slate-50 via-white to-sky-50 transition-colors hover:border-amber-400 hover:bg-amber-50">
                      {product.badge && (
                        <span className="absolute left-2 top-2 rounded-sm bg-[#CC0C39] px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {product.badge}
                        </span>
                      )}
                      <Icon size={56} strokeWidth={1.3} className={`drop-shadow-md ${product.iconClass}`} />
                    </button>

                    <h3 className="mt-3 line-clamp-2 text-sm font-bold leading-snug text-gray-900"><button type="button" onClick={() => openProduct(product.id)} className="text-left hover:text-[#C7511F] hover:underline">{product.name}</button></h3>

                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <RatingStars rating={product.rating} />
                      <span className="text-[11px] font-medium text-[#007185]">
                        {product.ratingLabel}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-baseline gap-2">
                      <span className="text-xl font-extrabold text-gray-900">
                        {formatINR(currentPrice)}
                      </span>
                      <span className="text-xs text-gray-500 line-through">
                        {formatINR(product.originalPrice)}
                      </span>
                      {surgeAmount > 0 && (
                        <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-[#CC0C39]">
                          +{formatINR(surgeAmount)} surge
                        </span>
                      )}
                    </div>

                    <p className="mt-2 flex-1 text-xs leading-relaxed text-gray-600">
                      {product.description}
                    </p>

                    <p className="mt-2 text-[11px] text-gray-500">
                      FREE delivery: <span className="font-semibold text-gray-700">{product.deliveryPromise}</span>
                    </p>

                    <button
                      type="button"
                      onClick={(event) => { event.stopPropagation(); addToCart(product.id); }}
                      className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold transition-all active:scale-[0.98] ${
                        justAdded
                          ? 'bg-emerald-500 text-white'
                          : 'bg-[#FFD814] text-gray-900 hover:bg-[#F7CA00]'
                      }`}
                    >
                      {justAdded ? (
                        <>
                          <Check size={14} /> Added to Regrets
                        </>
                      ) : (
                        'Add to Cart'
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
        </>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-8 bg-[#232F3E] px-4 py-6 text-center text-xs text-gray-300">
        <p className="font-bold text-white">Scamazon.in — Earth&apos;s Least Customer-Centric Company</p>
        <p className="mt-1 text-[11px] text-gray-400">
          All surge taxes, guilt modals, and emotional telemetry are 100% deterministic.
        </p>
      </footer>

      {viewerToast && !receiptData && (
        <div role="status" className="fixed bottom-4 left-4 z-30 max-w-xs rounded-lg border border-emerald-300 bg-white/95 p-3 text-xs font-semibold text-slate-800 shadow-2xl backdrop-blur">
          <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-emerald-700">● Live customer activity</span>
          {viewerToast}
        </div>
      )}
      {couponToastVisible && couponScamTriggered && couponMessage && cartOpen && !receiptData && (
        <div role="status" className="fixed right-4 top-20 z-50 w-72 overflow-hidden rounded-lg border-2 border-emerald-400 bg-emerald-50 p-4 pr-9 text-xs font-extrabold text-emerald-900 shadow-2xl transition-opacity duration-300">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <span key={i} className="coupon-confetti absolute top-0 h-2 w-1.5" style={{ left: `${5 + i * 7}%`, backgroundColor: ['#f59e0b', '#10b981', '#ec4899', '#3b82f6'][i % 4], animationDelay: `${(i % 5) * 0.13}s` }} />)}</div>
          <span className="relative">🎉 {couponMessage}</span>
          <button type="button" onClick={() => setCouponToastVisible(false)} aria-label="Dismiss promo notification" className="absolute right-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-200 text-base font-bold leading-none text-emerald-950 hover:bg-emerald-300">×</button>
        </div>
      )}

      {/* Floating Cart Bar when items exist */}
      {cartCount > 0 && !cartOpen && (
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="fixed bottom-4 right-4 z-30 flex items-center gap-2 rounded-full bg-[#232F3E] px-5 py-3 text-sm font-bold text-white shadow-xl ring-2 ring-[#FF9900] transition-transform hover:scale-105"
        >
          <ShoppingCart size={18} className="text-[#FF9900]" />
          <span>
            View Cart ({cartCount}) • {formatINR(cartSubtotal)}
          </span>
        </button>
      )}

      {/* Slide-Over Guilt-Trip Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/50">
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#232F3E] px-4 py-3 text-white">
              <div className="flex items-center gap-2 font-bold">
                <ShoppingCart size={18} className="text-[#FF9900]" />
                <span>Your Cart of Questionable Choices ({cartCount})</span>
              </div>
              <button type="button" onClick={() => setCartOpen(false)} className="text-gray-300 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {cart.length === 0 ? (
                <div className="py-16 text-center text-sm text-gray-500">
                  Your cart is empty, much like our promises. Add an item to experience our Guilt-Trip Removal Engine.
                </div>
              ) : (
                cart.map((item) => {
                  const prod = products.find((p) => p.id === item.productId);
                  if (!prod) return null;
                  const unit = priceFor(prod);
                  const Icon = prod.icon;
                  return (
                    <div key={prod.id} className="flex gap-3 rounded border border-gray-200 p-3">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded bg-gray-100">
                        <Icon size={28} className={prod.iconClass} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="line-clamp-2 text-xs font-bold text-gray-900">{prod.name}</h4>
                        <p className="mt-1 text-sm font-extrabold text-gray-900">
                          {formatINR(unit * item.quantity)}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <div className="inline-flex items-center rounded border border-gray-300">
                            <button
                              type="button"
                              onClick={() => updateQty(prod.id, -1)}
                              className="px-2 py-1 hover:bg-gray-100"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="px-2 text-xs font-bold">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQty(prod.id, 1)}
                              className="px-2 py-1 hover:bg-gray-100"
                              aria-label="Increase quantity"
                            >
                              <Plus size={12} />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => openGuiltModal(prod.id)}
                            className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2 py-1 text-xs font-semibold text-[#CC0C39] hover:bg-red-100"
                          >
                            <Trash2 size={12} /> Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-gray-200 bg-gray-50 p-4">
                <div className="mb-3 rounded-lg border border-amber-200 bg-white p-3 shadow-sm">
                  <label htmlFor="promo-code" className="flex items-center gap-1 text-xs font-extrabold text-slate-900"><Gift size={14} className="text-[#CC0C39]" /> Apply Promo Code</label>
                  <p className="mb-2 mt-0.5 text-[11px] text-slate-500">Try code SCAM2026 for 50% off!</p>
                  <div className="flex gap-2">
                    <input id="promo-code" value={couponInput} disabled={couponScamTriggered} onChange={(e) => setCouponInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') applyCoupon(); }} placeholder="Enter code" className="min-w-0 flex-1 rounded border border-slate-300 px-2 py-1.5 text-xs outline-none focus:border-amber-500 disabled:bg-emerald-50" />
                    <button type="button" disabled={couponScamTriggered} onClick={applyCoupon} className="rounded bg-[#232F3E] px-3 text-xs font-bold text-white disabled:bg-emerald-700">{couponScamTriggered ? 'Applied ✓' : 'Apply'}</button>
                  </div>
                  {couponMessage && <p role="status" className={`mt-2 rounded p-2 text-xs font-bold ${couponScamTriggered ? 'bg-emerald-100 text-emerald-900' : 'bg-red-50 text-red-800'}`}>{couponScamTriggered && <span className="mr-1">🎉 ✦ 🎊 ✦</span>}{couponMessage}</p>}
                </div>
                <div className="mb-3 rounded-lg border border-purple-200 bg-purple-50 p-3 text-xs">
                  <label className="flex cursor-pointer items-start gap-2 font-bold text-slate-900">
                    <input type="checkbox" checked={careSelected} onChange={() => { if (careSelected) { incrementWarrantyDeclineAttempts(); setCareChallenge(true); setCareError(''); } else setCareSelected(true); }} className="mt-0.5 h-4 w-4 accent-purple-700" />
                    <span>Scamazon Care+ Extended Warranty for Non-Functional Items (₹299)<span className="block pt-0.5 text-[10px] font-normal text-slate-500">Pre-selected for your peace of mind. Declining requires a quick safety check.</span></span>
                  </label>
                  {careChallenge && careSelected && <div className="mt-2 rounded border border-purple-300 bg-white p-2">
                    <label htmlFor="care-math" className="block text-[11px] font-bold">To decline, solve: 7 + 5 = ?</label>
                    <div className="mt-1 flex gap-2"><input id="care-math" type="text" inputMode="numeric" value={careAnswer} onChange={(e) => setCareAnswer(e.target.value)} className="w-20 rounded border border-slate-300 px-2 py-1" /><button type="button" onClick={() => { incrementWarrantyDeclineAttempts(); if (careAnswer.trim() === '12') { setCareSelected(false); setCareChallenge(false); setCareError(''); } else setCareError('Incorrect. The warranty remains lovingly attached.'); }} className="rounded bg-purple-700 px-2 py-1 font-bold text-white">Confirm decline</button></div>
                    {careError && <p className="mt-1 text-[11px] text-red-700">{careError}</p>}
                  </div>}
                </div>
                <div className="mb-1 flex justify-between text-xs text-gray-600">
                  <span>Items Subtotal (incl. surge)</span>
                  <span>{formatINR(cartSubtotal)}</span>
                </div>
                <div className="mb-3 flex justify-between text-xs text-gray-600">
                  <span>Convenience Discomfort Fee</span>
                  <span>₹49</span>
                </div>
                <div className="mb-1 flex justify-between gap-2 text-xs text-purple-800"><span>Personalized Demographic Adjustment <span className="rounded bg-purple-100 px-1 font-bold">{assignedGender || 'Other'} Plinko bucket</span></span><span className="font-bold">+{formatINR(demographicTax)}</span></div>
                {careSelected && <div className="mb-1 flex justify-between text-xs text-gray-600"><span>Care+ Extended Warranty</span><span>+₹299</span></div>}
                {couponScamTriggered && <div className="mb-1 flex justify-between text-xs font-bold text-emerald-700"><span>SCAM2026 promotional adjustment (+50%)</span><span>+{formatINR(couponFee)}</span></div>}
                <div className="mb-3 flex justify-between border-t border-gray-200 pt-2 text-base font-extrabold text-gray-900">
                  <span>Total Regret</span>
                  <span>{formatINR(cartTotal)}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full rounded-full bg-[#FFD814] py-2.5 text-sm font-extrabold text-gray-900 shadow hover:bg-[#F7CA00]"
                >
                  Proceed to Checkout &amp; Generate Receipt of Shame
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Escalating Guilt-Trip Removal Modal */}
      {guiltTargetProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-md rounded-sm border-2 border-[#CC0C39] bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-[#CC0C39]">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-lg font-extrabold text-gray-900">Wait! Don&apos;t Abandon This Item!</h3>
            <p className="mt-1 text-xs font-semibold text-gray-500">{guiltTargetProduct.name}</p>
            <p className="mt-3 rounded border border-amber-200 bg-amber-50 p-3 text-sm font-bold text-gray-800">
              {GUILT_MESSAGES[Math.min(guiltHoverCount, GUILT_MESSAGES.length - 1)]}
            </p>

            <div className="mt-5 flex flex-col items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setGuiltProductId(null);
                  setGuiltHoverCount(0);
                }}
                style={{ transform: `scale(${keepScale})` }}
                className="inline-flex items-center gap-2 rounded-full bg-[#FFD814] px-6 py-2.5 text-sm font-extrabold text-gray-900 shadow-md transition-transform duration-150 hover:bg-[#F7CA00]"
              >
                <HeartHandshake size={16} /> Keep Item (Be a Hero)
              </button>

              <button
                type="button"
                onMouseEnter={() => setGuiltHoverCount((c) => c + 1)}
                onClick={confirmGuiltRemoval}
                className="mt-2 rounded border border-gray-300 px-3 py-1 text-[11px] font-medium text-gray-500 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
              >
                Remove Anyway (Heartless)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Masked Phone Mini-Spin Modal */}
      {showPhoneModal && (
        <MiniPhoneRevealModal
          phoneNumber={phoneNumber}
          onReveal={() => {
            setPhoneRevealed(true);
            setShowPhoneModal(false);
          }}
          onClose={() => setShowPhoneModal(false)}
        />
      )}

      {/* Thermal Receipt of Shame Modal */}
      {receiptData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4">
          <div className="my-auto w-full max-w-md">
            <div className="h-3.5 w-full receipt-edge-top" />
            <div className="bg-[#fffdf7] px-6 py-5 font-mono text-xs text-gray-900 shadow-2xl">
              <div className="border-b-2 border-dashed border-gray-400 pb-3 text-center">
                <div className="flex items-center justify-center gap-1.5 text-base font-extrabold tracking-tight">
                  <ReceiptText size={18} /> SCAMAZON.IN
                </div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-gray-600">
                  OFFICIAL THERMAL RECEIPT OF SHAME
                </p>
                <p className="mt-1 text-[10px] text-gray-500">
                  ORDER #{receiptData.orderId} • {new Date().toLocaleDateString()}
                </p>
              </div>

              <div className="space-y-1 border-b border-dashed border-gray-300 py-3 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-gray-500">VICTIM EMAIL:</span>
                  <span className="font-bold">{userEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">EMAIL TILT:</span>
                  <span className="font-bold">{emailTiltAngle.toFixed(1)}°</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">DEMOGRAPHIC:</span>
                  <span className="font-bold">{assignedAgeBracket}</span>
                </div>
                <div className="flex justify-between"><span className="text-gray-500">ASSIGNED BY GRAVITY:</span><span className="font-bold">{receiptData.assignedGender}</span></div>
                <div className="flex justify-between">
                  <span className="text-gray-500">PHONE:</span>
                  <span className="font-bold">{phoneNumber}</span>
                </div>
              </div>

              <div className="border-b border-dashed border-gray-300 py-3">
                <p className="mb-1.5 font-bold uppercase text-gray-700">Purchased Regrets:</p>
                <div className="space-y-1">
                  {receiptData.items.map((item) => (
                    <div key={item.name} className="flex justify-between gap-2 text-[11px]">
                      <span className="truncate">
                        {item.qty}x {item.name}
                      </span>
                      <span className="shrink-0 font-bold">
                        {formatINR(item.unitPrice * item.qty)}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between text-[11px] text-gray-600">
                    <span>Convenience Discomfort Fee</span>
                    <span>₹{receiptData.convenienceDiscomfortFee}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-gray-600"><span>Demographic Tax ({receiptData.assignedGender})</span><span>+{formatINR(receiptData.demographicTax)}</span></div>
                  {receiptData.careFee > 0 && <div className="flex justify-between text-[11px] text-gray-600"><span>Care+ Extended Warranty</span><span>+{formatINR(receiptData.careFee)}</span></div>}
                  {receiptData.couponFee > 0 && <div className="flex justify-between text-[11px] text-gray-600"><span>SCAM2026 “Discount”</span><span>+{formatINR(receiptData.couponFee)}</span></div>}
                </div>
                <div className="mt-2 flex justify-between border-t border-gray-300 pt-1.5 text-sm font-extrabold">
                  <span>TOTAL CHARGED</span>
                  <span>{formatINR(receiptData.grandTotal)}</span>
                </div>
                {receiptData.surgeBonusPaid > 0 && (
                  <p className="mt-1 text-[10px] text-[#CC0C39]">
                    *Includes {formatINR(receiptData.surgeBonusPaid)} in pure hesitation surge taxes.
                  </p>
                )}
                {receiptData.saleCycles > 0 && <p className="mt-1 text-[10px] text-[#CC0C39]">*Chaos Sale reset {receiptData.saleCycles} time(s), raising base prices by 5% each time.</p>}
              </div>

              <div className="border-b-2 border-dashed border-gray-400 py-3">
                <p className="mb-1.5 font-bold uppercase text-gray-700">
                  Login Suffering Telemetry:
                </p>
                <div className="space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span>Total Login Elapsed Time</span>
                    <span className="font-bold">{formatDuration(elapsedLoginSeconds)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>@ Maze Wall Collisions</span>
                    <span className="font-bold">{mazeAttempts}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Rotary Dial Slips</span>
                    <span className="font-bold">{rotarySlips}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Password Commitment Slips</span>
                    <span className="font-bold">{passwordTugFailures}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ToS Speeding Violations (&gt;700 WPM)</span>
                    <span className="font-bold">{tosViolations}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shy Submit Button Dodges</span>
                    <span className="font-bold">{shyButtonDodges}</span>
                  </div>
                  <div className="flex justify-between"><span>Plinko Drops / Appeals</span><span className="font-bold">{receiptData.plinkoDrops}</span></div>
                  <div className="flex justify-between"><span>Fan Nudges</span><span className="font-bold">{receiptData.fanNudges}</span></div>
                  <div className="flex justify-between"><span>Coupon Attempts</span><span className="font-bold">{receiptData.couponAttempts}</span></div>
                  <div className="flex justify-between"><span>Warranty Decline Attempts</span><span className="font-bold">{receiptData.warrantyDeclineAttempts}</span></div>
                  <div className="flex justify-between"><span>Coupon Scam Triggered</span><span className="font-bold">{receiptData.couponScamTriggered ? 'YES (+50%)' : 'No'}</span></div>
                  <div className="flex justify-between"><span>Final Demographic Tax</span><span className="font-bold">{formatINR(receiptData.demographicTax)}</span></div>
                </div>
              </div>

              <div className="py-3 text-center">
                <p className="text-[10px] uppercase tracking-wider text-gray-500">
                  Official Scamazon Patience Grade
                </p>
                <p className="mt-0.5 text-lg font-extrabold text-[#CC0C39]">{patience.grade}</p>
                <p className="mt-1 text-[11px] text-gray-600">{patience.verdict}</p>

                <div className="mx-auto mt-3 flex h-8 w-48 items-stretch justify-center gap-[2px] opacity-80">
                  {[2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2].map(
                    (w, i) => (
                      <span key={i} className="bg-gray-900" style={{ width: `${w}px` }} />
                    )
                  )}
                </div>
                <p className="mt-1 text-[9px] tracking-widest text-gray-500">
                  {receiptData.orderId}-SHAME-2026
                </p>
              </div>

              <div className="mt-2 flex flex-col gap-2 font-sans">
                <button
                  type="button"
                  onClick={() => {
                    const text = `SCAMAZON RECEIPT OF SHAME (${receiptData.orderId})\nTotal: ${formatINR(receiptData.grandTotal)}\nAssigned Gender: ${receiptData.assignedGender} | Plinko Drops: ${receiptData.plinkoDrops}\nDemographic Tax: ${formatINR(receiptData.demographicTax)} | Coupon Scam: ${receiptData.couponScamTriggered ? 'YES' : 'No'} (+${formatINR(receiptData.couponFee)})\nLogin Time: ${formatDuration(elapsedLoginSeconds)}\nMaze Hits: ${mazeAttempts} | Rotary Slips: ${rotarySlips} | Password Commitment Slips: ${passwordTugFailures} | ToS Violations: ${tosViolations} | Submit Dodges: ${shyButtonDodges}\nPatience Grade: ${patience.grade}`;
                    navigator.clipboard?.writeText(text);
                    setCopiedReceipt(true);
                  }}
                  className="w-full rounded bg-[#232F3E] py-2 text-xs font-bold text-white hover:bg-[#37475A]"
                >
                  {copiedReceipt ? 'Copied Receipt to Clipboard!' : 'Copy Receipt of Shame'}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setReceiptData(null)}
                    className="rounded border border-gray-300 bg-white py-2 text-xs font-bold text-gray-800 hover:bg-gray-100"
                  >
                    Shop More Regrets
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReceiptData(null);
                      restartSession();
                    }}
                    className="inline-flex items-center justify-center gap-1 rounded bg-[#FFD814] py-2 text-xs font-bold text-gray-900 hover:bg-[#F7CA00]"
                  >
                    <RotateCcw size={12} /> Restart / Play Again
                  </button>
                </div>
              </div>
            </div>
            <div className="h-3.5 w-full receipt-edge-bottom" />
          </div>
        </div>
      )}
    </div>
  );
}
