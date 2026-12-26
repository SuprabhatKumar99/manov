export type Language = 'en' | 'de';

export type JewelleryCategory =
  | 'engagement-rings'
  | 'earrings'
  | 'necklaces'
  | 'bracelets'
  | 'tennis-jewellery';

export type MetalColour = 'yellow-gold' | 'white-gold' | 'rose-gold';
export type GoldPurity = '14K' | '18K';
export type MetalOptionId =
  | '14k-yellow-gold'
  | '18k-yellow-gold'
  | '14k-white-gold'
  | '18k-white-gold'
  | '14k-rose-gold'
  | '18k-rose-gold';

export type DiamondShapeId =
  | 'round'
  | 'oval'
  | 'emerald'
  | 'pear'
  | 'princess'
  | 'cushion'
  | 'radiant'
  | 'marquise'
  | 'asscher'
  | 'heart';

export type RingSettingId =
  | 'solitaire'
  | 'halo'
  | 'hidden-halo'
  | 'pave'
  | 'three-stone'
  | 'bezel'
  | 'cathedral'
  | 'vintage';

export type DiamondColour = 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J';
export type DiamondClarity = 'FL' | 'IF' | 'VVS1' | 'VVS2' | 'VS1' | 'VS2' | 'SI1' | 'SI2';
export type DiamondCut = 'excellent' | 'very-good' | 'good';

export type AvailabilityStatus = 'in-stock' | 'low-stock' | 'out-of-stock';

export interface LocalizedText {
  en: string;
  de: string;
}

export interface Product {
  id: string;
  slug: string;
  name: LocalizedText;
  category: JewelleryCategory;
  description: LocalizedText;
  priceCents: number;
  originalPriceCents?: number;
  images: string[];
  metalColour: MetalColour;
  availableMetals: MetalColour[];
  goldPurity: GoldPurity;
  diamondShape: DiamondShapeId;
  caratWeight: number;
  diamondColour: DiamondColour;
  diamondClarity: DiamondClarity;
  availableSizes: string[];
  supportsEngraving: boolean;
  inventoryQty: number;
  availability: AvailabilityStatus;
  featured: boolean;
  createdAt: string;
  estimatedDispatchDays: [number, number];
}

export interface SettingMetadata {
  id: RingSettingId;
  name: LocalizedText;
  description: LocalizedText;
  image: string;
  complexity: 'standard' | 'elevated' | 'intricate';
  enabled: boolean;
}

export interface ShapeMetadata {
  id: DiamondShapeId;
  name: LocalizedText;
  supportsLabCutGrade: boolean;
  enabled: boolean;
}

export interface MetalMetadata {
  id: MetalOptionId;
  colour: MetalColour;
  purity: GoldPurity;
  name: LocalizedText;
  swatchHex: string;
  secondaryHex: string;
  enabled: boolean;
}

export interface CompatibilityRule {
  id: string;
  settingId?: RingSettingId;
  shapeId?: DiamondShapeId;
  minCarat?: number;
  maxCarat?: number;
  incompatible?: boolean;
  reason: LocalizedText;
}

export interface CaratBand {
  minCarat: number;
  maxCarat: number;
  pricePerCaratCents: number;
}

export interface PricingConfig {
  settingBasePricesCents: Record<RingSettingId, number>;
  caratBands: CaratBand[];
  shapeMultipliers: Record<DiamondShapeId, number>;
  colourMultipliers: Record<DiamondColour, number>;
  clarityMultipliers: Record<DiamondClarity, number>;
  cutMultipliers: Record<DiamondCut, number>;
  metalAdjustmentsCents: Record<MetalOptionId, number>;
  engravingChargeCents: number;
  engravingMaxLength: number;
  shippingStandardCents: number;
  shippingExpressCents: number;
  freeShippingThresholdCents: number;
  compatibilityRules: CompatibilityRule[];
}

export interface LeadTimeConfig {
  readyToShipInStockDays: [number, number];
  readyToShipLowStockDays: [number, number];
  madeToOrderBaseDays: [number, number];
  complexityExtraDays: Record<'standard' | 'elevated' | 'intricate', number>;
  metalExtraDays: Record<GoldPurity, number>;
  engravingExtraDays: number;
}

