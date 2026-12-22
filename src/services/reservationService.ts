import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {RESTAURANT_INFO, buildWhatsAppUrl} from '../data/verifiedData';
import {OperationType, auth, db, handleFirestoreError} from '../firebase';

export type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'seated'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export type SeatingPreference = 'any' | 'family' | 'main_hall' | 'quiet_corner';
export type OccasionType =
  | 'dining'
  | 'family_gathering'
  | 'birthday'
  | 'anniversary'
  | 'business';

export interface RestaurantConfigSettings {
  name: string;
  phoneDisplay: string;
  deliveryFeePkr: number | null;
  freeDeliveryThresholdPkr: number | null;
  maxTablesPerSlot: number | null;
  maxGuestsPerSlot: number | null;
}

export interface ReservationSlotDoc {
  slotKey: string;
  date: string;
  time: string;
  bookedTables: number;
  bookedGuests: number;
  blocked: boolean;
}

export interface ReservationFormInput {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  date: string;
  time: string;
  guests: number;
  seatingPreference: SeatingPreference;
  occasion: OccasionType;
  specialRequests: string;
}

export interface ReservationValidationErrors {
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  date?: string;
  time?: string;
  guests?: string;
  specialRequests?: string;
  slot?: string;
}

export interface ReservationRecord {
  reservationCode: string;
  ownerUid: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  date: string;
  time: string;
  slotKey: string;
  guests: number;
  seatingPreference: SeatingPreference;
  occasion: OccasionType;
  specialRequests: string;
  status: ReservationStatus;
  createdAtLabel: string;
  createdAtMs: number;
}

// All slots strictly within verified daily hours (9:00 AM – 1:00 AM)
export const RESERVATION_TIME_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '18:30',
  '19:00',
  '19:30',
  '20:00',
  '20:30',
  '21:00',
  '21:30',
  '22:00',
  '22:30',
  '23:00',
  '23:30',
] as const;

export const SEATING_LABELS: Record<SeatingPreference, {en: string; ur: string}> = {
  any: {en: 'No Preference', ur: 'کوئی ترجیح نہیں'},
  family: {en: 'Family Seating', ur: 'فیملی سیکشن'},
  main_hall: {en: 'Main Dining Hall', ur: 'مین ڈائننگ ہال'},
  quiet_corner: {en: 'Quiet Corner', ur: 'پرسکون گوشہ'},
};

export const OCCASION_LABELS: Record<OccasionType, {en: string; ur: string}> = {
  dining: {en: 'Regular Dining', ur: 'عام کھانا'},
  family_gathering: {en: 'Family Gathering', ur: 'خاندانی دعوت'},
  birthday: {en: 'Birthday', ur: 'سالگرہ'},
  anniversary: {en: 'Anniversary', ur: 'سالگرہ کی تقریب'},
  business: {en: 'Business Dinner', ur: 'کاروباری عشائیہ'},
};

export const RESERVATION_STATUS_LABELS: Record<
  ReservationStatus,
  {en: string; ur: string; colorClass: string}
> = {
  pending: {
    en: 'Pending Confirmation',
    ur: 'تصدیق کے انتظار میں',
    colorClass: 'text-[#96702E]',
  },
  confirmed: {
    en: 'Confirmed',
    ur: 'تصدیق شدہ',
    colorClass: 'text-[#2D6A4F]',
  },
  seated: {
    en: 'Seated',
    ur: 'تشریف فرما',
    colorClass: 'text-[#1D4E89]',
  },
  completed: {
    en: 'Completed',
    ur: 'مکمل',
    colorClass: 'text-[#5E564A]',
  },
  cancelled: {
    en: 'Cancelled',
    ur: 'منسوخ',
    colorClass: 'text-[#8C3F2B]',
  },
  no_show: {
    en: 'No Show',
    ur: 'غیر حاضر',
    colorClass: 'text-[#8C3F2B]',
  },
};

const PHONE_REGEX = /^[0-9+\-\s]+$/;
const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^\d{2}:\d{2}$/;

export function isActiveHoldingStatus(status: ReservationStatus): boolean {
  return status === 'pending' || status === 'confirmed' || status === 'seated' || status === 'completed';
}

