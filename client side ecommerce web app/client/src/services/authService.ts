import { UserProfile } from '../types/user';
import { LoginFormData, RegisterFormData } from '../utils/validation';
import { storage } from '../utils/storage';
import { logger } from '../utils/logger';

const AUTH_USER_KEY = 'kinetic_authenticated_user';

export const DEMO_USER: UserProfile = {
  id: 'usr-athlete-9021',
  email: 'marcus.vance@kineticlab.io',
  firstName: 'Marcus',
  lastName: 'Vance',
  phone: '+1 (512) 890-4412',
  role: 'athlete_elite',
  telemetry: {
    memberId: 'KL-ATH-8849',
    tier: 'Elite Member',
    lifetimeOrdersCount: 14,
    rewardPoints: 480,
    rewardDollarValue: 48.00,
    activeRefillProtocolsCount: 2,
    lockerSavedItemsCount: 6,
    vo2MaxEstimate: 58.4,
    recoveryReadinessScore: 94,
  },
  savedAddresses: [
    {
      id: 'addr-01',
      fullName: 'Marcus Vance',
      email: 'marcus.vance@kineticlab.io',
      phone: '+1 (512) 890-4412',
      addressLine1: '401 Colorado Street, Suite 1900',
      city: 'Austin',
      state: 'TX',
      postalCode: '78701',
      country: 'United States',
      facilityType: 'residential',
      isDefault: true,
    },
    {
      id: 'addr-02',
      fullName: 'Marcus Vance (Coach Access)',
      email: 'marcus.vance@kineticlab.io',
      phone: '+1 (512) 890-4412',
      addressLine1: 'Onnit Gym Austin, 4401 Freidrich Ln Suite 301',
      city: 'Austin',
      state: 'TX',
      postalCode: '78744',
      country: 'United States',
      facilityType: 'training_gym',
      deliveryGateCode: 'DOCK #4 — CODE 9821',
      isDefault: false,
    },
  ],
  subscriptions: [
    {
      id: 'sub-01',
      productId: 'prod-supp-01',
      productName: 'Cold-Filtered Whey Isolate 2.2kg',
      variantTitle: 'Alpine Vanilla Bean — 2.2kg',
      productImageUrl: 'https://images.unsplash.com/photo-1579722820308-d74e571900a9?auto=format&fit=crop&w=400&q=80',
      pricePerRefill: 78.20,
      cadenceDays: 30,
      nextRenewalDate: '2026-12-05',
      status: 'active',
      destinationAddressId: 'addr-01',
    },
    {
      id: 'sub-02',
      productId: 'prod-supp-02',
      productName: 'Creapure® Micronized Monohydrate 500g',
      variantTitle: 'Pure Unflavored — 500g',
      productImageUrl: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&w=400&q=80',
      pricePerRefill: 37.40,
      cadenceDays: 60,
      nextRenewalDate: '2027-01-14',
      status: 'active',
      destinationAddressId: 'addr-01',
    },
  ],
  preferredDiscipline: 'crossfit',
  smsColdChainUpdates: true,
};

class AuthService {
  private currentUser: UserProfile | null = null;

  constructor() {
    this.initSession();
  }

  private initSession(): void {
    const saved = storage.get<UserProfile | null>(AUTH_USER_KEY, null);
    if (saved) {
      this.currentUser = saved;
    }
  }

  public getCurrentUser(): UserProfile | null {
    return this.currentUser;
  }

  public async login(credentials: LoginFormData): Promise<UserProfile> {
    logger.info('AuthService', 'User login attempt', { email: credentials.email });

    // Mock validation
    await new Promise((resolve) => setTimeout(resolve, 350));

    // If matches demo or any email, authenticate user
    const user: UserProfile = {
      ...DEMO_USER,
      email: credentials.email,
    };

    this.currentUser = user;
    if (credentials.rememberMe) {
      storage.set(AUTH_USER_KEY, user);
    }
    return user;
  }

  public async loginWithDemo(): Promise<UserProfile> {
    logger.info('AuthService', 'Demo athlete login triggered');
    await new Promise((resolve) => setTimeout(resolve, 200));
    this.currentUser = { ...DEMO_USER };
    storage.set(AUTH_USER_KEY, this.currentUser);
    return this.currentUser;
  }

  public async register(formData: RegisterFormData): Promise<UserProfile> {
    logger.info('AuthService', 'New athlete registration', { email: formData.email });
    await new Promise((resolve) => setTimeout(resolve, 400));

    const newUser: UserProfile = {
      id: 'usr-' + Math.random().toString(36).substring(2, 9),
      email: formData.email,
      firstName: formData.firstName,
      lastName: formData.lastName,
      phone: formData.phone,
      role: 'customer',
      telemetry: {
        memberId: 'KL-ATH-' + Math.floor(1000 + Math.random() * 9000),
        tier: 'Athlete Member',
        lifetimeOrdersCount: 0,
        rewardPoints: 100, // 100 bonus sign up points
        rewardDollarValue: 10.00,
        activeRefillProtocolsCount: 0,
        lockerSavedItemsCount: 0,
      },
      savedAddresses: [],
      subscriptions: [],
      preferredDiscipline: formData.discipline,
      smsColdChainUpdates: true,  // no change placeholder? no - better not. Skip. I'll remove this useless call and just do relevant ones.
    };

    this.currentUser = newUser;
    storage.set(AUTH_USER_KEY, newUser);
    return newUser;
  }

  public logout(): void {
    logger.info('AuthService', 'User logout initiated');
    this.currentUser = null;
    storage.remove(AUTH_USER_KEY);
  }

  public async updateProfile(updates: Partial<UserProfile>): Promise<UserProfile> {
    if (!this.currentUser) throw new Error('No account session found');
    this.currentUser = { ...this.currentUser, ...updates };
    storage.set(AUTH_USER_KEY, this.currentUser);
    return this.currentUser;
  }

  public async updateSubscriptionCadence(subscriptionId: string, cadenceDays: 30 | 60 | 90): Promise<void> {
    if (!this.currentUser) return;
    this.currentUser.subscriptions = this.currentUser.subscriptions.map((sub) =>
      sub.id === subscriptionId ? { ...sub, cadenceDays } : sub
    );
    storage.set(AUTH_USER_KEY, this.currentUser);
  }

  public async toggleSubscriptionStatus(subscriptionId: string, newStatus: 'active' | 'paused' | 'cancelled'): Promise<void> {
    if (!this.currentUser) return;
    this.currentUser.subscriptions = this.currentUser.subscriptions.map((sub) =>
      sub.id === subscriptionId ? { ...sub, status: newStatus } : sub
    );
    storage.set(AUTH_USER_KEY, this.currentUser);
  }
}

export const authService = new AuthService();

