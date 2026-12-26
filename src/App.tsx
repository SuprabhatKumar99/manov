import React, { Suspense, lazy } from 'react';
import { HashRouter, Route, Routes, Navigate } from 'react-router-dom';
import { StorefrontLayout } from './components/layout/StorefrontLayout';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const CataloguePage = lazy(() =>
  import('./pages/CataloguePage').then((m) => ({ default: m.CataloguePage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const ConfiguratorPage = lazy(() =>
  import('./pages/ConfiguratorPage').then((m) => ({ default: m.ConfiguratorPage }))
);
const BespokePage = lazy(() =>
  import('./pages/BespokePage').then((m) => ({ default: m.BespokePage }))
);
const AppointmentsPage = lazy(() =>
  import('./pages/AppointmentsPage').then((m) => ({ default: m.AppointmentsPage }))
);
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const WishlistPage = lazy(() =>
  import('./pages/WishlistPage').then((m) => ({ default: m.WishlistPage }))
);
const CartPage = lazy(() => import('./pages/CartPage').then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const OrderConfirmationPage = lazy(() =>
  import('./pages/OrderConfirmationPage').then((m) => ({ default: m.OrderConfirmationPage }))
);

const AdminLayout = lazy(() =>
  import('./pages/admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminOverviewPage = lazy(() =>
  import('./pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage }))
);
const AdminProductsPage = lazy(() =>
  import('./pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminInventoryPage = lazy(() =>
  import('./pages/admin/AdminInventoryPage').then((m) => ({ default: m.AdminInventoryPage }))
);
const AdminConfiguratorPage = lazy(() =>
  import('./pages/admin/AdminConfiguratorPage').then((m) => ({ default: m.AdminConfiguratorPage }))
);
const AdminPricingPage = lazy(() =>
  import('./pages/admin/AdminPricingPage').then((m) => ({ default: m.AdminPricingPage }))
);
const AdminOrdersPage = lazy(() =>
  import('./pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage }))
);
const AdminAppointmentsPage = lazy(() =>
  import('./pages/admin/AdminAppointmentsPage').then((m) => ({ default: m.AdminAppointmentsPage }))
);
const AdminBespokePage = lazy(() =>
  import('./pages/admin/AdminBespokePage').then((m) => ({ default: m.AdminBespokePage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

const PageLoader: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-ivory">
    <p className="font-serif text-xl tracking-[0.24em] text-stone animate-pulse">MANOV</p>
  </div>
);

export const App: React.FC = () => {
  return (
    <HashRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<StorefrontLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/collections" element={<CataloguePage mode="all" />} />
            <Route path="/collections/:category" element={<CataloguePage mode="all" />} />
            <Route path="/ready-to-ship" element={<CataloguePage mode="ready-to-ship" />} />
            <Route path="/made-to-order" element={<CataloguePage mode="made-to-order" />} />
            <Route path="/product/:slug" element={<ProductDetailPage />} />
            <Route path="/design-your-ring" element={<ConfiguratorPage />} />
            <Route path="/bespoke" element={<BespokePage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="inventory" element={<AdminInventoryPage />} />
            <Route path="configurator" element={<AdminConfiguratorPage />} />
            <Route path="pricing" element={<AdminPricingPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="appointments" element={<AdminAppointmentsPage />} />
            <Route path="bespoke-requests" element={<AdminBespokePage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </HashRouter>
  );
};

export default App;
