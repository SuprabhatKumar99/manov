import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Appointment,
  AppointmentStatus,
  BespokeRequest,
  BespokeStatus,
  CartItem,
  ConfiguratorCatalog,
  CustomerAddress,
  Language,
  LeadTimeConfig,
  Order,
  OrderStatus,
  PricingConfig,
  Product,
  RingConfiguration,
  SavedRingDesign,
  SiteSettings,
} from '../types';
import {
  DEFAULT_RING_CONFIGURATION,
  INITIAL_APPOINTMENTS,
  INITIAL_BESPOKE_REQUESTS,
  INITIAL_CONFIGURATOR_CATALOG,
  INITIAL_LEAD_TIME_CONFIG,
  INITIAL_ORDERS,
  INITIAL_PRICING_CONFIG,
  INITIAL_PRODUCTS,
  INITIAL_SITE_SETTINGS,
} from '../data/seedData';
import { calculateRingPrice } from '../features/pricing/pricingEngine';
import { estimateMadeToOrderLeadTime } from '../features/pricing/leadTimeEngine';

interface StoreState {
  language: Language;
  products: Product[];
  catalog: ConfiguratorCatalog;
  pricingConfig: PricingConfig;
  leadTimeConfig: LeadTimeConfig;
  ringDraft: RingConfiguration;
  editingCartItemId: string | null;
  savedDesigns: SavedRingDesign[];
  cart: CartItem[];
  wishlist: string[]; // productIds
  orders: Order[];
  lastOrderId: string | null;
  appointments: Appointment[];
  bespokeRequests: BespokeRequest[];
  siteSettings: SiteSettings;

  // Language
  setLanguage: (lang: Language) => void;

  // Configurator
  updateRingDraft: (patch: Partial<RingConfiguration>) => void;
  setRingDraft: (config: RingConfiguration, editingCartItemId?: string | null) => void;
  resetRingDraft: () => void;
  saveCurrentDesign: (name?: string) => void;
  deleteSavedDesign: (id: string) => void;

