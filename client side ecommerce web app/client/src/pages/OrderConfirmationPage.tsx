import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Package,
  Truck,
  FileText,
  Clock,
  RotateCcw,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { Order } from '../types/order';
import { orderService } from '../services/orderService';
import { formatCurrency, formatDate } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

export const OrderConfirmationPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { addToast } = useToast();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderId) return;
      const found = await orderService.getOrderById(orderId);
      if (found) {
        setOrder(found);
      }
    };
    fetchOrder();
  }, [orderId]);

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-sans font-black text-2xl uppercase text-onyx">
          Finding Your Order...
        </h2>
        <p className="font-mono text-xs text-surface-textMuted">
          Loading your order details
        </p>
      </div>
    );
  }

  const handleDownloadInvoice = () => {
    addToast('info', 'Invoice Ready', `Receipt PDF for order #${order.orderNumber} is ready.`);
    window.print();
  };

  const handleDownloadCoa = () => {
    addToast('info', 'Lab Report Ready', `Lab report for batch ${order.coaBatchLotNumber} downloaded.`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Success Hero Header */}
      <div className="bg-onyx text-white p-8 md:p-10 rounded-lg border border-onyx-border space-y-4 shadow-xl text-center md:text-left relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-onyx-card border border-lime-primary/40 font-mono text-xs text-lime-primary">
              <CheckCircle2 className="w-4 h-4" />
              <span>PAYMENT APPROVED</span>
            </div>
            <h1 className="font-sans font-black text-3xl sm:text-4xl uppercase tracking-tight">
              Order Confirmed — <span className="text-lime-primary">#{order.orderNumber}</span>
            </h1>
            <p className="font-sans text-xs text-surface-border max-w-lg leading-relaxed">
              We have your order and are getting it ready to ship from our Austin center.
            </p>
          </div>

          <div className="flex flex-col gap-2 w-full md:w-auto">
            <button
              type="button"
              onClick={handleDownloadInvoice}
              className="bg-lime-primary text-onyx hover:bg-lime-hover px-5 py-2.5 rounded font-mono text-xs uppercase font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>Print Receipt</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCoa}
              className="bg-onyx-card text-surface-dim hover:text-white border border-onyx-border px-5 py-2.5 rounded font-mono text-xs uppercase font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Download Lab Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* IN-TRANSIT MILESTONE TRACKER */}
      <div className="bg-surface-card rounded-lg border border-surface-border p-6 md:p-8 space-y-6 shadow-sm">
        <div className="flex justify-between items-center border-b border-surface-border pb-4">
          <div>
            <span className="font-mono text-xs uppercase font-bold text-lime-dim tracking-wider">
              DELIVERY UPDATES
            </span>
            <h3 className="font-sans font-black text-lg uppercase text-onyx">
              Track Your Order
            </h3>
          </div>
          <div className="text-right font-mono text-xs">
            <span className="text-surface-textMuted block">Shipping Carrier:</span>
            <span className="font-bold text-onyx">{order.trackingCarrier}</span>
          </div>
        </div>

        {/* Milestone Steps */}
        <div className="space-y-6">
          {order.trackingMilestones.map((m, idx) => (
            <div key={idx} className="flex gap-4 items-start relative">
              {idx < order.trackingMilestones.length - 1 && (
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
                  <p className="font-mono text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block mt-1">
                    {m.telemetryNote}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Items & Totals */}
      <div className="bg-surface-card rounded-lg border border-surface-border p-6 md:p-8 space-y-6 shadow-sm">
        <h3 className="font-sans font-black text-base uppercase text-onyx border-b border-surface-border pb-3">
          Order Items
        </h3>

        <div className="divide-y divide-surface-border">
          {order.items.map((item) => (
            <div key={item.id} className="py-4 flex justify-between items-center text-xs">
              <div className="flex gap-3 items-center">
                <img
                  src={item.product.images[0]}
                  alt=""
                  className="w-14 h-14 object-cover rounded bg-surface-light border border-surface-border"
                />
                <div>
                  <h5 className="font-sans font-bold text-sm text-onyx">{item.product.name}</h5>
                  <p className="font-mono text-xs text-surface-textMuted">{item.variant.title}</p>
                  <span className="font-mono text-xs text-surface-textMuted">Quantity: {item.quantity}</span>
                </div>
              </div>
              <span className="font-mono font-bold text-onyx text-sm">
                {formatCurrency(item.totalPrice)}
              </span>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="border-t border-surface-border pt-4 space-y-1.5 font-mono text-xs text-surface-textMuted">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span className="text-onyx font-bold">{formatCurrency(order.subtotal)}</span>
          </div>
          {order.discountTotal > 0 && (
            <div className="flex justify-between text-emerald-700 font-bold">
              <span>Discount:</span>
              <span>-{formatCurrency(order.discountTotal)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Delivery ({order.shippingTier.name}):</span>
            <span className="text-onyx font-bold">
              {order.shippingFee === 0 ? 'FREE' : formatCurrency(order.shippingFee)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Sales Tax (8.25%):</span>
            <span className="text-onyx">{formatCurrency(order.taxAmount)}</span>
          </div>
          <div className="flex justify-between text-base font-black text-onyx border-t border-surface-border pt-2">
            <span>Total Billed:</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>

        {/* Delivery Address & Destination Meta */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-surface-border text-xs font-mono">
          <div className="space-y-1">
            <span className="text-surface-textMuted uppercase font-bold block">Shipping Address:</span>
            <p className="text-onyx font-bold">{order.shippingAddress.fullName}</p>
            <p className="text-surface-textMuted">{order.shippingAddress.addressLine1}</p>
            <p className="text-surface-textMuted">
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
            </p>
          </div>
          <div className="space-y-1">
            <span className="text-surface-textMuted uppercase font-bold block">Payment:</span>
            <p className="text-onyx font-bold">
              {order.payment.cardBrand} •••• {order.payment.cardLastFour}
            </p>
            <p className="text-surface-textMuted">Transaction: {order.payment.transactionId}</p>
            <p className="text-surface-textMuted">Authorized: {formatDate(order.payment.paidAt)}</p>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <Link
          to="/shop"
          className="font-mono text-xs uppercase font-bold text-onyx hover:underline"
        >
          ← Back to Shop
        </Link>
        <Link
          to="/account"
          className="bg-onyx text-white hover:bg-onyx-card px-6 py-2.5 rounded font-mono text-xs uppercase font-bold transition-colors"
        >
          Go to My Account
        </Link>
      </div>
    </div>
  );
};

