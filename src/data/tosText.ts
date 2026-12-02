export const TOS_SECTIONS: { title: string; paragraphs: string[] }[] = [
  {
    title: 'SECTION 1: MANDATORY SURRENDER OF FREE WILL',
    paragraphs: [
      'By scrolling calmly past this sentence without triggering our proprietary eye-tracking velocity sensors, you ("The Valued Victim") enter into a binding, mildly inconvenient digital covenant with Scamazon MegaCorp Ltd. Reading Terms of Service faster than roughly seven hundred words per minute constitutes reckless impatience; any aggressive scroll-wheel flick teleports you right back to line one with a permanent mark on your Receipt of Shame.',
      'You affirm that all onboarding credentials—including counterweight-balanced emails, rotary-dialed phone numbers, hex-and-chess-protected passwords, and historical trivia age brackets—were submitted voluntarily under mild psychological pressure.',
    ],
  },
  {
    title: 'SECTION 2: DYNAMIC SURGE PRICING & HESITATION TAX',
    paragraphs: [
      'Scamazon operates an algorithmic Fairness-Adjacent Pricing Engine. Every five seconds you spend hesitating on the storefront adds ten Indian Rupees across our catalog. Should you pause to question why you need Dehydrated Water or a Wireless Extension Cord, prices will continue ascending harmoniously. Promotional badges such as "Verified Bot Favorite" signify only that our intern had thirty seconds left before lunch.',
    ],
  },
  {
    title: 'SECTION 3: DELIVERY EXCUSES & CART GUILT PROTOCOLS',
    paragraphs: [
      'Scamazon Prime VIP entitles you to our signature "Eventually" Logistics Network, spanning forty-five to ninety business days depending on tectonic drift and whether our courier’s scooter starts in the rain. Pre-Cracked Screen Protectors ship without bubble wrap to preserve authenticity.',
      'Once an item enters your cart, attempting to remove it initiates our Mandatory Guilt-Trip Intervention. Abandoning a Supreme Artisanal Brick directly threatens an anonymous executive’s yacht-polishing budget, causing the "Keep Item" button to swell with emotional hope.',
    ],
  },
  {
    title: 'SECTION 4: RECEIPT OF SHAME & FINAL ACKNOWLEDGMENT',
    paragraphs: [
      'Upon checkout, Scamazon generates a complimentary Thermal Receipt of Shame detailing your elapsed login duration, maze wall collisions, rotary slips, keypad wipes, ToS speeding tickets, and shy submit rejections, alongside your official Patience Grade. All frustration metrics remain persisted locally until you bravely click Restart / Play Again.',
      'By checking the consent box once unlocked, you waive all class-action complaints, refund illusions, and polite support tickets, confirming you scrolled slowly enough to fool a remarkably petty JavaScript velocity listener. Thank you for choosing Scamazon—Earth’s Least Customer-Centric Company. May your cursor stay steady, your email stay level, your chess openings remain sharp, and your wallet remain perpetually open.',
    ],
  },
];

export const TOS_WORD_COUNT = TOS_SECTIONS.reduce(
  (sum, sec) =>
    sum +
    sec.title.split(/\s+/).length +
    sec.paragraphs.reduce((pSum, p) => pSum + p.split(/\s+/).length, 0),
  0
);
