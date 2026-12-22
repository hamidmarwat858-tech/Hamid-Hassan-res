import React, {useEffect, useMemo, useState} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  History,
  Loader2,
  LogOut,
  MapPin,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  User as UserIcon,
} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {useCart} from '../context/CartContext';
import {useCatalog} from '../context/CatalogContext';
import {useLanguage} from '../context/LanguageContext';
import {useToast} from '../context/ToastContext';
import {formatPkr} from '../data/verifiedData';
import {
  buildReceiptWhatsAppUrl,
  computeOrderTotals,
  fetchMyOrders,
  parseUserFacingError,
  submitOrderToFirestore,
  validateCheckoutForm,
  type CheckoutFormInput,
  type CheckoutValidationErrors,
  type OrderReceipt,
  type OrderStatus,
  type OrderType,
  type StoredOrderSummary,
} from '../services/orderService';
import type {AppRoute} from '../types/routes';
import {Button} from './Button';
import {DishImage} from './DishImage';

const STATUS_LABELS: Record<OrderStatus, {en: string; ur: string; color: string}> = {
  pending: {
    en: 'Pending Confirmation',
    ur: 'تصدیق کے انتظار میں',
    color: 'text-[#96702E]',
  },
  confirmed: {
    en: 'Confirmed',
    ur: 'تصدیق شدہ',
    color: 'text-[#2D6A4F]',
  },
  preparing: {
    en: 'Preparing in Kitchen',
    ur: 'تیار ہو رہا ہے',
    color: 'text-[#96702E]',
  },
  out_for_delivery: {
    en: 'Out for Delivery',
    ur: 'ڈیلیوری کے لیے روانہ',
    color: 'text-[#1D4E89]',
  },
  completed: {
    en: 'Completed',
    ur: 'مکمل',
    color: 'text-[#2D6A4F]',
  },
  cancelled: {
    en: 'Cancelled',
    ur: 'منسوخ',
    color: 'text-[#8C3F2B]',
  },
};

