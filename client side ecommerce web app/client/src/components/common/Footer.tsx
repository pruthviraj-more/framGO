import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Zap, ShieldCheck, Mail, CheckCircle2, Globe, Truck, FileText } from 'lucide-react';
import { newsletterSchema } from '../../utils/validation';
import { useToast } from '../../context/ToastContext';

export const Footer: React.FC = () => {
  const { addToast } = useToast();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const result = newsletterSchema.safeParse({ email });
    if (!result.success) {
      setErrorMsg(result.error.errors[0]?.message || 'Please enter a valid email');
      return;
    }

    setSubscribed(true);
    addToast('success', 'You are subscribed', 'You are on the list for new products and lab reports.');
  };

  return (
    <footer className="bg-onyx text-surface-dim pt-16 pb-12 border-t border-onyx-border">
      {/* Credibility & Logistics Highlights */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 border-b border-onyx-border/80">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded bg-onyx-card border border-onyx-border flex items-center justify-center flex-shrink-0 text-lime-primary">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-sans font-bold text-sm uppercase tracking-wider text-white">
                ISO-17025 lab tested
              </h4>
              <p className="font-sans text-xs text-surface-border mt-1 leading-relaxed">
                Every batch is lab tested for purity, heavy metals, and banned substances before it leaves our warehouse.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded bg-onyx-card border border-onyx-border flex items-center justify-center flex-shrink-0 text-lime-primary">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-sans font-bold text-sm uppercase tracking-wider text-white">
                Carbon-neutral shipping
              </h4>
              <p className="font-sans text-xs text-surface-border mt-1 leading-relaxed">
                Ships from our Austin warehouse. Free standard shipping on orders over $80.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded bg-onyx-card border border-onyx-border flex items-center justify-center flex-shrink-0 text-lime-primary">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-sans font-bold text-sm uppercase tracking-wider text-white">
                30-day guarantee
              </h4>
              <p className="font-sans text-xs text-surface-border mt-1 leading-relaxed">
                If our supplements or training gear do not meet your standards, return them within 30 days.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Newsletter */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-lime-primary flex items-center justify-center rounded">
                <Zap className="w-5 h-5 text-onyx" />
              </div>
              <span className="font-sans font-black text-xl tracking-tight uppercase text-white">
                KINETIC<span className="text-lime-primary">LAB</span>
              </span>
            </Link>
            <p className="font-sans text-xs text-surface-border leading-relaxed max-w-sm">
              Kinetic Lab makes lab-tested supplements, comfortable training gear, and solid lifting equipment for athletes.
            </p>

            <div className="pt-2">
              <h5 className="font-mono text-xs uppercase tracking-widest text-lime-primary font-bold mb-2">
                News and new products every two weeks
              </h5>
              {subscribed ? (
                <div className="flex items-center gap-2 p-3 rounded bg-onyx-card border border-lime-primary/40 text-lime-primary font-mono text-xs">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>You are on the list. Watch your inbox.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="athlete@domain.com"
                      className="bg-onyx-card border border-onyx-border text-white text-xs px-3.5 py-2.5 rounded focus:outline-none focus:border-lime-primary flex-grow font-mono"
                    />
                    <button
                      type="submit"
                      className="bg-lime-primary text-onyx hover:bg-lime-hover font-mono text-xs uppercase font-bold px-4 py-2.5 rounded transition-colors"
                    >
                      Join
                    </button>
                  </div>
                  {errorMsg && <p className="text-red-400 text-xs font-mono">{errorMsg}</p>}
                </form>
              )}
            </div>
          </div>

          {/* Catalog Navigation */}
          <div>
            <h5 className="font-mono text-xs uppercase tracking-widest text-white font-bold mb-4">
              Catalog
            </h5>
            <ul className="space-y-2.5 text-xs font-sans text-surface-border">
              <li>
                <Link to="/shop" className="hover:text-lime-primary transition-colors">
                  Shop All Products
                </Link>
              </li>
              <li>
                <Link to="/category/supplements" className="hover:text-lime-primary transition-colors">
                  Whey Isolate & Proteins
                </Link>
              </li>
              <li>
                <Link to="/category/supplements" className="hover:text-lime-primary transition-colors">
                  Creapure® & creatine
                </Link>
              </li>
              <li>
                <Link to="/category/apparel" className="hover:text-lime-primary transition-colors">
                  Compression Training Tights
                </Link>
              </li>
              <li>
                <Link to="/category/hardware" className="hover:text-lime-primary transition-colors">
                  Calibrated Steel Plates
                </Link>
              </li>
              <li>
                <Link to="/category/accessories" className="hover:text-lime-primary transition-colors">
                  Stainless Flasks & Sleeves
                </Link>
              </li>
            </ul>
          </div>

          {/* Post-Purchase & Account */}
          <div>
            <h5 className="font-mono text-xs uppercase tracking-widest text-white font-bold mb-4">
              Your account
            </h5>
            <ul className="space-y-2.5 text-xs font-sans text-surface-border">
              <li>
                <Link to="/account" className="hover:text-lime-primary transition-colors">
                  My account
                </Link>
              </li>
              <li>
                <Link to="/account?tab=orders" className="hover:text-lime-primary transition-colors">
                  Track orders
                </Link>
              </li>
              <li>
                <Link to="/account?tab=subscriptions" className="hover:text-lime-primary transition-colors">
                  Auto-refill plans
                </Link>
              </li>
              <li>
                <Link to="/account?tab=locker" className="hover:text-lime-primary transition-colors">
                  Saved items (wishlist)
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-lime-primary transition-colors">
                  View bag
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Policies */}
          <div>
            <h5 className="font-mono text-xs uppercase tracking-widest text-white font-bold mb-4">
              Help & policies
            </h5>
            <ul className="space-y-2.5 text-xs font-sans text-surface-border">
              <li>
                <Link to="/about" className="hover:text-lime-primary transition-colors">
                  Our standards and testing
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-lime-primary transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-lime-primary transition-colors">
                  Get help
                </Link>
              </li>
              <li>
                <Link to="/policies/shipping" className="hover:text-lime-primary transition-colors">
                  Shipping policy
                </Link>
              </li>
              <li>
                <Link to="/policies/returns" className="hover:text-lime-primary transition-colors">
                  Returns & Guarantee
                </Link>
              </li>
              <li>
                <Link to="/policies/privacy" className="hover:text-lime-primary transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/terms" className="hover:text-lime-primary transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Telemetry Ribbon */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-onyx-border text-xs font-mono text-surface-textMuted flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span>© {new Date().getFullYear()} KINETIC LAB CORP.</span>
          <span>•</span>
          <span className="text-lime-primary">ALL RIGHTS RESERVED</span>
          <span>•</span>
          <span>AUSTIN, TX</span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>SECURE: 256-BIT SSL ENCRYPTED</span>
          </div>
          <div className="flex items-center gap-1 text-white">
            <Globe className="w-3.5 h-3.5 text-lime-primary" />
            <span>USD ($)</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

