import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Ban,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MessageCircle,
  Phone,
  RefreshCw,
  Save,
  Search,
  Settings2,
  Unlock,
  Users,
  XCircle,
} from 'lucide-react';
import {useLanguage} from '../context/LanguageContext';
import {useToast} from '../context/ToastContext';
import {buildWhatsAppUrl, normalizePkWhatsAppDigits} from '../data/verifiedData';
import {
  OCCASION_LABELS,
  RESERVATION_STATUS_LABELS,
  RESERVATION_TIME_SLOTS,
  SEATING_LABELS,
  fetchAllReservationsAdmin,
  fetchSlotsForDate,
  formatDateFriendly,
  formatTimeSlotLabel,
  getTodayLocalIso,
  loadRestaurantConfigSettings,
  parseReservationError,
  saveRestaurantConfigSettings,
  toggleSlotBlockedAdmin,
  updateReservationStatusAdmin,
  type ReservationRecord,
  type ReservationSlotDoc,
  type ReservationStatus,
  type RestaurantConfigSettings,
} from '../services/reservationService';
import {Button} from './Button';

type PanelTab = 'bookings' | 'slots' | 'settings';

export function BookingManagerPanel() {
  const {language} = useLanguage();
  const {notify} = useToast();

  const [tab, setTab] = useState<PanelTab>('bookings');
  const [bookings, setBookings] = useState<ReservationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyCode, setBusyCode] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ReservationStatus>('all');
  const [dateFilter, setDateFilter] = useState('');

  // Slot Manager state
  const [slotDate, setSlotDate] = useState(getTodayLocalIso);
  const [slotMap, setSlotMap] = useState<Record<string, ReservationSlotDoc>>({});
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [busySlotTime, setBusySlotTime] = useState<string | null>(null);

  // Settings state
  const [settings, setSettings] = useState<RestaurantConfigSettings | null>(null);
  const [maxTablesInput, setMaxTablesInput] = useState('');
  const [maxGuestsInput, setMaxGuestsInput] = useState('');
  const [deliveryFeeInput, setDeliveryFeeInput] = useState('');
  const [freeThresholdInput, setFreeThresholdInput] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchAllReservationsAdmin(120);
      setBookings(list);
    } catch (err) {
      setError(parseReservationError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSlots = useCallback(async (date: string) => {
    setSlotsLoading(true);
    try {
      const map = await fetchSlotsForDate(date);
      setSlotMap(map);
    } finally {
      setSlotsLoading(false);
    }
  }, []);

  const loadSettings = useCallback(async () => {
    const cfg = await loadRestaurantConfigSettings();
    setSettings(cfg);
    setMaxTablesInput(cfg.maxTablesPerSlot !== null ? String(cfg.maxTablesPerSlot) : '');
    setMaxGuestsInput(cfg.maxGuestsPerSlot !== null ? String(cfg.maxGuestsPerSlot) : '');
    setDeliveryFeeInput(cfg.deliveryFeePkr !== null ? String(cfg.deliveryFeePkr) : '');
    setFreeThresholdInput(
      cfg.freeDeliveryThresholdPkr !== null ? String(cfg.freeDeliveryThresholdPkr) : ''
    );
  }, []);

  useEffect(() => {
    void loadBookings();
    void loadSettings();
  }, [loadBookings, loadSettings]);

  useEffect(() => {
    if (tab === 'slots') {
      void loadSlots(slotDate);
    }
  }, [tab, slotDate, loadSlots]);

  const today = getTodayLocalIso();

  const kpis = useMemo(() => {
    const pending = bookings.filter((b) => b.status === 'pending').length;
    const confirmed = bookings.filter((b) => b.status === 'confirmed').length;
    const guestsToday = bookings
      .filter(
        (b) =>
          b.date === today &&
          (b.status === 'pending' || b.status === 'confirmed' || b.status === 'seated')
      )
      .reduce((sum, b) => sum + b.guests, 0);
    return {
      total: bookings.length,
      pending,
      confirmed,
      guestsToday,
    };
  }, [bookings, today]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (dateFilter && b.date !== dateFilter) return false;
      if (q) {
        const hay =
          `${b.reservationCode} ${b.customerName} ${b.customerPhone} ${b.customerEmail}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, statusFilter, dateFilter, searchQuery]);

  const handleStatusChange = async (res: ReservationRecord, nextStatus: ReservationStatus) => {
    setBusyCode(res.reservationCode);
    try {
      await updateReservationStatusAdmin(res, nextStatus);
      setBookings((prev) =>
        prev.map((item) =>
          item.reservationCode === res.reservationCode ? {...item, status: nextStatus} : item
        )
      );
      if (tab === 'slots') {
        void loadSlots(slotDate);
      }
      notify(
        `${res.reservationCode} marked as ${RESERVATION_STATUS_LABELS[nextStatus].en}`,
        'success'
      );
    } catch (err) {
      notify(parseReservationError(err).message, 'info');
    } finally {
      setBusyCode(null);
    }
  };

  const handleToggleBlock = async (time: string, nextBlocked: boolean) => {
    setBusySlotTime(time);
    try {
      await toggleSlotBlockedAdmin(slotDate, time, nextBlocked);
      await loadSlots(slotDate);
      notify(
        `${formatTimeSlotLabel(time)} ${nextBlocked ? 'blocked' : 're-opened'} for ${slotDate}`,
        'success'
      );
    } catch (err) {
      notify(parseReservationError(err).message, 'info');
    } finally {
      setBusySlotTime(null);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const parseOptionalInt = (
      raw: string,
      min: number,
      max: number,
      label: string
    ): number | null => {
      const trimmed = raw.trim();
      if (!trimmed) return null;
      const num = Number(trimmed);
      if (!Number.isFinite(num) || num < min || num > max) {
        throw new Error(`${label} must be between ${min} and ${max} (or blank).`);
      }
      return Math.round(num);
    };

    try {
      const maxTablesPerSlot = parseOptionalInt(maxTablesInput, 1, 100, 'Max tables per slot');
      const maxGuestsPerSlot = parseOptionalInt(maxGuestsInput, 1, 500, 'Max guests per slot');
      const deliveryFeePkr = parseOptionalInt(deliveryFeeInput, 0, 50000, 'Delivery fee (PKR)');
      const freeDeliveryThresholdPkr = parseOptionalInt(
        freeThresholdInput,
        0,
        1000000,
        'Free delivery threshold (PKR)'
      );

      setSavingSettings(true);
      const saved = await saveRestaurantConfigSettings({
        maxTablesPerSlot,
        maxGuestsPerSlot,
        deliveryFeePkr,
        freeDeliveryThresholdPkr,
      });
      setSettings(saved);
      notify(
        language === 'en' ? 'Restaurant settings saved.' : 'سیٹنگز محفوظ ہو گئیں۔',
        'success'
      );
    } catch (err) {
      notify(parseReservationError(err).message, 'info');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#1A1815]/10 p-5">
          <p className="text-xs uppercase tracking-[0.12em] text-[#5E564A]">
            {language === 'en' ? 'Total Bookings' : 'کل بکنگ'}
          </p>
          <p className="mt-2 font-display text-4xl font-semibold text-[#1A1815] tabular-nums">
            {kpis.total}
          </p>
        </div>
        <div className="bg-white border border-[#1A1815]/10 p-5">
          <p className="text-xs uppercase tracking-[0.12em] text-[#96702E]">
            {language === 'en' ? 'Pending Review' : 'تصدیق کے منتظر'}
          </p>
          <p className="mt-2 font-display text-4xl font-semibold text-[#96702E] tabular-nums">
            {kpis.pending}
          </p>
        </div>
        <div className="bg-white border border-[#1A1815]/10 p-5">
          <p className="text-xs uppercase tracking-[0.12em] text-[#2D6A4F]">
            {language === 'en' ? 'Confirmed' : 'تصدیق شدہ'}
          </p>
          <p className="mt-2 font-display text-4xl font-semibold text-[#2D6A4F] tabular-nums">
            {kpis.confirmed}
          </p>
        </div>
        <div className="bg-white border border-[#1A1815]/10 p-5">
          <p className="text-xs uppercase tracking-[0.12em] text-[#5E564A]">
            {language === 'en' ? 'Guests Today' : 'آج کے مہمان'}
          </p>
          <p className="mt-2 font-display text-4xl font-semibold text-[#1A1815] tabular-nums">
            {kpis.guestsToday}
          </p>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1A1815]/12 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('bookings')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
              tab === 'bookings'
                ? 'bg-[#141311] text-[#F5F0E6]'
                : 'text-[#5E564A] hover:text-[#1A1815]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'Bookings' : 'بکنگ'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('slots')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
              tab === 'slots'
                ? 'bg-[#141311] text-[#F5F0E6]'
                : 'text-[#5E564A] hover:text-[#1A1815]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'Slot Availability' : 'سلاٹس'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('settings')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
              tab === 'settings'
                ? 'bg-[#141311] text-[#F5F0E6]'
                : 'text-[#5E564A] hover:text-[#1A1815]'
            }`}
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'Capacity & Fees' : 'گنجائش اور فیس'}</span>
          </button>
        </div>

        {tab === 'bookings' && (
          <button
            type="button"
            onClick={() => void loadBookings()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#1A1815]/15 text-[#5E564A] hover:border-[#96702E] hover:text-[#96702E] transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{language === 'en' ? 'Refresh' : 'تازہ کریں'}</span>
          </button>
        )}
      </div>

      {/* TAB 1: Bookings List */}
      {tab === 'bookings' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-[#5E564A] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  language === 'en'
                    ? 'Search code, guest name, or phone...'
                    : 'کوڈ، نام یا فون تلاش کریں...'
                }
                className="w-full ps-9 pe-3 py-2.5 text-sm bg-white border border-[#1A1815]/15 focus:outline-none focus:border-[#C9A45E]"
              />
            </div>
            <div className="md:col-span-4">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | ReservationStatus)}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#1A1815]/15 focus:outline-none focus:border-[#C9A45E]"
              >
                <option value="all">{language === 'en' ? 'All Statuses' : 'تمام حیثیتیں'}</option>
                {(Object.keys(RESERVATION_STATUS_LABELS) as ReservationStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {RESERVATION_STATUS_LABELS[st][language]}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-3 flex gap-2">
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#1A1815]/15 focus:outline-none focus:border-[#C9A45E]"
                aria-label="Filter by date"
              />
              {dateFilter && (
                <button
                  type="button"
                  onClick={() => setDateFilter('')}
                  className="px-2.5 text-xs border border-[#1A1815]/15 text-[#5E564A] hover:text-[#1A1815] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="p-4 bg-[#8C3F2B]/10 border border-[#8C3F2B]/30 text-sm text-[#6B2B1C]">
              {error}
            </div>
          )}

          {loading ? (
            <div className="bg-white border border-[#1A1815]/10 p-10 flex items-center justify-center gap-3 text-sm text-[#5E564A]">
              <Loader2 className="w-4 h-4 animate-spin text-[#96702E]" />
              <span>{language === 'en' ? 'Loading reservations...' : 'بکنگ لوڈ ہو رہی ہیں...'}</span>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="bg-white border border-[#1A1815]/10 p-12 text-center text-sm text-[#5E564A]">
              {language === 'en'
                ? 'No reservations match your current filters.'
                : 'موجودہ فلٹرز کے مطابق کوئی بکنگ نہیں ملی۔'}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((res) => {
                const st = RESERVATION_STATUS_LABELS[res.status];
                const isBusy = busyCode === res.reservationCode;
                const guestWaMsg = `Assalam-o-Alaikum ${res.customerName}, regarding your Dawat-e-Khaas reservation ${res.reservationCode} on ${formatDateFriendly(res.date, 'en')} at ${formatTimeSlotLabel(res.time)} for ${res.guests} guests:`;
                return (
                  <article
                    key={res.reservationCode}
                    className="bg-white border border-[#1A1815]/10 p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-3">
                          <span
                            className="font-display text-2xl font-semibold text-[#1A1815] tabular-nums"
                            dir="ltr"
                          >
                            {res.reservationCode}
                          </span>
                          <span className={`text-xs font-semibold ${st.colorClass}`}>
                            {st[language]}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-[#1A1815]">{res.customerName}</p>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-[#5E564A]">
                          <a
                            href={`tel:${res.customerPhone.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1 hover:text-[#96702E] tabular-nums"
                            dir="ltr"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>{res.customerPhone}</span>
                          </a>
                          <a
                            href={buildWhatsAppUrl(
                              guestWaMsg,
                              normalizePkWhatsAppDigits(res.customerPhone)
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 hover:text-[#96702E]"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp Guest</span>
                          </a>
                          {res.customerEmail && <span>{res.customerEmail}</span>}
                        </div>
                      </div>

                      <div className="md:text-end space-y-1 text-sm">
                        <p className="font-semibold text-[#1A1815]">
                          {formatDateFriendly(res.date, language)} ·{' '}
                          <span dir="ltr">{formatTimeSlotLabel(res.time)}</span>
                        </p>
                        <p className="text-xs text-[#5E564A] inline-flex md:justify-end items-center gap-2">
                          <Users className="w-3.5 h-3.5 text-[#96702E]" />
                          <span className="tabular-nums">
                            {res.guests} {res.guests === 1 ? 'Guest' : 'Guests'}
                          </span>
                          <span>·</span>
                          <span>{SEATING_LABELS[res.seatingPreference][language]}</span>
                          <span>·</span>
                          <span>{OCCASION_LABELS[res.occasion][language]}</span>
                        </p>
                      </div>
                    </div>

                    {res.specialRequests && (
                      <p className="text-xs text-[#5E564A] bg-[#F5F0E6] p-3 leading-relaxed">
                        <strong className="text-[#1A1815]">
                          {language === 'en' ? 'Note: ' : 'ہدایت: '}
                        </strong>
                        {res.specialRequests}
                      </p>
                    )}

                    {/* Action Controls */}
                    <div className="pt-3 border-t border-[#1A1815]/10 flex flex-wrap items-center gap-2">
                      {isBusy && (
                        <span className="inline-flex items-center gap-1.5 text-xs text-[#5E564A] me-2">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Updating...
                        </span>
                      )}

                      {res.status === 'pending' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleStatusChange(res, 'confirmed')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#2D6A4F] text-white hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Confirm</span>
                        </button>
                      )}

                      {(res.status === 'confirmed' || res.status === 'pending') && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleStatusChange(res, 'seated')}
                          className="px-3.5 py-2 text-xs font-semibold border border-[#1D4E89]/35 text-[#1D4E89] hover:bg-[#1D4E89] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                        >
                          Mark Seated
                        </button>
                      )}

                      {(res.status === 'seated' || res.status === 'confirmed') && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleStatusChange(res, 'completed')}
                          className="px-3.5 py-2 text-xs font-semibold border border-[#1A1815]/20 text-[#1A1815] hover:bg-[#141311] hover:text-[#F5F0E6] transition-colors cursor-pointer disabled:opacity-50"
                        >
                          Complete
                        </button>
                      )}

                      {res.status !== 'cancelled' && res.status !== 'completed' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleStatusChange(res, 'cancelled')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#8C3F2B]/30 text-[#8C3F2B] hover:bg-[#8C3F2B] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel &amp; Free Slot</span>
                        </button>
                      )}

                      {res.status === 'confirmed' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleStatusChange(res, 'no_show')}
                          className="px-3 py-2 text-xs font-medium text-[#5E564A] hover:text-[#8C3F2B] transition-colors cursor-pointer disabled:opacity-50"
                        >
                          No Show
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Slot Availability & Blocking */}
      {tab === 'slots' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#1A1815]/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#1A1815]">
                {language === 'en' ? 'Daily Slot Control' : 'روزانہ سلاٹس کا کنٹرول'}
              </h3>
              <p className="text-xs text-[#5E564A] mt-1">
                {language === 'en'
                  ? 'Block specific slots for private gatherings or inspect real table/guest occupancy.'
                  : 'نجی تقریبات کے لیے کسی بھی وقت کو بند یا دوبارہ کھولیں۔'}
              </p>
            </div>
            <input
              type="date"
              value={slotDate}
              onChange={(e) => setSlotDate(e.target.value)}
              className="px-3.5 py-2.5 text-sm border border-[#1A1815]/20 bg-white focus:outline-none focus:border-[#C9A45E]"
            />
          </div>

          {slotsLoading ? (
            <div className="bg-white border border-[#1A1815]/10 p-8 flex items-center gap-3 text-sm text-[#5E564A]">
              <Loader2 className="w-4 h-4 animate-spin text-[#96702E]" />
              <span>Loading slots for {slotDate}...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {RESERVATION_TIME_SLOTS.map((time) => {
                const slot = slotMap[time];
                const blocked = Boolean(slot?.blocked);
                const tables = slot?.bookedTables ?? 0;
                const guests = slot?.bookedGuests ?? 0;
                const busy = busySlotTime === time;

                return (
                  <div
                    key={time}
                    className={`p-4 border flex items-center justify-between gap-3 ${
                      blocked
                        ? 'bg-[#8C3F2B]/5 border-[#8C3F2B]/25'
                        : 'bg-white border-[#1A1815]/10'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#1A1815]" dir="ltr">
                        {formatTimeSlotLabel(time)}
                      </p>
                      <p className="text-xs text-[#5E564A] tabular-nums mt-0.5">
                        {tables} {tables === 1 ? 'table' : 'tables'}
                        {settings?.maxTablesPerSlot ? ` / ${settings.maxTablesPerSlot}` : ''} ·{' '}
                        {guests} guests
                        {settings?.maxGuestsPerSlot ? ` / ${settings.maxGuestsPerSlot}` : ''}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleToggleBlock(time, !blocked)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                        blocked
                          ? 'border border-[#2D6A4F]/40 text-[#2D6A4F] hover:bg-[#2D6A4F] hover:text-white'
                          : 'border border-[#8C3F2B]/35 text-[#8C3F2B] hover:bg-[#8C3F2B] hover:text-white'
                      }`}
                    >
                      {busy ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : blocked ? (
                        <Unlock className="w-3 h-3" />
                      ) : (
                        <Ban className="w-3 h-3" />
                      )}
                      <span>{blocked ? 'Open' : 'Block'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Capacity & Delivery Fee Settings */}
      {tab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white border border-[#1A1815]/10 p-6 sm:p-8 max-w-2xl space-y-6"
        >
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#1A1815]">
              {language === 'en'
                ? 'Reservation Capacity & Delivery Fees'
                : 'گنجائش اور ڈیلیوری چارجز'}
            </h3>
            <p className="text-xs text-[#5E564A] mt-1 leading-relaxed">
              {language === 'en'
                ? 'Leave any field blank to keep it unconfigured (the website honestly shows "confirmed by staff / call" rather than guessing).'
                : 'خالی خانہ غیر متعین رہے گا اور صارف کو کال/تصدیق کا پیغام دکھائے گا۔'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1.5">
                Max Tables per Time Slot (1–100)
              </span>
              <input
                type="number"
                min={1}
                max={100}
                value={maxTablesInput}
                onChange={(e) => setMaxTablesInput(e.target.value)}
                placeholder="Unconfigured"
                className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E] tabular-nums"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1.5">
                Max Guests per Time Slot (1–500)
              </span>
              <input
                type="number"
                min={1}
                max={500}
                value={maxGuestsInput}
                onChange={(e) => setMaxGuestsInput(e.target.value)}
                placeholder="Unconfigured"
                className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E] tabular-nums"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1.5">
                Delivery Fee (PKR)
              </span>
              <input
                type="number"
                min={0}
                max={50000}
                value={deliveryFeeInput}
                onChange={(e) => setDeliveryFeeInput(e.target.value)}
                placeholder="Confirmed on call"
                className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E] tabular-nums"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1.5">
                Free Delivery Threshold (PKR)
              </span>
              <input
                type="number"
                min={0}
                max={1000000}
                value={freeThresholdInput}
                onChange={(e) => setFreeThresholdInput(e.target.value)}
                placeholder="None"
                className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E] tabular-nums"
              />
            </label>
          </div>

          <Button type="submit" variant="dark" disabled={savingSettings}>
            {savingSettings ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{savingSettings ? 'Saving...' : 'Save Settings'}</span>
          </Button>
        </form>
      )}
    </div>
  );
}
