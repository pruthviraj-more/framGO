import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Truck,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { orderService } from '../services/orderService';
import { DISPATCH_TIERS } from '../services/cartService';
import { DispatchTier, DispatchTierId } from '../types/cart';
import { formatCurrency } from '../utils/formatters';
import { shippingAddressSchema, paymentSchema } from '../utils/validation';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, summary, appliedPromo, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { addToast } = useToast();

  const [step, setStep] = useState<'info' | 'shipping' | 'payment'>('info');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 1: Customer Contact & Telemetry
  const [email, setEmail] = useState(user?.email || 'marcus.vance@kineticlab.io');
  const [phone, setPhone] = useState(user?.phone || '+1 (512) 890-4412');
  const [smsColdChain, setSmsColdChain] = useState(true);

  // Step 2: Shipping Destination
  const [fullName, setFullName] = useState(
    user ? `${user.firstName} ${user.lastName}` : 'Marcus Vance'
  );
  const [addressLine1, setAddressLine1] = useState(
    user?.savedAddresses[0]?.addressLine1 || '401 Colorado Street, Suite 1900'
  );
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState(user?.savedAddresses[0]?.city || 'Austin');
  const [state, setState] = useState(user?.savedAddresses[0]?.state || 'TX');
  const [postalCode, setPostalCode] = useState(user?.savedAddresses[0]?.postalCode || '78701');
  const [country, setCountry] = useState('United States');
  const [facilityType, setFacilityType] = useState<'residential' | 'training_gym' | 'clinical_facility'>('residential');
  const [gateCode, setGateCode] = useState('');

  // Step 3: Dispatch Tier
  const [selectedTierId, setSelectedTierId] = useState<DispatchTierId>('standard-carbon');

  // Step 4: Payment Details
  const [paymentMethod, setPaymentMethod] = useState<'credit_card' | 'klarna' | 'upi'>('credit_card');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardHolder, setCardHolder] = useState('Marcus Vance');
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('884');

  // Error state
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const selectedTier = DISPATCH_TIERS.find((t) => t.id === selectedTierId) || DISPATCH_TIERS[0];
  const dynamicShippingCost = selectedTier.id === 'standard-carbon' && summary.subtotal >= 80 ? 0 : selectedTier.price;
  const grandTotal = summary.subtotal - summary.discountTotal + dynamicShippingCost + summary.estimatedTax;

  const handleUseSavedAddress = (addrIndex: number) => {
    if (!user || !user.savedAddresses[addrIndex]) return;
    const a = user.savedAddresses[addrIndex];
    setFullName(a.fullName);
    setAddressLine1(a.addressLine1);
    setAddressLine2(a.addressLine2 || '');
    setCity(a.city);
    setState(a.state);
    setPostalCode(a.postalCode);
    setCountry(a.country);
    setFacilityType(a.facilityType);
    setGateCode(a.deliveryGateCode || '');
    addToast('info', 'Address Added', `Loaded your ${a.facilityType === 'training_gym' ? 'gym' : 'home'} address`);
  };

  const handleProceedToShipping = (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    const addressCheck = shippingAddressSchema.safeParse({
      fullName,
      email,
      phone,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country,
      facilityType,
      deliveryGateCode: gateCode,
    });

    if (!addressCheck.success) {
      const errMap: Record<string, string> = {};
      addressCheck.error.errors.forEach((err) => {
        if (err.path[0]) errMap[err.path[0].toString()] = err.message;
      });
      setFormErrors(errMap);
      return;
    }

    setStep('shipping');
  };

  const handleProceedToPayment = () => {
    setStep('payment');
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    if (paymentMethod === 'credit_card') {
      const cardCheck = paymentSchema.safeParse({
        cardNumber: cardNumber.replace(/\s/g, ''),
        cardHolder,
        expiry,
        cvv,
      });

      if (!cardCheck.success) {
        const errMap: Record<string, string> = {};
        cardCheck.error.errors.forEach((err) => {
          if (err.path[0]) errMap[err.path[0].toString()] = err.message;
        });
        setFormErrors(errMap);
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const order = await orderService.placeOrder(
        items,
        {
          fullName,
          email,
          phone,
          addressLine1,
          addressLine2,
          city,
          state,
          postalCode,
          country,
          facilityType,
          deliveryGateCode: gateCode,
        },
        selectedTier,
        {
          cardNumber,
          cardHolder,
          expiry,
          cvv,
        },
        summary.subtotal,
        summary.discountTotal,
        appliedPromo?.code
      );

      clearCart();
      addToast('success', 'Order Confirmed', `Order #${order.orderNumber} was placed.`);
      navigate(`/order-confirmation/${order.id}`);
    } catch (err) {
      addToast('error', 'Checkout Problem', 'We could not approve your payment. Please check your card details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-sans font-black text-2xl uppercase text-onyx">
          Your Bag Is Empty
        </h2>
        <p className="font-mono text-xs text-surface-textMuted">
          Your shopping bag is empty.
        </p>
        <Link to="/shop" className="inline-block bg-onyx text-lime-primary px-6 py-2.5 rounded font-mono text-xs uppercase font-bold">
          Back to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Checkout Progress Stepper */}
      <div className="flex items-center justify-between border-b border-surface-border pb-4">
        <div className="flex items-center gap-2">
          <Lock className="w-5 h-5 text-emerald-600" />
          <h1 className="font-sans font-black text-2xl uppercase tracking-tight text-onyx">
            Secure Checkout
          </h1>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className={step === 'info' ? 'text-onyx font-bold' : 'text-surface-textMuted'}>
            1. Address
          </span>
          <span>→</span>
          <span className={step === 'shipping' ? 'text-onyx font-bold' : 'text-surface-textMuted'}>
            2. Delivery
          </span>
          <span>→</span>
          <span className={step === 'payment' ? 'text-onyx font-bold' : 'text-surface-textMuted'}>
            3. Payment
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Main Steps Form Area */}
        <div className="lg:col-span-7 space-y-8">
          {/* STEP 1: DESTINATION & CONTACT */}
          {step === 'info' && (
            <form onSubmit={handleProceedToShipping} className="bg-surface-card rounded-lg border border-surface-border p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-surface-border pb-4">
                <div>
                  <h3 className="font-sans font-black text-base uppercase text-onyx">
                    1. Address & Contact
                  </h3>
                  <p className="font-mono text-xs text-surface-textMuted">
                    Where should we ship your order?
                  </p>
                </div>
                {user && user.savedAddresses.length > 0 && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleUseSavedAddress(0)}
                      className="font-mono text-[11px] uppercase bg-surface-dim hover:bg-surface-border px-2.5 py-1 rounded border border-surface-border font-bold text-onyx"
                    >
                      Use Home Address
                    </button>
                    {user.savedAddresses[1] && (
                      <button
                        type="button"
                        onClick={() => handleUseSavedAddress(1)}
                        className="font-mono text-[11px] uppercase bg-surface-dim hover:bg-surface-border px-2.5 py-1 rounded border border-surface-border font-bold text-onyx"
                      >
                        Use Gym Address
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
                <div>
                  <label className="block uppercase font-bold text-onyx mb-1">Email:</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx"
                  />
                  {formErrors.email && <p className="text-red-600 text-[11px] mt-0.5">{formErrors.email}</p>}
                </div>

                <div>
                  <label className="block uppercase font-bold text-onyx mb-1">Mobile Phone (text updates):</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx"
                  />
                  {formErrors.phone && <p className="text-red-600 text-[11px] mt-0.5">{formErrors.phone}</p>}
                </div>
              </div>

              <div className="space-y-4 font-mono text-xs pt-2">
                <div>
                  <label className="block uppercase font-bold text-onyx mb-1">Full Name:</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx"
                  />
                  {formErrors.fullName && <p className="text-red-600 text-[11px] mt-0.5">{formErrors.fullName}</p>}
                </div>

                <div>
                  <label className="block uppercase font-bold text-onyx mb-1">Street Address:</label>
                  <input
                    type="text"
                    required
                    value={addressLine1}
                    onChange={(e) => setAddressLine1(e.target.value)}
                    className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx"
                  />
                  {formErrors.addressLine1 && <p className="text-red-600 text-[11px] mt-0.5">{formErrors.addressLine1}</p>}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block uppercase font-bold text-onyx mb-1">City:</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx"
                    />
                  </div>
                  <div>
                    <label className="block uppercase font-bold text-onyx mb-1">State / Province:</label>
                    <input
                      type="text"
                      required
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx"
                    />
                  </div>
                  <div>
                    <label className="block uppercase font-bold text-onyx mb-1">Postal Code:</label>
                    <input
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block uppercase font-bold text-onyx mb-1">Address Type:</label>
                    <select
                      value={facilityType}
                      onChange={(e) => setFacilityType(e.target.value as any)}
                      className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx font-mono text-xs focus:border-onyx uppercase"
                    >
                      <option value="residential">Home</option>
                      <option value="training_gym">Gym</option>
                      <option value="clinical_facility">Sports Clinic / Physical Therapy</option>
                    </select>
                  </div>

                  <div>
                    <label className="block uppercase font-bold text-onyx mb-1">Gate or Access Code (Optional):</label>
                    <input
                      type="text"
                      value={gateCode}
                      onChange={(e) => setGateCode(e.target.value)}
                      placeholder="e.g. Dock 4, code 9821"
                      className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx font-mono"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <label className="flex items-center gap-2 cursor-pointer font-mono text-xs text-onyx">
                    <input
                      type="checkbox"
                      checked={smsColdChain}
                      onChange={(e) => setSmsColdChain(e.target.checked)}
                      className="rounded border-surface-border text-onyx focus:ring-lime-primary h-4 w-4"
                    />
                    <span>Text me temperature alerts while my order ships</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-onyx text-lime-primary hover:bg-onyx-card py-3.5 rounded font-mono text-xs uppercase font-bold tracking-wider flex items-center justify-center gap-2 transition-colors"
              >
                <span>Continue to Delivery</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* STEP 2: DISPATCH TIER SELECTION */}
          {step === 'shipping' && (
            <div className="bg-surface-card rounded-lg border border-surface-border p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-surface-border pb-4">
                <div>
                  <h3 className="font-sans font-black text-base uppercase text-onyx">
                    2. Choose Delivery
                  </h3>
                  <p className="font-mono text-xs text-surface-textMuted">
                    Ships from our Austin center
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('info')}
                  className="font-mono text-xs text-onyx underline font-bold"
                >
                  Edit Address
                </button>
              </div>

              <div className="space-y-3">
                {DISPATCH_TIERS.map((tier) => {
                  const isFree = tier.id === 'standard-carbon' && summary.subtotal >= 80;
                  const cost = isFree ? 0 : tier.price;

                  return (
                    <label
                      key={tier.id}
                      className={`flex items-start justify-between p-4 rounded-lg border cursor-pointer transition-all ${
                        selectedTierId === tier.id
                          ? 'border-onyx bg-surface-light ring-1 ring-onyx shadow-sm'
                          : 'border-surface-border bg-white hover:border-surface-textMuted'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="dispatchTier"
                          checked={selectedTierId === tier.id}
                          onChange={() => setSelectedTierId(tier.id)}
                          className="mt-1 text-onyx focus:ring-lime-primary"
                        />
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-sans font-bold text-sm text-onyx uppercase">
                              {tier.name}
                            </span>
                            {tier.isColdChain && (
                              <span className="font-mono text-[10px] uppercase font-bold bg-blue-50 text-blue-800 px-1.5 py-0.5 rounded border border-blue-200">
                                Temperature Controlled
                              </span>
                            )}
                            {tier.isCarbonNeutral && (
                              <span className="font-mono text-[10px] uppercase font-bold bg-lime-light text-lime-dim px-1.5 py-0.5 rounded border border-lime-primary/40">
                                Carbon Neutral
                              </span>
                            )}
                          </div>
                          <p className="font-sans text-xs text-surface-textMuted leading-relaxed">
                            {tier.description}
                          </p>
                          <span className="font-mono text-xs text-onyx font-bold block pt-1">
                            Estimated Delivery: {tier.estimatedDelivery}
                          </span>
                        </div>
                      </div>

                      <div className="font-mono text-sm font-black text-onyx">
                        {cost === 0 ? 'FREE' : formatCurrency(cost)}
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-surface-border">
                <button
                  type="button"
                  onClick={() => setStep('info')}
                  className="font-mono text-xs uppercase font-bold text-surface-textMuted hover:text-onyx"
                >
                  ← Back to Address
                </button>
                <button
                  type="button"
                  onClick={handleProceedToPayment}
                  className="bg-onyx text-lime-primary hover:bg-onyx-card px-6 py-3 rounded font-mono text-xs uppercase font-bold flex items-center gap-2 transition-colors"
                >
                  <span>Continue to Payment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: PAYMENT & CONFIRMATION */}
          {step === 'payment' && (
            <form onSubmit={handlePlaceOrder} className="bg-surface-card rounded-lg border border-surface-border p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-surface-border pb-4">
                <div>
                  <h3 className="font-sans font-black text-base uppercase text-onyx">
                    3. Secure Payment
                  </h3>
                  <p className="font-mono text-xs text-surface-textMuted">
                    Your payment is safe and encrypted
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('shipping')}
                  className="font-mono text-xs text-onyx underline font-bold"
                >
                  Edit Shipping
                </button>
              </div>

              {/* Payment Methods */}
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('credit_card')}
                  className={`p-3 rounded border text-center font-mono text-xs transition-colors ${
                    paymentMethod === 'credit_card'
                      ? 'bg-onyx text-white border-onyx font-bold'
                      : 'bg-surface-light border-surface-border text-onyx hover:border-onyx'
                  }`}
                >
                  Credit / Debit
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('klarna')}
                  className={`p-3 rounded border text-center font-mono text-xs transition-colors ${
                    paymentMethod === 'klarna'
                      ? 'bg-onyx text-white border-onyx font-bold'
                      : 'bg-surface-light border-surface-border text-onyx hover:border-onyx'
                  }`}
                >
                  Klarna (4x {formatCurrency(grandTotal / 4)})
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-3 rounded border text-center font-mono text-xs transition-colors ${
                    paymentMethod === 'upi'
                      ? 'bg-onyx text-white border-onyx font-bold'
                      : 'bg-surface-light border-surface-border text-onyx hover:border-onyx'
                  }`}
                >
                  Wire / UPI Transfer
                </button>
              </div>

              {paymentMethod === 'credit_card' && (
                <div className="space-y-4 font-mono text-xs pt-2">
                  <div>
                    <label className="block uppercase font-bold text-onyx mb-1">Card Number:</label>
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4242 4242 4242 4242"
                      className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx"
                    />
                    {formErrors.cardNumber && <p className="text-red-600 text-[11px] mt-0.5">{formErrors.cardNumber}</p>}
                  </div>

                  <div>
                    <label className="block uppercase font-bold text-onyx mb-1">Cardholder Name:</label>
                    <input
                      type="text"
                      required
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder="MARCUS VANCE"
                      className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx uppercase"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block uppercase font-bold text-onyx mb-1">Expiry (MM/YY):</label>
                      <input
                        type="text"
                        required
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        placeholder="12/28"
                        className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx"
                      />
                    </div>
                    <div>
                      <label className="block uppercase font-bold text-onyx mb-1">Security Code (CVV):</label>
                      <input
                        type="password"
                        maxLength={4}
                        required
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        placeholder="884"
                        className="w-full p-2.5 rounded bg-surface-light border border-surface-border text-onyx focus:border-onyx"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'klarna' && (
                <div className="p-4 bg-pink-50 border border-pink-200 rounded font-mono text-xs text-pink-950 space-y-2">
                  <div className="font-bold uppercase">Pay in 4 with Klarna</div>
                  <p className="font-sans text-xs">
                    Pay in 4 interest-free payments of {formatCurrency(grandTotal / 4)} every 2 weeks. No impact on your credit score.
                  </p>
                </div>
              )}

              {paymentMethod === 'upi' && (
                <div className="p-4 bg-surface-light border border-surface-border rounded font-mono text-xs space-y-2">
                  <div className="font-bold text-onyx uppercase">Kinetic Lab Bank Transfer</div>
                  <p className="font-sans text-xs text-surface-textMuted">
                    After your order is confirmed, we will show your bank transfer details and UPI QR code.
                  </p>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-lime-primary text-onyx hover:bg-lime-hover disabled:opacity-50 py-4 rounded font-mono text-xs uppercase font-black tracking-wider flex items-center justify-center gap-2 transition-colors shadow-lg"
                >
                  <Lock className="w-4 h-4" />
                  <span>
                    {isSubmitting ? 'PROCESSING PAYMENT...' : `PAY ${formatCurrency(grandTotal)}`}
                  </span>
                </button>
              </div>

              <div className="flex justify-between items-center text-xs font-mono text-surface-textMuted pt-2">
                <button
                  type="button"
                  onClick={() => setStep('shipping')}
                  className="uppercase font-bold hover:text-onyx"
                >
                  ← Back to Delivery
                </button>
                <span>30-Day Guarantee</span>
              </div>
            </form>
          )}
        </div>

        {/* Sticky Consignment Summary Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-surface-card rounded-lg border border-surface-border p-6 space-y-6 sticky top-28 shadow-sm">
            <div className="flex justify-between items-center border-b border-surface-border pb-3">
              <h3 className="font-sans font-black text-base uppercase text-onyx">
                Order Details
              </h3>
              <span className="font-mono text-xs text-surface-textMuted">
                {items.length} {items.length === 1 ? 'Item' : 'Items'}
              </span>
            </div>

            {/* Items Mini-list */}
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3 items-center justify-between text-xs">
                  <div className="flex gap-2.5 items-center min-w-0">
                    <img
                      src={item.product.images[0]}
                      alt=""
                      className="w-12 h-12 object-cover rounded bg-white border border-surface-border flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <h5 className="font-sans font-bold text-onyx truncate">{item.product.name}</h5>
                      <span className="font-mono text-[11px] text-surface-textMuted block">
                        Quantity: {item.quantity} • {item.variant.title}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-onyx whitespace-nowrap">
                    {formatCurrency(item.totalPrice)}
                  </span>
                </div>
              ))}
            </div>

            {/* Breakdown */}
            <div className="space-y-2 font-mono text-xs text-surface-textMuted border-t border-surface-border pt-4">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="text-onyx font-bold">{formatCurrency(summary.subtotal)}</span>
              </div>
              {summary.discountTotal > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Discount ({appliedPromo?.code}):</span>
                  <span>-{formatCurrency(summary.discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery:</span>
                <span className="text-onyx font-bold">
                  {dynamicShippingCost === 0 ? 'FREE' : formatCurrency(dynamicShippingCost)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Sales Tax:</span>
                <span className="text-onyx">{formatCurrency(summary.estimatedTax)}</span>
              </div>
              <div className="flex justify-between text-base font-black text-onyx border-t border-surface-border pt-3">
                <span>Total Due:</span>
                <span>{formatCurrency(grandTotal)}</span>
              </div>
            </div>

            {/* Credibility Stamp */}
            <div className="p-3 bg-surface-light rounded border border-surface-border font-mono text-[11px] text-surface-textMuted space-y-1">
              <div className="flex items-center gap-1.5 text-onyx font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>LAB REPORT INCLUDED</span>
              </div>
              <p className="leading-relaxed">
                Includes an official ISO-17025 lab report download and a temperature tracking code.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

