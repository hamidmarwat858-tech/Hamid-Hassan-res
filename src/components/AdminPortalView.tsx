import {useCallback, useEffect, useState} from 'react';
import {
  CalendarCheck,
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageSquareQuote,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Tag,
  UtensilsCrossed,
} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {useCatalog} from '../context/CatalogContext';
import {useLanguage} from '../context/LanguageContext';
import {useToast} from '../context/ToastContext';
import {formatPkr} from '../data/verifiedData';
import {
  fetchAllOrdersAdmin,
  fetchAllReviewsAdmin,
} from '../services/adminService';
import {fetchAllReservationsAdmin} from '../services/reservationService';
import type {AppRoute} from '../types/routes';
import {BookingManagerPanel} from './BookingManagerPanel';
import {Button} from './Button';
import {MenuManagerTab} from './admin/MenuManagerTab';
import {OffersManagerTab} from './admin/OffersManagerTab';
import {OrdersManagerTab} from './admin/OrdersManagerTab';
import {ReviewsManagerTab} from './admin/ReviewsManagerTab';
import {SettingsManagerTab} from './admin/SettingsManagerTab';

type AdminTab =
  | 'overview'
  | 'orders'
  | 'reservations'
  | 'menu'
  | 'offers'
  | 'reviews'
  | 'settings';

