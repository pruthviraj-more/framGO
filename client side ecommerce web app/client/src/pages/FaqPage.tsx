import React, { useState } from 'react';
import { ChevronDown, HelpCircle, Search, Sparkles } from 'lucide-react';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

interface FaqItem {
  question: string;
  answer: string;
  category: 'supplements' | 'apparel' | 'hardware' | 'shipping' | 'subscriptions';
}

const FAQS: FaqItem[] = [
  {
    category: 'supplements',
    question: 'How do you make sure your Whey Isolate has no banned substances?',
    answer: 'We hold every batch of Kinetic Lab Cold-Filtered Whey Isolate before it ships. We send each batch to an ISO-17025 lab for testing. The lab checks for heavy metals, germs, and over 285 WADA-banned substances under the Informed-Sport program. You can view the batch certificates online.',
  },
  {
    category: 'supplements',
    question: 'Why is cold-flow microfiltration better than ion-exchange whey?',
    answer: 'Ion-exchange whey uses harsh chemicals and heat. This can damage helpful parts of the protein, like immunoglobulins, lactoferrin, and glycomacropeptides. Our cold-ceramic microfiltration keeps the protein in its natural form. It also keeps fats and lactose below 1%. This makes it easy to digest with no bloating.',
  },
  {
    category: 'apparel',
    question: 'How does 22-26 mmHg compression help me perform better?',
    answer: 'This compression is tightest at the ankle and gets lighter as it goes up your leg. This helps blood flow back to your heart. It also reduces muscle shaking when you jump or sprint and can help reduce muscle soreness after your workout.',
  },
  {
    category: 'hardware',
    question: 'How accurate is the weight of your steel competition plates?',
    answer: 'We machine and balance our Calibrated Steel Competition Discs carefully. Each plate is within ±10 grams of the weight shown. They also meet IPF rules for size and sleeve thickness.',
  },
  {
    category: 'shipping',
    question: 'How do you ship temperature-sensitive items in a carbon-neutral way?',
    answer: 'We ship orders with temperature-sensitive products from our Austin Shipping Center in insulated packaging with eco-friendly cooling packs. We use shipping partners with certified carbon-offset shipping and temperature tracking during delivery.',
  },
  {
    category: 'subscriptions',
    question: 'Can I change my refill schedule or pause it without a fee?',
    answer: 'Yes. In your account, you can change your delivery schedule (every 30, 60, or 90 days), skip a delivery, or pause refills at any time with one click. There are no cancellation fees and no long-term contracts.',
  },
];

export const FaqPage: React.FC = () => {
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openIndexes, setOpenIndexes] = useState<number[]>([0]);

  const toggleIndex = (i: number) => {
    setOpenIndexes((prev) =>
      prev.includes(i) ? prev.filter((item) => item !== i) : [...prev, i]
    );
  };

  const filtered = FAQS.filter((faq) => {
    const matchesCat = selectedCat === 'all' || faq.category === selectedCat;
    const matchesQuery =
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Breadcrumbs items={[{ label: 'Help & FAQ' }]} />

      <div className="border-b border-surface-border pb-6">
        <span className="font-mono text-xs uppercase font-bold tracking-widest text-lime-dim bg-lime-light px-2.5 py-1 rounded border border-lime-primary/40 inline-block mb-2">
          HELP & ANSWERS
        </span>
        <h1 className="font-sans font-black text-3xl sm:text-4xl uppercase tracking-tight text-onyx">
          Frequently Asked Questions
        </h1>
        <p className="font-sans text-xs text-surface-textMuted mt-1">
          Learn about our products, testing, sizing, shipping, and orders.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2 font-mono text-xs">
        {[
          { label: 'All Questions', value: 'all' },
          { label: 'Supplements', value: 'supplements' },
          { label: 'Gym Wear', value: 'apparel' },
          { label: 'Workout Equipment', value: 'hardware' },
          { label: 'Shipping', value: 'shipping' },
          { label: 'Refill Subscriptions', value: 'subscriptions' },
        ].map((c) => (
          <button
            key={c.value}
            type="button"
            onClick={() => setSelectedCat(c.value)}
            className={`px-3.5 py-1.5 rounded border transition-colors uppercase font-bold ${
              selectedCat === c.value
                ? 'bg-onyx text-white border-onyx'
                : 'bg-surface-card border-surface-border text-surface-textMuted hover:border-onyx hover:text-onyx'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Accordions */}
      <div className="space-y-3">
        {filtered.map((item, index) => {
          const isOpen = openIndexes.includes(index);
          return (
            <div
              key={index}
              className="bg-surface-card rounded-lg border border-surface-border overflow-hidden shadow-sm"
            >
              <button
                type="button"
                onClick={() => toggleIndex(index)}
                className="w-full p-5 text-left flex justify-between items-center gap-4 hover:bg-surface-light transition-colors"
              >
                <span className="font-sans font-bold text-sm text-onyx">{item.question}</span>
                <ChevronDown
                  className={`w-4 h-4 text-onyx transition-transform flex-shrink-0 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-xs font-sans text-surface-textMuted leading-relaxed border-t border-surface-borderLight">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

