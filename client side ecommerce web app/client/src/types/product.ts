export type ProductCategory = 'supplements' | 'apparel' | 'hardware' | 'accessories';

export type TrainingDiscipline = 'crossfit' | 'powerlifting' | 'running' | 'hyrox' | 'bodybuilding' | 'all';

export type FormFactor = 'powder' | 'capsule' | 'liquid' | 'apparel' | 'hardware' | 'accessory';

export interface ProductVariant {
  id: string;
  sku: string;
  title: string;
  price: number;
  originalPrice?: number;
  inStock: boolean;
  inventoryCount: number;
  attributes: {
    flavor?: string;
    size?: string;
    weight?: string;
    color?: string;
    colorHex?: string;
    finish?: string;
  };
}

export interface AminoAcidProfileItem {
  name: string;
  amountPerServing: string;
  isEssential: boolean;
  isBcaa?: boolean;
}

export interface SupplementNutritionPanel {
  servingSize: string;
  servingsPerContainer: number;
  calories: number;
  protein: string;
  totalFat: string;
  totalCarbohydrate: string;
  sugar: string;
  leucineContent: string;
  peakLeucineTime: string;
  aminoAcidProfile: AminoAcidProfileItem[];
  otherIngredients: string[];
  directions: string;
  allergenWarning?: string;
}

export interface ApparelSpecification {
  materialComposition: string;
  fabricWeight: string;
  fitType: 'Athletic Compression' | 'Oversized Editorial' | 'Standard Performance';
  technology: string[];
  careInstructions: string[];
  modelStats: {
    height: string;
    weight: string;
    wearingSize: string;
  };
}

export interface HardwareSpecification {
  material: string;
  loadCapacity: string;
  dimensions: string;
  finishCoating: string;
  warrantyPeriod: string;
  certification: string;
  assemblyRequired: boolean;
}

export interface BatchCertification {
  batchNumber: string;
  manufactureDate: string;
  expiryDate: string;
  hplcTestedPurity: string;
  labReportId: string;
  heavyMetalsStatus: 'PASSED' | 'ND (NOT DETECTED)';
  microbialScreenStatus: 'PASSED';
  informedSportCertified: boolean;
  isoLabId: string;
  coaPdfUrl: string;
}

export interface ProductReview {
  id: string;
  authorName: string;
  athleteTier: string;
  rating: number;
  date: string;
  verifiedPurchase: boolean;
  title: string;
  content: string;
  helpfulCount: number;
}

export interface ProductBundleItem {
  productId: string;
  productName: string;
  price: number;
  imageUrl: string;
}

export interface ProductBundle {
  id: string;
  title: string;
  discountPercentage: number;
  bundlePrice: number;
  originalCombinedPrice: number;
  items: ProductBundleItem[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  subcategory: string;
  discipline: TrainingDiscipline[];
  formFactor: FormFactor;
  description: string;
  editorialBlurb: string;
  price: number;
  originalPrice?: number;
  subscribeDiscountPercentage?: number;
  rating: number;
  reviewCount: number;
  badge?: 'NEW DROP' | 'BEST SELLER' | 'LIMITED BATCH' | 'CLINICAL GRADE';
  images: string[];
  variants: ProductVariant[];
  inStock: boolean;
  featured: boolean;
  trending: boolean;
  purityScore: number; // e.g. 99.8%
  batchDetails?: BatchCertification;
  nutritionPanel?: SupplementNutritionPanel;
  apparelSpecs?: ApparelSpecification;
  hardwareSpecs?: HardwareSpecification;
  bundleOffer?: ProductBundle;
  keyBenefits: string[];
  tags: string[];
}

export interface ProductFilterState {
  category: ProductCategory | 'all';
  subcategory?: string;
  disciplines: TrainingDiscipline[];
  formFactors: FormFactor[];
  minPrice: number;
  maxPrice: number;
  inStockOnly: boolean;
  minPurityScore?: number;
  searchQuery?: string;
  sortBy: 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'purity' | 'rating';
}