export function AdminPortalView({onNavigate}: {onNavigate: (route: AppRoute) => void}) {
  const {language} = useLanguage();
  const {notify} = useToast();
  const {user, authReady, isAdmin, signInWithGoogle, signOut} = useAuth();
  const {dishes, offers, settings} = useCatalog();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [signingIn, setSigningIn] = useState(false);

  const [overviewLoading, setOverviewLoading] = useState(false);
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    revenuePkr: 0,
    totalReservations: 0,
    pendingReservations: 0,
    pendingReviews: 0,
    approvedReviews: 0,
  });

  const loadOverview = useCallback(async () => {
    if (!isAdmin) return;
    setOverviewLoading(true);
    try {
      const [orders, reservations, reviews] = await Promise.all([
        fetchAllOrdersAdmin(120),
        fetchAllReservationsAdmin(120),
        fetchAllReviewsAdmin(),
      ]);
      setStats({
        totalOrders: orders.length,
        pendingOrders: orders.filter((o) => o.status === 'pending').length,
        completedOrders: orders.filter((o) => o.status === 'completed').length,
        revenuePkr: orders
          .filter((o) => o.status !== 'cancelled')
          .reduce((sum, o) => sum + o.totalPkr, 0),
        totalReservations: reservations.length,
        pendingReservations: reservations.filter((r) => r.status === 'pending').length,
        pendingReviews: reviews.filter((r) => r.status === 'pending').length,
        approvedReviews: reviews.filter((r) => r.status === 'approved').length,
      });
    } catch {
      notify('Some overview stats could not be loaded.', 'info');
    } finally {
      setOverviewLoading(false);
    }
  }, [isAdmin, notify]);

  useEffect(() => {
    if (isAdmin && activeTab === 'overview') {
      void loadOverview();
    }
  }, [isAdmin, activeTab, loadOverview]);

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch {
      notify('Google Sign-In was cancelled or failed.', 'info');
    } finally {
      setSigningIn(false);
    }
  };

  if (!authReady) {
    return (
      <div className="pt-20 min-h-screen bg-[#F5F0E6] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#96702E]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="pt-20 bg-[#F5F0E6] text-[#1A1815] min-h-screen flex items-center">
        <div className="max-w-lg mx-auto px-6 py-20 text-center space-y-5">
          <ShieldCheck className="w-10 h-10 text-[#96702E] mx-auto" strokeWidth={1.5} />
          <p className="text-xs font-semibold tracking-[0.14em] text-[#96702E]">
            {language === 'en' ? 'Protected Staff Portal' : 'محفوظ ایڈمن پورٹل'}
          </p>
          <h1 className="font-display text-4xl font-semibold">
            {language === 'en' ? 'Dawat-e-Khaas Admin' : 'دعوتِ خاص ایڈمن'}
          </h1>
          <p className="text-sm text-[#5E564A] leading-relaxed">
            {language === 'en'
              ? 'Sign in with an authorized administrator Google account to manage orders, reservations, menu items, prices, offers, reviews, and restaurant information.'
              : 'آرڈرز، بکنگ، مینو، قیمتوں، آفرز، تبصروں اور سیٹنگز کے لیے مجاز گوگل اکاؤنٹ سے سائن ان کریں۔'}
          </p>
          <div className="pt-2">
            <Button variant="dark" onClick={handleSignIn} disabled={signingIn}>
              {signingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
              <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="pt-20 bg-[#F5F0E6] text-[#1A1815] min-h-screen flex items-center">
        <div className="max-w-lg mx-auto px-6 py-20 text-center space-y-5">
          <ShieldAlert className="w-10 h-10 text-[#8C3F2B] mx-auto" strokeWidth={1.5} />
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">
            {language === 'en' ? 'Access Restricted' : 'رسائی محدود ہے'}
          </h1>
          <p className="text-sm text-[#5E564A] leading-relaxed">
            {language === 'en'
              ? `The account ${user.email} is not registered as a Dawat-e-Khaas administrator.`
              : 'یہ اکاؤنٹ ایڈمن کے طور پر مجاز نہیں ہے۔'}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button variant="dark" onClick={() => onNavigate({page: 'home'})}>
              Return Home
            </Button>
            <Button variant="outlineDark" onClick={() => void signOut()}>
              <LogOut className="w-4 h-4" />
              <span>Sign out</span>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{id: AdminTab; label: string; icon: React.ComponentType<{className?: string}>; badge?: number}> = [
    {id: 'overview', label: 'Overview', icon: LayoutDashboard},
    {id: 'orders', label: 'Orders', icon: ShoppingBag, badge: stats.pendingOrders},
    {id: 'reservations', label: 'Reservations', icon: CalendarCheck, badge: stats.pendingReservations},
    {id: 'menu', label: 'Menu & Prices', icon: UtensilsCrossed},
    {id: 'offers', label: 'Offers', icon: Tag},
    {id: 'reviews', label: 'Reviews', icon: MessageSquareQuote, badge: stats.pendingReviews},
    {id: 'settings', label: 'Restaurant Info', icon: Settings},
  ];

  return (
    <div className="pt-20 bg-[#F5F0E6] text-[#1A1815] min-h-screen">
      {/* Admin Header */}
      <section className="bg-[#141311] text-[#F5F0E6] border-b border-[#C9A45E]/20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-[#C9A45E] mb-1">
              {settings.name} · Admin Console
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold">
              Restaurant Management Dashboard
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#A69F93]">
            <span>{user.email}</span>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#F5F0E6]/20 text-[#F5F0E6] hover:border-[#C9A45E] hover:text-[#C9A45E] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tab Rail */}
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#C9A45E] text-[#C9A45E]'
                    : 'border-transparent text-[#A69F93] hover:text-[#F5F0E6]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] bg-[#C9A45E] text-[#0B0B0A] tabular-nums leading-none">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-10 pb-24">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-semibold text-[#1A1815]">
                  Operations Overview
                </h2>
                <p className="text-xs text-[#5E564A] mt-1">
                  Real-time summary pulled directly from your Firestore database.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadOverview()}
                disabled={overviewLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#1A1815]/15 bg-white hover:border-[#96702E] cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${overviewLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className="bg-white border border-[#1A1815]/10 p-6 text-start hover:border-[#C9A45E] transition-colors cursor-pointer"
              >
                <p className="text-xs uppercase tracking-[0.12em] text-[#5E564A]">Recorded Revenue</p>
                <p className="mt-2 font-display text-3xl font-semibold text-[#1A1815] tabular-nums" dir="ltr">
                  {formatPkr(stats.revenuePkr)}
                </p>
                <p className="mt-1 text-xs text-[#96702E] tabular-nums">
                  {stats.totalOrders} orders · {stats.pendingOrders} pending
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('reservations')}
                className="bg-white border border-[#1A1815]/10 p-6 text-start hover:border-[#C9A45E] transition-colors cursor-pointer"
              >
                <p className="text-xs uppercase tracking-[0.12em] text-[#5E564A]">Reservations</p>
                <p className="mt-2 font-display text-4xl font-semibold text-[#1A1815] tabular-nums">
                  {stats.totalReservations}
                </p>
                <p className="mt-1 text-xs text-[#96702E] tabular-nums">
                  {stats.pendingReservations} pending confirmation
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('menu')}
                className="bg-white border border-[#1A1815]/10 p-6 text-start hover:border-[#C9A45E] transition-colors cursor-pointer"
              >
                <p className="text-xs uppercase tracking-[0.12em] text-[#5E564A]">Live Menu Items</p>
                <p className="mt-2 font-display text-4xl font-semibold text-[#1A1815] tabular-nums">
                  {dishes.length}
                </p>
                <p className="mt-1 text-xs text-[#5E564A] tabular-nums">
                  {offers.filter((o) => o.active).length} active custom offers
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className="bg-white border border-[#1A1815]/10 p-6 text-start hover:border-[#C9A45E] transition-colors cursor-pointer"
              >
                <p className="text-xs uppercase tracking-[0.12em] text-[#5E564A]">Reviews Queue</p>
                <p className="mt-2 font-display text-4xl font-semibold text-[#1A1815] tabular-nums">
                  {stats.pendingReviews}
                </p>
                <p className="mt-1 text-xs text-[#2D6A4F] tabular-nums">
                  {stats.approvedReviews} published
                </p>
              </button>
            </div>

            <div className="bg-white border border-[#1A1815]/10 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1.5 text-sm">
                <p className="text-xs uppercase tracking-[0.12em] text-[#96702E] font-semibold">
                  Current Storefront Details
                </p>
                <p className="font-semibold text-[#1A1815]">
                  {settings.name} · <span dir="ltr">{settings.phoneDisplay}</span>
                </p>
                <p className="text-xs text-[#5E564A]">{settings.addressEn}</p>
                <p className="text-xs text-[#5E564A]">
                  {settings.hoursEn} · Delivery fee:{' '}
                  {settings.deliveryFeePkr !== null
                    ? formatPkr(settings.deliveryFeePkr)
                    : 'Confirmed on call'}
                </p>
              </div>
              <Button variant="outlineDark" onClick={() => setActiveTab('settings')}>
                Edit Restaurant Info
              </Button>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <OrdersManagerTab
            onCountChange={(pending) => setStats((prev) => ({...prev, pendingOrders: pending}))}
          />
        )}

        {activeTab === 'reservations' && <BookingManagerPanel />}

        {activeTab === 'menu' && <MenuManagerTab />}

        {activeTab === 'offers' && <OffersManagerTab />}

        {activeTab === 'reviews' && (
          <ReviewsManagerTab
            onCountChange={(pending) => setStats((prev) => ({...prev, pendingReviews: pending}))}
          />
        )}

        {activeTab === 'settings' && <SettingsManagerTab />}
      </section>
    </div>
  );
}
