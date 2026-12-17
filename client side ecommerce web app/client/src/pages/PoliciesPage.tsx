import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, Truck, RotateCcw, Lock, FileText } from 'lucide-react';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

export const PoliciesPage: React.FC = () => {
  const { type = 'shipping' } = useParams<{ type?: string }>();

  const activePolicy = type.toLowerCase();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Breadcrumbs items={[{ label: 'Policies' }, { label: activePolicy.toUpperCase() }]} />

      <div className="border-b border-surface-border pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <span className="font-mono text-xs uppercase font-bold tracking-widest text-lime-dim bg-lime-light px-2.5 py-1 rounded border border-lime-primary/40 inline-block mb-2">
            STORE POLICIES
          </span>
          <h1 className="font-sans font-black text-3xl sm:text-4xl uppercase tracking-tight text-onyx">
            {activePolicy === 'shipping' && 'Shipping & Delivery'}
            {activePolicy === 'returns' && '30-Day Satisfaction Guarantee & Returns'}
            {activePolicy === 'privacy' && 'Privacy & Data Safety'}
            {activePolicy === 'terms' && 'Terms & Safety Guidelines'}
          </h1>
        </div>

        {/* Tab switchers */}
        <div className="flex flex-wrap gap-2 font-mono text-xs">
          <Link
            to="/policies/shipping"
            className={`px-3 py-1.5 rounded border uppercase font-bold ${
              activePolicy === 'shipping' ? 'bg-onyx text-white border-onyx' : 'bg-surface-card border-surface-border text-onyx'
            }`}
          >
            Shipping
          </Link>
          <Link
            to="/policies/returns"
            className={`px-3 py-1.5 rounded border uppercase font-bold ${
              activePolicy === 'returns' ? 'bg-onyx text-white border-onyx' : 'bg-surface-card border-surface-border text-onyx'
            }`}
          >
            Returns
          </Link>
          <Link
            to="/policies/privacy"
            className={`px-3 py-1.5 rounded border uppercase font-bold ${
              activePolicy === 'privacy' ? 'bg-onyx text-white border-onyx' : 'bg-surface-card border-surface-border text-onyx'
            }`}
          >
            Privacy
          </Link>
          <Link
            to="/policies/terms"
            className={`px-3 py-1.5 rounded border uppercase font-bold ${
              activePolicy === 'terms' ? 'bg-onyx text-white border-onyx' : 'bg-surface-card border-surface-border text-onyx'
            }`}
          >
            Terms
          </Link>
        </div>
      </div>

      <div className="bg-surface-card rounded-lg border border-surface-border p-8 md:p-12 space-y-6 leading-relaxed font-sans text-xs text-surface-textMuted shadow-sm">
        {activePolicy === 'shipping' && (
          <div className="space-y-4">
            <h3 className="font-sans font-black text-base uppercase text-onyx">
              1. Shipping from Our Austin Center
            </h3>
            <p>
              We ship all orders from our temperature-controlled facility in Austin, Texas. Orders placed before 1:00 PM CST ship the same business day. Standard shipping takes 2–4 business days within the contiguous United States.
            </p>

            <h3 className="font-sans font-black text-base uppercase text-onyx">
              2. Carbon-Neutral Shipping
            </h3>
            <p>
              Kinetic Lab offsets 100% of the carbon from shipping through certified climate projects. Orders of $80.00 or more get free standard carbon-neutral shipping automatically.
            </p>

            <h3 className="font-sans font-black text-base uppercase text-onyx">
              3. Large and Heavy Equipment
            </h3>
            <p>
              Orders that include Calibrated Steel Competition Plates or barbells over 50kg ship by freight with liftgate service. The carrier will contact you to schedule a delivery time.
            </p>
          </div>
        )}

        {activePolicy === 'returns' && (
          <div className="space-y-4">
            <h3 className="font-sans font-black text-base uppercase text-onyx">
              1. 30-Day Satisfaction Guarantee
            </h3>
            <p>
              If our supplements or training clothes do not meet your expectations, you can request a return within 30 days of delivery. If you have used up to 50% of a supplement, you can still get a full refund or store credit.
            </p>

            <h3 className="font-sans font-black text-base uppercase text-onyx">
              2. Equipment Warranty
            </h3>
            <p>
              Our conditioning plates, Cerakote barbells, and stainless flasks come with long warranties. Steel discs are covered for up to 10 years against casting breaks.
            </p>
          </div>
        )}

        {activePolicy === 'privacy' && (
          <div className="space-y-4">
            <h3 className="font-sans font-black text-base uppercase text-onyx">
              1. How We Protect Your Data
            </h3>
            <p>
              We take care of your personal data, fitness data, and training preferences. We do not sell, rent, or share your data with third-party advertisers.
            </p>

            <h3 className="font-sans font-black text-base uppercase text-onyx">
              2. Safe Payments
            </h3>
            <p>
              We protect your payment details with 256-bit AES encryption through certified PCI-DSS payment providers. We never store your full card number in our database.
            </p>
          </div>
        )}

        {activePolicy === 'terms' && (
          <div className="space-y-4">
            <h3 className="font-sans font-black text-base uppercase text-onyx">
              1. General Terms
            </h3>
            <p>
              By using the Kinetic Lab store, you agree to follow our product guidance, age rules (18+ for performance supplements), and suggested serving sizes.
            </p>

            <h3 className="font-sans font-black text-base uppercase text-onyx">
              2. Medical Disclaimer
            </h3>
            <p>
              Statements on this website have not been reviewed by the FDA. Our products are not meant to diagnose, treat, cure, or prevent any disease. Talk to a doctor before using high-stimulant supplements or starting an intense training plan.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

