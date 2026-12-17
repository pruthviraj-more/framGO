import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Star,
  ShoppingBag,
  Heart,
  Truck,
  RotateCcw,
  Check,
  Award,
  FileText,
  Share2,
  Sparkles,
  Info,
  ChevronDown,
  MessageSquare,
  AlertCircle,
  Zap,
} from 'lucide-react';
import { Product, ProductVariant, ProductReview } from '../types/product';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { formatCurrency, formatDate } from '../utils/formatters';
import { reviewSchema, ReviewFormData } from '../utils/validation';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isSubscription, setIsSubscription] = useState(false);
  const [subscriptionCadence, setSubscriptionCadence] = useState<number>(1); // 1 month
  const [activeTab, setActiveTab] = useState<'empirical' | 'specs' | 'directions' | 'reviews'>('empirical');
  const [showCoaModal, setShowCoaModal] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);

  // Reviews mock state
  const [reviews, setReviews] = useState<ProductReview[]>([
    {
      id: 'rev-01',
      authorName: 'Dr. Aaron Vance, DPT',
      athleteTier: 'Tier 2 Elite Member',
      rating: 5,
      date: '2026-10-28',
      verifiedPurchase: true,
      title: 'Easy on the stomach and mixes with no foam',
      content: 'I checked the HPLC batch report against outside lab results. The leucine amount was 3.2% higher than the label. I had no stomach issues, even when I drank it 30 minutes before sprint workouts.',
      helpfulCount: 42,
    },
    {
      id: 'rev-02',
      authorName: 'Chloe Bennett',
      athleteTier: 'CrossFit Games Semi-Finalist',
      rating: 5,
      date: '2026-10-19',
      verifiedPurchase: true,
      title: 'Dark Cocoa Ganache tastes great in cold water',
      content: 'Most protein powders taste fake or watery. This one mixes well, tastes rich like dark chocolate, and has no fake aftertaste or chalky feel.',
      helpfulCount: 29,
    },
  ]);

  // Review form
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewTitle, setNewReviewTitle] = useState('');
  const [newReviewContent, setNewReviewContent] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    const loadProduct = async () => {
      if (!slug) return;
      const data = await productService.getProductBySlug(slug);
      if (data) {
        setProduct(data);
        setSelectedVariant(data.variants[0] || null);
        setSelectedImageIndex(0);
        const related = await productService.getRelatedProducts(data.id, 4);
        setRelatedProducts(related);
      }
    };
    loadProduct();
    window.scrollTo(0, 0);
  }, [slug]);

  if (!product || !selectedVariant) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-sans font-black text-2xl uppercase text-onyx">
          Loading Product...
        </h2>
        <p className="font-mono text-xs text-surface-textMuted">
          Getting details from the Kinetic Lab catalog
        </p>
      </div>
    );
  }

  const isWishlisted = isInWishlist(product.id);

  const currentPrice = isSubscription
    ? Number((selectedVariant.price * 0.85).toFixed(2))
    : selectedVariant.price;

  const handleAddToCart = () => {
    addToCart(product, selectedVariant, quantity, isSubscription, subscriptionCadence);
    addToast('success', 'Added to Bag', `${product.name} — ${selectedVariant.title}`);
  };

  const handleBuyNow = () => {
    addToCart(product, selectedVariant, quantity, isSubscription, subscriptionCadence);
    navigate('/checkout');
  };

  const handleAddBundle = () => {
    if (!product.bundleOffer) return;
    product.bundleOffer.items.forEach((item) => {
      productService.getProductById(item.productId).then((fullP) => {
        if (fullP) {
          addToCart(fullP, fullP.variants[0], 1, false);
        }
      });
    });
    addToast('success', 'Bundle Added to Bag', '20% bundle discount applied.');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError('');

    const valResult = reviewSchema.safeParse({
      authorName: newReviewAuthor,
      title: newReviewTitle,
      content: newReviewContent,
      rating: newReviewRating,
      athleteTier: 'Verified Athlete',
    });

    if (!valResult.success) {
      setReviewError(valResult.error.errors[0]?.message || 'Please fill out the review');
      return;
    }

    const created: ProductReview = {
      id: 'rev-' + Date.now(),
      authorName: newReviewAuthor,
      athleteTier: 'Verified Athlete',
      rating: newReviewRating,
      date: new Date().toISOString().split('T')[0],
      verifiedPurchase: true,
      title: newReviewTitle,
      content: newReviewContent,
      helpfulCount: 0,
    };

    setReviews([created, ...reviews]);
    setShowReviewModal(false);
    setNewReviewAuthor('');
    setNewReviewTitle('');
    setNewReviewContent('');
    addToast('success', 'Review Submitted', 'Thanks for sharing your feedback.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: 'Catalog', href: '/shop' },
          { label: product.category.toUpperCase(), href: `/category/${product.category}` },
          { label: product.name },
        ]}
      />

      {/* Main PDP Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* LEFT COLUMN: Gallery & Laboratory Scan Viewer */}
        <div className="lg:col-span-7 space-y-6">
          <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-surface-card border border-surface-border shadow-sm">
            <img
              src={product.images[selectedImageIndex] || product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover object-center"
            />

            {/* Badges Overlay */}
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              {product.badge && (
                <span className="font-mono text-xs uppercase font-black px-3 py-1 rounded tracking-wider bg-onyx text-lime-primary border border-onyx-border">
                  {product.badge}
                </span>
              )}
              {product.batchDetails && (
                <button
                  type="button"
                  onClick={() => setShowCoaModal(true)}
                  className="font-mono text-[11px] uppercase font-bold px-2.5 py-1 rounded bg-white/95 text-onyx border border-surface-border hover:bg-lime-light flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-emerald-600" />
                  <span>LOT #{product.batchDetails.batchNumber} LAB REPORT</span>
                </button>
              )}
            </div>

            {/* Wishlist Button */}
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              className={`absolute top-4 right-4 p-3 rounded-full border transition-all ${
                isWishlisted
                  ? 'bg-red-50 text-red-600 border-red-200'
                  : 'bg-white/90 text-onyx border-surface-border hover:bg-white'
              }`}
              title="Add to Wishlist"
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-red-600' : ''}`} />
            </button>
          </div>

          {/* Thumbnail Rail */}
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedImageIndex(i)}
                  className={`w-20 h-20 rounded overflow-hidden border-2 flex-shrink-0 transition-all ${
                    selectedImageIndex === i
                      ? 'border-onyx ring-2 ring-lime-primary/50'
                      : 'border-surface-border hover:border-onyx'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Third-Party Validation Callout */}
          <div className="bg-surface-card rounded-lg border border-surface-border p-6 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h4 className="font-mono text-xs uppercase font-black text-onyx tracking-wider">
                Third-Party Lab Testing
              </h4>
            </div>
            <p className="font-sans text-xs text-surface-textMuted leading-relaxed">
              Every batch is HPLC tested by a lab. Reports show no germs, heavy metals below detection limits (&lt;0.01 ppm), and 100% of the ingredients listed on the label.
            </p>
            {product.batchDetails && (
              <div className="flex items-center justify-between pt-2 border-t border-surface-border text-xs font-mono">
                <span className="text-surface-textMuted">Testing Lab: {product.batchDetails.isoLabId}</span>
                <button
                  type="button"
                  onClick={() => setShowCoaModal(true)}
                  className="text-onyx font-bold underline hover:text-lime-dim"
                >
                  View Lab Report (PDF)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Configurator & Purchase Engine */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-lime-dim font-bold uppercase tracking-wider bg-lime-light px-2.5 py-0.5 rounded border border-lime-primary/40">
                {product.category}
              </span>
              <span className="text-surface-textMuted">
                Discipline: {product.discipline.join(', ').toUpperCase()}
              </span>
            </div>

            <h1 className="font-sans font-black text-3xl sm:text-4xl uppercase tracking-tight text-onyx mt-2 leading-tight">
              {product.name}
            </h1>
            <p className="font-mono text-sm text-surface-textMuted mt-1">{product.subtitle}</p>

            {/* Ratings Summary */}
            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center text-amber-400">
                <Star className="w-4 h-4 fill-amber-400" />
                <span className="font-mono text-xs font-bold text-onyx ml-1">
                  {product.rating.toFixed(2)}
                </span>
              </div>
              <span className="text-surface-textMuted text-xs">•</span>
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className="font-mono text-xs text-surface-textMuted hover:text-onyx underline"
              >
                {product.reviewCount} Customer Reviews
              </button>
            </div>
          </div>

          {/* Pricing Display */}
          <div className="p-4 rounded-lg bg-surface-card border border-surface-border space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-3xl font-black text-onyx">
                {formatCurrency(currentPrice)}
              </span>
              {selectedVariant.originalPrice && (
                <span className="font-mono text-base text-surface-textMuted line-through">
                  {formatCurrency(selectedVariant.originalPrice)}
                </span>
              )}
              {isSubscription && (
                <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-300">
                  15% AUTO-REFILL DISCOUNT APPLIED
                </span>
              )}
            </div>
            <p className="font-mono text-xs text-surface-textMuted">
              Free shipping on orders over $80 • Ships from Austin
            </p>
          </div>

          {/* Description Blurb */}
          <p className="font-sans text-xs text-surface-textMuted leading-relaxed">
            {product.editorialBlurb || product.description}
          </p>

          {/* DYNAMIC VARIANT SELECTOR */}
          <div className="space-y-4 pt-2">
            <div className="flex justify-between items-center font-mono text-xs">
              <span className="uppercase font-bold text-onyx">Choose an Option:</span>
              {product.category === 'apparel' && (
                <button
                  type="button"
                  onClick={() => setShowSizeGuide(true)}
                  className="text-onyx font-bold underline hover:text-lime-dim flex items-center gap-1"
                >
                  <Info className="w-3.5 h-3.5" />
                  <span>Size Guide</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariant(v)}
                  className={`p-3 rounded text-left font-mono text-xs border transition-all ${
                    selectedVariant.id === v.id
                      ? 'bg-onyx text-white border-onyx shadow-md'
                      : 'bg-surface-card border-surface-border text-onyx hover:border-onyx'
                  }`}
                >
                  <div className="font-bold truncate">{v.title}</div>
                  <div className="flex justify-between items-center mt-1 text-[11px] text-surface-border">
                    <span>{formatCurrency(v.price)}</span>
                    <span className="text-[10px] text-lime-primary font-bold">
                      {v.inStock ? `${v.inventoryCount} in stock` : 'On Backorder'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* PURCHASE MODEL: ONE-TIME VS SUBSCRIBE & SAVE (For consumables/supplements) */}
          {product.category === 'supplements' && (
            <div className="space-y-2 pt-2">
              <span className="font-mono text-xs uppercase font-bold text-onyx">
                How to Buy:
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setIsSubscription(false)}
                  className={`p-3.5 rounded border text-left transition-all ${
                    !isSubscription
                      ? 'bg-onyx text-white border-onyx shadow-sm'
                      : 'bg-surface-card border-surface-border text-onyx hover:border-onyx'
                  }`}
                >
                  <span className="font-mono text-xs font-bold uppercase block">
                    One-Time Delivery
                  </span>
                  <span className="font-mono text-xs text-surface-border mt-0.5 block">
                    {formatCurrency(selectedVariant.price)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsSubscription(true)}
                  className={`p-3.5 rounded border text-left transition-all ${
                    isSubscription
                      ? 'bg-onyx text-white border-onyx shadow-sm ring-1 ring-lime-primary'
                      : 'bg-surface-card border-surface-border text-onyx hover:border-onyx'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold uppercase text-lime-primary">
                      Subscribe & Save 15%
                    </span>
                  </div>
                  <span className="font-mono text-xs text-surface-border mt-0.5 block">
                    {formatCurrency(selectedVariant.price * 0.85)} / refill
                  </span>
                </button>
              </div>

              {isSubscription && (
                <div className="p-3 bg-lime-light/60 rounded border border-lime-primary/40 font-mono text-xs text-lime-dim flex items-center justify-between">
                  <span>Refill Every:</span>
                  <select
                    value={subscriptionCadence}
                    onChange={(e) => setSubscriptionCadence(Number(e.target.value))}
                    className="bg-white border border-lime-primary/40 rounded px-2 py-1 font-mono text-xs text-onyx font-bold focus:outline-none"
                  >
                    <option value={1}>Every 30 Days (Recommended)</option>
                    <option value={2}>Every 60 Days</option>
                    <option value={3}>Every 90 Days</option>
                  </select>
                </div>
              )}
            </div>
          )}

          {/* QUANTITY & ACTIONS */}
          <div className="space-y-3 pt-4 border-t border-surface-border">
            <div className="flex gap-3">
              {/* Stepper */}
              <div className="flex items-center border border-surface-border rounded bg-surface-card">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3.5 py-3 text-onyx hover:bg-surface-dim font-bold"
                >
                  -
                </button>
                <span className="px-3 font-mono text-xs font-bold text-onyx">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3.5 py-3 text-onyx hover:bg-surface-dim font-bold"
                >
                  +
                </button>
              </div>

              {/* Add to Bag */}
              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 bg-lime-primary hover:bg-lime-hover text-onyx py-3.5 rounded font-mono text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Bag • {formatCurrency(currentPrice * quantity)}</span>
              </button>
            </div>

            {/* Direct 1-Click Buy Now */}
            <button
              type="button"
              onClick={handleBuyNow}
              className="w-full bg-onyx hover:bg-onyx-card text-white py-3.5 rounded font-mono text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Buy Now
            </button>
          </div>

          {/* Delivery & Guarantee Policy Micro-Bar */}
          <div className="grid grid-cols-2 gap-3 pt-2 text-xs font-mono text-surface-textMuted border-t border-surface-border">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-onyx" />
              <span>FedEx Carbon-Neutral Shipping</span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-onyx" />
              <span>30-Day Guarantee</span>
            </div>
          </div>

          {/* PROTOCOL BUNDLE ENGINE (If Available) */}
          {product.bundleOffer && (
            <div className="p-5 rounded-lg bg-onyx text-white border border-lime-primary/40 space-y-3">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-lime-primary font-bold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>BUNDLE DEAL</span>
                </span>
                <span className="text-emerald-400 font-bold">SAVE 20%</span>
              </div>
              <h4 className="font-sans font-bold text-sm text-white">
                {product.bundleOffer.title}
              </h4>
              <div className="flex justify-between items-center pt-2 border-t border-onyx-border">
                <div>
                  <span className="font-mono text-base font-black text-lime-primary">
                    {formatCurrency(product.bundleOffer.bundlePrice)}
                  </span>
                  <span className="font-mono text-xs text-surface-border line-through ml-2">
                    {formatCurrency(product.bundleOffer.originalCombinedPrice)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleAddBundle}
                  className="bg-lime-primary text-onyx hover:bg-lime-hover px-4 py-2 rounded font-mono text-xs uppercase font-bold"
                >
                  Add Bundle to Bag
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* DYNAMIC EMPIRICAL VALIDATION TABS */}
      <section className="bg-surface-card rounded-lg border border-surface-border overflow-hidden">
        <div className="flex border-b border-surface-border overflow-x-auto bg-surface-light">
          <button
            type="button"
            onClick={() => setActiveTab('empirical')}
            className={`px-6 py-4 font-mono text-xs uppercase font-bold tracking-wider border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'empirical'
                ? 'border-onyx text-onyx bg-surface-card'
                : 'border-transparent text-surface-textMuted hover:text-onyx'
            }`}
          >
            Lab Tests & Nutrition
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('specs')}
            className={`px-6 py-4 font-mono text-xs uppercase font-bold tracking-wider border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'specs'
                ? 'border-onyx text-onyx bg-surface-card'
                : 'border-transparent text-surface-textMuted hover:text-onyx'
            }`}
          >
            Product Details
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('directions')}
            className={`px-6 py-4 font-mono text-xs uppercase font-bold tracking-wider border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'directions'
                ? 'border-onyx text-onyx bg-surface-card'
                : 'border-transparent text-surface-textMuted hover:text-onyx'
            }`}
          >
            How to Use
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`px-6 py-4 font-mono text-xs uppercase font-bold tracking-wider border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'reviews'
                ? 'border-onyx text-onyx bg-surface-card'
                : 'border-transparent text-surface-textMuted hover:text-onyx'
            }`}
          >
            Reviews ({reviews.length})
          </button>
        </div>

        <div className="p-8">
          {/* TAB 1: EMPIRICAL & CLINICAL */}
          {activeTab === 'empirical' && (
            <div className="space-y-6">
              {product.nutritionPanel ? (
                <div>
                  <h3 className="font-sans font-black text-lg uppercase text-onyx mb-4">
                    Amino Acids & Ingredients
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Amino Acid Table */}
                    <div className="border border-surface-border rounded overflow-hidden">
                      <table className="w-full text-left font-mono text-xs">
                        <thead className="bg-onyx text-white">
                          <tr>
                            <th className="p-3">Amino Acid</th>
                            <th className="p-3">Amount per Serving</th>
                            <th className="p-3">Type</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-surface-border">
                          {product.nutritionPanel.aminoAcidProfile.map((aa, idx) => (
                            <tr key={idx} className={aa.isBcaa ? 'bg-lime-light/40 font-bold' : ''}>
                              <td className="p-3 text-onyx">{aa.name}</td>
                              <td className="p-3 text-onyx">{aa.amountPerServing}</td>
                              <td className="p-3 text-surface-textMuted">
                                {aa.isBcaa ? 'BCAA (Essential)' : aa.isEssential ? 'Essential' : 'Non-Essential'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Pharmacokinetics Panel */}
                    <div className="space-y-4 bg-surface-light p-6 rounded border border-surface-border">
                      <h4 className="font-mono text-xs uppercase font-bold text-onyx">
                        How Your Body Uses It
                      </h4>
                      <div className="space-y-2 text-xs font-mono">
                        <div className="flex justify-between py-1.5 border-b border-surface-border">
                          <span className="text-surface-textMuted">Serving Size:</span>
                          <span className="font-bold text-onyx">{product.nutritionPanel.servingSize}</span>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-surface-border">
                          <span className="text-surface-textMuted">Servings Per Container:</span>
                          <span className="font-bold text-onyx">{product.nutritionPanel.servingsPerContainer}</span>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-surface-border">
                          <span className="text-surface-textMuted">Protein:</span>
                          <span className="font-bold text-emerald-700">{product.nutritionPanel.protein}</span>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-surface-border">
                          <span className="text-surface-textMuted">Peak Leucine Level:</span>
                          <span className="font-bold text-lime-dim">{product.nutritionPanel.peakLeucineTime}</span>
                        </div>
                      </div>

                      <div className="pt-2 text-xs font-sans text-surface-textMuted leading-relaxed">
                        Cross-flow microfiltration keeps in Immunoglobulins (IgG), Lactoferrin, and Glycomacropeptides (GMP), which help your body recover.
                      </div>
                    </div>
                  </div>
                </div>
              ) : product.apparelSpecs ? (
                <div className="space-y-4">
                  <h3 className="font-sans font-black text-lg uppercase text-onyx">
                    Fabric Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3 font-mono text-xs">
                      <div className="p-3 bg-surface-light rounded border border-surface-border">
                        <span className="text-surface-textMuted block">Fabric:</span>
                        <span className="font-bold text-onyx">{product.apparelSpecs.materialComposition}</span>
                      </div>
                      <div className="p-3 bg-surface-light rounded border border-surface-border">
                        <span className="text-surface-textMuted block">Fabric Weight:</span>
                        <span className="font-bold text-onyx">{product.apparelSpecs.fabricWeight}</span>
                      </div>
                      <div className="p-3 bg-surface-light rounded border border-surface-border">
                        <span className="text-surface-textMuted block">Fit:</span>
                        <span className="font-bold text-onyx">{product.apparelSpecs.fitType}</span>
                      </div>
                    </div>

                    <div className="p-4 bg-surface-light rounded border border-surface-border space-y-2">
                      <h4 className="font-mono text-xs uppercase font-bold text-onyx">Features:</h4>
                      <ul className="space-y-1.5 text-xs font-sans text-surface-textMuted">
                        {product.apparelSpecs.technology.map((tech, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                            <span>{tech}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ) : product.hardwareSpecs ? (
                <div className="space-y-4">
                  <h3 className="font-sans font-black text-lg uppercase text-onyx">
                    Build & Materials
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
                    <div className="p-4 bg-surface-light rounded border border-surface-border">
                      <span className="text-surface-textMuted block">Material:</span>
                      <span className="font-bold text-onyx">{product.hardwareSpecs.material}</span>
                    </div>
                    <div className="p-4 bg-surface-light rounded border border-surface-border">
                      <span className="text-surface-textMuted block">Weight Limit:</span>
                      <span className="font-bold text-onyx">{product.hardwareSpecs.loadCapacity}</span>
                    </div>
                    <div className="p-4 bg-surface-light rounded border border-surface-border">
                      <span className="text-surface-textMuted block">Warranty:</span>
                      <span className="font-bold text-onyx">{product.hardwareSpecs.warrantyPeriod}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="font-sans text-xs text-surface-textMuted leading-relaxed">
                  {product.description}
                </p>
              )}
            </div>
          )}

          {/* TAB 2: SPECS */}
          {activeTab === 'specs' && (
            <div className="space-y-4 max-w-2xl font-mono text-xs">
              <div className="p-4 bg-surface-light rounded border border-surface-border space-y-2">
                <h4 className="font-bold uppercase text-onyx">Key Features:</h4>
                <ul className="space-y-2 text-surface-textMuted font-sans">
                  {product.keyBenefits.map((b, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-lime-dim flex-shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* TAB 3: DIRECTIONS */}
          {activeTab === 'directions' && (
            <div className="space-y-4 max-w-2xl font-sans text-xs text-surface-textMuted leading-relaxed">
              <h4 className="font-mono text-xs uppercase font-bold text-onyx">
                How to Use:
              </h4>
              <p>
                {product.nutritionPanel?.directions ||
                  'Follow the suggested amount and timing. Keep gear dry and follow the wash and care instructions on the label.'}
              </p>
              {product.nutritionPanel?.allergenWarning && (
                <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded font-mono text-xs">
                  {product.nutritionPanel.allergenWarning}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-surface-border pb-4">
                <div>
                  <h3 className="font-sans font-black text-lg uppercase text-onyx">
                    Reviews ({reviews.length})
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex text-amber-400">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="w-4 h-4 fill-amber-400" />
                      ))}
                    </div>
                    <span className="font-mono text-xs font-bold text-onyx">
                      4.95 / 5.0 Average Rating
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowReviewModal(true)}
                  className="bg-onyx text-lime-primary hover:bg-onyx-card px-4 py-2 rounded font-mono text-xs uppercase font-bold transition-colors flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Write a Review</span>
                </button>
              </div>

              {/* Review List */}
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-5 rounded-lg bg-surface-light border border-surface-border space-y-2"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-sans font-bold text-sm text-onyx">{rev.authorName}</span>
                          <span className="font-mono text-[10px] uppercase font-bold bg-lime-light text-lime-dim px-2 py-0.5 rounded border border-lime-primary/40">
                            {rev.athleteTier}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex text-amber-400">
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                            ))}
                          </div>
                          <span className="font-mono text-[11px] text-surface-textMuted">
                            {formatDate(rev.date)}
                          </span>
                        </div>
                      </div>
                      {rev.verifiedPurchase && (
                        <span className="font-mono text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          <span>Verified Purchase</span>
                        </span>
                      )}
                    </div>

                    <h5 className="font-sans font-bold text-xs uppercase text-onyx pt-1">
                      {rev.title}
                    </h5>
                    <p className="font-sans text-xs text-surface-textMuted leading-relaxed">
                      {rev.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* RELATED PROTOCOLS */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6 pt-6">
          <div className="flex justify-between items-end border-b border-surface-border pb-4">
            <div>
              <span className="font-mono text-xs uppercase font-bold tracking-widest text-surface-textMuted">
                RELATED PRODUCTS
              </span>
              <h2 className="font-sans font-black text-2xl uppercase tracking-tight text-onyx mt-1">
                You May Also Like
              </h2>
            </div>
            <Link
              to="/shop"
              className="font-mono text-xs font-bold uppercase text-onyx hover:underline"
            >
              Browse All
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <div key={p.id} className="bg-surface-card rounded-lg border border-surface-border p-4 space-y-3">
                <Link to={`/product/${p.slug}`}>
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    className="w-full aspect-square object-cover rounded bg-surface-light border border-surface-border hover:scale-102 transition-transform"
                  />
                </Link>
                <div>
                  <span className="font-mono text-[10px] uppercase font-bold text-lime-dim">
                    {p.category}
                  </span>
                  <Link to={`/product/${p.slug}`} className="block hover:underline">
                    <h4 className="font-sans font-bold text-sm text-onyx line-clamp-1">{p.name}</h4>
                  </Link>
                  <span className="font-mono text-xs font-bold text-onyx block mt-1">
                    {formatCurrency(p.price)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* COA LABORATORY CERTIFICATE MODAL */}
      {showCoaModal && product.batchDetails && (
        <div className="fixed inset-0 z-50 overflow-y-auto p-4 flex items-center justify-center">
          <div className="fixed inset-0 bg-onyx/80 backdrop-blur-sm" onClick={() => setShowCoaModal(false)} />
          <div className="relative bg-white max-w-2xl w-full p-8 rounded-lg shadow-2xl border border-surface-border space-y-6">
            <div className="flex justify-between items-start border-b border-surface-border pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-300">
                  ISO-17025 ACCREDITED LABORATORY
                </span>
                <h3 className="font-sans font-black text-xl uppercase tracking-tight text-onyx mt-2">
                  Lab Report (COA)
                </h3>
                <p className="font-mono text-xs text-surface-textMuted">
                  Batch Lot #{product.batchDetails.batchNumber} • HPLC Tested
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCoaModal(false)}
                className="text-onyx hover:bg-surface-dim p-1.5 rounded"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between py-2 border-b border-surface-border">
                <span className="text-surface-textMuted">Made On:</span>
                <span className="font-bold text-onyx">{product.batchDetails.manufactureDate}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-surface-border">
                <span className="text-surface-textMuted">Best Before / Retest Date:</span>
                <span className="font-bold text-onyx">{product.batchDetails.expiryDate}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-surface-border">
                <span className="text-surface-textMuted">Purity (HPLC):</span>
                <span className="font-bold text-emerald-700">{product.batchDetails.hplcTestedPurity}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-surface-border">
                <span className="text-surface-textMuted">Heavy Metals Check:</span>
                <span className="font-bold text-emerald-700">{product.batchDetails.heavyMetalsStatus}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-surface-border">
                <span className="text-surface-textMuted">Germ Check:</span>
                <span className="font-bold text-emerald-700">{product.batchDetails.microbialScreenStatus}</span>
              </div>
            </div>

            <div className="p-4 rounded bg-surface-dim border border-surface-border text-xs font-sans text-surface-textMuted leading-relaxed">
              Tested by Austin Bio-Analytics in a cGMP-certified lab (Title 21 CFR Part 111). Checked for banned substances using WADA rules.
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowCoaModal(false);
                  addToast('info', 'Download Started', 'The lab report PDF is being saved to your downloads.');
                }}
                className="bg-onyx text-white hover:bg-onyx-card px-5 py-2.5 rounded font-mono text-xs uppercase font-bold"
              >
                Download Lab Report (PDF)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SIZE GUIDE MODAL */}
      {showSizeGuide && (
        <div className="fixed inset-0 z-50 overflow-y-auto p-4 flex items-center justify-center">
          <div className="fixed inset-0 bg-onyx/80 backdrop-blur-sm" onClick={() => setShowSizeGuide(false)} />
          <div className="relative bg-white max-w-xl w-full p-6 rounded-lg shadow-2xl border border-surface-border space-y-4">
            <div className="flex justify-between items-center border-b border-surface-border pb-3">
              <h3 className="font-sans font-black text-lg uppercase text-onyx">
                Size Guide
              </h3>
              <button
                type="button"
                onClick={() => setShowSizeGuide(false)}
                className="text-onyx p-1.5 rounded"
              >
                ✕
              </button>
            </div>
            <table className="w-full text-left font-mono text-xs border border-surface-border">
              <thead className="bg-onyx text-white">
                <tr>
                  <th className="p-2.5">Size</th>
                  <th className="p-2.5">Waist (Inches)</th>
                  <th className="p-2.5">Hip (Inches)</th>
                  <th className="p-2.5">Inseam</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                <tr>
                  <td className="p-2.5 font-bold">Small (S)</td>
                  <td className="p-2.5">28 - 30"</td>
                  <td className="p-2.5">34 - 36"</td>
                  <td className="p-2.5">28.5"</td>
                </tr>
                <tr className="bg-lime-light/30">
                  <td className="p-2.5 font-bold">Medium (M)</td>
                  <td className="p-2.5">31 - 33"</td>
                  <td className="p-2.5">37 - 39"</td>
                  <td className="p-2.5">29.0"</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-bold">Large (L)</td>
                  <td className="p-2.5">34 - 36"</td>
                  <td className="p-2.5">40 - 42"</td>
                  <td className="p-2.5">29.5"</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-bold">X-Large (XL)</td>
                  <td className="p-2.5">37 - 40"</td>
                  <td className="p-2.5">43 - 45"</td>
                  <td className="p-2.5">30.0"</td>
                </tr>
              </tbody>
            </table>
            <p className="font-sans text-xs text-surface-textMuted leading-relaxed">
              For compression tights, choose your usual size for a snug fit. If you are between sizes, choose one size up.
            </p>
          </div>
        </div>
      )}

      {/* REVIEW SUBMIT MODAL */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto p-4 flex items-center justify-center">
          <div className="fixed inset-0 bg-onyx/80 backdrop-blur-sm" onClick={() => setShowReviewModal(false)} />
          <form
            onSubmit={handleReviewSubmit}
            className="relative bg-white max-w-lg w-full p-6 rounded-lg shadow-2xl border border-surface-border space-y-4"
          >
            <div className="flex justify-between items-center border-b border-surface-border pb-3">
              <h3 className="font-sans font-black text-lg uppercase text-onyx">
                Write a Review
              </h3>
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="text-onyx p-1.5 rounded"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div>
                <label className="block uppercase font-bold text-onyx mb-1">Rating:</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewReviewRating(star)}
                      className={`p-1.5 rounded border ${
                        newReviewRating >= star ? 'bg-amber-400 text-onyx border-amber-500' : 'bg-surface-dim'
                      }`}
                    >
                      <Star className="w-5 h-5 fill-current" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block uppercase font-bold text-onyx mb-1">Your Full Name:</label>
                <input
                  type="text"
                  required
                  value={newReviewAuthor}
                  onChange={(e) => setNewReviewAuthor(e.target.value)}
                  placeholder="e.g. Coach Marcus Vance"
                  className="w-full p-2.5 border border-surface-border rounded font-sans text-xs"
                />
              </div>

              <div>
                <label className="block uppercase font-bold text-onyx mb-1">Review Headline:</label>
                <input
                  type="text"
                  required
                  value={newReviewTitle}
                  onChange={(e) => setNewReviewTitle(e.target.value)}
                  placeholder="Short summary of your experience..."
                  className="w-full p-2.5 border border-surface-border rounded font-sans text-xs"
                />
              </div>

              <div>
                <label className="block uppercase font-bold text-onyx mb-1">Your Review:</label>
                <textarea
                  required
                  rows={4}
                  value={newReviewContent}
                  onChange={(e) => setNewReviewContent(e.target.value)}
                  placeholder="Tell us how it mixes, feels, or holds up..."
                  className="w-full p-2.5 border border-surface-border rounded font-sans text-xs"
                />
              </div>

              {reviewError && (
                <p className="text-red-600 text-xs font-mono">{reviewError}</p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-surface-border">
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="px-4 py-2 rounded font-mono text-xs uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-lime-primary text-onyx hover:bg-lime-hover px-5 py-2 rounded font-mono text-xs uppercase font-bold"
              >
                Submit Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

