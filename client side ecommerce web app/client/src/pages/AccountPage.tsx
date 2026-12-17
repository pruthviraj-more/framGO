import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  User,
  Package,
  Repeat,
  Heart,
  MapPin,
  Settings,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  LogOut,
  Sparkles,
  ExternalLink,
  Plus,
  Trash2,
  Activity,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { orderService } from '../services/orderService';
import { Order } from '../types/order';
import { formatCurrency, formatDate } from '../utils/formatters';

export const AccountPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, updateSubscriptionCadence, toggleSubscription } = useAuth();
  const { addToCart } = useCart();
  const { wishlistItems, removeFromWishlist } = useWishlist();
  const { addToast } = useToast();

  const tabParam = searchParams.get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'subscriptions' | 'locker' | 'addresses' | 'settings'>(
    (tabParam as any) || 'overview'
  );

  const [orders, setOrders] = useState<Order[]>([]);
  const [showConcierge, setShowConcierge] = useState(false);
  const [conciergeMsg, setConciergeMsg] = useState('');
  const [conciergeChat, setConciergeChat] = useState<{ sender: 'user' | 'agent'; text: string }[]>([
    {
      sender: 'agent',
      text: 'Hi, this is Dr. Marcus Vance from Kinetic Lab. How can I help with your order or routine today?',
    },
  ]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const loadOrders = async () => {
      const data = await orderService.getCustomerOrders(user?.email);
      setOrders(data);
    };
    loadOrders();
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    if (tabParam && ['overview', 'orders', 'subscriptions', 'locker', 'addresses', 'settings'].includes(tabParam)) {
      setActiveTab(tabParam as any);
    }
  }, [tabParam]);

  const setTab = (tab: typeof activeTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleLogout = () => {
    logout();
    addToast('info', 'Signed Out', 'You have been signed out.');
    navigate('/');
  };

  const handleReorder = (order: Order) => {
    order.items.forEach((item) => {
      addToCart(item.product, item.variant, item.quantity, item.isSubscription);
    });
    addToast('success', 'Items Added', `${order.items.length} items added to your bag.`);
  };

  const handleMoveLockerToCart = (product: any) => {
    addToCart(product, product.variants[0], 1, false);
    removeFromWishlist(product.id);
    addToast('success', 'Moved to Bag', `${product.name} moved from saved items to your bag.`);
  };

  const handleConciergeSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!conciergeMsg.trim()) return;

    const userText = conciergeMsg.trim();
    setConciergeChat((prev) => [...prev, { sender: 'user', text: userText }]);
    setConciergeMsg('');

    setTimeout(() => {
      setConciergeChat((prev) => [
        ...prev,
        {
          sender: 'agent',
          text: `Got it. We flagged your question for review (Batch #KL-8849). We should get back to you within 2 hours.`,
        },
      ]);
    }, 800);
  };

  if (!user) return null;

  const inTransitOrder = orders.find((o) => o.status === 'out_for_delivery' || o.status === 'dispatched_hub') || orders[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. ACCOUNT SUMMARY */}
      <section className="bg-onyx text-white p-6 md:p-8 rounded-lg border border-onyx-border shadow-xl space-y-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-onyx-card border-2 border-lime-primary flex items-center justify-center font-mono font-black text-xl text-lime-primary">
              {user.firstName.charAt(0)}{user.lastName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-sans font-black text-2xl uppercase tracking-tight">
                  {user.firstName} {user.lastName}
                </h1>
                <span className="font-mono text-[10px] uppercase font-bold bg-lime-primary text-onyx px-2 py-0.5 rounded">
                  {user.telemetry.tier}
                </span>
              </div>
              <p className="font-mono text-xs text-surface-border mt-0.5">
                MEMBER ID: {user.telemetry.memberId} • FOCUS: {user.preferredDiscipline.toUpperCase()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowConcierge(true)}
              className="bg-onyx-card text-lime-primary hover:bg-onyx-elevated border border-lime-primary/40 px-4 py-2 rounded font-mono text-xs uppercase font-bold flex items-center gap-1.5 transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Get Help</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 text-surface-border hover:text-red-400 rounded transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Account Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-4 border-t border-onyx-border/80 font-mono">
          <div className="p-3 rounded bg-onyx-card border border-onyx-border">
            <span className="text-[10px] text-surface-textMuted uppercase block">Total Orders</span>
            <span className="text-lg font-black text-white">{user.telemetry.lifetimeOrdersCount} Orders</span>
          </div>
          <div className="p-3 rounded bg-onyx-card border border-onyx-border">
            <span className="text-[10px] text-surface-textMuted uppercase block">Active Auto Refills</span>
            <span className="text-lg font-black text-lime-primary">{user.telemetry.activeRefillProtocolsCount} Items</span>
          </div>
          <div className="p-3 rounded bg-onyx-card border border-onyx-border">
            <span className="text-[10px] text-surface-textMuted uppercase block">Reward Points</span>
            <span className="text-lg font-black text-white">{user.telemetry.rewardPoints} PTS</span>
          </div>
          <div className="p-3 rounded bg-onyx-card border border-onyx-border">
            <span className="text-[10px] text-surface-textMuted uppercase block">Reward Value</span>
            <span className="text-lg font-black text-emerald-400">${user.telemetry.rewardDollarValue}.00</span>
          </div>
          <div className="p-3 rounded bg-onyx-card border border-onyx-border">
            <span className="text-[10px] text-surface-textMuted uppercase block">Saved Items</span>
            <span className="text-lg font-black text-white">{wishlistItems.length} Saved</span>
          </div>
          <div className="p-3 rounded bg-onyx-card border border-onyx-border">
            <span className="text-[10px] text-surface-textMuted uppercase block">Recovery Score</span>
            <span className="text-lg font-black text-lime-primary">{user.telemetry.recoveryReadinessScore}%</span>
          </div>
        </div>
      </section>

      {/* 2. TABBED CONTROLS */}
      <div className="flex border-b border-surface-border overflow-x-auto space-x-2">
        <button
          type="button"
          onClick={() => setTab('overview')}
          className={`px-4 py-3 font-mono text-xs uppercase font-bold tracking-wider border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === 'overview'
              ? 'border-onyx text-onyx font-black'
              : 'border-transparent text-surface-textMuted hover:text-onyx'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Current Order</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`px-4 py-3 font-mono text-xs uppercase font-bold tracking-wider border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === 'orders'
              ? 'border-onyx text-onyx font-black'
              : 'border-transparent text-surface-textMuted hover:text-onyx'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Order History ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('subscriptions')}
          className={`px-4 py-3 font-mono text-xs uppercase font-bold tracking-wider border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === 'subscriptions'
              ? 'border-onyx text-onyx font-black'
              : 'border-transparent text-surface-textMuted hover:text-onyx'
          }`}
        >
          <Repeat className="w-4 h-4" />
          <span>Auto Refills ({user.subscriptions.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('locker')}
          className={`px-4 py-3 font-mono text-xs uppercase font-bold tracking-wider border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === 'locker'
              ? 'border-onyx text-onyx font-black'
              : 'border-transparent text-surface-textMuted hover:text-onyx'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Saved Items ({wishlistItems.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('addresses')}
          className={`px-4 py-3 font-mono text-xs uppercase font-bold tracking-wider border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === 'addresses'
              ? 'border-onyx text-onyx font-black'
              : 'border-transparent text-surface-textMuted hover:text-onyx'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Addresses</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('settings')}
          className={`px-4 py-3 font-mono text-xs uppercase font-bold tracking-wider border-b-2 whitespace-nowrap transition-colors flex items-center gap-2 ${
            activeTab === 'settings'
              ? 'border-onyx text-onyx font-black'
              : 'border-transparent text-surface-textMuted hover:text-onyx'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Profile Settings</span>
        </button>
      </div>

      {/* 3. TAB CONTENT */}
      {/* TAB: OVERVIEW & CURRENT ORDER */}
      {activeTab === 'overview' && inTransitOrder && (
        <div className="space-y-6">
          <div className="bg-surface-card rounded-lg border border-surface-border p-6 md:p-8 space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-surface-border pb-4">
              <div>
                <span className="font-mono text-xs uppercase font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-300">
                  CURRENT ORDER #{inTransitOrder.orderNumber}
                </span>
                <h3 className="font-sans font-black text-xl uppercase text-onyx mt-1">
                  Delivery Progress
                </h3>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleReorder(inTransitOrder)}
                  className="bg-onyx text-lime-primary hover:bg-onyx-card px-4 py-2 rounded font-mono text-xs uppercase font-bold transition-colors"
                >
                  Order Again
                </button>
              </div>
            </div>

            {/* Stepper Display */}
            <div className="space-y-6">
              {inTransitOrder.trackingMilestones.map((m, idx) => (
                <div key={idx} className="flex gap-4 items-start relative">
                  {idx < inTransitOrder.trackingMilestones.length - 1 && (
                    <div
                      className={`absolute left-4 top-8 bottom-0 w-0.5 ${
                        m.completed ? 'bg-lime-primary' : 'bg-surface-border'
                      }`}
                    />
                  )}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 font-mono text-xs font-bold border ${
                      m.completed
                        ? 'bg-onyx text-lime-primary border-onyx'
                        : 'bg-surface-dim text-surface-textMuted border-surface-border'
                    }`}
                  >
                    {m.completed ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                  <div className="space-y-0.5 flex-1 pb-4">
                    <div className="flex justify-between items-center text-xs">
                      <h4 className={`font-sans font-bold ${m.completed ? 'text-onyx' : 'text-surface-textMuted'}`}>
                        {m.title}
                      </h4>
                      <span className="font-mono text-xs text-surface-textMuted">{m.timestamp}</span>
                    </div>
                    <p className="font-mono text-xs text-surface-textMuted">{m.location}</p>
                    {m.telemetryNote && (
                      <p className="font-mono text-[11px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block mt-1">
                        {m.telemetryNote}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="pt-4 border-t border-surface-border flex items-center justify-between text-xs font-mono">
              <span className="text-surface-textMuted">
                Shipping to: {inTransitOrder.shippingAddress.addressLine1}, {inTransitOrder.shippingAddress.city}
              </span>
              <Link to={`/order-confirmation/${inTransitOrder.id}`} className="font-bold text-onyx underline">
                View Full Order
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* TAB: ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="bg-surface-card rounded-lg border border-surface-border p-6 space-y-4 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-surface-border pb-3 text-xs font-mono">
                <div>
                  <span className="font-bold text-onyx text-sm">Order #{o.orderNumber}</span>
                  <span className="text-surface-textMuted ml-3">{formatDate(o.createdAt)}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold uppercase text-lime-dim bg-lime-light px-2 py-0.5 rounded border border-lime-primary/40">
                    Status: {o.status.replace('_', ' ')}
                  </span>
                  <span className="font-bold text-onyx text-sm">{formatCurrency(o.total)}</span>
                </div>
              </div>

              <div className="space-y-2">
                {o.items.map((it) => (
                  <div key={it.id} className="flex justify-between items-center text-xs">
                    <div className="flex items-center gap-3">
                      <img src={it.product.images[0]} alt="" className="w-12 h-12 object-cover rounded bg-surface-light border border-surface-border" />
                      <div>
                        <h5 className="font-sans font-bold text-onyx">{it.product.name}</h5>
                        <p className="font-mono text-[11px] text-surface-textMuted">{it.variant.title} (x{it.quantity})</p>
                      </div>
                    </div>
                    <span className="font-mono font-bold text-onyx">{formatCurrency(it.totalPrice)}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-surface-border flex justify-between items-center text-xs font-mono">
                <Link to={`/order-confirmation/${o.id}`} className="text-onyx underline font-bold">
                  Track Order
                </Link>
                <button
                  type="button"
                  onClick={() => handleReorder(o)}
                  className="bg-onyx text-white hover:bg-onyx-card px-4 py-1.5 rounded font-bold uppercase text-[11px]"
                >
                  Order Again
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB: AUTO REFILLS */}
      {activeTab === 'subscriptions' && (
        <div className="space-y-4">
          <div className="border-b border-surface-border pb-3">
            <h3 className="font-sans font-black text-lg uppercase text-onyx">
              Auto Refills
            </h3>
            <p className="font-mono text-xs text-surface-textMuted">
              Manage your automatic orders so you never run out.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {user.subscriptions.map((sub) => (
              <div key={sub.id} className="bg-surface-card rounded-lg border border-surface-border p-6 space-y-4 shadow-sm">
                <div className="flex gap-4 items-center">
                  <img src={sub.productImageUrl} alt="" className="w-16 h-16 object-cover rounded bg-surface-light border border-surface-border" />
                  <div>
                    <span className={`font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                      sub.status === 'active' ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-surface-dim text-surface-textMuted'
                    }`}>
                      {sub.status.toUpperCase()}
                    </span>
                    <h4 className="font-sans font-bold text-sm text-onyx mt-1">{sub.productName}</h4>
                    <p className="font-mono text-xs text-surface-textMuted">{sub.variantTitle}</p>
                  </div>
                </div>

                <div className="space-y-2 font-mono text-xs border-t border-surface-border pt-3">
                  <div className="flex justify-between">
                    <span className="text-surface-textMuted">Refill Schedule:</span>
                    <select
                      value={sub.cadenceDays}
                      onChange={(e) => updateSubscriptionCadence(sub.id, Number(e.target.value) as any)}
                      className="bg-surface-light border border-surface-border rounded px-2 py-0.5 font-bold text-onyx"
                    >
                      <option value={30}>Every 30 Days (15% Saved)</option>
                      <option value={60}>Every 60 Days</option>
                      <option value={90}>Every 90 Days</option>
                    </select>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-surface-textMuted">Next Order:</span>
                    <span className="font-bold text-onyx">{sub.nextRenewalDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-surface-textMuted">Price Per Order:</span>
                    <span className="font-bold text-onyx">{formatCurrency(sub.pricePerRefill)}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-surface-border text-xs font-mono">
                  <button
                    type="button"
                    onClick={() => toggleSubscription(sub.id, sub.status === 'active' ? 'paused' : 'active')}
                    className="text-onyx underline font-bold"
                  >
                    {sub.status === 'active' ? 'Pause' : 'Resume'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      addToast('success', 'Order Placed', `We started a new order for ${sub.productName}.`);
                    }}
                    className="bg-lime-primary text-onyx hover:bg-lime-hover px-3 py-1.5 rounded font-bold uppercase text-[11px]"
                  >
                    Ship Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: SAVED ITEMS (WISHLIST) */}
      {activeTab === 'locker' && (
        <div className="space-y-4">
          <div className="border-b border-surface-border pb-3">
            <h3 className="font-sans font-black text-lg uppercase text-onyx">
              Saved Items
            </h3>
            <p className="font-mono text-xs text-surface-textMuted">
              Items you saved to buy later.
            </p>
          </div>

          {wishlistItems.length === 0 ? (
            <div className="p-12 text-center bg-surface-card rounded-lg border border-surface-border space-y-3">
              <Heart className="w-8 h-8 mx-auto text-surface-textMuted" />
              <h4 className="font-sans font-bold text-base uppercase text-onyx">No Saved Items</h4>
              <p className="font-mono text-xs text-surface-textMuted max-w-sm mx-auto">
                Save items while you shop so you can find them here later.
              </p>
              <Link to="/shop" className="inline-block bg-onyx text-lime-primary px-5 py-2 rounded font-mono text-xs uppercase font-bold">
                Browse Shop
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishlistItems.map((p) => (
                <div key={p.id} className="bg-surface-card rounded-lg border border-surface-border p-4 space-y-3 shadow-sm">
                  <img src={p.images[0]} alt="" className="w-full aspect-square object-cover rounded bg-surface-light border border-surface-border" />
                  <div>
                    <span className="font-mono text-[10px] uppercase font-bold text-lime-dim">{p.category}</span>
                    <h4 className="font-sans font-bold text-sm text-onyx line-clamp-1">{p.name}</h4>
                    <span className="font-mono text-xs font-bold text-onyx block mt-1">{formatCurrency(p.price)}</span>
                  </div>
                  <div className="flex gap-2 pt-2 border-t border-surface-border">
                    <button
                      type="button"
                      onClick={() => handleMoveLockerToCart(p)}
                      className="flex-1 bg-lime-primary text-onyx hover:bg-lime-hover py-2 rounded font-mono text-xs uppercase font-bold text-center"
                    >
                      Move to Bag
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(p.id)}
                      className="p-2 border border-surface-border rounded text-surface-textMuted hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: ADDRESSES */}
      {activeTab === 'addresses' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center border-b border-surface-border pb-3">
            <div>
              <h3 className="font-sans font-black text-lg uppercase text-onyx">
                Saved Addresses
              </h3>
              <p className="font-mono text-xs text-surface-textMuted">
                Addresses you can use at checkout.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {user.savedAddresses.map((addr) => (
              <div key={addr.id} className="bg-surface-card rounded-lg border border-surface-border p-6 space-y-3 shadow-sm">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-xs uppercase font-bold bg-onyx text-white px-2 py-0.5 rounded">
                    {addr.facilityType === 'training_gym' ? 'Gym' : 'Home'}
                  </span>
                  {addr.isDefault && (
                    <span className="font-mono text-[10px] text-emerald-700 font-bold uppercase">
                      Default Address
                    </span>
                  )}
                </div>
                <div className="font-mono text-xs space-y-1 pt-1">
                  <p className="font-bold text-onyx text-sm">{addr.fullName}</p>
                  <p className="text-surface-textMuted">{addr.addressLine1}</p>
                  <p className="text-surface-textMuted">{addr.city}, {addr.state} {addr.postalCode}</p>
                  <p className="text-surface-textMuted">{addr.phone}</p>
                  {addr.deliveryGateCode && (
                    <p className="text-lime-dim font-bold bg-lime-light/60 p-2 rounded border border-lime-primary/40 mt-2">
                      Access Note: {addr.deliveryGateCode}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: SETTINGS */}
      {activeTab === 'settings' && (
        <div className="bg-surface-card rounded-lg border border-surface-border p-6 space-y-6 max-w-xl shadow-sm font-mono text-xs">
          <h3 className="font-sans font-black text-lg uppercase text-onyx border-b border-surface-border pb-3">
            Profile Settings
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block uppercase font-bold text-onyx mb-1">Email:</label>
              <input type="text" disabled value={user.email} className="w-full p-2.5 rounded bg-surface-dim border border-surface-border text-surface-textMuted" />
            </div>
            <div>
              <label className="block uppercase font-bold text-onyx mb-1">Main Activity:</label>
              <input type="text" disabled value={user.preferredDiscipline.toUpperCase()} className="w-full p-2.5 rounded bg-surface-dim border border-surface-border text-surface-textMuted" />
            </div>
            <div>
              <label className="block uppercase font-bold text-onyx mb-1">Phone Number:</label>
              <input type="text" disabled value={user.phone} className="w-full p-2.5 rounded bg-surface-dim border border-surface-border text-surface-textMuted" />
            </div>
          </div>
        </div>
      )}

      {/* HELP DRAWER / MODAL */}
      {showConcierge && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          <div className="fixed inset-0 bg-onyx/75 backdrop-blur-sm" onClick={() => setShowConcierge(false)} />
          <div className="relative w-full max-w-md bg-surface-card shadow-2xl flex flex-col justify-between h-full border-l border-surface-border z-10">
            <div className="p-4 bg-onyx text-white flex justify-between items-center border-b border-onyx-border">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-lime-primary animate-pulse" />
                <h3 className="font-mono text-xs uppercase font-bold text-lime-primary">
                  Live Support
                </h3>
              </div>
              <button type="button" onClick={() => setShowConcierge(false)} className="text-surface-border hover:text-white">
                ✕
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3 font-sans text-xs">
              {conciergeChat.map((msg, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-lg max-w-[85%] leading-relaxed ${
                    msg.sender === 'user'
                      ? 'ml-auto bg-onyx text-white font-mono'
                      : 'mr-auto bg-surface-light border border-surface-border text-onyx'
                  }`}
                >
                  {msg.text}
                </div>
              ))}
            </div>

            <form onSubmit={handleConciergeSend} className="p-4 border-t border-surface-border flex gap-2">
              <input
                type="text"
                value={conciergeMsg}
                onChange={(e) => setConciergeMsg(e.target.value)}
                placeholder="Ask about products, lab reports, or your order..."
                className="flex-1 bg-surface-light border border-surface-border p-2.5 rounded text-xs text-onyx font-sans focus:outline-none"
              />
              <button
                type="submit"
                className="bg-lime-primary text-onyx font-mono text-xs uppercase font-bold px-4 py-2.5 rounded"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