export interface ConfiguratorCatalog {
  settings: SettingMetadata[];
  shapes: ShapeMetadata[];
  metals: MetalMetadata[];
  colours: DiamondColour[];
  clarities: DiamondClarity[];
  cuts: DiamondCut[];
  ringSizesEu: number[];
  minCarat: number;
  maxCarat: number;
  caratStep: number;
}

export interface RingConfiguration {
  settingId: RingSettingId;
  shapeId: DiamondShapeId;
  carat: number;
  colour: DiamondColour;
  clarity: DiamondClarity;
  cut: DiamondCut | null;
  metalId: MetalOptionId;
  ringSizeEu: number;
  engraving: string;
  giftMessage: string;
}

export interface PriceBreakdown {
  valid: boolean;
  errors: string[];
  settingPriceCents: number;
  diamondPriceCents: number;
  metalAdjustmentCents: number;
  engravingChargeCents: number;
  totalPriceCents: number;
  cutApplied: boolean;
  cutGradingLabel: 'lab-cut-grade' | 'general-cut-quality';
}

export interface LeadTimeEstimate {
  minBusinessDays: number;
  maxBusinessDays: number;
  estimatedStartDateIso: string;
  estimatedEndDateIso: string;
  type: 'ready-to-ship' | 'made-to-order';
}

export interface ReadyToShipCartItem {
  id: string;
  kind: 'ready-to-ship';
  productId: string;
  slug: string;
  name: LocalizedText;
  image: string;
  metalColour: MetalColour;
  goldPurity: GoldPurity;
  size: string;
  engraving: string;
  unitPriceCents: number;
  quantity: number;
}

export interface MadeToOrderCartItem {
  id: string;
  kind: 'made-to-order';
  configuration: RingConfiguration;
  priceBreakdown: PriceBreakdown;
  leadTime: LeadTimeEstimate;
  unitPriceCents: number;
  quantity: number;
  createdAt: string;
}

export type CartItem = ReadyToShipCartItem | MadeToOrderCartItem;

export interface SavedRingDesign {
  id: string;
  name: string;
  configuration: RingConfiguration;
  totalPriceCents: number;
  savedAt: string;
}

export type OrderStatus =
  | 'confirmed'
  | 'in-production'
  | 'quality-check'
  | 'dispatched'
  | 'delivered'
  | 'cancelled';

export interface CustomerAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  street: string;
  houseNumber: string;
  apartment?: string;
  postalCode: string;
  city: string;
  country: 'AT' | 'DE';
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  orderType: 'ready-to-ship' | 'made-to-order' | 'mixed';
  customer: CustomerAddress;
  deliveryMethod: 'insured-courier' | 'vienna-boutique-pickup';
  items: CartItem[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  notes?: string;
}

export type AppointmentType =
  | 'engagement-ring'
  | 'bespoke'
  | 'diamond'
  | 'viewing'
  | 'general';

export type AppointmentStatus = 'pending' | 'confirmed' | 'rescheduled' | 'cancelled';

export interface Appointment {
  id: string;
  referenceCode: string;
  type: AppointmentType;
  date: string; // YYYY-MM-DD in Europe/Vienna
  timeSlot: string; // HH:mm
  customerName: string;
  email: string;
  phone: string;
  notes: string;
  status: AppointmentStatus;
  createdAt: string;
}

export type BespokeStatus = 'new' | 'reviewing' | 'quoted' | 'in-design' | 'completed';

export interface UploadedRefImage {
  id: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  dataUrl: string;
}

export interface BespokeRequest {
  id: string;
  referenceCode: string;
  customerName: string;
  email: string;
  phone: string;
  jewelleryType: string;
  preferredMetal: MetalOptionId;
  diamondPreferences: string;
  estimatedBudgetEur: string;
  desiredCompletionDate: string;
  description: string;
  referenceImages: UploadedRefImage[];
  status: BespokeStatus;
  internalNotes: string;
  createdAt: string;
}

export interface SiteSettings {
  announcementEn: string;
  announcementDe: string;
  boutiqueAddress: string;
  boutiqueHoursEn: string;
  boutiqueHoursDe: string;
  availableTimeSlots: string[];
}