export function getTodayLocalIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMaxReservationDateIso(daysAhead = 60): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysAhead);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function toSlotKey(date: string, time: string): string {
  return `${date}_${time.replace(':', '')}`;
}

export function formatTimeSlotLabel(time: string): string {
  if (!TIME_REGEX.test(time)) return time;
  const [hStr, mStr] = time.split(':');
  const h = Number(hStr);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${period}`;
}

export function formatDateFriendly(dateIso: string, language: 'en' | 'ur'): string {
  if (!DATE_REGEX.test(dateIso)) return dateIso;
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(language === 'en' ? 'en-PK' : 'ur-PK', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function isSlotInPast(dateIso: string, time: string): boolean {
  if (!DATE_REGEX.test(dateIso) || !TIME_REGEX.test(time)) return false;
  const [y, m, d] = dateIso.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const slotDate = new Date(y, m - 1, d, hh, mm, 0, 0);
  // Require at least 15 minutes lead time for same-day booking
  return slotDate.getTime() < Date.now() + 15 * 60 * 1000;
}

export function generateReservationCode(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < bytes.length; i += 1) {
    rand += chars[bytes[i] % chars.length];
  }
  return `RES-${y}${m}${d}-${rand}`;
}

export function isSlotFull(
  slot: ReservationSlotDoc | undefined,
  guestsRequested: number,
  settings: RestaurantConfigSettings
): boolean {
  if (!slot) return false;
  if (slot.blocked) return true;
  if (settings.maxTablesPerSlot !== null && slot.bookedTables + 1 > settings.maxTablesPerSlot) {
    return true;
  }
  if (
    settings.maxGuestsPerSlot !== null &&
    slot.bookedGuests + guestsRequested > settings.maxGuestsPerSlot
  ) {
    return true;
  }
  return false;
}

export async function loadRestaurantConfigSettings(): Promise<RestaurantConfigSettings> {
  const fallback: RestaurantConfigSettings = {
    name: RESTAURANT_INFO.name,
    phoneDisplay: RESTAURANT_INFO.phoneDisplay,
    deliveryFeePkr: null,
    freeDeliveryThresholdPkr: null,
    maxTablesPerSlot: null,
    maxGuestsPerSlot: null,
  };
  try {
    const snap = await getDoc(doc(db, 'settings', 'restaurant'));
    if (!snap.exists()) return fallback;
    const data = snap.data();
    return {
      name: typeof data.name === 'string' && data.name ? data.name : fallback.name,
      phoneDisplay:
        typeof data.phoneDisplay === 'string' && data.phoneDisplay
          ? data.phoneDisplay
          : fallback.phoneDisplay,
      deliveryFeePkr:
        typeof data.deliveryFeePkr === 'number' && data.deliveryFeePkr >= 0
          ? data.deliveryFeePkr
          : null,
      freeDeliveryThresholdPkr:
        typeof data.freeDeliveryThresholdPkr === 'number' && data.freeDeliveryThresholdPkr >= 0
          ? data.freeDeliveryThresholdPkr
          : null,
      maxTablesPerSlot:
        typeof data.maxTablesPerSlot === 'number' && data.maxTablesPerSlot >= 1
          ? data.maxTablesPerSlot
          : null,
      maxGuestsPerSlot:
        typeof data.maxGuestsPerSlot === 'number' && data.maxGuestsPerSlot >= 1
          ? data.maxGuestsPerSlot
          : null,
    };
  } catch (error) {
    console.warn('Could not load restaurant settings:', error);
    return fallback;
  }
}

export async function saveRestaurantConfigSettings(
  next: Partial<
    Pick<
      RestaurantConfigSettings,
      'deliveryFeePkr' | 'freeDeliveryThresholdPkr' | 'maxTablesPerSlot' | 'maxGuestsPerSlot'
    >
  >
): Promise<RestaurantConfigSettings> {
  const path = 'settings/restaurant';
  try {
    const snap = await getDoc(doc(db, 'settings', 'restaurant'));
    const raw = snap.exists() ? snap.data() : {};
    const existing = await loadRestaurantConfigSettings();
    const merged: RestaurantConfigSettings = {
      ...existing,
      ...next,
    };

    const allowedStringKeys = [
      'whatsappDigits',
      'email',
      'addressEn',
      'addressUr',
      'hoursEn',
      'hoursUr',
      'taglineEn',
      'taglineUr',
    ] as const;

    const payload: Record<string, unknown> = {
      name: merged.name.slice(0, 100),
      phoneDisplay: merged.phoneDisplay.slice(0, 30),
      updatedAt: serverTimestamp(),
    };
    for (const key of allowedStringKeys) {
      if (typeof raw[key] === 'string') {
        payload[key] = raw[key];
      }
    }
    if (merged.deliveryFeePkr !== null) payload.deliveryFeePkr = merged.deliveryFeePkr;
    if (merged.freeDeliveryThresholdPkr !== null) {
      payload.freeDeliveryThresholdPkr = merged.freeDeliveryThresholdPkr;
    }
    if (merged.maxTablesPerSlot !== null) payload.maxTablesPerSlot = merged.maxTablesPerSlot;
    if (merged.maxGuestsPerSlot !== null) payload.maxGuestsPerSlot = merged.maxGuestsPerSlot;

    await setDoc(doc(db, 'settings', 'restaurant'), payload);
    return merged;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchSlotsForDate(
  dateIso: string
): Promise<Record<string, ReservationSlotDoc>> {
  if (!DATE_REGEX.test(dateIso)) return {};
  const path = 'reservationSlots';
  try {
    const q = query(collection(db, path), where('date', '==', dateIso), limit(40));
    const snap = await getDocs(q);
    const map: Record<string, ReservationSlotDoc> = {};
    snap.docs.forEach((d) => {
      const data = d.data();
      const time = String(data.time || '');
      if (!time) return;
      map[time] = {
        slotKey: d.id,
        date: String(data.date || dateIso),
        time,
        bookedTables: Number(data.bookedTables || 0),
        bookedGuests: Number(data.bookedGuests || 0),
        blocked: Boolean(data.blocked),
      };
    });
    return map;
  } catch (error) {
    console.warn('Could not load reservation slots:', error);
    return {};
  }
}

export function validateReservationForm(
  form: ReservationFormInput,
  slot: ReservationSlotDoc | undefined,
  settings: RestaurantConfigSettings,
  existingMyBookings: ReservationRecord[]
): ReservationValidationErrors {
  const errors: ReservationValidationErrors = {};
  const name = form.customerName.trim();
  const phone = form.customerPhone.trim();
  const email = form.customerEmail.trim();
  const requests = form.specialRequests.trim();

  if (name.length < 2 || name.length > 100) {
    errors.customerName = 'Please enter your full name (2–100 characters).';
  }

  const digits = phone.replace(/\D/g, '');
  if (!PHONE_REGEX.test(phone) || phone.length < 10 || phone.length > 20 || digits.length < 10) {
    errors.customerPhone = 'Enter a valid Pakistani phone number (e.g. 0300-1234567).';
  }

  if (email.length > 0 && (!EMAIL_REGEX.test(email) || email.length > 160)) {
    errors.customerEmail = 'Please enter a valid email address or leave it blank.';
  }

  const today = getTodayLocalIso();
  const maxDate = getMaxReservationDateIso(60);
  if (!DATE_REGEX.test(form.date)) {
    errors.date = 'Please select a reservation date.';
  } else if (form.date < today) {
    errors.date = 'Cannot reserve a table for a past date.';
  } else if (form.date > maxDate) {
    errors.date = 'Online reservations are available up to 60 days ahead.';
  }

  if (
    !TIME_REGEX.test(form.time) ||
    !RESERVATION_TIME_SLOTS.includes(form.time as (typeof RESERVATION_TIME_SLOTS)[number])
  ) {
    errors.time = 'Please select an available time slot (9:00 AM – 11:30 PM).';
  } else if (DATE_REGEX.test(form.date) && isSlotInPast(form.date, form.time)) {
    errors.time = 'Please pick a future time slot (at least 15 minutes from now).';
  }

  if (!Number.isInteger(form.guests) || form.guests < 1 || form.guests > 20) {
    errors.guests = 'Online booking supports 1–20 guests. For larger events, call or WhatsApp us.';
  }

  if (requests.length > 500) {
    errors.specialRequests = 'Special requests must be 500 characters or fewer.';
  }

  if (!errors.date && !errors.time) {
    if (slot?.blocked) {
      errors.slot = 'This time slot is currently unavailable for online booking. Please choose another time.';
    } else if (settings.maxTablesPerSlot !== null && (slot?.bookedTables ?? 0) + 1 > settings.maxTablesPerSlot) {
      errors.slot = 'This time slot is fully booked. Please select a different time.';
    } else if (
      settings.maxGuestsPerSlot !== null &&
      (slot?.bookedGuests ?? 0) + form.guests > settings.maxGuestsPerSlot
    ) {
      errors.slot = 'Not enough seating capacity remains for your party size at this time slot.';
    } else {
      const hasDuplicate = existingMyBookings.some(
        (b) =>
          b.date === form.date &&
          b.time === form.time &&
          (b.status === 'pending' || b.status === 'confirmed')
      );
      if (hasDuplicate) {
        errors.slot = 'You already have an active reservation for this exact date and time.';
      }
    }
  }

  return errors;
}

function mapReservationDoc(id: string, data: Record<string, unknown>): ReservationRecord {
  const ts = data.createdAt as Timestamp | undefined;
  const createdAtMs = ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0;
  const createdAtLabel =
    ts && typeof ts.toDate === 'function'
      ? ts.toDate().toLocaleString('en-PK', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'Just now';

  return {
    reservationCode: String(data.reservationCode || id),
    ownerUid: String(data.ownerUid || 'guest'),
    customerName: String(data.customerName || ''),
    customerPhone: String(data.customerPhone || ''),
    customerEmail: String(data.customerEmail || ''),
    date: String(data.date || ''),
    time: String(data.time || ''),
    slotKey: String(data.slotKey || ''),
    guests: Number(data.guests || 1),
    seatingPreference: (data.seatingPreference as SeatingPreference) || 'any',
    occasion: (data.occasion as OccasionType) || 'dining',
    specialRequests: String(data.specialRequests || ''),
    status: (data.status as ReservationStatus) || 'pending',
    createdAtLabel,
    createdAtMs,
  };
}

export async function submitReservationTransaction(
  form: ReservationFormInput
): Promise<ReservationRecord> {
  const reservationCode = generateReservationCode();
  const slotKey = toSlotKey(form.date, form.time);
  const ownerUid = auth.currentUser?.uid ?? 'guest';
  const guests = Math.max(1, Math.min(20, Math.floor(form.guests)));
  const resPath = `reservations/${reservationCode}`;

  try {
    await runTransaction(db, async (tx) => {
      const settingsSnap = await tx.get(doc(db, 'settings', 'restaurant'));
      const settingsData = settingsSnap.exists() ? settingsSnap.data() : {};
      const maxTables =
        typeof settingsData.maxTablesPerSlot === 'number' && settingsData.maxTablesPerSlot >= 1
          ? settingsData.maxTablesPerSlot
          : null;
      const maxGuests =
        typeof settingsData.maxGuestsPerSlot === 'number' && settingsData.maxGuestsPerSlot >= 1
          ? settingsData.maxGuestsPerSlot
          : null;

      const slotRef = doc(db, 'reservationSlots', slotKey);
      const slotSnap = await tx.get(slotRef);

      if (slotSnap.exists()) {
        const sData = slotSnap.data();
        if (sData.blocked) {
          throw new Error('SLOT_BLOCKED');
        }
        const curTables = Number(sData.bookedTables || 0);
        const curGuests = Number(sData.bookedGuests || 0);
        if (maxTables !== null && curTables + 1 > maxTables) {
          throw new Error('SLOT_FULL_TABLES');
        }
        if (maxGuests !== null && curGuests + guests > maxGuests) {
          throw new Error('SLOT_FULL_GUESTS');
        }
        tx.update(slotRef, {
          date: form.date,
          time: form.time,
          bookedTables: curTables + 1,
          bookedGuests: curGuests + guests,
          blocked: false,
          updatedAt: serverTimestamp(),
        });
      } else {
        if (maxTables !== null && 1 > maxTables) {
          throw new Error('SLOT_FULL_TABLES');
        }
        if (maxGuests !== null && guests > maxGuests) {
          throw new Error('SLOT_FULL_GUESTS');
        }
        tx.set(slotRef, {
          date: form.date,
          time: form.time,
          bookedTables: 1,
          bookedGuests: guests,
          blocked: false,
          updatedAt: serverTimestamp(),
        });
      }

      const resRef = doc(db, 'reservations', reservationCode);
      tx.set(resRef, {
        reservationCode,
        ownerUid,
        customerName: form.customerName.trim().slice(0, 100),
        customerPhone: form.customerPhone.trim().slice(0, 20),
        customerEmail: form.customerEmail.trim().slice(0, 160),
        date: form.date,
        time: form.time,
        slotKey,
        guests,
        seatingPreference: form.seatingPreference,
        occasion: form.occasion,
        specialRequests: form.specialRequests.trim().slice(0, 500),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === 'SLOT_BLOCKED' ||
        error.message === 'SLOT_FULL_TABLES' ||
        error.message === 'SLOT_FULL_GUESTS')
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, resPath);
  }

  return {
    reservationCode,
    ownerUid,
    customerName: form.customerName.trim().slice(0, 100),
    customerPhone: form.customerPhone.trim().slice(0, 20),
    customerEmail: form.customerEmail.trim().slice(0, 160),
    date: form.date,
    time: form.time,
    slotKey,
    guests,
    seatingPreference: form.seatingPreference,
    occasion: form.occasion,
    specialRequests: form.specialRequests.trim().slice(0, 500),
    status: 'pending',
    createdAtLabel: 'Just now',
    createdAtMs: Date.now(),
  };
}

export async function fetchMyReservations(uid: string): Promise<ReservationRecord[]> {
  const path = 'reservations';
  try {
    const q = query(collection(db, path), where('ownerUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => mapReservationDoc(d.id, d.data()));
    items.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return items.slice(0, 25);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function cancelMyReservation(reservationCode: string): Promise<void> {
  const path = `reservations/${reservationCode}`;
  try {
    await updateDoc(doc(db, 'reservations', reservationCode), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllReservationsAdmin(maxCount = 100): Promise<ReservationRecord[]> {
  const path = 'reservations';
  try {
    const q = query(collection(db, path), limit(maxCount));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => mapReservationDoc(d.id, d.data()));
    // Sort by reservation date & time ascending for upcoming management, then newest
    items.sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      if (a.time !== b.time) return a.time.localeCompare(b.time);
      return b.createdAtMs - a.createdAtMs;
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateReservationStatusAdmin(
  reservation: ReservationRecord,
  nextStatus: ReservationStatus
): Promise<void> {
  const resPath = `reservations/${reservation.reservationCode}`;
  try {
    await runTransaction(db, async (tx) => {
      const resRef = doc(db, 'reservations', reservation.reservationCode);
      const resSnap = await tx.get(resRef);
      if (!resSnap.exists()) {
        throw new Error('Reservation not found.');
      }
      const curStatus = String(resSnap.data().status || 'pending') as ReservationStatus;
      if (curStatus === nextStatus) return;

      const slotKey = String(resSnap.data().slotKey || reservation.slotKey);
      const guests = Number(resSnap.data().guests || reservation.guests);
      const slotRef = doc(db, 'reservationSlots', slotKey);
      const slotSnap = await tx.get(slotRef);

      const wasHolding = isActiveHoldingStatus(curStatus);
      const willHold = isActiveHoldingStatus(nextStatus);

      if (slotSnap.exists() && wasHolding !== willHold) {
        const sData = slotSnap.data();
        const curTables = Number(sData.bookedTables || 0);
        const curGuests = Number(sData.bookedGuests || 0);
        const delta = willHold ? 1 : -1;
        tx.update(slotRef, {
          date: String(sData.date || reservation.date),
          time: String(sData.time || reservation.time),
          bookedTables: Math.max(0, Math.min(100, curTables + delta)),
          bookedGuests: Math.max(0, Math.min(500, curGuests + delta * guests)),
          blocked: Boolean(sData.blocked),
          updatedAt: serverTimestamp(),
        });
      }

      tx.update(resRef, {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, resPath);
  }
}

export async function toggleSlotBlockedAdmin(
  date: string,
  time: string,
  blocked: boolean
): Promise<void> {
  const slotKey = toSlotKey(date, time);
  const path = `reservationSlots/${slotKey}`;
  try {
    await runTransaction(db, async (tx) => {
      const slotRef = doc(db, 'reservationSlots', slotKey);
      const snap = await tx.get(slotRef);
      if (snap.exists()) {
        const sData = snap.data();
        tx.update(slotRef, {
          date,
          time,
          bookedTables: Number(sData.bookedTables || 0),
          bookedGuests: Number(sData.bookedGuests || 0),
          blocked,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.set(slotRef, {
          date,
          time,
          bookedTables: 0,
          bookedGuests: 0,
          blocked,
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function buildReservationWhatsAppUrl(
  rec: ReservationRecord,
  whatsappDigits?: string
): string {
  const message = [
    `Assalam-o-Alaikum Dawat-e-Khaas, I have submitted a table reservation (${rec.reservationCode}):`,
    '',
    `Name: ${rec.customerName}`,
    `Phone: ${rec.customerPhone}`,
    `Date: ${formatDateFriendly(rec.date, 'en')} (${rec.date})`,
    `Time: ${formatTimeSlotLabel(rec.time)}`,
    `Guests: ${rec.guests}`,
    `Seating: ${SEATING_LABELS[rec.seatingPreference].en}`,
    `Occasion: ${OCCASION_LABELS[rec.occasion].en}`,
    ...(rec.specialRequests ? [`Requests: ${rec.specialRequests}`] : []),
  ].join('\n');

  return buildWhatsAppUrl(message, whatsappDigits);
}

export function parseReservationError(error: unknown): {
  message: string;
  isQuotaExceeded: boolean;
  upgradeUrl?: string;
} {
  const raw = error instanceof Error ? error.message : String(error ?? '');
  if (raw === 'SLOT_BLOCKED') {
    return {
      isQuotaExceeded: false,
      message: 'This time slot was just blocked or made unavailable. Please choose another slot.',
    };
  }
  if (raw === 'SLOT_FULL_TABLES') {
    return {
      isQuotaExceeded: false,
      message: 'This time slot just reached its maximum table capacity. Please pick another time.',
    };
  }
  if (raw === 'SLOT_FULL_GUESTS') {
    return {
      isQuotaExceeded: false,
      message: 'Not enough seating capacity remains for your party size at this time slot.',
    };
  }

  let detail = raw;
  try {
    const parsed = JSON.parse(raw) as {error?: string};
    if (parsed && typeof parsed.error === 'string') {
      detail = parsed.error;
    }
  } catch {
    // Plain error
  }

  const lower = detail.toLowerCase();
  if (lower.includes('quota exceeded')) {
    const isFreeDailyMetric = lower.includes('free daily');
    return {
      isQuotaExceeded: true,
      message:
        'Our daily database usage quota has been temporarily reached. Quotas reset daily at midnight Pacific. Please call or WhatsApp us to reserve directly.',
      ...(isFreeDailyMetric
        ? {
            upgradeUrl:
              'https://console.firebase.google.com/project/second-experience-1c43l/firestore/databases/ai-studio-dawatekhaas-6a364755-0607-4fdc-94df-e33bfe996f20/data?openUpgradeDialog=true',
          }
        : {}),
    };
  }

  if (lower.includes('permission') || lower.includes('insufficient')) {
    return {
      isQuotaExceeded: false,
      message:
        'This reservation could not be saved (the slot may be full/blocked or a field failed validation). Please review your details or try another time slot.',
    };
  }

  return {
    isQuotaExceeded: false,
    message:
      detail && detail.length < 180
        ? detail
        : 'Unable to submit your reservation right now. Please try again or contact us on WhatsApp.',
  };
}
