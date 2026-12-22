import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import type {HydratedCartItem} from '../context/CartContext';
import {
  RESTAURANT_INFO,
  VERIFIED_DISHES,
  buildWhatsAppUrl,
  formatPkr,
  type VerifiedDish,
} from '../data/verifiedData';
import {OperationType, auth, db, handleFirestoreError} from '../firebase';

export type OrderType = 'delivery' | 'pickup';
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled';

export interface RestaurantDeliverySettings {
  deliveryFeePkr: number | null;
  freeDeliveryThresholdPkr: number | null;
}

export interface CheckoutFormInput {
  customerName: string;
  customerPhone: string;
  orderType: OrderType;
  deliveryAddress: string;
  city: string;
  instructions: string;
}

export interface CheckoutValidationErrors {
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  city?: string;
  instructions?: string;
  cart?: string;
}

export interface OrderReceipt {
  orderNumber: string;
  ownerUid: string;
  customerName: string;
  customerPhone: string;
  orderType: OrderType;
  deliveryAddress: string;
  city: string;
  instructions: string;
  paymentMethod: 'COD';
  itemCount: number;
  inquiryItemsCount: number;
  subtotalPkr: number;
  deliveryFeePkr: number;
  deliveryFeePending: boolean;
  totalPkr: number;
  status: OrderStatus;
  items: Array<{
    dishId: string;
    dishName: string;
    quantity: number;
    unitPricePkr: number;
    priceOnInquiry: boolean;
    lineTotalPkr: number;
  }>;
  createdAtIso: string;
}

export interface StoredOrderSummary {
  orderNumber: string;
  customerName: string;
  orderType: OrderType;
  totalPkr: number;
  deliveryFeePending: boolean;
  inquiryItemsCount: number;
  itemCount: number;
  status: OrderStatus;
  createdAtLabel: string;
}

const PHONE_REGEX = /^[0-9+\-\s]+$/;
const ID_SAFE_REGEX = /^[a-zA-Z0-9_-]+$/;

export function generateOrderNumber(): string {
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
  return `ORD-${y}${m}${d}-${rand}`;
}

export async function loadRestaurantDeliverySettings(): Promise<RestaurantDeliverySettings> {
  const path = 'settings/restaurant';
  try {
    const snap = await getDoc(doc(db, 'settings', 'restaurant'));
    if (!snap.exists()) {
      return {deliveryFeePkr: null, freeDeliveryThresholdPkr: null};
    }
    const data = snap.data();
    return {
      deliveryFeePkr:
        typeof data.deliveryFeePkr === 'number' && data.deliveryFeePkr >= 0
          ? data.deliveryFeePkr
          : null,
      freeDeliveryThresholdPkr:
        typeof data.freeDeliveryThresholdPkr === 'number' && data.freeDeliveryThresholdPkr >= 0
          ? data.freeDeliveryThresholdPkr
          : null,
    };
  } catch (error) {
    // Graceful fallback if rules block or offline during first boot
    console.warn('Could not read restaurant settings:', path, error);
    return {deliveryFeePkr: null, freeDeliveryThresholdPkr: null};
  }
}