export function CheckoutView({onNavigate}: {onNavigate: (route: AppRoute) => void}) {
  const {language} = useLanguage();
  const {notify} = useToast();
  const {user, authReady, signInWithGoogle, signOut} = useAuth();
  const {dishes, settings: catalogSettings, loading: settingsLoading} = useCatalog();
  const {items, updateQuantity, removeItem, clearCart} = useCart();

  const settings = useMemo(
    () => ({
      deliveryFeePkr: catalogSettings.deliveryFeePkr,
      freeDeliveryThresholdPkr: catalogSettings.freeDeliveryThresholdPkr,
    }),
    [catalogSettings.deliveryFeePkr, catalogSettings.freeDeliveryThresholdPkr]
  );
  const addressText =
    language === 'en'
      ? catalogSettings.addressEn
      : catalogSettings.addressUr || catalogSettings.addressEn;
  const hoursText =
    language === 'en'
      ? catalogSettings.hoursEn
      : catalogSettings.hoursUr || catalogSettings.hoursEn;

  const [form, setForm] = useState<CheckoutFormInput>({
    customerName: '',
    customerPhone: '',
    orderType: 'delivery',
    deliveryAddress: '',
    city: 'Dera Ismail Khan',
    instructions: '',
  });
  const [fieldErrors, setFieldErrors] = useState<CheckoutValidationErrors>({});
  const [submitError, setSubmitError] = useState<{
    message: string;
    isQuotaExceeded: boolean;
    upgradeUrl?: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const [myOrders, setMyOrders] = useState<StoredOrderSummary[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Pre-fill display name once from authenticated Google user
  useEffect(() => {
    if (user?.displayName && !form.customerName.trim()) {
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName.trim() ? prev.customerName : user.displayName || '',
      }));
    }
  }, [user?.displayName, form.customerName]);

  // Load authenticated user's saved order history
  useEffect(() => {
    if (!authReady || !user) {
      setMyOrders([]);
      setOrdersError(null);
      return;
    }
    let active = true;
    setOrdersLoading(true);
    setOrdersError(null);
    fetchMyOrders(user.uid)
      .then((list) => {
        if (active) setMyOrders(list);
      })
      .catch((err) => {
        if (active) {
          setOrdersError(parseUserFacingError(err).message);
        }
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user, receipt?.orderNumber]);

  const totals = useMemo(
    () => computeOrderTotals(items, form.orderType, settings, dishes),
    [items, form.orderType, settings, dishes]
  );

  const setField = <K extends keyof CheckoutFormInput>(
    key: K,
    value: CheckoutFormInput[K]
  ) => {
    setForm((prev) => ({...prev, [key]: value}));
    if (key in fieldErrors) {
      setFieldErrors((prev) => ({...prev, [key]: undefined}));
    }
    if (submitError) setSubmitError(null);
  };

  const handleOrderType = (nextType: OrderType) => {
    setForm((prev) => ({...prev, orderType: nextType}));
    setFieldErrors((prev) => ({...prev, deliveryAddress: undefined}));
    if (submitError) setSubmitError(null);
  };

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
      notify(
        language === 'en'
          ? 'Signed in. Future orders will appear in My Orders.'
          : 'سائن ان مکمل ہو گیا۔ آپ کے آرڈرز محفوظ ہوں گے۔',
        'success'
      );
    } catch {
      notify(
        language === 'en'
          ? 'Google Sign-In was cancelled or blocked.'
          : 'سائن ان مکمل نہ ہو سکا۔',
        'info'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleCopyOrderNumber = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.orderNumber);
      setCopiedId(true);
      notify(
        language === 'en' ? 'Order number copied' : 'آرڈر نمبر کاپی ہو گیا',
        'success'
      );
      window.setTimeout(() => setCopiedId(false), 2200);
    } catch {
      notify(
        language === 'en'
          ? 'Please select and copy the order number manually.'
          : 'برائے مہربانی آرڈر نمبر دستی کاپی کریں۔',
        'info'
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    const validation = validateCheckoutForm(form, totals.itemCount);
    setFieldErrors(validation);
    if (Object.keys(validation).length > 0) {
      const firstErr = Object.values(validation)[0];
      notify(firstErr || 'Please check the form fields.', 'info');
      return;
    }

    setSubmitting(true);
    try {
      const confirmed = await submitOrderToFirestore(form, items, settings, dishes);
      setReceipt(confirmed);
      clearCart();
      notify(
        language === 'en'
          ? `Order ${confirmed.orderNumber} submitted and saved!`
          : `آرڈر ${confirmed.orderNumber} محفوظ ہو گیا!`,
        'success'
      );
      window.scrollTo({top: 0, behavior: 'smooth'});
    } catch (err) {
      const parsed = parseUserFacingError(err);
      setSubmitError(parsed);
      notify(
        language === 'en'
          ? 'Order submission failed. Please review the notice.'
          : 'آرڈر محفوظ نہ ہو سکا۔',
        'info'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderDeliveryFeeLabel = () => {
    if (form.orderType === 'pickup') {
      return language === 'en' ? 'Free (Pickup)' : 'مفت (پک اپ)';
    }
    if (settingsLoading) {
      return language === 'en' ? 'Checking...' : 'چیک ہو رہا ہے...';
    }
    if (settings.deliveryFeePkr === null) {
      return language === 'en' ? 'Confirmed on call' : 'رابطے پر تصدیق';
    }
    if (
      settings.freeDeliveryThresholdPkr !== null &&
      totals.subtotalPkr >= settings.freeDeliveryThresholdPkr
    ) {
      return language === 'en' ? 'Free' : 'مفت';
    }
    return formatPkr(totals.deliveryFeePkr);
  };

  // Post-submission Receipt View
  if (receipt) {
    const waUrl = buildReceiptWhatsAppUrl(receipt, {
      whatsappDigits: catalogSettings.whatsappDigits,
      pickupAddress: catalogSettings.addressEn,
    });
    const statusInfo = STATUS_LABELS[receipt.status];

    return (
      <div className="pt-20 bg-[#F5F0E6] text-[#1A1815] min-h-screen">
        <section className="bg-[#141311] text-[#F5F0E6] py-16 border-b border-[#F5F0E6]/10">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
            <div className="w-14 h-14 mx-auto mb-5 flex items-center justify-center border border-[#C9A45E]/50 text-[#C9A45E]">
              <CheckCircle2 className="w-7 h-7" strokeWidth={1.6} />
            </div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A45E] mb-2">
              {language === 'en' ? 'Order Confirmed in Database' : 'آرڈر محفوظ ہو چکا ہے'}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium">
              {language === 'en' ? 'Thank You for Your Order' : 'آپ کے آرڈر کا شکریہ'}
            </h1>
            <p className="mt-3 text-sm text-[#A69F93] max-w-xl mx-auto leading-relaxed">
              {language === 'en'
                ? 'Your order has been securely recorded. Our team will confirm availability, exact delivery charges (if pending), and preparation time by phone or WhatsApp.'
                : 'آپ کا آرڈر محفوظ کر لیا گیا ہے۔ ہمارا عملہ فون یا واٹس ایپ پر دستیابی، ڈیلیوری چارجز اور وقت کی تصدیق کرے گا۔'}
            </p>
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-5 sm:px-8 py-14 pb-28 space-y-8">
          <div className="bg-[#FAF7F1] border border-[#1A1815]/10 p-6 sm:p-10 space-y-7">
            {/* Order Reference Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1A1815]/10">
              <div>
                <p className="text-xs uppercase tracking-[0.12em] text-[#5E564A]">
                  {language === 'en' ? 'Order Reference' : 'آرڈر نمبر'}
                </p>
                <div className="mt-1 flex items-center gap-3">
                  <span
                    className="font-display text-3xl font-semibold text-[#1A1815] tabular-nums"
                    dir="ltr"
                  >
                    {receipt.orderNumber}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyOrderNumber}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border border-[#1A1815]/15 text-[#5E564A] hover:border-[#96702E] hover:text-[#96702E] transition-colors cursor-pointer"
                  >
                    {copiedId ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId ? (language === 'en' ? 'Copied' : 'کاپی') : (language === 'en' ? 'Copy' : 'کاپی')}</span>
                  </button>
                </div>
              </div>

              <div className="sm:text-end">
                <p className="text-xs uppercase tracking-[0.12em] text-[#5E564A]">
                  {language === 'en' ? 'Status' : 'حیثیت'}
                </p>
                <p className={`mt-1 text-sm font-semibold ${statusInfo.color}`}>
                  {statusInfo[language]}
                </p>
              </div>
            </div>

            {/* Customer & Fulfillment Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#96702E]">
                  {language === 'en' ? 'Customer Details' : 'صارف کی تفصیلات'}
                </p>
                <p className="font-medium text-[#1A1815]">{receipt.customerName}</p>
                <p className="text-[#5E564A] tabular-nums" dir="ltr">
                  {receipt.customerPhone}
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#96702E]">
                  {receipt.orderType === 'pickup'
                    ? language === 'en'
                      ? 'Pickup Location'
                      : 'پک اپ کا پتہ'
                    : language === 'en'
                      ? 'Delivery Address'
                      : 'ڈیلیوری کا پتہ'}
                </p>
                <p className="text-[#1A1815]">
                  {receipt.orderType === 'pickup'
                    ? addressText
                    : `${receipt.deliveryAddress}, ${receipt.city}`}
                </p>
                <p className="text-xs text-[#5E564A]">
                  {language === 'en'
                    ? 'Payment: Cash on Delivery / Pickup (COD)'
                    : 'ادائیگی: کیش آن ڈیلیوری'}
                </p>
              </div>
            </div>

            {receipt.instructions && (
              <div className="pt-4 border-t border-[#1A1815]/10 text-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#96702E] mb-1">
                  {language === 'en' ? 'Special Instructions' : 'خصوصی ہدایات'}
                </p>
                <p className="text-[#5E564A]">{receipt.instructions}</p>
              </div>
            )}

            {/* Itemized Snapshot */}
            <div className="pt-4 border-t border-[#1A1815]/10">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#96702E] mb-4">
                {language === 'en' ? 'Ordered Items' : 'آرڈر کی گئی اشیاء'}
              </p>
              <ul className="divide-y divide-[#1A1815]/10 text-sm">
                {receipt.items.map((item) => (
                  <li key={item.dishId} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <span className="font-medium text-[#1A1815]">{item.dishName}</span>
                      <span className="text-[#5E564A] ms-2 tabular-nums">× {item.quantity}</span>
                    </div>
                    <span className="font-semibold text-[#1A1815] tabular-nums" dir="ltr">
                      {item.priceOnInquiry
                        ? language === 'en'
                          ? 'Price on inquiry'
                          : 'قیمت رابطے پر'
                        : formatPkr(item.lineTotalPkr)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Totals Breakdown */}
            <div className="pt-4 border-t border-[#1A1815]/15 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#5E564A]">
                  {language === 'en' ? 'Priced Subtotal' : 'تصدیق شدہ کل رقم'}
                </span>
                <span className="font-semibold tabular-nums" dir="ltr">
                  {formatPkr(receipt.subtotalPkr)}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-[#5E564A]">
                  {language === 'en' ? 'Delivery Charge' : 'ڈیلیوری چارجز'}
                </span>
                <span className="text-[#5E564A]">
                  {receipt.orderType === 'pickup'
                    ? language === 'en'
                      ? 'Free (Pickup)'
                      : 'مفت (پک اپ)'
                    : receipt.deliveryFeePending
                      ? language === 'en'
                        ? 'Confirmed on call'
                        : 'رابطے پر تصدیق'
                      : receipt.deliveryFeePkr === 0
                        ? language === 'en'
                          ? 'Free'
                          : 'مفت'
                        : formatPkr(receipt.deliveryFeePkr)}
                </span>
              </div>

              {receipt.inquiryItemsCount > 0 && (
                <div className="flex justify-between text-xs text-[#96702E]">
                  <span>
                    {language === 'en'
                      ? 'Items pending price confirmation'
                      : 'قیمت کی تصدیق والی اشیاء'}
                  </span>
                  <span className="font-semibold tabular-nums">{receipt.inquiryItemsCount}</span>
                </div>
              )}

              <div className="flex justify-between pt-3 border-t border-[#1A1815]/15 text-base font-semibold">
                <span>{language === 'en' ? 'Recorded Total (COD)' : 'کل رقم (کیش آن ڈیلیوری)'}</span>
                <span className="tabular-nums" dir="ltr">
                  {formatPkr(receipt.totalPkr)}
                </span>
              </div>
            </div>

            {/* Guest privacy note */}
            {!user && (
              <p className="text-xs text-[#5E564A] bg-[#F5F0E6] p-4 leading-relaxed">
                {language === 'en'
                  ? 'Guest checkout note: For your privacy, order receipts cannot be looked up anonymously later. Please save your order number or send this summary to Dawat-e-Khaas on WhatsApp below.'
                  : 'مہمان آرڈر نوٹ: اپنی رازداری کے تحفظ کے لیے آرڈر نمبر محفوظ رکھیں یا نیچے دیے گئے بٹن سے واٹس ایپ پر بھیجیں۔'}
              </p>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 text-sm font-medium bg-[#141311] text-[#F5F0E6] hover:bg-[#C9A45E] hover:text-[#0B0B0A] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {language === 'en'
                    ? 'Send Confirmation on WhatsApp'
                    : 'واٹس ایپ پر تصدیق بھیجیں'}
                </span>
              </a>
              <Button
                variant="outlineDark"
                className="flex-1"
                onClick={() => {
                  setReceipt(null);
                  onNavigate({page: 'menu', category: 'all'});
                }}
              >
                {language === 'en' ? 'Back to Menu' : 'مینو پر واپس جائیں'}
              </Button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="pt-20 bg-[#F5F0E6] text-[#1A1815] min-h-screen">
      {/* Header Band */}
      <section className="bg-[#141311] text-[#F5F0E6] py-16 sm:py-20 border-b border-[#F5F0E6]/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A45E] mb-3">
            {language === 'en' ? 'Secure Order Submission' : 'محفوظ آرڈر چیک آؤٹ'}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.7rem] font-medium leading-[1.04]">
            {language === 'en' ? 'Checkout' : 'چیک آؤٹ'}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#A69F93] max-w-2xl leading-relaxed">
            {language === 'en'
              ? 'Submit your Cash on Delivery or Pickup order directly to Dawat-e-Khaas. Prices are verified against our live catalog on submission.'
              : 'کیش آن ڈیلیوری یا پک اپ آرڈر براہِ راست دعوتِ خاص کو بھیجیں۔'}
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-12 sm:py-16 pb-28 space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate({page: 'cart'})}
            className="inline-flex items-center gap-2 text-sm text-[#5E564A] hover:text-[#1A1815] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{language === 'en' ? 'Back to Cart' : 'کارٹ پر واپس جائیں'}</span>
          </button>

          <div className="inline-flex items-center gap-2 text-xs text-[#5E564A]">
            <ShieldCheck className="w-4 h-4 text-[#96702E]" />
            <span>
              {language === 'en'
                ? 'Cash on Delivery · Confirmed directly by our team'
                : 'کیش آن ڈیلیوری · براہِ راست تصدیق'}
            </span>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="bg-[#FAF7F1] border border-[#1A1815]/10 py-16 px-6 text-center max-w-2xl mx-auto">
            <ShoppingBag className="w-10 h-10 text-[#96702E]/50 mx-auto mb-4" strokeWidth={1.25} />
            <h2 className="font-display text-3xl font-semibold text-[#1A1815]">
              {language === 'en' ? 'Your cart is empty.' : 'آپ کا کارٹ خالی ہے۔'}
            </h2>
            <p className="mt-3 text-sm text-[#5E564A] max-w-md mx-auto">
              {language === 'en'
                ? 'Add dishes, platters, or deals from the menu before proceeding to checkout.'
                : 'چیک آؤٹ سے پہلے مینو سے اپنی پسندیدہ ڈشز یا ڈیلز شامل کریں۔'}
            </p>
            <Button
              variant="dark"
              className="mt-7"
              onClick={() => onNavigate({page: 'menu', category: 'all'})}
            >
              {language === 'en' ? 'Explore Menu' : 'مینو دیکھیں'}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Column: Customer Form */}
            <div className="lg:col-span-7 space-y-6">
              {/* Account Sign-In Strip (Optional for Order History) */}
              <div className="bg-[#FAF7F1] border border-[#1A1815]/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {user ? (
                  <>
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 bg-[#141311] text-[#C9A45E] flex items-center justify-center shrink-0">
                        <UserIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-[#5E564A]">
                          {language === 'en' ? 'Signed in as' : 'سائن ان اکاؤنٹ'}
                        </p>
                        <p className="text-sm font-semibold text-[#1A1815] truncate">
                          {user.displayName || user.email}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void signOut()}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E564A] hover:text-[#8C3F2B] transition-colors cursor-pointer shrink-0"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{language === 'en' ? 'Sign out' : 'سائن آؤٹ'}</span>
                    </button>
                  </>
                ) : (
                  <>
                    <div>
                      <p className="text-sm font-semibold text-[#1A1815]">
                        {language === 'en'
                          ? 'Checkout as guest or sign in to track orders'
                          : 'مہمان کی حیثیت سے آرڈر کریں یا سائن ان کریں'}
                      </p>
                      <p className="text-xs text-[#5E564A] mt-0.5">
                        {language === 'en'
                          ? 'Optional Google Sign-In saves orders to your personal My Orders history.'
                          : 'گوگل سائن ان سے آپ کے آرڈرز محفوظ رہیں گے۔'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={signingIn}
                      className="px-4 py-2.5 text-xs font-semibold border border-[#1A1815]/20 hover:border-[#96702E] hover:text-[#96702E] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
                    >
                      {signingIn
                        ? language === 'en'
                          ? 'Signing in...'
                          : 'سائن ان ہو رہا ہے...'
                        : language === 'en'
                          ? 'Sign in with Google'
                          : 'گوگل سے سائن ان کریں'}
                    </button>
                  </>
                )}
              </div>

              {/* Order Type Selector */}
              <div className="bg-[#FAF7F1] border border-[#1A1815]/10 p-6 sm:p-8 space-y-5">
                <h2 className="font-display text-2xl font-semibold text-[#1A1815]">
                  {language === 'en' ? '1. Fulfillment Method' : '1. آرڈر وصول کرنے کا طریقہ'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <button
                    type="button"
                    onClick={() => handleOrderType('delivery')}
                    className={`p-4 border text-start transition-colors cursor-pointer flex items-start gap-3 ${
                      form.orderType === 'delivery'
                        ? 'border-[#C9A45E] bg-[#F5F0E6]'
                        : 'border-[#1A1815]/15 hover:border-[#1A1815]/35'
                    }`}
                  >
                    <Truck
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        form.orderType === 'delivery' ? 'text-[#96702E]' : 'text-[#5E564A]'
                      }`}
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#1A1815]">
                        {language === 'en' ? 'Home Delivery' : 'ہوم ڈیلیوری'}
                      </p>
                      <p className="text-xs text-[#5E564A] mt-0.5">
                        {settings.deliveryFeePkr === null
                          ? language === 'en'
                            ? 'Fee confirmed by phone/WhatsApp'
                            : 'چارجز رابطے پر تصدیق'
                          : `${formatPkr(settings.deliveryFeePkr)}${
                              settings.freeDeliveryThresholdPkr !== null
                                ? ` · Free above ${formatPkr(settings.freeDeliveryThresholdPkr)}`
                                : ''
                            }`}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOrderType('pickup')}
                    className={`p-4 border text-start transition-colors cursor-pointer flex items-start gap-3 ${
                      form.orderType === 'pickup'
                        ? 'border-[#C9A45E] bg-[#F5F0E6]'
                        : 'border-[#1A1815]/15 hover:border-[#1A1815]/35'
                    }`}
                  >
                    <Store
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        form.orderType === 'pickup' ? 'text-[#96702E]' : 'text-[#5E564A]'
                      }`}
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#1A1815]">
                        {language === 'en' ? 'Restaurant Pickup' : 'ریسٹورنٹ سے پک اپ'}
                      </p>
                      <p className="text-xs text-[#5E564A] mt-0.5">
                        {language === 'en' ? 'Free · Circular Road, D.I. Khan' : 'مفت · سرکلر روڈ، ڈی آئی خان'}
                      </p>
                    </div>
                  </button>
                </div>

                {form.orderType === 'pickup' && (
                  <div className="p-4 bg-[#F5F0E6] border border-[#1A1815]/12 text-xs text-[#5E564A] space-y-1">
                    <p className="flex items-center gap-1.5 font-semibold text-[#1A1815]">
                      <MapPin className="w-3.5 h-3.5 text-[#96702E]" />
                      <span>{addressText}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#96702E]" />
                      <span>{hoursText}</span>
                    </p>
                  </div>
                )}
              </div>

              {/* Customer Details Form */}
              <div className="bg-[#FAF7F1] border border-[#1A1815]/10 p-6 sm:p-8 space-y-5">
                <h2 className="font-display text-2xl font-semibold text-[#1A1815]">
                  {language === 'en' ? '2. Contact & Delivery Details' : '2. رابطہ اور پتہ'}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <label className="block">
                    <span className="text-xs font-semibold text-[#5E564A] block mb-1.5">
                      {language === 'en' ? 'Full Name *' : 'مکمل نام *'}
                    </span>
                    <input
                      type="text"
                      value={form.customerName}
                      onChange={(e) => setField('customerName', e.target.value)}
                      maxLength={100}
                      placeholder={language === 'en' ? 'e.g. Muhammad Ali' : 'اپنا نام درج کریں'}
                      className={`w-full px-3.5 py-2.5 text-sm border bg-[#FAF7F1] focus:outline-none focus:border-[#C9A45E] ${
                        fieldErrors.customerName ? 'border-[#8C3F2B]' : 'border-[#1A1815]/20'
                      }`}
                      required
                    />
                    {fieldErrors.customerName && (
                      <p className="mt-1 text-xs text-[#8C3F2B]">{fieldErrors.customerName}</p>
                    )}
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-[#5E564A] block mb-1.5">
                      {language === 'en' ? 'Phone / WhatsApp *' : 'فون / واٹس ایپ نمبر *'}
                    </span>
                    <input
                      type="tel"
                      dir="ltr"
                      value={form.customerPhone}
                      onChange={(e) => setField('customerPhone', e.target.value)}
                      maxLength={20}
                      placeholder="0300-1234567"
                      className={`w-full px-3.5 py-2.5 text-sm border bg-[#FAF7F1] focus:outline-none focus:border-[#C9A45E] tabular-nums ${
                        fieldErrors.customerPhone ? 'border-[#8C3F2B]' : 'border-[#1A1815]/20'
                      }`}
                      required
                    />
                    {fieldErrors.customerPhone && (
                      <p className="mt-1 text-xs text-[#8C3F2B]">{fieldErrors.customerPhone}</p>
                    )}
                  </label>
                </div>

                {form.orderType === 'delivery' && (
                  <label className="block">
                    <span className="text-xs font-semibold text-[#5E564A] block mb-1.5">
                      {language === 'en'
                        ? 'Complete Delivery Address & Landmark *'
                        : 'مکمل پتہ اور قریبی نشانی *'}
                    </span>
                    <textarea
                      rows={3}
                      value={form.deliveryAddress}
                      onChange={(e) => setField('deliveryAddress', e.target.value)}
                      maxLength={350}
                      placeholder={
                        language === 'en'
                          ? 'House/Flat no., Street, Colony, nearby landmark...'
                          : 'مکان نمبر، گلی، محلہ اور قریبی نشانی...'
                      }
                      className={`w-full px-3.5 py-2.5 text-sm border bg-[#FAF7F1] focus:outline-none focus:border-[#C9A45E] ${
                        fieldErrors.deliveryAddress ? 'border-[#8C3F2B]' : 'border-[#1A1815]/20'
                      }`}
                      required
                    />
                    {fieldErrors.deliveryAddress && (
                      <p className="mt-1 text-xs text-[#8C3F2B]">{fieldErrors.deliveryAddress}</p>
                    )}
                  </label>
                )}

                <label className="block">
                  <span className="text-xs font-semibold text-[#5E564A] block mb-1.5">
                    {language === 'en' ? 'City *' : 'شہر *'}
                  </span>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setField('city', e.target.value)}
                    maxLength={80}
                    className={`w-full px-3.5 py-2.5 text-sm border bg-[#FAF7F1] focus:outline-none focus:border-[#C9A45E] ${
                      fieldErrors.city ? 'border-[#8C3F2B]' : 'border-[#1A1815]/20'
                    }`}
                    required
                  />
                  {fieldErrors.city && (
                    <p className="mt-1 text-xs text-[#8C3F2B]">{fieldErrors.city}</p>
                  )}
                </label>

                <label className="block">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-[#5E564A]">
                      {language === 'en'
                        ? 'Special Instructions (Optional)'
                        : 'خصوصی ہدایات (اختیاری)'}
                    </span>
                    <span className="text-[11px] text-[#5E564A] tabular-nums">
                      {form.instructions.length}/500
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={form.instructions}
                    onChange={(e) => setField('instructions', e.target.value)}
                    maxLength={500}
                    placeholder={
                      language === 'en'
                        ? 'Spice preference, cutlery request, delivery gate note...'
                        : 'مرچ کی مقدار، وقت یا کوئی اور ہدایت...'
                    }
                    className={`w-full px-3.5 py-2.5 text-sm border bg-[#FAF7F1] focus:outline-none focus:border-[#C9A45E] ${
                      fieldErrors.instructions ? 'border-[#8C3F2B]' : 'border-[#1A1815]/20'
                    }`}
                  />
                  {fieldErrors.instructions && (
                    <p className="mt-1 text-xs text-[#8C3F2B]">{fieldErrors.instructions}</p>
                  )}
                </label>
              </div>

              {/* Payment Method */}
              <div className="bg-[#FAF7F1] border border-[#1A1815]/10 p-6 sm:p-8 space-y-3">
                <h2 className="font-display text-2xl font-semibold text-[#1A1815]">
                  {language === 'en' ? '3. Payment Method' : '3. ادائیگی کا طریقہ'}
                </h2>
                <div className="p-4 border border-[#C9A45E] bg-[#F5F0E6]">
                  <p className="text-sm font-semibold text-[#1A1815]">
                    {language === 'en'
                      ? form.orderType === 'pickup'
                        ? 'Pay Cash at Pickup'
                        : 'Cash on Delivery (COD)'
                      : 'کیش آن ڈیلیوری (نقد ادائیگی)'}
                  </p>
                  <p className="text-xs text-[#5E564A] mt-1 leading-relaxed">
                    {language === 'en'
                      ? 'Pay upon receiving your order. We do not collect card payments online.'
                      : 'آرڈر وصول کرتے وقت نقد ادائیگی کریں۔ آن لائن کارڈ ادائیگی وصول نہیں کی جاتی۔'}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Order Summary Sidebar */}
            <aside className="lg:col-span-5 bg-[#FAF7F1] border border-[#1A1815]/10 p-6 sm:p-8 space-y-5 lg:sticky lg:top-28">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold text-[#1A1815]">
                  {language === 'en' ? 'Order Summary' : 'آرڈر کا خلاصہ'}
                </h2>
                <span className="text-xs text-[#5E564A] tabular-nums">
                  {totals.itemCount}{' '}
                  {language === 'en'
                    ? totals.itemCount === 1
                      ? 'item'
                      : 'items'
                    : 'اشیاء'}
                </span>
              </div>

              {fieldErrors.cart && (
                <p className="text-xs text-[#8C3F2B] bg-[#8C3F2B]/5 p-3">{fieldErrors.cart}</p>
              )}

              <ul className="divide-y divide-[#1A1815]/10 max-h-80 overflow-y-auto pe-1">
                {items.map(({dish, quantity, lineTotalPkr}) => (
                  <li key={dish.id} className="py-3.5 flex gap-3">
                    <DishImage
                      src={dish.imageUrl}
                      alt={dish.name[language]}
                      title={dish.name[language]}
                      className="w-16 h-16 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display text-base font-semibold leading-snug text-[#1A1815]">
                          {dish.name[language]}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeItem(dish.id)}
                          className="p-1 text-[#5E564A] hover:text-[#8C3F2B] transition-colors cursor-pointer"
                          aria-label={`Remove ${dish.name.en}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-[#1A1815]/20">
                          <button
                            type="button"
                            onClick={() => updateQuantity(dish.id, quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center text-xs hover:bg-[#F5F0E6] cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(dish.id, quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center text-xs hover:bg-[#F5F0E6] cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-xs font-semibold tabular-nums text-[#1A1815]" dir="ltr">
                          {lineTotalPkr !== null
                            ? formatPkr(lineTotalPkr)
                            : language === 'en'
                              ? 'Price on inquiry'
                              : 'رابطے پر تصدیق'}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="space-y-2.5 pt-4 border-t border-[#1A1815]/10 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#5E564A]">
                    {language === 'en' ? 'Priced Subtotal' : 'تصدیق شدہ کل رقم'}
                  </span>
                  <span className="font-semibold tabular-nums" dir="ltr">
                    {formatPkr(totals.subtotalPkr)}
                  </span>
                </div>

                {totals.inquiryItemsCount > 0 && (
                  <div className="flex justify-between text-xs text-[#96702E]">
                    <span>
                      {language === 'en'
                        ? 'Items awaiting price confirmation'
                        : 'قیمت کی تصدیق والی اشیاء'}
                    </span>
                    <span className="font-semibold tabular-nums">{totals.inquiryItemsCount}</span>
                  </div>
                )}

                <div className="flex justify-between text-sm">
                  <span className="text-[#5E564A]">
                    {language === 'en' ? 'Delivery Charge' : 'ڈیلیوری چارجز'}
                  </span>
                  <span className="text-[#5E564A] tabular-nums">{renderDeliveryFeeLabel()}</span>
                </div>

                <div className="flex justify-between pt-3 border-t border-[#1A1815]/15 text-base font-semibold text-[#1A1815]">
                  <span>
                    {language === 'en' ? 'Recorded Total (COD)' : 'کل رقم (کیش آن ڈیلیوری)'}
                  </span>
                  <span className="tabular-nums" dir="ltr">
                    {formatPkr(totals.totalPkr)}
                  </span>
                </div>
              </div>

              {form.orderType === 'delivery' && settings.deliveryFeePkr === null && (
                <p className="text-xs text-[#5E564A] bg-[#F5F0E6] p-3 leading-relaxed">
                  {language === 'en'
                    ? 'Standard delivery charges are not published yet and will be confirmed honestly by our team upon receiving your order.'
                    : 'ڈیلیوری چارجز آرڈر موصول ہونے کے بعد ہمارا عملہ آپ کو آگاہ کرے گا۔'}
                </p>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="p-4 bg-[#8C3F2B]/8 border border-[#8C3F2B]/30 text-xs text-[#6B2B1C] space-y-2"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#8C3F2B]" />
                    <p className="leading-relaxed">{submitError.message}</p>
                  </div>
                  {submitError.upgradeUrl && (
                    <a
                      href={submitError.upgradeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block font-semibold underline hover:text-[#1A1815]"
                    >
                      View Firestore Database Quota Settings
                    </a>
                  )}
                </div>
              )}

              <Button
                type="submit"
                variant="dark"
                disabled={submitting}
                className="w-full py-4 disabled:opacity-70"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>
                      {language === 'en' ? 'Submitting Order...' : 'آرڈر محفوظ ہو رہا ہے...'}
                    </span>
                  </>
                ) : (
                  <span>
                    {language === 'en'
                      ? form.orderType === 'pickup'
                        ? 'Place Pickup Order (COD)'
                        : 'Place Order (Cash on Delivery)'
                      : 'آرڈر جمع کروائیں (کیش آن ڈیلیوری)'}
                  </span>
                )}
              </Button>

              <p className="text-[11px] text-center text-[#5E564A] leading-relaxed">
                {language === 'en'
                  ? `Prefer ordering by phone or WhatsApp? Call ${catalogSettings.phoneDisplay} (${catalogSettings.hoursEn}).`
                  : `فون یا واٹس ایپ آرڈر کے لیے: ${catalogSettings.phoneDisplay}`}
              </p>
            </aside>
          </form>
        )}

        {/* Signed-in Customer Order History */}
        {user && (
          <div className="pt-8 border-t border-[#1A1815]/12 space-y-5">
            <div className="flex items-center gap-2.5">
              <History className="w-5 h-5 text-[#96702E]" />
              <h2 className="font-display text-3xl font-semibold text-[#1A1815]">
                {language === 'en' ? 'My Recent Orders' : 'میرے سابقہ آرڈرز'}
              </h2>
            </div>

            {ordersLoading ? (
              <div className="bg-[#FAF7F1] border border-[#1A1815]/10 p-8 flex items-center gap-3 text-sm text-[#5E564A]">
                <Loader2 className="w-4 h-4 animate-spin text-[#96702E]" />
                <span>{language === 'en' ? 'Loading your orders...' : 'آرڈرز لوڈ ہو رہے ہیں...'}</span>
              </div>
            ) : ordersError ? (
              <div className="bg-[#FAF7F1] border border-[#8C3F2B]/25 p-6 text-sm text-[#6B2B1C]">
                {ordersError}
              </div>
            ) : myOrders.length === 0 ? (
              <div className="bg-[#FAF7F1] border border-[#1A1815]/10 p-8 text-sm text-[#5E564A]">
                {language === 'en'
                  ? 'You have not placed any orders under this account yet.'
                  : 'اس اکاؤنٹ سے ابھی تک کوئی آرڈر محفوظ نہیں ہوا۔'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {myOrders.map((order) => {
                  const st = STATUS_LABELS[order.status] ?? STATUS_LABELS.pending;
                  return (
                    <div
                      key={order.orderNumber}
                      className="bg-[#FAF7F1] border border-[#1A1815]/10 p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-display text-xl font-semibold tabular-nums" dir="ltr">
                            {order.orderNumber}
                          </p>
                          <p className="text-[11px] text-[#5E564A] mt-0.5">
                            {order.createdAtLabel}
                          </p>
                        </div>
                        <span className={`text-xs font-semibold ${st.color}`}>
                          {st[language]}
                        </span>
                      </div>
                      <div className="pt-3 border-t border-[#1A1815]/10 flex items-center justify-between text-xs text-[#5E564A]">
                        <span className="tabular-nums">
                          {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'} ·{' '}
                          {order.orderType === 'pickup' ? 'Pickup' : 'Delivery'}
                        </span>
                        <span className="text-sm font-semibold text-[#1A1815] tabular-nums" dir="ltr">
                          {formatPkr(order.totalPkr)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