  // Cart & Wishlist
  addReadyToShipToCart: (params: {
    productId: string;
    size: string;
    engraving?: string;
    quantity: number;
  }) => { ok: boolean; error?: string };
  addConfiguredRingToCart: () => { ok: boolean; error?: string };
  updateCartItemQuantity: (itemId: string, quantity: number) => { ok: boolean; error?: string };
  removeCartItem: (itemId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;

  // Checkout
  placeDemoOrder: (params: {
    customer: CustomerAddress;
    deliveryMethod: 'insured-courier' | 'vienna-boutique-pickup';
    notes?: string;
  }) => Order;

  // Appointments & Bespoke
  bookAppointment: (
    data: Omit<Appointment, 'id' | 'referenceCode' | 'status' | 'createdAt'>
  ) => { ok: boolean; appointment?: Appointment; error?: string };
  updateAppointmentStatus: (id: string, status: AppointmentStatus, newDate?: string, newTime?: string) => void;
  submitBespokeRequest: (
    data: Omit<BespokeRequest, 'id' | 'referenceCode' | 'status' | 'internalNotes' | 'createdAt'>
  ) => BespokeRequest;
  updateBespokeRequest: (id: string, status: BespokeStatus, internalNotes: string) => void;

  // Admin: Products, Configurator, Pricing, Orders, Settings
  createProduct: (product: Omit<Product, 'id' | 'createdAt'>) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  updatePricingConfig: (patch: Partial<PricingConfig>) => void;
  updateLeadTimeConfig: (patch: Partial<LeadTimeConfig>) => void;
  updateCatalog: (patch: Partial<ConfiguratorCatalog>) => void;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  updateSiteSettings: (patch: Partial<SiteSettings>) => void;

  // Demo reset
  resetAllDemoData: () => void;
}

function computeAvailability(qty: number): 'in-stock' | 'low-stock' | 'out-of-stock' {
  if (qty <= 0) return 'out-of-stock';
  if (qty <= 2) return 'low-stock';
  return 'in-stock';
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      language: 'en',
      products: INITIAL_PRODUCTS,
      catalog: INITIAL_CONFIGURATOR_CATALOG,
      pricingConfig: INITIAL_PRICING_CONFIG,
      leadTimeConfig: INITIAL_LEAD_TIME_CONFIG,
      ringDraft: DEFAULT_RING_CONFIGURATION,
      editingCartItemId: null,
      savedDesigns: [],
      cart: [],
      wishlist: ['prod-er-01', 'prod-tn-01'],
      orders: INITIAL_ORDERS,
      lastOrderId: null,
      appointments: INITIAL_APPOINTMENTS,
      bespokeRequests: INITIAL_BESPOKE_REQUESTS,
      siteSettings: INITIAL_SITE_SETTINGS,

      setLanguage: (lang) => set({ language: lang }),

      updateRingDraft: (patch) =>
        set((state) => {
          const next = { ...state.ringDraft, ...patch };
          const shape = state.catalog.shapes.find((s) => s.id === next.shapeId);
          if (shape && !shape.supportsLabCutGrade) {
            next.cut = null;
          } else if (shape?.supportsLabCutGrade && !next.cut) {
            next.cut = 'excellent';
          }
          return { ringDraft: next };
        }),

      setRingDraft: (config, editingCartItemId = null) =>
        set({ ringDraft: { ...config }, editingCartItemId }),

      resetRingDraft: () =>
        set({ ringDraft: { ...DEFAULT_RING_CONFIGURATION }, editingCartItemId: null }),

      saveCurrentDesign: (name) => {
        const state = get();
        const breakdown = calculateRingPrice(state.ringDraft, state.pricingConfig, state.catalog);
        const setting = state.catalog.settings.find((s) => s.id === state.ringDraft.settingId);
        const shape = state.catalog.shapes.find((s) => s.id === state.ringDraft.shapeId);
        const defaultName = `${setting?.name.en ?? 'Ring'} · ${state.ringDraft.carat.toFixed(2)} ct ${shape?.name.en ?? ''}`;
        const saved: SavedRingDesign = {
          id: `design-${Date.now()}`,
          name: name?.trim() || defaultName,
          configuration: { ...state.ringDraft },
          totalPriceCents: breakdown.totalPriceCents,
          savedAt: new Date().toISOString(),
        };
        set({ savedDesigns: [saved, ...state.savedDesigns] });
      },

      deleteSavedDesign: (id) =>
        set((state) => ({
          savedDesigns: state.savedDesigns.filter((d) => d.id !== id),
        })),

      addReadyToShipToCart: ({ productId, size, engraving = '', quantity }) => {
        const state = get();
        const product = state.products.find((p) => p.id === productId);
        if (!product) return { ok: false, error: 'PRODUCT_NOT_FOUND' };
        if (product.availability === 'out-of-stock' || product.inventoryQty <= 0) {
          return { ok: false, error: 'OUT_OF_STOCK' };
        }
        if (quantity < 1) return { ok: false, error: 'INVALID_QUANTITY' };

        const existingQtyForProduct = state.cart
          .filter((item) => item.kind === 'ready-to-ship' && item.productId === productId)
          .reduce((sum, item) => sum + item.quantity, 0);

        if (existingQtyForProduct + quantity > product.inventoryQty) {
          return { ok: false, error: 'EXCEEDS_STOCK' };
        }

        const cleanEngraving = product.supportsEngraving ? engraving.trim() : '';
        const engravingFee = cleanEngraving ? state.pricingConfig.engravingChargeCents : 0;
        const unitPriceCents = product.priceCents + engravingFee;

        const matchingItem = state.cart.find(
          (item) =>
            item.kind === 'ready-to-ship' &&
            item.productId === productId &&
            item.size === size &&
            item.engraving === cleanEngraving
        );

        if (matchingItem && matchingItem.kind === 'ready-to-ship') {
          set({
            cart: state.cart.map((item) =>
              item.id === matchingItem.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            ),
          });
        } else {
          set({
            cart: [
              ...state.cart,
              {
                id: `rts-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                kind: 'ready-to-ship',
                productId: product.id,
                slug: product.slug,
                name: product.name,
                image: product.images[0] ?? '',
                metalColour: product.metalColour,
                goldPurity: product.goldPurity,
                size,
                engraving: cleanEngraving,
                unitPriceCents,
                quantity,
              },
            ],
          });
        }
        return { ok: true };
      },

      addConfiguredRingToCart: () => {
        const state = get();
        const breakdown = calculateRingPrice(state.ringDraft, state.pricingConfig, state.catalog);
        if (!breakdown.valid) {
          return { ok: false, error: breakdown.errors[0] ?? 'INVALID_CONFIGURATION' };
        }
        const leadTime = estimateMadeToOrderLeadTime(
          state.ringDraft,
          state.leadTimeConfig,
          state.catalog
        );

        // Immutable snapshot of configuration & price
        const snapshot: RingConfiguration = { ...state.ringDraft };
        const snapshotBreakdown = { ...breakdown, errors: [...breakdown.errors] };

        if (state.editingCartItemId) {
          set({
            cart: state.cart.map((item) =>
              item.id === state.editingCartItemId && item.kind === 'made-to-order'
                ? {
                    ...item,
                    configuration: snapshot,
                    priceBreakdown: snapshotBreakdown,
                    leadTime,
                    unitPriceCents: snapshotBreakdown.totalPriceCents,
                  }
                : item
            ),
            editingCartItemId: null,
          });
        } else {
          set({
            cart: [
              ...state.cart,
              {
                id: `mto-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                kind: 'made-to-order',
                configuration: snapshot,
                priceBreakdown: snapshotBreakdown,
                leadTime,
                unitPriceCents: snapshotBreakdown.totalPriceCents,
                quantity: 1,
                createdAt: new Date().toISOString(),
              },
            ],
          });
        }
        return { ok: true };
      },

      updateCartItemQuantity: (itemId, quantity) => {
        const state = get();
        if (quantity <= 0) {
          set({ cart: state.cart.filter((i) => i.id !== itemId) });
          return { ok: true };
        }
        const target = state.cart.find((i) => i.id === itemId);
        if (!target) return { ok: false, error: 'NOT_FOUND' };

        if (target.kind === 'ready-to-ship') {
          const product = state.products.find((p) => p.id === target.productId);
          if (!product) return { ok: false, error: 'PRODUCT_NOT_FOUND' };
          const otherQty = state.cart
            .filter(
              (i) =>
                i.kind === 'ready-to-ship' && i.productId === target.productId && i.id !== itemId
            )
            .reduce((sum, i) => sum + i.quantity, 0);

          if (otherQty + quantity > product.inventoryQty) {
            return { ok: false, error: 'EXCEEDS_STOCK' };
          }
        }

        set({
          cart: state.cart.map((item) => (item.id === itemId ? { ...item, quantity } : item)),
        });
        return { ok: true };
      },

      removeCartItem: (itemId) =>
        set((state) => ({ cart: state.cart.filter((i) => i.id !== itemId) })),

      clearCart: () => set({ cart: [] }),

      toggleWishlist: (productId) =>
        set((state) => ({
          wishlist: state.wishlist.includes(productId)
            ? state.wishlist.filter((id) => id !== productId)
            : [productId, ...state.wishlist],
        })),

      placeDemoOrder: ({ customer, deliveryMethod, notes }) => {
        const state = get();
        const subtotalCents = state.cart.reduce(
          (sum, item) => sum + item.unitPriceCents * item.quantity,
          0
        );
        const shippingCents =
          deliveryMethod === 'vienna-boutique-pickup' ||
          subtotalCents >= state.pricingConfig.freeShippingThresholdCents
            ? 0
            : state.pricingConfig.shippingStandardCents;

        const hasRts = state.cart.some((i) => i.kind === 'ready-to-ship');
        const hasMto = state.cart.some((i) => i.kind === 'made-to-order');
        const orderType = hasRts && hasMto ? 'mixed' : hasMto ? 'made-to-order' : 'ready-to-ship';

        const seq = 1001 + state.orders.length;
        const order: Order = {
          id: `ord-${Date.now()}`,
          orderNumber: `MNV-2026-${seq}`,
          createdAt: new Date().toISOString(),
          status: hasMto ? 'in-production' : 'confirmed',
          orderType,
          customer,
          deliveryMethod,
          items: state.cart.map((i) => ({ ...i })),
          subtotalCents,
          shippingCents,
          totalCents: subtotalCents + shippingCents,
          notes,
        };

        // Decrement demonstration inventory for ready-to-ship items
        const updatedProducts = state.products.map((prod) => {
          const orderedQty = state.cart
            .filter((i) => i.kind === 'ready-to-ship' && i.productId === prod.id)
            .reduce((sum, i) => sum + i.quantity, 0);
          if (orderedQty === 0) return prod;
          const nextQty = Math.max(0, prod.inventoryQty - orderedQty);
          return {
            ...prod,
            inventoryQty: nextQty,
            availability: computeAvailability(nextQty),
          };
        });

        set({
          orders: [order, ...state.orders],
          lastOrderId: order.id,
          products: updatedProducts,
          cart: [],
        });

        return order;
      },

      bookAppointment: (data) => {
        const state = get();
        const duplicate = state.appointments.find(
          (apt) =>
            apt.date === data.date &&
            apt.timeSlot === data.timeSlot &&
            apt.status !== 'cancelled'
        );
        if (duplicate) {
          return { ok: false, error: 'DUPLICATE_SLOT' };
        }
        const appointment: Appointment = {
          ...data,
          id: `apt-${Date.now()}`,
          referenceCode: `APT-VIE-${401 + state.appointments.length}`,
          status: 'confirmed',
          createdAt: new Date().toISOString(),
        };
        set({ appointments: [appointment, ...state.appointments] });
        return { ok: true, appointment };
      },

      updateAppointmentStatus: (id, status, newDate, newTime) =>
        set((state) => ({
          appointments: state.appointments.map((apt) =>
            apt.id === id
              ? {
                  ...apt,
                  status,
                  date: newDate ?? apt.date,
                  timeSlot: newTime ?? apt.timeSlot,
                }
              : apt
          ),
        })),

      submitBespokeRequest: (data) => {
        const state = get();
        const req: BespokeRequest = {
          ...data,
          id: `bsp-${Date.now()}`,
          referenceCode: `BSP-2026-${String(81 + state.bespokeRequests.length).padStart(3, '0')}`,
          status: 'new',
          internalNotes: '',
          createdAt: new Date().toISOString(),
        };
        set({ bespokeRequests: [req, ...state.bespokeRequests] });
        return req;
      },

      updateBespokeRequest: (id, status, internalNotes) =>
        set((state) => ({
          bespokeRequests: state.bespokeRequests.map((req) =>
            req.id === id ? { ...req, status, internalNotes } : req
          ),
        })),

      createProduct: (productData) => {
        const newProduct: Product = {
          ...productData,
          id: `prod-${Date.now()}`,
          createdAt: new Date().toISOString().slice(0, 10),
          availability: computeAvailability(productData.inventoryQty),
        };
        set((state) => ({ products: [newProduct, ...state.products] }));
        return newProduct;
      },

      updateProduct: (id, patch) =>
        set((state) => ({
          products: state.products.map((p) => {
            if (p.id !== id) return p;
            const merged = { ...p, ...patch };
            if (patch.inventoryQty !== undefined && patch.availability === undefined) {
              merged.availability = computeAvailability(patch.inventoryQty);
            }
            return merged;
          }),
        })),

      deleteProduct: (id) =>
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
          wishlist: state.wishlist.filter((w) => w !== id),
        })),

      updatePricingConfig: (patch) =>
        set((state) => ({
          pricingConfig: { ...state.pricingConfig, ...patch },
        })),

      updateLeadTimeConfig: (patch) =>
        set((state) => ({
          leadTimeConfig: { ...state.leadTimeConfig, ...patch },
        })),

      updateCatalog: (patch) =>
        set((state) => ({
          catalog: { ...state.catalog, ...patch },
        })),

      updateOrderStatus: (id, status) =>
        set((state) => ({
          orders: state.orders.map((o) => (o.id === id ? { ...o, status } : o)),
        })),

      updateSiteSettings: (patch) =>
        set((state) => ({
          siteSettings: { ...state.siteSettings, ...patch },
        })),

      resetAllDemoData: () =>
        set({
          products: INITIAL_PRODUCTS,
          catalog: INITIAL_CONFIGURATOR_CATALOG,
          pricingConfig: INITIAL_PRICING_CONFIG,
          leadTimeConfig: INITIAL_LEAD_TIME_CONFIG,
          ringDraft: { ...DEFAULT_RING_CONFIGURATION },
          editingCartItemId: null,
          savedDesigns: [],
          cart: [],
          wishlist: ['prod-er-01', 'prod-tn-01'],
          orders: INITIAL_ORDERS,
          lastOrderId: null,
          appointments: INITIAL_APPOINTMENTS,
          bespokeRequests: INITIAL_BESPOKE_REQUESTS,
          siteSettings: INITIAL_SITE_SETTINGS,
        }),
    }),
    {
      name: 'manov-luxury-prototype-v1',
    }
  )
);
