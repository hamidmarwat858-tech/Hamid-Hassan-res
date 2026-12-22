import {useCallback, useEffect, useState} from 'react';
import {AboutView} from './components/AboutView';
import {AdminPortalView} from './components/AdminPortalView';
import {CartDrawer} from './components/CartDrawer';
import {CartView} from './components/CartView';
import {CheckoutView} from './components/CheckoutView';
import {ErrorBoundary} from './components/ErrorBoundary';
import {FloatingCartBar} from './components/FloatingCartBar';
import {Footer} from './components/Footer';
import {Header} from './components/Header';
import {HomeView} from './components/HomeView';
import {PrivacyPolicyView, TermsView} from './components/LegalViews';
import {LightboxModal} from './components/LightboxModal';
import {FoodDetailsView, MenuView} from './components/MenuView';
import {
  ContactView,
  GalleryView,
  OffersView,
  ReviewsView,
} from './components/PhasePreviewViews';
import {ReserveView} from './components/ReserveView';
import {AuthProvider} from './context/AuthContext';
import {CartProvider} from './context/CartContext';
import {CatalogProvider} from './context/CatalogContext';
import {LanguageProvider} from './context/LanguageContext';
import {ToastProvider} from './context/ToastContext';
import {GALLERY_ITEMS} from './data/verifiedData';
import {hashToRoute, routeToHash, type AppRoute} from './types/routes';

const PAGE_TITLES: Record<AppRoute['page'], string> = {
  home: 'Dawat-e-Khaas — Authentic Pakistani Dining in Dera Ismail Khan',
  about: 'About Us — Dawat-e-Khaas',
  menu: 'Menu — Dawat-e-Khaas',
  food: 'Dish Details — Dawat-e-Khaas',
  offers: 'Offers & Deals — Dawat-e-Khaas',
  gallery: 'Gallery — Dawat-e-Khaas',
  reserve: 'Table Reservation — Dawat-e-Khaas',
  reviews: 'Customer Reviews — Dawat-e-Khaas',
  contact: 'Contact Us — Dawat-e-Khaas',
  cart: 'Shopping Cart — Dawat-e-Khaas',
  checkout: 'Checkout — Dawat-e-Khaas',
  admin: 'Admin Portal — Dawat-e-Khaas',
  privacy: 'Privacy Policy — Dawat-e-Khaas',
  terms: 'Terms & Conditions — Dawat-e-Khaas',
};

function AppShell() {
  const [route, setRoute] = useState<AppRoute>(() => hashToRoute(window.location.hash));
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const onHashChange = () => setRoute(hashToRoute(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.title = PAGE_TITLES[route.page];
  }, [route.page]);

  const navigate = useCallback((next: AppRoute) => {
    const nextHash = routeToHash(next);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(next);
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return <HomeView onNavigate={navigate} onOpenLightbox={setLightboxIndex} />;
      case 'about':
        return <AboutView onNavigate={navigate} />;
      case 'menu':
        return <MenuView initialCategory={route.category} onNavigate={navigate} />;
      case 'food':
        return <FoodDetailsView slug={route.slug} onNavigate={navigate} />;
      case 'offers':
        return <OffersView onNavigate={navigate} />;
      case 'gallery':
        return <GalleryView onOpenLightbox={setLightboxIndex} />;
      case 'reserve':
        return <ReserveView />;
      case 'reviews':
        return <ReviewsView />;
      case 'contact':
        return <ContactView />;
      case 'cart':
        return <CartView onNavigate={navigate} />;
      case 'checkout':
        return <CheckoutView onNavigate={navigate} />;
      case 'admin':
        return <AdminPortalView onNavigate={navigate} />;
      case 'privacy':
        return <PrivacyPolicyView />;
      case 'terms':
        return <TermsView />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0B0A] text-[#F5F0E6]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#C9A45E] focus:text-[#0B0B0A] focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>
      <Header currentRoute={route} onNavigate={navigate} />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <div key={`${route.page}-${'slug' in route ? route.slug : 'category' in route ? route.category || 'all' : ''}`} className="dk-page-enter">
          {renderPage()}
        </div>
      </main>
      <Footer onNavigate={navigate} />
      <FloatingCartBar currentRoute={route} />
      <CartDrawer onNavigate={navigate} />
      <LightboxModal
        items={GALLERY_ITEMS}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <CatalogProvider>
              <CartProvider>
                <AppShell />
              </CartProvider>
            </CatalogProvider>
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
