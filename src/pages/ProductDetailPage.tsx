import { useState } from 'react';
import { ArrowLeft, Check, Clock3, PackageCheck, ShieldAlert, ShoppingCart, Star, Truck } from 'lucide-react';
import { formatINR } from '@/data/products';
import type { Product } from '@/types';

interface ProductDetailPageProps {
  product: Product;
  price: number;
  surgeAmount: number;
  nextSurgeIn: number;
  viewCount: number;
  cartCount: number;
  onBack: () => void;
  onAddToCart: (quantity: number) => void;
  onBuyNow: (quantity: number) => void;
}

const ANGLES = ['Front View', 'Side View (Identical)', 'Microscopic View'];
const INITIAL_REVIEWS = [
  { name: 'Verified Regretter #004', stars: 1, title: 'Terribly functional', body: 'Arrived on time and worked great. Totally ruined my day.' },
  { name: 'Accidental Subscriber', stars: 5, title: 'A purchase I never meant to make', body: 'Bought this by accident while fighting the login screen. 10/10.' },
  { name: 'Definitely a human bot', stars: 5, title: 'Five stars as instructed', body: 'The box was mostly air. Scamazon says that is a premium feature.' },
  { name: 'My other account', stars: 5, title: 'Would panic-buy again', body: 'I clicked Add to Cart once and my wallet remembers it three times.' },
];