export function computeOrderTotals(
  cartItems: HydratedCartItem[],
  orderType: OrderType,
  settings: RestaurantDeliverySettings,
  catalogDishes: VerifiedDish[] = VERIFIED_DISHES
) {
  let subtotalPkr = 0;
  let itemCount = 0;
  let inquiryItemsCount = 0;

  const normalizedItems = cartItems
    .map((entry) => {
      // Re-verify dish price against live catalog
      const catalogDish = catalogDishes.find((d) => d.id === entry.dish.id) || entry.dish;
      if (!catalogDish) return null;
      const qty = Math.max(1, Math.min(50, Math.floor(entry.quantity)));
      itemCount += qty;
      const isInquiry = catalogDish.pricePkr === null;
      const unitPrice = catalogDish.pricePkr ?? 0;
      const lineTotal = isInquiry ? 0 : unitPrice * qty;
      if (isInquiry) inquiryItemsCount += qty;
      subtotalPkr += lineTotal;

      return {
        dishId: catalogDish.id,
        dishName: catalogDish.name.en.slice(0, 140),
        quantity: qty,
        unitPricePkr: unitPrice,
        priceOnInquiry: isInquiry,
        lineTotalPkr: lineTotal,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  let deliveryFeePkr = 0;
  let deliveryFeePending = false;

  if (orderType === 'delivery') {
    if (settings.deliveryFeePkr === null) {
      deliveryFeePkr = 0;
      deliveryFeePending = true;
    } else if (
      settings.freeDeliveryThresholdPkr !== null &&
      subtotalPkr >= settings.freeDeliveryThresholdPkr
    ) {
      deliveryFeePkr = 0;
      deliveryFeePending = false;
    } else {
      deliveryFeePkr = settings.deliveryFeePkr;
      deliveryFeePending = false;
    }
  }

  return {
    normalizedItems,
    itemCount,
    inquiryItemsCount,
    subtotalPkr,
    deliveryFeePkr,
    deliveryFeePending,
    totalPkr: subtotalPkr + deliveryFeePkr,
  };
}

export function validateCheckoutForm(
  form: CheckoutFormInput,
  itemCount: number
): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};
  const name = form.customerName.trim();
  const phone = form.customerPhone.trim();
  const address = form.deliveryAddress.trim();
  const city = form.city.trim();
  const instructions = form.instructions.trim();

  if (itemCount < 1) {
    errors.cart = 'Your cart is empty. Add at least one item before checking out.';
  } else if (itemCount > 50) {
    errors.cart = 'Orders are limited to 50 total items per submission.';
  }

  if (name.length < 2 || name.length > 100) {
    errors.customerName = 'Please enter your full name (2–100 characters).';
  }

  const digitsOnly = phone.replace(/\D/g, '');
  if (
    !PHONE_REGEX.test(phone) ||
    phone.length < 10 ||
    phone.length > 20 ||
    digitsOnly.length < 10
  ) {
    errors.customerPhone = 'Enter a valid Pakistani phone number (e.g. 0300-1234567).';
  }

  if (form.orderType === 'delivery' && address.length < 8) {
    errors.deliveryAddress = 'Please enter your complete street address and landmark.';
  } else if (address.length > 350) {
    errors.deliveryAddress = 'Address must be 350 characters or fewer.';
  }

  if (city.length < 2 || city.length > 80) {
    errors.city = 'Please enter your city name.';
  }

  if (instructions.length > 500) {
    errors.instructions = 'Instructions must be 500 characters or fewer.';
  }

  return errors;
}

export async function submitOrderToFirestore(
  form: CheckoutFormInput,
  cartItems: HydratedCartItem[],
  settings: RestaurantDeliverySettings,
  catalogDishes: VerifiedDish[] = VERIFIED_DISHES
): Promise<OrderReceipt> {
  const totals = computeOrderTotals(cartItems, form.orderType, settings, catalogDishes);
  const errors = validateCheckoutForm(form, totals.itemCount);
  if (Object.keys(errors).length > 0) {
    const firstMsg = Object.values(errors)[0] || 'Please fix the highlighted fields.';
    throw new Error(firstMsg);
  }

  const orderNumber = generateOrderNumber();
  if (!ID_SAFE_REGEX.test(orderNumber)) {
    throw new Error('Generated invalid order ID.');
  }

  const ownerUid = auth.currentUser?.uid ?? 'guest';
  const orderPath = `orders/${orderNumber}`;
  const orderPayload = {
    orderNumber,
    ownerUid,
    customerName: form.customerName.trim().slice(0, 100),
    customerPhone: form.customerPhone.trim().slice(0, 20),
    orderType: form.orderType,
    deliveryAddress:
      form.orderType === 'pickup' ? '' : form.deliveryAddress.trim().slice(0, 350),
    city: form.city.trim().slice(0, 80),
    instructions: form.instructions.trim().slice(0, 500),
    paymentMethod: 'COD' as const,
    itemCount: totals.itemCount,
    inquiryItemsCount: totals.inquiryItemsCount,
    subtotalPkr: totals.subtotalPkr,
    deliveryFeePkr: totals.deliveryFeePkr,
    deliveryFeePending: totals.deliveryFeePending,
    totalPkr: totals.totalPkr,
    status: 'pending' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    const orderRef = doc(db, 'orders', orderNumber);
    batch.set(orderRef, orderPayload);

    totals.normalizedItems.forEach((item, idx) => {
      const itemId = `item_${String(idx + 1).padStart(2, '0')}`;
      const itemRef = doc(db, 'orders', orderNumber, 'items', itemId);
      batch.set(itemRef, {
        orderId: orderNumber,
        dishId: item.dishId,
        dishName: item.dishName,
        quantity: item.quantity,
        unitPricePkr: item.unitPricePkr,
        priceOnInquiry: item.priceOnInquiry,
        lineTotalPkr: item.lineTotalPkr,
      });
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, orderPath);
  }

  return {
    orderNumber,
    ownerUid,
    customerName: orderPayload.customerName,
    customerPhone: orderPayload.customerPhone,
    orderType: orderPayload.orderType,
    deliveryAddress: orderPayload.deliveryAddress,
    city: orderPayload.city,
    instructions: orderPayload.instructions,
    paymentMethod: 'COD',
    itemCount: orderPayload.itemCount,
    inquiryItemsCount: orderPayload.inquiryItemsCount,
    subtotalPkr: orderPayload.subtotalPkr,
    deliveryFeePkr: orderPayload.deliveryFeePkr,
    deliveryFeePending: orderPayload.deliveryFeePending,
    totalPkr: orderPayload.totalPkr,
    status: 'pending',
    items: totals.normalizedItems,
    createdAtIso: new Date().toISOString(),
  };
}

export function buildReceiptWhatsAppUrl(
  receipt: OrderReceipt,
  options?: {whatsappDigits?: string; pickupAddress?: string}
): string {
  const itemLines = receipt.items.map(
    (item, idx) =>
      `${idx + 1}. ${item.quantity}x ${item.dishName} — ${
        item.priceOnInquiry ? 'Price on inquiry' : formatPkr(item.lineTotalPkr)
      }`
  );
  const pickupAddr = options?.pickupAddress || RESTAURANT_INFO.shortAddress.en;
  const deliveryLine =
    receipt.orderType === 'pickup'
      ? `Order Type: Pickup (${pickupAddr})`
      : receipt.deliveryFeePending
        ? 'Delivery Fee: To be confirmed on call/WhatsApp'
        : `Delivery Fee: ${receipt.deliveryFeePkr === 0 ? 'Free' : formatPkr(receipt.deliveryFeePkr)}`;

  const message = [
    `Assalam-o-Alaikum Dawat-e-Khaas, I have submitted order ${receipt.orderNumber}:`,
    '',
    `Customer: ${receipt.customerName}`,
    `Phone: ${receipt.customerPhone}`,
    ...(receipt.orderType === 'delivery'
      ? [`Address: ${receipt.deliveryAddress}, ${receipt.city}`]
      : []),
    ...(receipt.instructions ? [`Instructions: ${receipt.instructions}`] : []),
    '',
    ...itemLines,
    '',
    `Subtotal: ${formatPkr(receipt.subtotalPkr)}`,
    deliveryLine,
    `Recorded Total (COD): ${formatPkr(receipt.totalPkr)}`,
    ...(receipt.inquiryItemsCount > 0
      ? [`Items Requiring Price Confirmation: ${receipt.inquiryItemsCount}`]
      : []),
  ].join('\n');

  return buildWhatsAppUrl(message, options?.whatsappDigits);
}

export function parseUserFacingError(error: unknown): {
  message: string;
  isQuotaExceeded: boolean;
  upgradeUrl?: string;
} {
  const raw = error instanceof Error ? error.message : String(error ?? '');
  let detail = raw;

  try {
    const parsed = JSON.parse(raw) as {error?: string};
    if (parsed && typeof parsed.error === 'string') {
      detail = parsed.error;
    }
  } catch {
    // Plain error message
  }

  const lower = detail.toLowerCase();
  if (lower.includes('quota exceeded')) {
    const isFreeDailyMetric = lower.includes('free daily');
    return {
      isQuotaExceeded: true,
      message:
        'Our daily database usage quota has been temporarily reached. Quotas reset daily at midnight Pacific. In the meantime, please place your order directly via WhatsApp or phone.',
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
        'Your order could not be saved due to a validation or permission check. Please verify all fields (name, phone number, and complete delivery address) and try again, or send via WhatsApp.',
    };
  }

  if (lower.includes('offline') || lower.includes('network') || lower.includes('unavailable')) {
    return {
      isQuotaExceeded: false,
      message:
        'We could not reach the ordering server right now. Please check your internet connection and try again.',
    };
  }

  return {
    isQuotaExceeded: false,
    message:
      detail && detail.length < 180
        ? detail
        : 'Unable to submit your order right now. Please try again or contact us on WhatsApp.',
  };
}

export async function fetchMyOrders(uid: string): Promise<StoredOrderSummary[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), where('ownerUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt as Timestamp | undefined;
      const ms = ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0;
      const dateStr =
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
        ms,
        summary: {
          orderNumber: String(data.orderNumber || d.id),
          customerName: String(data.customerName || ''),
          orderType: (data.orderType === 'pickup' ? 'pickup' : 'delivery') as OrderType,
          totalPkr: Number(data.totalPkr || 0),
          deliveryFeePending: Boolean(data.deliveryFeePending),
          inquiryItemsCount: Number(data.inquiryItemsCount || 0),
          itemCount: Number(data.itemCount || 0),
          status: (data.status as OrderStatus) || 'pending',
          createdAtLabel: dateStr,
        },
      };
    });
    rows.sort((a, b) => b.ms - a.ms);
    return rows.slice(0, 20).map((r) => r.summary);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
