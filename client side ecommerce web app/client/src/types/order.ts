import { CartItem, DispatchTier } from './cart';

export type OrderStatus = 'confirmed' | 'lab_qa_verified' | 'dispatched_hub' | 'in_transit' | 'out_for_delivery' | 'delivered';

export interface TrackingMilestone {
  status: OrderStatus;
  title: string;
  location: string;
  timestamp: string;
  completed: boolean;
  telemetryNote?: string;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  facilityType: 'residential' | 'training_gym' | 'clinical_facility';
  deliveryGateCode?: string;
}

export interface PaymentDetails {
  method: 'credit_card' | 'klarna_installments' | 'upi_wire' | 'apple_pay' | 'google_pay';
  cardLastFour?: string;
  cardBrand?: string;
  installmentAmount?: number;
  transactionId: string;
  paidAt: string;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. KL-94021
  createdAt: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    tier: string;
  };
  items: CartItem[];
  shippingAddress: ShippingAddress;
  shippingTier: DispatchTier;
  payment: PaymentDetails;
  subtotal: number;
  discountTotal: number;
  promoCode?: string;
  shippingFee: number;
  taxAmount: number;
  total: number;
  status: OrderStatus;
  estimatedDeliveryDate: string;
  trackingNumber: string;
  trackingCarrier: string;
  trackingMilestones: TrackingMilestone[];
  coaBatchLotNumber: string;
  invoicePdfUrl: string;
}

