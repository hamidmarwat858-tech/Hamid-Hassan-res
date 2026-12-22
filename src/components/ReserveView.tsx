import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  History,
  Loader2,
  LogOut,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  User as UserIcon,
  Users,
} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {useCatalog} from '../context/CatalogContext';
import {useLanguage} from '../context/LanguageContext';
import {useToast} from '../context/ToastContext';
import {RESERVE_TABLE_IMAGE, buildWhatsAppUrl} from '../data/verifiedData';
import {
  OCCASION_LABELS,
  RESERVATION_STATUS_LABELS,
  RESERVATION_TIME_SLOTS,
  SEATING_LABELS,
  buildReservationWhatsAppUrl,
  cancelMyReservation,
  fetchMyReservations,
  fetchSlotsForDate,
  formatDateFriendly,
  formatTimeSlotLabel,
  getMaxReservationDateIso,
  getTodayLocalIso,
  isSlotFull,
  isSlotInPast,
  parseReservationError,
  submitReservationTransaction,
  validateReservationForm,
  type OccasionType,
  type ReservationFormInput,
  type ReservationRecord,
  type ReservationSlotDoc,
  type ReservationValidationErrors,
  type SeatingPreference,
} from '../services/reservationService';
import {BookingManagerPanel} from './BookingManagerPanel';
import {Button} from './Button';
import {DishImage} from './DishImage';

function pickInitialSlot(dateIso: string): string {
  const preferred = ['20:00', '20:30', '21:00', '19:30', '19:00', '18:30', '18:00'];
  for (const t of preferred) {
    if (!isSlotInPast(dateIso, t)) return t;
  }
  const firstUpcoming = RESERVATION_TIME_SLOTS.find((t) => !isSlotInPast(dateIso, t));
  return firstUpcoming || '20:00';
}

