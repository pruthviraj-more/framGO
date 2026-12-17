import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Zap,
  ArrowRight,
  Truck,
  CheckCircle2,
  Activity,
  Layers,
  Award,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { Product } from '../types/product';
import { productService } from '../services/productService';
import { ProductCard } from '../components/common/ProductCard';
import { QuickViewModal } from '../components/common/QuickViewModal';
import { formatCurrency } from '../utils/formatters';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { addToast } = useToast();

  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const featured = await productService.getFeaturedProducts();
      const trending = await productService.getTrendingProducts();
      setFeaturedProducts(featured);
      setTrendingProducts(trending);
    };
    loadData();
  }, []);

  const flagshipProduct = featuredProducts.find((p) => p.slug === 'cold-filtered-whey-isolate') || featuredProducts[0];

  const handleBundleAdd = () => {
    if (!flagshipProduct || !flagshipProduct.bundleOffer) return;
    const bundle = flagshipProduct.bundleOffer;

    flagshipProduct.bundleOffer.items.forEach((item) => {
      // Find full product
      productService.getProductById(item.productId).then((fullP) => {
        if (fullP) {
          addToCart(fullP, fullP.variants[0], 1, false);
        }
      });
    });

    addToast('success', 'Muscle building bundle added', `${bundle.title} added with 20% savings.`);
  };

  return (
    <div className="space-y-16 pb-20">
      {/* 1. EDITORIAL SPLIT HERO SECTION */}
      <section className="relative bg-onyx text-white overflow-hidden border-b border-onyx-border">
        {/* Background telemetry grid subtle pattern */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#c6f36b_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Bold Typography & CTAs */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-onyx-card border border-lime-primary/40 font-mono text-xs text-lime-primary">
                <span className="w-2 h-2 rounded-full bg-lime-primary animate-ping inline-block" />
                <span className="font-bold">NEW ARRIVALS: SEASON 04</span>
              </div>

              <h1 className="font-sans font-black text-4xl sm:text-6xl lg:text-7xl tracking-tighter uppercase leading-[0.92]">
                MADE FOR SERIOUS TRAINING. <br />
                <span className="text-lime-primary">NO COMPROMISES.</span>
              </h1>

              <p className="font-sans text-base sm:text-lg text-surface-border leading-relaxed max-w-xl">
                Kinetic Lab makes lab-tested supplements, compression gear, and lifting equipment for athletes. Small gains can lead to big results.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  to="/shop"
                  className="bg-lime-primary text-onyx hover:bg-lime-hover px-8 py-4 rounded font-mono text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg hover:shadow-lime-primary/20"
                >
                  <span>SHOP ALL PRODUCTS</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/category/supplements"
                  className="bg-onyx-card text-white hover:bg-onyx-elevated border border-onyx-border px-8 py-4 rounded font-mono text-xs font-bold uppercase tracking-wider transition-all"
                >
                  SHOP SUPPLEMENTS
                </Link>
              </div>

              {/* Live Telemetry Bar */}
              <div className="pt-6 border-t border-onyx-border/70 grid grid-cols-3 gap-4 text-xs font-mono text-surface-textMuted">
                <div>
                  <span className="block font-black text-white text-base">99.8%</span>
                  <span className="text-[11px] uppercase">Average lab purity</span>
                </div>
                <div>
                  <span className="block font-black text-white text-base">ISO-17025</span>
                  <span className="text-[11px] uppercase">Independent lab tested</span>
                </div>
                <div>
                  <span className="block font-black text-white text-base">ZERO</span>
                  <span className="text-[11px] uppercase">Banned substances</span>
                </div>
              </div>
            </div>

            {/* Right Column: Dynamic Split-Screen Imagery */}
            <div className="lg:col-span-5 relative">
              <div className="relative aspect-[4/5] rounded-lg overflow-hidden border border-onyx-border shadow-2xl group">
                <img
                  src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1200&q=80"
                  alt="Kinetic Lab Athlete Training"
                  className="w-full h-full object-cover object-center filter brightness-95 group-hover:scale-105 transition-transform duration-700"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-onyx via-transparent to-transparent opacity-80" />

                {/* Floating Batch Card Overlay */}
                <div className="absolute bottom-6 left-6 right-6 p-4 rounded bg-onyx/90 backdrop-blur-md border border-lime-primary/40 space-y-2">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-lime-primary font-bold">BATCH #KL-8849 LAB CHECKED</span>
                    <span className="text-surface-border">AUSTIN BIO-LAB</span>
                  </div>
                  <h4 className="font-sans font-bold text-sm text-white">
                    Cold-Filtered Whey Isolate 2.2kg
                  </h4>
                  <div className="flex justify-between items-center pt-1 border-t border-onyx-border">
                    <span className="font-mono text-xs text-lime-primary font-bold">$92.00</span>
                    <Link
                      to="/product/cold-filtered-whey-isolate"
                      className="font-mono text-[11px] uppercase text-white hover:text-lime-primary flex items-center gap-1 font-bold"
                    >
                      <span>View details</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE TRIPLE STANDARD CREDIBILITY BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-surface-card rounded-lg border border-surface-border p-6 md:p-8 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-surface-border">
            <div className="flex items-start gap-4 md:pr-6 pt-4 md:pt-0">
              <div className="w-12 h-12 rounded bg-surface-dim border border-surface-border flex items-center justify-center flex-shrink-0 text-onyx">
                <Award className="w-6 h-6 text-lime-dim" />
              </div>
              <div className="space-y-1">
                <span className="font-mono text-[10px] uppercase font-bold text-surface-textMuted tracking-wider">
                  STANDARD 01
                </span>
                <h3 className="font-sans font-bold text-sm uppercase text-onyx">
                  ISO-17025 lab tested
                </h3>
                <p className="font-sans text-xs text-surface-textMuted leading-relaxed">
                  Every batch is tested by an outside lab for strength and safety.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 md:px-6 pt-4 md:pt-0">
              <div className="w-12 h-12 rounded bg-surface-dim border border-surface-border flex items-center justify-center flex-shrink-0 text-onyx">
                <ShieldCheck className="w-6 h-6 text-lime-dim" />
              </div>
              <div className="space-y-1">
                <span className="font-mono text-[10px] uppercase font-bold text-surface-textMuted tracking-wider">
                  STANDARD 02
                </span>
                <h3 className="font-sans font-bold text-sm uppercase text-onyx">
                  Informed-Sport Certified
                </h3>
                <p className="font-sans text-xs text-surface-textMuted leading-relaxed">
                  No WADA-banned substances. Outside audits help keep pro athletes and lifters safe.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 md:pl-6 pt-4 md:pt-0">
              <div className="w-12 h-12 rounded bg-surface-dim border border-surface-border flex items-center justify-center flex-shrink-0 text-onyx">
                <Truck className="w-6 h-6 text-lime-dim" />
              </div>
              <div className="space-y-1">
                <span className="font-mono text-[10px] uppercase font-bold text-surface-textMuted tracking-wider">
                  STANDARD 03
                </span>
                <h3 className="font-sans font-bold text-sm uppercase text-onyx">
                  Carbon-neutral shipping
                </h3>
                <p className="font-sans text-xs text-surface-textMuted leading-relaxed">
                  100% carbon-offset shipping from our Austin warehouse.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FOUR CORE CATEGORIES PROTOCOL MATRIX */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-surface-border pb-4">
          <div>
            <span className="font-mono text-xs uppercase font-bold tracking-widest text-surface-textMuted">
              SHOP BY CATEGORY
            </span>
            <h2 className="font-sans font-black text-2xl sm:text-3xl uppercase tracking-tight text-onyx mt-1">
              Pick your training gear
            </h2>
          </div>
          <Link
            to="/shop"
            className="font-mono text-xs font-bold uppercase text-onyx hover:text-lime-dim flex items-center gap-1 group"
          >
            <span>View all products</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Supplements */}
          <Link
            to="/category/supplements"
            className="group relative rounded-lg overflow-hidden border border-surface-border aspect-[3/4] bg-onyx flex flex-col justify-end p-6 shadow-sm hover:shadow-lg transition-all"
          >
            <img
              src="https://images.unsplash.com/photo-1579722820308-d74e571900a9?auto=format&fit=crop&w=800&q=80"
              alt="Supplements"
              className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 group-hover:opacity-75 transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-onyx via-onyx/40 to-transparent" />
            <div className="relative z-10 space-y-1">
              <span className="font-mono text-[10px] uppercase font-bold text-lime-primary tracking-widest">
                01 / NUTRITION
              </span>
              <h3 className="font-sans font-black text-xl uppercase text-white group-hover:text-lime-primary transition-colors">
                Supplements
              </h3>
              <p className="font-sans text-xs text-surface-border leading-relaxed line-clamp-2">
                Cold-filtered whey isolate, Creapure® creatine, and electrolytes.
              </p>
            </div>
          </Link>

          {/* Gym Wear */}
          <Link
            to="/category/apparel"
            className="group relative rounded-lg overflow-hidden border border-surface-border aspect-[3/4] bg-onyx flex flex-col justify-end p-6 shadow-sm hover:shadow-lg transition-all"
          >
            <img
              src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80"
              alt="Gym Wear"
              className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 group-hover:opacity-75 transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-onyx via-onyx/40 to-transparent" />
            <div className="relative z-10 space-y-1">
              <span className="font-mono text-[10px] uppercase font-bold text-lime-primary tracking-widest">
                02 / WEAR
              </span>
              <h3 className="font-sans font-black text-xl uppercase text-white group-hover:text-lime-primary transition-colors">
                Gym & Compression
              </h3>
              <p className="font-sans text-xs text-surface-border leading-relaxed line-clamp-2">
                280 GSM compression tights, seamless shorts, and strong training shorts.
              </p>
            </div>
          </Link>

          {/* Hardware */}
          <Link
            to="/category/hardware"
            className="group relative rounded-lg overflow-hidden border border-surface-border aspect-[3/4] bg-onyx flex flex-col justify-end p-6 shadow-sm hover:shadow-lg transition-all"
          >
            <img
              src="https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80"
              alt="Workout equipment"
              className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 group-hover:opacity-75 transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-onyx via-onyx/40 to-transparent" />
            <div className="relative z-10 space-y-1">
              <span className="font-mono text-[10px] uppercase font-bold text-lime-primary tracking-widest">
                03 / HARDWARE
              </span>
              <h3 className="font-sans font-black text-xl uppercase text-white group-hover:text-lime-primary transition-colors">
                Gym Equipment
              </h3>
              <p className="font-sans text-xs text-surface-border leading-relaxed line-clamp-2">
                Calibrated steel competition plates, 216k PSI Cerakote barbells, and dumbbells.
              </p>
            </div>
          </Link>

          {/* Accessories */}
          <Link
            to="/category/accessories"
            className="group relative rounded-lg overflow-hidden border border-surface-border aspect-[3/4] bg-onyx flex flex-col justify-end p-6 shadow-sm hover:shadow-lg transition-all"
          >
            <img
              src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80"
              alt="Accessories"
              className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 group-hover:opacity-75 transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-onyx via-onyx/40 to-transparent" />
            <div className="relative z-10 space-y-1">
              <span className="font-mono text-[10px] uppercase font-bold text-lime-primary tracking-widest">
                04 / FIELD GEAR
              </span>
              <h3 className="font-sans font-black text-xl uppercase text-white group-hover:text-lime-primary transition-colors">
                Accessories & Support
              </h3>
              <p className="font-sans text-xs text-surface-border leading-relaxed line-clamp-2">
                18/8 stainless shakers, 7mm IPF knee sleeves, and gym bags.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* 4. FEATURED PROTOCOL DROPS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-surface-border pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-lime-primary animate-pulse" />
              <span className="font-mono text-xs uppercase font-bold tracking-widest text-surface-textMuted">
                TOP PICKS
              </span>
            </div>
            <h2 className="font-sans font-black text-2xl sm:text-3xl uppercase tracking-tight text-onyx mt-1">
              Popular products
            </h2>
          </div>
          <Link
            to="/shop"
            className="font-mono text-xs font-bold uppercase text-onyx hover:text-lime-dim flex items-center gap-1 group"
          >
            <span>Shop all ({featuredProducts.length + trendingProducts.length})</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.slice(0, 4).map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onQuickView={(prod) => setQuickViewProduct(prod)}
            />
          ))}
        </div>
      </section>

      {/* 5. CLINICAL SPOTLIGHT & HYPERTROPHY PROTOCOL BUNDLE */}
      {flagshipProduct && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-onyx text-white rounded-lg border border-onyx-border p-8 md:p-12 overflow-hidden relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-onyx-card border border-lime-primary/40 font-mono text-xs text-lime-primary">
                  <Activity className="w-3.5 h-3.5" />
                  <span>BUNDLE DEAL</span>
                </div>

                <h3 className="font-sans font-black text-3xl sm:text-4xl uppercase tracking-tight">
                  The <span className="text-lime-primary">Muscle Building</span> Bundle
                </h3>

                <p className="font-sans text-sm text-surface-border leading-relaxed">
                  Our Cold-Filtered Whey Isolate (2.2kg), 99.9% German Creapure® Micronized Monohydrate (500g), and 18/8 Stainless Shaker Pro flask work well together. They help you build muscle and recover after training.
                </p>

                {/* Bundle items breakdown */}
                <div className="grid grid-cols-3 gap-3 pt-2">
                  <div className="p-3 rounded bg-onyx-card border border-onyx-border text-center">
                    <span className="font-mono text-xs text-surface-border block truncate">Whey Isolate</span>
                    <span className="font-mono text-xs font-bold text-white">$92.00</span>
                  </div>
                  <div className="p-3 rounded bg-onyx-card border border-onyx-border text-center">
                    <span className="font-mono text-xs text-surface-border block truncate">Creapure® 500g</span>
                    <span className="font-mono text-xs font-bold text-white">$44.00</span>
                  </div>
                  <div className="p-3 rounded bg-onyx-card border border-onyx-border text-center">
                    <span className="font-mono text-xs text-surface-border block truncate">Shaker Pro</span>
                    <span className="font-mono text-xs font-bold text-white">$30.00</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-2">
                  <div>
                    <span className="font-mono text-xs text-surface-textMuted uppercase block">
                      Bundle price
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-2xl font-black text-lime-primary">
                        $133.03
                      </span>
                      <span className="font-mono text-sm text-surface-textMuted line-through">
                        $166.00
                      </span>
                      <span className="font-mono text-xs text-emerald-400 font-bold">
                        SAVE 20%
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleBundleAdd}
                    className="bg-lime-primary text-onyx hover:bg-lime-hover px-6 py-3.5 rounded font-mono text-xs uppercase font-black tracking-wider flex items-center gap-2 transition-colors shadow-lg"
                  >
                    <span>ADD ALL THREE TO BAG</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative rounded-lg overflow-hidden border border-onyx-border bg-onyx-card p-6 space-y-4">
                  <div className="flex justify-between items-center text-xs font-mono text-surface-textMuted border-b border-onyx-border pb-3">
                    <span>HOW IT WORKS</span>
                    <span className="text-lime-primary">AFTER TRAINING</span>
                  </div>

                  <div className="space-y-3 font-mono text-xs">
                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-surface-border">Fastest absorption</span>
                        <span className="text-lime-primary font-bold">28 min after taking</span>
                      </div>
                      <div className="w-full h-1.5 bg-onyx rounded-full overflow-hidden">
                        <div className="w-[94%] h-full bg-lime-primary" />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-surface-border">Muscle energy recovery</span>
                        <span className="text-lime-primary font-bold">+28% faster</span>
                      </div>
                      <div className="w-full h-1.5 bg-onyx rounded-full overflow-hidden">
                        <div className="w-[88%] h-full bg-lime-primary" />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-surface-border">Chance of stomach upset</span>
                        <span className="text-emerald-400 font-bold">&lt; 0.2% measured</span>
                      </div>
                      <div className="w-full h-1.5 bg-onyx rounded-full overflow-hidden">
                        <div className="w-[3%] h-full bg-emerald-400" />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 text-[11px] text-surface-textMuted leading-relaxed font-sans">
                    Tested in a study of trained athletes.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. TRENDING NOW SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-surface-border pb-4">
          <div>
            <span className="font-mono text-xs uppercase font-bold tracking-widest text-surface-textMuted">
              POPULAR NOW
            </span>
            <h2 className="font-sans font-black text-2xl sm:text-3xl uppercase tracking-tight text-onyx mt-1">
              Popular in Austin and around the world
            </h2>
          </div>
          <Link
            to="/shop"
            className="font-mono text-xs font-bold uppercase text-onyx hover:text-lime-dim flex items-center gap-1 group"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trendingProducts.slice(0, 4).map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onQuickView={(prod) => setQuickViewProduct(prod)}
            />
          ))}
        </div>
      </section>

      {/* 7. VERIFIED ATHLETE REVIEWS TICKER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <span className="font-mono text-xs uppercase font-bold tracking-widest text-lime-dim">
            ATHLETE REVIEWS
          </span>
          <h2 className="font-sans font-black text-3xl uppercase tracking-tight text-onyx">
            Tested In Competition
          </h2>
          <p className="font-sans text-xs text-surface-textMuted">
            Honest reviews from top CrossFit Games athletes, national weightlifting champs, and HYROX competitors.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface-card rounded-lg border border-surface-border p-6 space-y-4 shadow-sm">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="font-bold text-onyx">ELENA ROSTOVA</span>
              <span className="text-lime-dim font-bold bg-lime-light px-2 py-0.5 rounded">
                CrossFit Games Competitor
              </span>
            </div>
            <p className="font-sans text-xs text-surface-textMuted leading-relaxed">
              "The Cold-Filtered Isolate mixes fast in cold water with no foam. Best of all, my stomach feels fine even on two-a-day sessions 3 hours apart."
            </p>
            <div className="text-[11px] font-mono text-surface-textMuted border-t border-surface-border pt-3">
              Lot #KL-8849 • 5.0 rating
            </div>
          </div>

          <div className="bg-surface-card rounded-lg border border-surface-border p-6 space-y-4 shadow-sm">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="font-bold text-onyx">DEREK MCCORMICK</span>
              <span className="text-lime-dim font-bold bg-lime-light px-2 py-0.5 rounded">
                IPF 105kg Powerlifter
              </span>
            </div>
            <p className="font-sans text-xs text-surface-textMuted leading-relaxed">
              "The Calibrated Steel Plates are within 4 grams of the weight on our certified scale. Their thin shape lets me load up for 320kg squats."
            </p>
            <div className="text-[11px] font-mono text-surface-textMuted border-t border-surface-border pt-3">
              Lot #KL-PLT-25KG • 5.0 rating
            </div>
          </div>

          <div className="bg-surface-card rounded-lg border border-surface-border p-6 space-y-4 shadow-sm">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="font-bold text-onyx">SARAH KINCAID</span>
              <span className="text-lime-dim font-bold bg-lime-light px-2 py-0.5 rounded">
                HYROX Elite Pro
              </span>
            </div>
            <p className="font-sans text-xs text-surface-textMuted leading-relaxed">
              "My Kinetic Core compression tights have held up through dozens of sled pulls and barbell scrapes, with no runs or tears. The waistband stays put."
            </p>
            <div className="text-[11px] font-mono text-surface-textMuted border-t border-surface-border pt-3">
              Lot #KL-TIGHT-BLK • 5.0 rating
            </div>
          </div>
        </div>
      </section>

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
};

