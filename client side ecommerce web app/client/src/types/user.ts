import { ShippingAddress } from './order';

export interface AthleteTelemetry {
  memberId: string;
  tier: 'Tier 1 Protocol Athlete' | 'Tier 2 Elite Protocol Member' | 'Tier 3 Clinical Director';
  lifetimeOrdersCount: number;
  rewardPoints: number;
  rewardDollarValue: number;
  activeRefillProtocolsCount: number;
  lockerSavedItemsCount: number;
  vo2MaxEstimate?: number;
  recoveryReadinessScore?: number;
}

export interface SubscriptionProtocol {
  id: string;
  productId: string;
  productName: string;
  variantTitle: string;
  productImageUrl: string;
  pricePerRefill: number;
  cadenceDays: 30 | 60 | 90;
  nextRenewalDate: string;
  status: 'active' | 'paused' | 'cancelled';
  destinationAddressId: string;
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: 'customer' | 'athlete_elite';
  telemetry: AthleteTelemetry;
  savedAddresses: (ShippingAddress & { id: string; isDefault: boolean })[];
  subscriptions: SubscriptionProtocol[];
  preferredDiscipline: 'crossfit' | 'powerlifting' | 'running' | 'hyrox' | 'bodybuilding' | 'all';
  smsColdChainUpdates: boolean;
}