export function ReserveView() {
  const {language} = useLanguage();
  const {notify} = useToast();
  const {user, authReady, isAdmin, signInWithGoogle, signOut} = useAuth();

  const [mode, setMode] = useState<'book' | 'manage'>('book');
  const todayIso = useMemo(() => getTodayLocalIso(), []);
  const maxDateIso = useMemo(() => getMaxReservationDateIso(60), []);

  const {settings: catalogSettings} = useCatalog();
  const settings = catalogSettings;
  const addressText =
    language === 'en'
      ? catalogSettings.addressEn
      : catalogSettings.addressUr || catalogSettings.addressEn;
  const hoursText =
    language === 'en'
      ? catalogSettings.hoursEn
      : catalogSettings.hoursUr || catalogSettings.hoursEn;
  const telHref = `tel:+${catalogSettings.whatsappDigits}`;

  const [form, setForm] = useState<ReservationFormInput>(() => ({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    date: todayIso,
    time: pickInitialSlot(todayIso),
    guests: 4,
    seatingPreference: 'family',
    occasion: 'dining',
    specialRequests: '',
  }));

  const [slotMap, setSlotMap] = useState<Record<string, ReservationSlotDoc>>({});
  const [slotsLoading, setSlotsLoading] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<ReservationValidationErrors>({});
  const [submitError, setSubmitError] = useState<{
    message: string;
    isQuotaExceeded: boolean;
    upgradeUrl?: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<ReservationRecord | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const [myBookings, setMyBookings] = useState<ReservationRecord[]>([]);
  const [myLoading, setMyLoading] = useState(false);
  const [myError, setMyError] = useState<string | null>(null);
  const [confirmCancelCode, setConfirmCancelCode] = useState<string | null>(null);
  const [cancellingCode, setCancellingCode] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Pre-fill authenticated Google account details once
  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      customerName: prev.customerName.trim() ? prev.customerName : user.displayName || '',
      customerEmail: prev.customerEmail.trim() ? prev.customerEmail : user.email || '',
    }));
  }, [user]);

  const refreshSlots = useCallback(async (dateIso: string) => {
    setSlotsLoading(true);
    try {
      const map = await fetchSlotsForDate(dateIso);
      setSlotMap(map);
    } finally {
      setSlotsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (form.date) {
      void refreshSlots(form.date);
    }
  }, [form.date, refreshSlots, receipt?.reservationCode]);

  const refreshMyBookings = useCallback(async () => {
    if (!authReady || !user) {
      setMyBookings([]);
      setMyError(null);
      return;
    }
    setMyLoading(true);
    setMyError(null);
    try {
      const list = await fetchMyReservations(user.uid);
      setMyBookings(list);
    } catch (err) {
      setMyError(parseReservationError(err).message);
    } finally {
      setMyLoading(false);
    }
  }, [authReady, user]);

  useEffect(() => {
    void refreshMyBookings();
  }, [refreshMyBookings, receipt?.reservationCode]);

  const selectedSlot = slotMap[form.time];

  const setField = <K extends keyof ReservationFormInput>(
    key: K,
    value: ReservationFormInput[K]
  ) => {
    setForm((prev) => ({...prev, [key]: value}));
    if (key in fieldErrors) {
      setFieldErrors((prev) => ({...prev, [key]: undefined}));
    }
    if (key === 'date' || key === 'time' || key === 'guests') {
      setFieldErrors((prev) => ({...prev, slot: undefined}));
    }
    if (submitError) setSubmitError(null);
  };

  const handleDateChange = (nextDate: string) => {
    const nextSlot = isSlotInPast(nextDate, form.time) ? pickInitialSlot(nextDate) : form.time;
    setForm((prev) => ({...prev, date: nextDate, time: nextSlot}));
    setFieldErrors((prev) => ({...prev, date: undefined, time: undefined, slot: undefined}));
    if (submitError) setSubmitError(null);
  };

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
      notify(
        language === 'en'
          ? 'Signed in. You can now view and manage your reservations.'
          : 'سائن ان مکمل ہو گیا۔',
        'success'
      );
    } catch {
      notify(
        language === 'en' ? 'Google Sign-In was cancelled.' : 'سائن ان مکمل نہ ہو سکا۔',
        'info'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleCopyCode = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.reservationCode);
      setCopiedCode(true);
      notify(language === 'en' ? 'Reservation code copied' : 'بکنگ کوڈ کاپی ہو گیا', 'success');
      window.setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      notify(language === 'en' ? 'Please copy the code manually.' : 'کوڈ دستی کاپی کریں۔', 'info');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    const errors = validateReservationForm(form, selectedSlot, settings, myBookings);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      const first = Object.values(errors)[0];
      notify(first || 'Please review the highlighted fields.', 'info');
      return;
    }

    setSubmitting(true);
    try {
      const confirmed = await submitReservationTransaction(form);
      setReceipt(confirmed);
      notify(
        language === 'en'
          ? `Reservation ${confirmed.reservationCode} submitted!`
          : `بکنگ ${confirmed.reservationCode} محفوظ ہو گئی!`,
        'success'
      );
      window.scrollTo({top: 0, behavior: 'smooth'});
    } catch (err) {
      const parsed = parseReservationError(err);
      setSubmitError(parsed);
      void refreshSlots(form.date);
      notify(
        language === 'en' ? 'Reservation could not be completed.' : 'بکنگ مکمل نہ ہو سکی۔',
        'info'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelOwn = async (code: string) => {
    setCancellingCode(code);
    try {
      await cancelMyReservation(code);
      setConfirmCancelCode(null);
      setMyBookings((prev) =>
        prev.map((b) => (b.reservationCode === code ? {...b, status: 'cancelled'} : b))
      );
      notify(
        language === 'en'
          ? `Reservation ${code} cancelled.`
          : `بکنگ ${code} منسوخ کر دی گئی۔`,
        'success'
      );
    } catch (err) {
      notify(parseReservationError(err).message, 'info');
    } finally {
      setCancellingCode(null);
    }
  };

  // Post-Submission Confirmation Receipt
  if (receipt && mode === 'book') {
    const waUrl = buildReservationWhatsAppUrl(receipt, catalogSettings.whatsappDigits);
    const st = RESERVATION_STATUS_LABELS[receipt.status];
    return (
      <div className="pt-20 bg-[#F5F0E6] text-[#1A1815] min-h-screen">
        <section className="bg-[#141311] text-[#F5F0E6] py-16 border-b border-[#F5F0E6]/10">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
            <div className="w-14 h-14 mx-auto mb-5 flex items-center justify-center border border-[#C9A45E]/50 text-[#C9A45E]">
              <CheckCircle2 className="w-7 h-7" strokeWidth={1.6} />
            </div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A45E] mb-2">
              {language === 'en' ? 'Reservation Saved' : 'بکنگ محفوظ ہو گئی'}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium">
              {language === 'en' ? 'We Look Forward to Hosting You' : 'آپ کی تشریف آوری کا انتظار ہے'}
            </h1>
            <p className="mt-3 text-sm text-[#A69F93] max-w-xl mx-auto leading-relaxed">
              {language === 'en'
                ? 'Your request has been securely recorded with your chosen time slot reserved against overbooking. Our team will confirm your table shortly by phone or WhatsApp.'
                : 'آپ کی درخواست محفوظ کر لی گئی ہے۔ ہمارا عملہ جلد فون یا واٹس ایپ پر آپ کی میز کی تصدیق کرے گا۔'}
            </p>
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-5 sm:px-8 py-14 pb-24">
          <div className="bg-[#FAF7F1] border border-[#1A1815]/10 p-6 sm:p-9 space-y-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1A1815]/10">
              <div>
                <p className="text-xs uppercase tracking-[0.12em] text-[#5E564A]">
                  {language === 'en' ? 'Reservation Code' : 'بکنگ کوڈ'}
                </p>
                <div className="mt-1 flex items-center gap-3">
                  <span
                    className="font-display text-3xl font-semibold text-[#1A1815] tabular-nums"
                    dir="ltr"
                  >
                    {receipt.reservationCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border border-[#1A1815]/15 text-[#5E564A] hover:border-[#96702E] hover:text-[#96702E] cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
              <div className="sm:text-end">
                <p className="text-xs uppercase tracking-[0.12em] text-[#5E564A]">
                  {language === 'en' ? 'Status' : 'حیثیت'}
                </p>
                <p className={`mt-1 text-sm font-semibold ${st.colorClass}`}>{st[language]}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#96702E]">
                  {language === 'en' ? 'Reservation Details' : 'بکنگ کی تفصیل'}
                </p>
                <p className="font-semibold text-[#1A1815]">
                  {formatDateFriendly(receipt.date, language)}
                </p>
                <p className="text-[#5E564A]" dir="ltr">
                  {formatTimeSlotLabel(receipt.time)} · {receipt.guests}{' '}
                  {receipt.guests === 1 ? 'Guest' : 'Guests'}
                </p>
                <p className="text-xs text-[#5E564A]">
                  {SEATING_LABELS[receipt.seatingPreference][language]} ·{' '}
                  {OCCASION_LABELS[receipt.occasion][language]}
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#96702E]">
                  {language === 'en' ? 'Guest & Venue' : 'مہمان اور پتہ'}
                </p>
                <p className="font-medium text-[#1A1815]">{receipt.customerName}</p>
                <p className="text-[#5E564A] tabular-nums" dir="ltr">
                  {receipt.customerPhone}
                </p>
                <p className="text-xs text-[#5E564A]">{addressText}</p>
              </div>
            </div>

            {receipt.specialRequests && (
              <div className="pt-4 border-t border-[#1A1815]/10 text-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#96702E] mb-1">
                  {language === 'en' ? 'Special Requests' : 'خصوصی ہدایات'}
                </p>
                <p className="text-[#5E564A]">{receipt.specialRequests}</p>
              </div>
            )}

            {!user && (
              <p className="text-xs text-[#5E564A] bg-[#F5F0E6] p-4 leading-relaxed">
                {language === 'en'
                  ? 'Guest booking privacy notice: Please save your reservation code or send it via WhatsApp below so you have a copy for arrival.'
                  : 'اپنی رازداری کے تحفظ کے لیے بکنگ کوڈ محفوظ رکھیں یا واٹس ایپ پر بھیج دیں۔'}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 text-sm font-medium bg-[#141311] text-[#F5F0E6] hover:bg-[#C9A45E] hover:text-[#0B0B0A] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {language === 'en' ? 'Send Copy on WhatsApp' : 'واٹس ایپ پر کاپی بھیجیں'}
                </span>
              </a>
              <Button variant="outlineDark" className="flex-1" onClick={() => setReceipt(null)}>
                {language === 'en' ? 'Make Another Reservation' : 'ایک اور بکنگ کریں'}
              </Button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="pt-20 bg-[#F5F0E6] text-[#1A1815] min-h-screen">
      {/* Intimate Concierge Hero Banner */}
      <section className="relative bg-[#0B0B0A] text-[#F5F0E6] overflow-hidden border-b border-[#F5F0E6]/10">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 px-5 sm:px-8 lg:px-14 py-14 sm:py-20 flex flex-col justify-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A45E] mb-3">
              {language === 'en' ? 'Table Concierge' : 'میز بکنگ'}
            </p>
            <h1 className="font-display text-[clamp(2.5rem,5vw,4.35rem)] font-medium leading-[1.04]">
              {language === 'en' ? (
                <>
                  Reserve Your <span className="italic font-normal text-[#D8B776]">Evening</span>
                </>
              ) : (
                'میز بک کروائیں'
              )}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#A69F93] max-w-xl leading-relaxed">
              {language === 'en'
                ? 'Open daily 9:00 AM – 1:00 AM at Circular Road, Dera Ismail Khan. Live slot tracking reserves your table directly against overbooking.'
                : 'روزانہ صبح 9 تا رات 1 بجے کھلا ہے۔ لائیو سلاٹس اور محفوظ آن لائن بکنگ سسٹم۔'}
            </p>

            {isAdmin && (
              <div className="mt-8 inline-flex self-start border border-[#C9A45E]/45 shrink-0">
                <button
                  type="button"
                  onClick={() => setMode('book')}
                  className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer transition-colors ${
                    mode === 'book'
                      ? 'bg-[#C9A45E] text-[#0B0B0A]'
                      : 'text-[#F5F0E6] hover:text-[#C9A45E]'
                  }`}
                >
                  {language === 'en' ? 'Book a Table' : 'بکنگ فارم'}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('manage')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer transition-colors ${
                    mode === 'manage'
                      ? 'bg-[#C9A45E] text-[#0B0B0A]'
                      : 'text-[#F5F0E6] hover:text-[#C9A45E]'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{language === 'en' ? 'Manage Bookings' : 'بکنگ مینجمنٹ'}</span>
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-[300px] overflow-hidden bg-[#141311]">
            <DishImage
              src={RESERVE_TABLE_IMAGE}
              alt="Candlelit dining table set with brass flatware at Dawat-e-Khaas"
              title={settings.name}
              className="w-full h-full"
              priority
            />
            <div
              className="hidden lg:block absolute inset-0 pointer-events-none rtl:scale-x-[-1]"
              style={{
                background: 'linear-gradient(90deg, rgba(11,11,10,0.8) 0%, transparent 45%)',
              }}
            />
          </div>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-12 sm:py-16 pb-28 space-y-14">
        {mode === 'manage' && isAdmin ? (
          <BookingManagerPanel />
        ) : (
          <>
            <form
              onSubmit={handleSubmit}
              noValidate
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
            >
              {/* Left Column: Booking Steps */}
              <div className="lg:col-span-8 space-y-6">
                {/* Optional Sign-In Strip */}
                <div className="bg-[#FAF7F1] border border-[#1A1815]/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
                          <p className="text-sm font-semibold truncate">
                            {user.displayName || user.email}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void signOut()}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E564A] hover:text-[#8C3F2B] cursor-pointer shrink-0"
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
                            ? 'Book as guest or sign in to manage your bookings'
                            : 'مہمان کی حیثیت سے بک کریں یا سائن ان کریں'}
                        </p>
                        <p className="text-xs text-[#5E564A] mt-0.5">
                          {language === 'en'
                            ? 'Google Sign-In lets you check confirmation status or cancel later.'
                            : 'گوگل سائن ان سے اپنی بکنگ کی حیثیت دیکھیں یا منسوخ کریں۔'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        disabled={signingIn}
                        className="px-4 py-2.5 text-xs font-semibold border border-[#1A1815]/20 hover:border-[#96702E] hover:text-[#96702E] whitespace-nowrap cursor-pointer disabled:opacity-60"
                      >
                        {signingIn ? 'Signing in...' : language === 'en' ? 'Sign in with Google' : 'گوگل سائن ان'}
                      </button>
                    </>
                  )}
                </div>

                {/* Step 1: Date, Guests & Time Slot */}
                <div className="bg-[#FAF7F1] border border-[#1A1815]/10 p-6 sm:p-8 space-y-6">
                  <h2 className="font-display text-2xl font-semibold text-[#1A1815]">
                    {language === 'en' ? '1. Select Date, Party Size & Time' : '1. تاریخ، افراد اور وقت منتخب کریں'}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <label className="block">
                      <span className="text-xs font-semibold text-[#5E564A] block mb-1.5">
                        {language === 'en' ? 'Reservation Date *' : 'بکنگ کی تاریخ *'}
                      </span>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-[#5E564A] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                        <input
                          type="date"
                          min={todayIso}
                          max={maxDateIso}
                          value={form.date}
                          onChange={(e) => handleDateChange(e.target.value)}
                          className={`w-full ps-9 pe-4 py-2.5 text-sm border bg-[#FAF7F1] focus:outline-none focus:border-[#C9A45E] ${
                            fieldErrors.date ? 'border-[#8C3F2B]' : 'border-[#1A1815]/20'
                          }`}
                          required
                        />
                      </div>
                      {fieldErrors.date && (
                        <p className="mt-1 text-xs text-[#8C3F2B]">{fieldErrors.date}</p>
                      )}
                    </label>

                    <div>
                      <span className="text-xs font-semibold text-[#5E564A] block mb-1.5">
                        {language === 'en' ? 'Number of Guests (1–20) *' : 'افراد کی تعداد (1–20) *'}
                      </span>
                      <div className="flex items-center border border-[#1A1815]/20 bg-[#FAF7F1]">
                        <button
                          type="button"
                          onClick={() => setField('guests', Math.max(1, form.guests - 1))}
                          className="w-11 h-10 flex items-center justify-center text-base hover:bg-[#F5F0E6] cursor-pointer"
                          aria-label="Decrease guests"
                        >
                          −
                        </button>
                        <div className="flex-1 flex items-center justify-center gap-2 text-sm font-semibold tabular-nums">
                          <Users className="w-4 h-4 text-[#96702E]" />
                          <span>
                            {form.guests} {language === 'en' ? (form.guests === 1 ? 'Guest' : 'Guests') : 'افراد'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setField('guests', Math.min(20, form.guests + 1))}
                          className="w-11 h-10 flex items-center justify-center text-base hover:bg-[#F5F0E6] cursor-pointer"
                          aria-label="Increase guests"
                        >
                          +
                        </button>
                      </div>
                      {fieldErrors.guests && (
                        <p className="mt-1 text-xs text-[#8C3F2B]">{fieldErrors.guests}</p>
                      )}
                      <p className="mt-1.5 text-[11px] text-[#5E564A]">
                        {language === 'en' ? 'Party larger than 20?' : '20 سے زیادہ مہمان؟'}{' '}
                        <a
                          href={buildWhatsAppUrl(
                            `Assalam-o-Alaikum Dawat-e-Khaas, I would like to inquire about a large group/event booking for more than 20 guests on ${form.date}.`,
                            catalogSettings.whatsappDigits
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline text-[#96702E] hover:text-[#1A1815]"
                        >
                          {language === 'en' ? 'Inquire on WhatsApp' : 'واٹس ایپ پر رابطہ کریں'}
                        </a>
                      </p>
                    </div>
                  </div>

                  {/* Live Time Slot Grid */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#5E564A]">
                        {language === 'en' ? 'Choose a Time Slot *' : 'وقت منتخب کریں *'}
                      </span>
                      {slotsLoading && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-[#5E564A]">
                          <Loader2 className="w-3 h-3 animate-spin text-[#96702E]" />
                          {language === 'en' ? 'Checking availability...' : 'چیک ہو رہا ہے...'}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                      {RESERVATION_TIME_SLOTS.map((time) => {
                        const slot = slotMap[time];
                        const past = isSlotInPast(form.date, time);
                        const full = isSlotFull(slot, form.guests, settings);
                        const blocked = Boolean(slot?.blocked);
                        const disabled = past || blocked || full;
                        const active = form.time === time;
                        const bookedTables = slot?.bookedTables ?? 0;

                        return (
                          <button
                            key={time}
                            type="button"
                            disabled={disabled}
                            onClick={() => setField('time', time)}
                            className={`px-2 py-2.5 border text-center transition-colors ${
                              disabled
                                ? 'bg-[#F5F0E6]/60 border-[#1A1815]/10 text-[#A69F93] cursor-not-allowed line-through'
                                : active
                                  ? 'bg-[#141311] border-[#C9A45E] text-[#F5F0E6] cursor-pointer'
                                  : 'bg-[#FAF7F1] border-[#1A1815]/15 text-[#1A1815] hover:border-[#C9A45E] cursor-pointer'
                            }`}
                          >
                            <span className="block text-xs font-semibold tabular-nums" dir="ltr">
                              {formatTimeSlotLabel(time)}
                            </span>
                            <span
                              className={`block text-[10px] mt-0.5 ${
                                active ? 'text-[#C9A45E]' : 'text-[#5E564A]'
                              }`}
                            >
                              {blocked
                                ? language === 'en'
                                  ? 'Unavailable'
                                  : 'بند'
                                : full
                                  ? language === 'en'
                                    ? 'Full'
                                    : 'مکمل'
                                  : past
                                    ? language === 'en'
                                      ? 'Passed'
                                      : 'گزر گیا'
                                    : bookedTables > 0
                                      ? `${bookedTables} booked`
                                      : language === 'en'
                                        ? 'Open'
                                        : 'دستیاب'}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {(fieldErrors.time || fieldErrors.slot) && (
                      <p className="text-xs text-[#8C3F2B]">
                        {fieldErrors.time || fieldErrors.slot}
                      </p>
                    )}
                  </div>
                </div>

                {/* Step 2: Guest Information */}
                <div className="bg-[#FAF7F1] border border-[#1A1815]/10 p-6 sm:p-8 space-y-5">
                  <h2 className="font-display text-2xl font-semibold text-[#1A1815]">
                    {language === 'en' ? '2. Guest Information & Preferences' : '2. مہمان کی معلومات'}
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
                        placeholder={language === 'en' ? 'e.g. Ayesha Khan' : 'اپنا نام درج کریں'}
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
                        {language === 'en' ? 'Phone / WhatsApp *' : 'فون / واٹس ایپ *'}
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

                    <label className="block sm:col-span-2">
                      <span className="text-xs font-semibold text-[#5E564A] block mb-1.5">
                        {language === 'en' ? 'Email (Optional)' : 'ای میل (اختیاری)'}
                      </span>
                      <input
                        type="email"
                        dir="ltr"
                        value={form.customerEmail}
                        onChange={(e) => setField('customerEmail', e.target.value)}
                        maxLength={160}
                        placeholder="name@example.com"
                        className={`w-full px-3.5 py-2.5 text-sm border bg-[#FAF7F1] focus:outline-none focus:border-[#C9A45E] ${
                          fieldErrors.customerEmail ? 'border-[#8C3F2B]' : 'border-[#1A1815]/20'
                        }`}
                      />
                      {fieldErrors.customerEmail && (
                        <p className="mt-1 text-xs text-[#8C3F2B]">{fieldErrors.customerEmail}</p>
                      )}
                    </label>

                    <label className="block">
                      <span className="text-xs font-semibold text-[#5E564A] block mb-1.5">
                        {language === 'en' ? 'Seating Preference' : 'نشست کی ترجیح'}
                      </span>
                      <select
                        value={form.seatingPreference}
                        onChange={(e) =>
                          setField('seatingPreference', e.target.value as SeatingPreference)
                        }
                        className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 bg-[#FAF7F1] focus:outline-none focus:border-[#C9A45E]"
                      >
                        {(Object.keys(SEATING_LABELS) as SeatingPreference[]).map((k) => (
                          <option key={k} value={k}>
                            {SEATING_LABELS[k][language]}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="text-xs font-semibold text-[#5E564A] block mb-1.5">
                        {language === 'en' ? 'Occasion' : 'موقع'}
                      </span>
                      <select
                        value={form.occasion}
                        onChange={(e) => setField('occasion', e.target.value as OccasionType)}
                        className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 bg-[#FAF7F1] focus:outline-none focus:border-[#C9A45E]"
                      >
                        {(Object.keys(OCCASION_LABELS) as OccasionType[]).map((k) => (
                          <option key={k} value={k}>
                            {OCCASION_LABELS[k][language]}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="block">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-[#5E564A]">
                        {language === 'en'
                          ? 'Special Requests (Optional)'
                          : 'خصوصی درخواست (اختیاری)'}
                      </span>
                      <span className="text-[11px] text-[#5E564A] tabular-nums">
                        {form.specialRequests.length}/500
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={form.specialRequests}
                      onChange={(e) => setField('specialRequests', e.target.value)}
                      maxLength={500}
                      placeholder={
                        language === 'en'
                          ? 'High chair, birthday setup inquiry, quiet table, accessibility needs...'
                          : 'بچوں کی کرسی، سالگرہ یا دیگر ہدایات...'
                      }
                      className={`w-full px-3.5 py-2.5 text-sm border bg-[#FAF7F1] focus:outline-none focus:border-[#C9A45E] ${
                        fieldErrors.specialRequests ? 'border-[#8C3F2B]' : 'border-[#1A1815]/20'
                      }`}
                    />
                    {fieldErrors.specialRequests && (
                      <p className="mt-1 text-xs text-[#8C3F2B]">{fieldErrors.specialRequests}</p>
                    )}
                  </label>
                </div>
              </div>

              {/* Right Column: Live Reservation Summary */}
              <aside className="lg:col-span-4 bg-[#FAF7F1] border border-[#1A1815]/10 p-6 sm:p-8 space-y-5 lg:sticky lg:top-28">
                <h2 className="font-display text-2xl font-semibold text-[#1A1815]">
                  {language === 'en' ? 'Booking Summary' : 'بکنگ کا خلاصہ'}
                </h2>

                <dl className="space-y-3 text-sm pt-2 border-t border-[#1A1815]/10">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#5E564A]">{language === 'en' ? 'Date' : 'تاریخ'}</dt>
                    <dd className="font-semibold text-end">
                      {formatDateFriendly(form.date, language)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#5E564A]">{language === 'en' ? 'Time' : 'وقت'}</dt>
                    <dd className="font-semibold tabular-nums" dir="ltr">
                      {formatTimeSlotLabel(form.time)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#5E564A]">{language === 'en' ? 'Guests' : 'افراد'}</dt>
                    <dd className="font-semibold tabular-nums">{form.guests}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#5E564A]">{language === 'en' ? 'Seating' : 'نشست'}</dt>
                    <dd className="font-medium">{SEATING_LABELS[form.seatingPreference][language]}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#5E564A]">{language === 'en' ? 'Occasion' : 'موقع'}</dt>
                    <dd className="font-medium">{OCCASION_LABELS[form.occasion][language]}</dd>
                  </div>
                </dl>

                <div className="p-3.5 bg-[#F5F0E6] text-xs text-[#5E564A] space-y-1.5 leading-relaxed">
                  <p className="flex items-start gap-1.5 text-[#1A1815] font-medium">
                    <MapPin className="w-3.5 h-3.5 text-[#96702E] shrink-0 mt-0.5" />
                    <span>{addressText}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#96702E] shrink-0" />
                    <span>{hoursText}</span>
                  </p>
                  <p>
                    {settings.maxTablesPerSlot !== null || settings.maxGuestsPerSlot !== null
                      ? language === 'en'
                        ? `Current slot: ${selectedSlot?.bookedTables ?? 0}${
                            settings.maxTablesPerSlot ? `/${settings.maxTablesPerSlot}` : ''
                          } tables booked · ${selectedSlot?.bookedGuests ?? 0}${
                            settings.maxGuestsPerSlot ? `/${settings.maxGuestsPerSlot}` : ''
                          } guests.`
                        : 'لائیو نشست کی دستیابی چیک ہو رہی ہے۔'
                      : language === 'en'
                        ? 'Final seating capacity is confirmed directly by our staff upon review.'
                        : 'حتمی نشست کی تصدیق عملہ رابطے پر کرے گا۔'}
                  </p>
                </div>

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

                <Button type="submit" variant="dark" disabled={submitting} className="w-full py-4">
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{language === 'en' ? 'Reserving...' : 'محفوظ ہو رہا ہے...'}</span>
                    </>
                  ) : (
                    <span>
                      {language === 'en' ? 'Request Table Reservation' : 'میز بکنگ کی درخواست بھیجیں'}
                    </span>
                  )}
                </Button>

                <a
                  href={telHref}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-medium border border-[#1A1815]/15 text-[#5E564A] hover:border-[#96702E] hover:text-[#96702E] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span dir="ltr">{catalogSettings.phoneDisplay}</span>
                </a>
              </aside>
            </form>

            {/* Signed-in Guest: My Reservations */}
            {user && (
              <div className="pt-10 border-t border-[#1A1815]/12 space-y-5">
                <div className="flex items-center gap-2.5">
                  <History className="w-5 h-5 text-[#96702E]" />
                  <h2 className="font-display text-3xl font-semibold text-[#1A1815]">
                    {language === 'en' ? 'My Reservations' : 'میری بکنگ'}
                  </h2>
                </div>

                {myLoading ? (
                  <div className="bg-[#FAF7F1] border border-[#1A1815]/10 p-6 flex items-center gap-3 text-sm text-[#5E564A]">
                    <Loader2 className="w-4 h-4 animate-spin text-[#96702E]" />
                    <span>{language === 'en' ? 'Loading bookings...' : 'لوڈ ہو رہا ہے...'}</span>
                  </div>
                ) : myError ? (
                  <div className="bg-[#FAF7F1] border border-[#8C3F2B]/25 p-5 text-sm text-[#6B2B1C]">
                    {myError}
                  </div>
                ) : myBookings.length === 0 ? (
                  <div className="bg-[#FAF7F1] border border-[#1A1815]/10 p-6 text-sm text-[#5E564A]">
                    {language === 'en'
                      ? 'No reservations have been placed under this account yet.'
                      : 'اس اکاؤنٹ کے تحت ابھی کوئی بکنگ نہیں ہے۔'}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {myBookings.map((b) => {
                      const st = RESERVATION_STATUS_LABELS[b.status];
                      const canCancel = b.status === 'pending' || b.status === 'confirmed';
                      const confirming = confirmCancelCode === b.reservationCode;
                      const busy = cancellingCode === b.reservationCode;

                      return (
                        <div
                          key={b.reservationCode}
                          className="bg-[#FAF7F1] border border-[#1A1815]/10 p-5 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p
                                className="font-display text-xl font-semibold tabular-nums"
                                dir="ltr"
                              >
                                {b.reservationCode}
                              </p>
                              <p className="text-xs text-[#5E564A] mt-0.5">
                                {formatDateFriendly(b.date, language)} ·{' '}
                                <span dir="ltr">{formatTimeSlotLabel(b.time)}</span>
                              </p>
                            </div>
                            <span className={`text-xs font-semibold ${st.colorClass}`}>
                              {st[language]}
                            </span>
                          </div>

                          <div className="pt-3 border-t border-[#1A1815]/10 flex items-center justify-between gap-2 text-xs text-[#5E564A]">
                            <span className="tabular-nums">
                              {b.guests} {b.guests === 1 ? 'guest' : 'guests'} ·{' '}
                              {SEATING_LABELS[b.seatingPreference][language]}
                            </span>

                            {canCancel && !confirming && (
                              <button
                                type="button"
                                onClick={() => setConfirmCancelCode(b.reservationCode)}
                                className="text-[#8C3F2B] hover:underline font-medium cursor-pointer"
                              >
                                {language === 'en' ? 'Cancel' : 'منسوخ کریں'}
                              </button>
                            )}
                          </div>

                          {confirming && (
                            <div className="pt-2 flex items-center justify-between gap-2 text-xs">
                              <span className="text-[#8C3F2B] font-medium">
                                {language === 'en' ? 'Cancel this booking?' : 'کیا منسوخ کریں؟'}
                              </span>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleCancelOwn(b.reservationCode)}
                                  className="px-2.5 py-1 bg-[#8C3F2B] text-white font-semibold cursor-pointer disabled:opacity-50"
                                >
                                  {busy ? '...' : language === 'en' ? 'Yes' : 'ہاں'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmCancelCode(null)}
                                  className="px-2.5 py-1 border border-[#1A1815]/20 text-[#5E564A] cursor-pointer"
                                >
                                  {language === 'en' ? 'No' : 'نہیں'}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