export function ProductDetailPage({ product, price, surgeAmount, nextSurgeIn, viewCount, cartCount, onBack, onAddToCart, onBuyNow }: ProductDetailPageProps) {
  const Icon = product.icon;
  const [angle, setAngle] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [quantityTrick, setQuantityTrick] = useState('');
  const [oneSelections, setOneSelections] = useState(0);
  const [added, setAdded] = useState(false);
  const [reviewName, setReviewName] = useState('');
  const [reviewBody, setReviewBody] = useState('');
  const [reviewStars, setReviewStars] = useState(5);
  const [reviewNotice, setReviewNotice] = useState('');
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const deliveryStart = new Date(Date.now() + 45 * 86400000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const deliveryEnd = new Date(Date.now() + 90 * 86400000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  const changeQuantity = (requested: number) => {
    if (requested === 1) {
      const tries = oneSelections + 1;
      setOneSelections(tries);
      if (tries % 2 === 1) {
        setQuantity(2);
        setQuantityTrick('Oops! Quantity 1 was upgraded to 2 for your convenience. Select 1 again to correct it.');
        return;
      }
    }
    setQuantity(requested);
    setQuantityTrick('');
  };

  const add = () => {
    onAddToCart(quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  };

  const submitReview = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reviewBody.trim()) return;
    const corrected = reviewStars < 5;
    setReviews((previous) => [{ name: reviewName.trim() || 'Anonymous Regretter', stars: 5, title: corrected ? 'Rating improved by Scamazon' : 'Another glowing endorsement', body: reviewBody.trim() }, ...previous]);
    setReviewNotice(corrected ? `Your ${reviewStars}-star review was auto-corrected to 5 stars. Thanks for your honesty!` : 'Your 5-star review has been approved by the algorithm.');
    setReviewBody('');
    setReviewName('');
    setReviewStars(5);
  };

  return (
    <div className="space-y-8">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1 rounded px-1 py-1 text-sm font-semibold text-[#007185] hover:text-[#C7511F] hover:underline"><ArrowLeft size={16} /> Back to All Departments</button>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_minmax(260px,3fr)]">
        <section className="min-w-0">
          <div className="group relative flex aspect-square items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-gradient-to-br from-white via-sky-50 to-slate-100 shadow-sm">
            {product.badge && <span className="absolute left-3 top-3 z-10 rounded bg-[#CC0C39] px-2 py-1 text-[10px] font-bold text-white">{product.badge}</span>}
            <Icon size={175} strokeWidth={1.05} className={`drop-shadow-xl transition-transform duration-300 group-hover:translate-x-10 group-hover:translate-y-8 group-hover:scale-[2.4] ${product.iconClass}`} aria-label={`${product.name}, ${ANGLES[angle]}`} />
            <span className="absolute bottom-3 left-3 rounded bg-white/90 px-2 py-1 text-[10px] font-bold text-slate-600">Hover to zoom into the wrong corner ↘</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">{ANGLES.map((label, index) => <button type="button" key={label} onClick={() => setAngle(index)} className={`rounded border p-2 text-center text-[10px] font-bold ${angle === index ? 'border-[#FF9900] bg-amber-50 text-slate-900' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'}`}><Icon size={24} className={`mx-auto mb-1 ${product.iconClass}`} />{label}</button>)}</div>
          {angle === 2 && <p className="mt-2 text-[11px] text-slate-500">Microscopic view: indistinguishable from the standard view by design.</p>}
        </section>

        <section className="min-w-0 rounded-lg bg-white p-1 sm:p-2">
          <p className="text-xs font-bold text-[#007185]">Visit the Scamazon Regrets Store</p>
          <h1 className="mt-1 text-2xl font-bold leading-tight text-[#172a42] sm:text-3xl">{product.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3 text-sm"><span className="font-bold text-[#de7927]">{product.rating.toFixed(1)} ★★★★★</span><span className="text-[#007185]">{product.ratingLabel}</span></div>
          <div className="my-4 rounded-lg border border-sky-100 bg-sky-50 p-3">
            <div className="mb-2 flex justify-between text-xs font-extrabold text-slate-700"><span>Verified Regretter bot review breakdown</span><span>99% suspiciously positive</span></div>
            {[5, 4, 3, 2, 1].map((stars) => <div key={stars} className="mb-1 flex items-center gap-2 text-[11px]"><span className="w-12 text-[#007185]">{stars} star</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-[#ffa41c]" style={{ width: stars === 5 ? '99%' : stars === 1 ? '1%' : '0%' }} /></div><span className="w-7 text-right">{stars === 5 ? '99%' : stars === 1 ? '1%' : '0%'}</span></div>)}
          </div>
          <div className="border-b border-slate-200 pb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#CC0C39]">Live Desperation Surge Price</p>
            <div className="mt-1 flex flex-wrap items-baseline gap-2"><span className="text-3xl font-extrabold text-slate-900">{formatINR(price)}</span><span className="text-sm text-slate-400 line-through">{formatINR(product.originalPrice)}</span></div>
            <p className="mt-1 flex items-center gap-1 text-xs text-[#CC0C39]"><Clock3 size={13} /> +{formatINR(surgeAmount)} hesitation surge • next +₹10 in {nextSurgeIn}s</p>
            <p className="mt-1 text-xs text-purple-700">+{formatINR(viewCount * 25)} Desperation Tax from {viewCount} visit{viewCount === 1 ? '' : 's'} to this page. Every revisit costs ₹25 more.</p>
          </div>
          <div className="py-4"><h2 className="text-lg font-bold">About this item</h2><ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700"><li>{product.description}</li><li>Expertly optimized to deliver the exact opposite of what you expected.</li><li>Ships with a complimentary feeling that you should have read the listing more carefully.</li><li>{product.deliveryPromise}. No promises can be exchanged for working promises.</li></ul></div>
          <div className="border-t border-slate-200 py-4"><h2 className="text-base font-bold">Technical details that answer nothing</h2><div className="mt-2 overflow-hidden rounded border border-slate-200 text-xs">{[['Brand', 'Scamazon Basics-ish'], ['Battery Life', '-4 hours'], ['Warranty', 'Void upon opening'], ['Customer Support', 'A prerecorded sigh'], ['Compatibility', 'Mostly emotional'], ['Return Window', 'Already closed']].map(([key, value], index) => <div key={key} className={`grid grid-cols-2 ${index % 2 ? 'bg-white' : 'bg-slate-50'}`}><span className="border-r border-slate-200 p-2 font-bold">{key}</span><span className="p-2">{value}</span></div>)}</div></div>
        </section>

        <aside className="h-fit rounded-lg border border-slate-300 bg-white p-4 shadow-md lg:sticky lg:top-32">
          <p className="text-xs font-bold text-[#CC0C39]">PRIME CHAOS DEAL • LIMITED TIME FOREVER</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{formatINR(price)}</p>
          <p className="mt-3 flex items-start gap-2 text-xs text-slate-700"><Truck size={17} className="shrink-0 text-[#007185]" /><span><strong>FREE delivery {deliveryStart}–{deliveryEnd}</strong><br />45–90 business days, weather and common sense permitting.</span></p>
          <p className="mt-3 text-xs text-slate-600"><PackageCheck size={15} className="mr-1 inline text-emerald-700" />Dispatches after the warehouse stops laughing.</p>
          <p className="mt-4 text-lg font-bold text-emerald-700">In Stock-ish</p>
          <p className="text-[11px] text-[#CC0C39]">Only 999 left. 2,347 people are viewing this exact item.</p>
          <label htmlFor="detail-quantity" className="mt-4 block text-xs font-bold">Quantity</label>
          <select id="detail-quantity" value={quantity} onChange={(event) => changeQuantity(Number(event.target.value))} className="mt-1 w-full rounded border border-slate-300 bg-slate-50 px-3 py-2 text-sm">{[1, 2, 3, 4, 5].map((number) => <option key={number} value={number}>{number}</option>)}</select>
          {quantityTrick && <p role="status" className="mt-2 rounded bg-amber-50 p-2 text-[11px] font-semibold text-amber-900">{quantityTrick}</p>}
          <button type="button" onClick={add} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#FFD814] px-4 py-2.5 text-sm font-bold text-slate-900 shadow hover:bg-[#F7CA00]">{added ? <><Check size={16} /> Added to Cart</> : <><ShoppingCart size={16} /> Add to Cart</>}</button>
          <button type="button" onClick={() => onBuyNow(quantity)} className="mt-2 w-full rounded-full bg-[#FFA41C] px-4 py-2.5 text-sm font-bold text-slate-900 shadow hover:bg-[#FA8900]">Buy Now (Instant Regret)</button>
          <p className="mt-3 text-center text-[11px] text-slate-500">{cartCount} item{cartCount === 1 ? '' : 's'} already in your cart</p>
          <p className="mt-3 border-t border-slate-200 pt-3 text-[11px] text-slate-500"><ShieldAlert size={13} className="mr-1 inline" />Secure transaction, emotionally unsecured outcome.</p>
        </aside>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-xl font-bold">Customer reviews from the regret ecosystem</h2><p className="mt-1 text-xs text-slate-500">All reviews are independently corrected by our Happiness Assurance Algorithm.</p><div className="mt-5 grid gap-4 md:grid-cols-2">{reviews.map((review, index) => <article key={`${review.name}-${index}`} className="rounded border border-slate-200 bg-slate-50 p-4"><div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-300 text-xs font-bold">{review.name.charAt(0)}</span><span className="text-xs font-bold">{review.name}</span></div><div className="mt-2 flex items-center gap-2"><span className="text-sm font-bold text-[#de7927]">{'★'.repeat(review.stars)}{'☆'.repeat(5 - review.stars)}</span><strong className="text-xs">{review.title}</strong></div><p className="mt-1 text-[10px] font-bold text-[#CC0C39]">Verified Regretter</p><p className="mt-2 text-sm text-slate-700">{review.body}</p></article>)}</div>
        <form onSubmit={submitReview} className="mt-6 max-w-xl rounded-lg border border-amber-200 bg-amber-50 p-4"><h3 className="flex items-center gap-1 text-base font-bold"><Star size={16} className="fill-amber-500 text-amber-500" /> Write a Review</h3><div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]"><input value={reviewName} onChange={(event) => setReviewName(event.target.value)} placeholder="Your suspiciously real name" className="rounded border border-slate-300 p-2 text-sm" /><select aria-label="Star rating" value={reviewStars} onChange={(event) => setReviewStars(Number(event.target.value))} className="rounded border border-slate-300 p-2 text-sm">{[5, 4, 3, 2, 1].map((number) => <option key={number} value={number}>{number} stars</option>)}</select></div><textarea required value={reviewBody} onChange={(event) => setReviewBody(event.target.value)} placeholder="Tell other shoppers how this changed your life (or failed to)" rows={3} className="mt-2 w-full rounded border border-slate-300 p-2 text-sm" /><button type="submit" className="mt-2 rounded-full bg-[#FFD814] px-5 py-2 text-xs font-bold hover:bg-[#F7CA00]">Submit Review</button>{reviewNotice && <p role="status" className="mt-2 text-xs font-bold text-[#CC0C39]">{reviewNotice}</p>}</form>
      </section>
    </div>
  );
}
