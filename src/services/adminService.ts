import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  RESTAURANT_INFO,
  VERIFIED_DISHES,
  type DishTag,
  type VerifiedDish,
} from '../data/verifiedData';
import {OperationType, auth, db, handleFirestoreError} from '../firebase';
import type {OrderStatus, OrderType} from './orderService';

export interface RestaurantInfoSettings {
  name: string;
  phoneDisplay: string;
  whatsappDigits: string;
  email: string;
  addressEn: string;
  addressUr: string;
  hoursEn: string;
  hoursUr: string;
  taglineEn: string;
  taglineUr: string;
  deliveryFeePkr: number | null;
  freeDeliveryThresholdPkr: number | null;
  maxTablesPerSlot: number | null;
  maxGuestsPerSlot: number | null;
}

export interface MenuItemRecord {
  id: string;
  slug: string;
  nameEn: string;
  nameUr: string;
  categoryId: string;
  descriptionEn: string;
  descriptionUr: string;
  priceOnInquiry: boolean;
  pricePkr: number;
  originalPricePkr: number | null;
  imageUrl: string;
  servesEn: string;
  servesUr: string;
  tags: DishTag[];
  available: boolean;
  archived: boolean;
}

export interface OfferRecord {
  id: string;
  titleEn: string;
  titleUr: string;
  descriptionEn: string;
  descriptionUr: string;
  discountLabel: string;
  pricePkr: number | null;
  originalPricePkr: number | null;
  validUntil: string;
  imageUrl: string;
  linkedDishSlug: string;
  active: boolean;
}

export type ReviewStatus = 'pending' | 'approved' | 'rejected';
export type ReviewVisitType = 'dine_in' | 'delivery' | 'pickup';

export interface ReviewRecord {
  id: string;
  ownerUid: string;
  authorName: string;
  rating: number;
  comment: string;
  visitType: ReviewVisitType;
  status: ReviewStatus;
  createdAtLabel: string;
  createdAtMs: number;
}

export interface AdminOrderRecord {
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
  createdAtLabel: string;
  createdAtMs: number;
}

export interface AdminOrderItemRecord {
  id: string;
  dishId: string;
  dishName: string;
  quantity: number;
  unitPricePkr: number;
  priceOnInquiry: boolean;
  lineTotalPkr: number;
}

const VALID_TAGS: DishTag[] = [
  'deal',
  'popular',
  'bestseller',
  'spicy',
  'chef_pick',
  'vegetarian',
  'drink',
  'dessert',
];

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.length > 600) return false;
  return /^https:\/\/.+/i.test(trimmed) || /^\/src\/assets\/.+/.test(trimmed);
}

export function slugifyId(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return cleaned || `item-${Date.now()}`;
}

export function getDefaultSettings(): RestaurantInfoSettings {
  return {
    name: RESTAURANT_INFO.name,
    phoneDisplay: RESTAURANT_INFO.phoneDisplay,
    whatsappDigits: RESTAURANT_INFO.whatsappDigits,
    email: RESTAURANT_INFO.email ?? '',
    addressEn: RESTAURANT_INFO.address.en,
    addressUr: RESTAURANT_INFO.address.ur,
    hoursEn: RESTAURANT_INFO.hours.en,
    hoursUr: RESTAURANT_INFO.hours.ur,
    taglineEn: RESTAURANT_INFO.tagline.en,
    taglineUr: RESTAURANT_INFO.tagline.ur,
    deliveryFeePkr: null,
    freeDeliveryThresholdPkr: null,
    maxTablesPerSlot: null,
    maxGuestsPerSlot: null,
  };
}

export async function fetchFullSettings(): Promise<RestaurantInfoSettings> {
  const fallback = getDefaultSettings();
  try {
    const snap = await getDoc(doc(db, 'settings', 'restaurant'));
    if (!snap.exists()) return fallback;
    const d = snap.data();
    return {
      name: typeof d.name === 'string' && d.name ? d.name : fallback.name,
      phoneDisplay:
        typeof d.phoneDisplay === 'string' && d.phoneDisplay
          ? d.phoneDisplay
          : fallback.phoneDisplay,
      whatsappDigits:
        typeof d.whatsappDigits === 'string' && /^[0-9]{7,20}$/.test(d.whatsappDigits)
          ? d.whatsappDigits
          : fallback.whatsappDigits,
      email: typeof d.email === 'string' ? d.email : '',
      addressEn: typeof d.addressEn === 'string' && d.addressEn ? d.addressEn : fallback.addressEn,
      addressUr: typeof d.addressUr === 'string' && d.addressUr ? d.addressUr : fallback.addressUr,
      hoursEn: typeof d.hoursEn === 'string' && d.hoursEn ? d.hoursEn : fallback.hoursEn,
      hoursUr: typeof d.hoursUr === 'string' && d.hoursUr ? d.hoursUr : fallback.hoursUr,
      taglineEn: typeof d.taglineEn === 'string' && d.taglineEn ? d.taglineEn : fallback.taglineEn,
      taglineUr: typeof d.taglineUr === 'string' && d.taglineUr ? d.taglineUr : fallback.taglineUr,
      deliveryFeePkr:
        typeof d.deliveryFeePkr === 'number' && d.deliveryFeePkr >= 0 ? d.deliveryFeePkr : null,
      freeDeliveryThresholdPkr:
        typeof d.freeDeliveryThresholdPkr === 'number' && d.freeDeliveryThresholdPkr >= 0
          ? d.freeDeliveryThresholdPkr
          : null,
      maxTablesPerSlot:
        typeof d.maxTablesPerSlot === 'number' && d.maxTablesPerSlot >= 1
          ? d.maxTablesPerSlot
          : null,
      maxGuestsPerSlot:
        typeof d.maxGuestsPerSlot === 'number' && d.maxGuestsPerSlot >= 1
          ? d.maxGuestsPerSlot
          : null,
    };
  } catch (err) {
    console.warn('Could not load restaurant settings:', err);
    return fallback;
  }
}

export async function saveFullSettings(
  next: RestaurantInfoSettings
): Promise<RestaurantInfoSettings> {
  const path = 'settings/restaurant';
  const email = next.email.trim().slice(0, 160);
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    throw new Error('Please enter a valid email address or leave it blank.');
  }
  const wa = next.whatsappDigits.replace(/\D/g, '').slice(0, 20);
  if (wa.length < 7) {
    throw new Error('WhatsApp digits must include country code (e.g. 923354733377).');
  }
  const name = next.name.trim().slice(0, 100);
  const phoneDisplay = next.phoneDisplay.trim().slice(0, 30);
  if (!name || phoneDisplay.length < 7) {
    throw new Error('Restaurant name and phone display number are required.');
  }

  const payload: Record<string, unknown> = {
    name,
    phoneDisplay,
    whatsappDigits: wa,
    email,
    addressEn: next.addressEn.trim().slice(0, 300),
    addressUr: next.addressUr.trim().slice(0, 300),
    hoursEn: next.hoursEn.trim().slice(0, 120),
    hoursUr: next.hoursUr.trim().slice(0, 120),
    taglineEn: next.taglineEn.trim().slice(0, 140),
    taglineUr: next.taglineUr.trim().slice(0, 140),
    updatedAt: serverTimestamp(),
  };

  if (next.deliveryFeePkr !== null) payload.deliveryFeePkr = Math.round(next.deliveryFeePkr);
  if (next.freeDeliveryThresholdPkr !== null) {
    payload.freeDeliveryThresholdPkr = Math.round(next.freeDeliveryThresholdPkr);
  }
  if (next.maxTablesPerSlot !== null) payload.maxTablesPerSlot = Math.round(next.maxTablesPerSlot);
  if (next.maxGuestsPerSlot !== null) payload.maxGuestsPerSlot = Math.round(next.maxGuestsPerSlot);

  try {
    await setDoc(doc(db, 'settings', 'restaurant'), payload);
    return {
      ...next,
      name,
      phoneDisplay,
      whatsappDigits: wa,
      email,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// ---- MENU ITEMS ----
export function mapMenuItemToDish(rec: MenuItemRecord): VerifiedDish {
  return {
    id: rec.id,
    slug: rec.slug,
    name: {en: rec.nameEn, ur: rec.nameUr || rec.nameEn},
    categoryId: rec.categoryId,
    description: {en: rec.descriptionEn, ur: rec.descriptionUr || rec.descriptionEn},
    serves:
      rec.servesEn || rec.servesUr
        ? {en: rec.servesEn || rec.servesUr, ur: rec.servesUr || rec.servesEn}
        : undefined,
    pricePkr: rec.priceOnInquiry ? null : rec.pricePkr,
    originalPricePkr: rec.originalPricePkr ?? null,
    imageUrl: rec.imageUrl || undefined,
    imageAlt: {en: rec.nameEn, ur: rec.nameUr || rec.nameEn},
    tags: rec.tags.filter((t): t is DishTag => VALID_TAGS.includes(t)),
    verifiedPriceSource: !rec.priceOnInquiry,
  };
}

export async function fetchFirestoreMenuItems(): Promise<MenuItemRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'menuItems'), limit(200)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        slug: String(data.slug || d.id),
        nameEn: String(data.nameEn || ''),
        nameUr: String(data.nameUr || ''),
        categoryId: String(data.categoryId || 'appetizers'),
        descriptionEn: String(data.descriptionEn || ''),
        descriptionUr: String(data.descriptionUr || ''),
        priceOnInquiry: Boolean(data.priceOnInquiry),
        pricePkr: Number(data.pricePkr || 0),
        originalPricePkr:
          typeof data.originalPricePkr === 'number' ? data.originalPricePkr : null,
        imageUrl: String(data.imageUrl || ''),
        servesEn: String(data.servesEn || ''),
        servesUr: String(data.servesUr || ''),
        tags: Array.isArray(data.tags)
          ? data.tags.filter((t): t is DishTag => typeof t === 'string' && VALID_TAGS.includes(t as DishTag))
          : [],
        available: data.available !== false,
        archived: Boolean(data.archived),
      };
    });
  } catch (err) {
    console.warn('Could not load dynamic menu items:', err);
    return [];
  }
}

export async function saveMenuItem(item: MenuItemRecord): Promise<MenuItemRecord> {
  const safeId = slugifyId(item.id || item.nameEn);
  const safeSlug = slugifyId(item.slug || safeId);
  const img = item.imageUrl.trim();
  if (!isSafeImageUrl(img)) {
    throw new Error('Image URL must start with https:// or /src/assets/.');
  }
  if (!item.nameEn.trim()) {
    throw new Error('English dish name is required.');
  }

  const pricePkr = item.priceOnInquiry ? 0 : Math.max(0, Math.min(500000, Math.round(item.pricePkr)));
  const payload: Record<string, unknown> = {
    id: safeId,
    slug: safeSlug,
    nameEn: item.nameEn.trim().slice(0, 140),
    nameUr: item.nameUr.trim().slice(0, 140),
    categoryId: slugifyId(item.categoryId).slice(0, 60),
    descriptionEn: item.descriptionEn.trim().slice(0, 800),
    descriptionUr: item.descriptionUr.trim().slice(0, 800),
    priceOnInquiry: Boolean(item.priceOnInquiry),
    pricePkr,
    imageUrl: img.slice(0, 600),
    servesEn: item.servesEn.trim().slice(0, 80),
    servesUr: item.servesUr.trim().slice(0, 80),
    tags: item.tags.slice(0, 8),
    available: Boolean(item.available),
    archived: Boolean(item.archived),
    updatedAt: serverTimestamp(),
  };

  if (item.originalPricePkr !== null && item.originalPricePkr > 0) {
    payload.originalPricePkr = Math.min(500000, Math.round(item.originalPricePkr));
  }

  const path = `menuItems/${safeId}`;
  try {
    await setDoc(doc(db, 'menuItems', safeId), payload);
    return {
      ...item,
      id: safeId,
      slug: safeSlug,
      pricePkr,
      imageUrl: img.slice(0, 600),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteMenuItem(id: string): Promise<void> {
  const isBaseVerified = VERIFIED_DISHES.some((d) => d.id === id);
  const path = `menuItems/${id}`;
  try {
    if (isBaseVerified) {
      const base = VERIFIED_DISHES.find((d) => d.id === id)!;
      await saveMenuItem({
        id: base.id,
        slug: base.slug,
        nameEn: base.name.en,
        nameUr: base.name.ur,
        categoryId: base.categoryId,
        descriptionEn: base.description.en,
        descriptionUr: base.description.ur,
        priceOnInquiry: base.pricePkr === null,
        pricePkr: base.pricePkr ?? 0,
        originalPricePkr: base.originalPricePkr ?? null,
        imageUrl: base.imageUrl ?? '',
        servesEn: base.serves?.en ?? '',
        servesUr: base.serves?.ur ?? '',
        tags: base.tags,
        available: false,
        archived: true,
      });
    } else {
      await deleteDoc(doc(db, 'menuItems', id));
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function importVerifiedCatalogToFirestore(): Promise<number> {
  const batch = writeBatch(db);
  for (const dish of VERIFIED_DISHES) {
    const payload: Record<string, unknown> = {
      id: dish.id,
      slug: dish.slug,
      nameEn: dish.name.en.slice(0, 140),
      nameUr: dish.name.ur.slice(0, 140),
      categoryId: dish.categoryId,
      descriptionEn: dish.description.en.slice(0, 800),
      descriptionUr: dish.description.ur.slice(0, 800),
      priceOnInquiry: dish.pricePkr === null,
      pricePkr: dish.pricePkr ?? 0,
      imageUrl: (dish.imageUrl ?? '').slice(0, 600),
      servesEn: (dish.serves?.en ?? '').slice(0, 80),
      servesUr: (dish.serves?.ur ?? '').slice(0, 80),
      tags: dish.tags.slice(0, 8),
      available: true,
      archived: false,
      updatedAt: serverTimestamp(),
    };
    if (dish.originalPricePkr && dish.originalPricePkr > 0) {
      payload.originalPricePkr = dish.originalPricePkr;
    }
    batch.set(doc(db, 'menuItems', dish.id), payload);
  }
  try {
    await batch.commit();
    return VERIFIED_DISHES.length;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'menuItems');
  }
}

// ---- OFFERS ----
export async function fetchOffers(): Promise<OfferRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'offers'), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        titleEn: String(data.titleEn || ''),
        titleUr: String(data.titleUr || ''),
        descriptionEn: String(data.descriptionEn || ''),
        descriptionUr: String(data.descriptionUr || ''),
        discountLabel: String(data.discountLabel || ''),
        pricePkr: typeof data.pricePkr === 'number' ? data.pricePkr : null,
        originalPricePkr:
          typeof data.originalPricePkr === 'number' ? data.originalPricePkr : null,
        validUntil: String(data.validUntil || ''),
        imageUrl: String(data.imageUrl || ''),
        linkedDishSlug: String(data.linkedDishSlug || ''),
        active: Boolean(data.active),
      };
    });
  } catch (err) {
    console.warn('Could not load offers:', err);
    return [];
  }
}

export async function saveOffer(offer: OfferRecord): Promise<OfferRecord> {
  const safeId = slugifyId(offer.id || offer.titleEn);
  const img = offer.imageUrl.trim();
  if (!isSafeImageUrl(img)) {
    throw new Error('Image URL must start with https:// or /src/assets/.');
  }
  if (offer.titleEn.trim().length < 2) {
    throw new Error('Offer title is required (at least 2 characters).');
  }
  const validUntil = offer.validUntil.trim();
  if (validUntil && !/^\d{4}-\d{2}-\d{2}$/.test(validUntil)) {
    throw new Error('Valid until date must be YYYY-MM-DD or left blank.');
  }
  const linkedSlug = offer.linkedDishSlug.trim() ? slugifyId(offer.linkedDishSlug) : '';

  const payload: Record<string, unknown> = {
    id: safeId,
    titleEn: offer.titleEn.trim().slice(0, 140),
    titleUr: offer.titleUr.trim().slice(0, 140),
    descriptionEn: offer.descriptionEn.trim().slice(0, 800),
    descriptionUr: offer.descriptionUr.trim().slice(0, 800),
    discountLabel: offer.discountLabel.trim().slice(0, 60),
    validUntil,
    imageUrl: img.slice(0, 600),
    linkedDishSlug: linkedSlug,
    active: Boolean(offer.active),
    updatedAt: serverTimestamp(),
  };

  if (offer.pricePkr !== null && offer.pricePkr >= 0) {
    payload.pricePkr = Math.round(offer.pricePkr);
  }
  if (offer.originalPricePkr !== null && offer.originalPricePkr >= 0) {
    payload.originalPricePkr = Math.round(offer.originalPricePkr);
  }

  const path = `offers/${safeId}`;
  try {
    await setDoc(doc(db, 'offers', safeId), payload);
    return {...offer, id: safeId, imageUrl: img.slice(0, 600), linkedDishSlug: linkedSlug};
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteOffer(id: string): Promise<void> {
  const path = `offers/${id}`;
  try {
    await deleteDoc(doc(db, 'offers', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---- REVIEWS ----
function mapReviewDoc(id: string, d: Record<string, unknown>): ReviewRecord {
  const ts = d.createdAt as Timestamp | undefined;
  const ms = ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0;
  const label =
    ts && typeof ts.toDate === 'function'
      ? ts.toDate().toLocaleDateString('en-PK', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : 'Recent';
  return {
    id: String(d.id || id),
    ownerUid: String(d.ownerUid || 'guest'),
    authorName: String(d.authorName || ''),
    rating: Number(d.rating || 5),
    comment: String(d.comment || ''),
    visitType: (d.visitType as ReviewVisitType) || 'dine_in',
    status: (d.status as ReviewStatus) || 'pending',
    createdAtLabel: label,
    createdAtMs: ms,
  };
}

export async function fetchApprovedReviews(): Promise<ReviewRecord[]> {
  try {
    const q = query(
      collection(db, 'reviews'),
      where('status', '==', 'approved'),
      limit(50)
    );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => mapReviewDoc(d.id, d.data()));
    list.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return list;
  } catch (err) {
    console.warn('Could not load approved reviews:', err);
    return [];
  }
}

export async function submitCustomerReview(input: {
  authorName: string;
  rating: number;
  comment: string;
  visitType: ReviewVisitType;
}): Promise<void> {
  const authorName = input.authorName.trim();
  const comment = input.comment.trim();
  const rating = Math.round(input.rating);

  if (authorName.length < 2 || authorName.length > 80) {
    throw new Error('Please enter your name (2–80 characters).');
  }
  if (comment.length < 10 || comment.length > 800) {
    throw new Error('Please write at least 10 characters sharing your experience.');
  }
  if (rating < 1 || rating > 5) {
    throw new Error('Please select a rating between 1 and 5 stars.');
  }

  const rand = crypto.getRandomValues(new Uint8Array(5));
  const id = `REV-${Date.now().toString(36)}-${Array.from(rand, (b) => b.toString(36)).join('').slice(0, 6)}`.replace(
    /[^a-zA-Z0-9_-]/g,
    ''
  );
  const ownerUid = auth.currentUser?.uid ?? 'guest';
  const path = `reviews/${id}`;

  try {
    await setDoc(doc(db, 'reviews', id), {
      id,
      ownerUid,
      authorName,
      rating,
      comment,
      visitType: input.visitType,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchAllReviewsAdmin(): Promise<ReviewRecord[]> {
  const path = 'reviews';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    const list = snap.docs.map((d) => mapReviewDoc(d.id, d.data()));
    list.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateReviewStatusAdmin(id: string, status: ReviewStatus): Promise<void> {
  const path = `reviews/${id}`;
  try {
    await updateDoc(doc(db, 'reviews', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteReviewAdmin(id: string): Promise<void> {
  const path = `reviews/${id}`;
  try {
    await deleteDoc(doc(db, 'reviews', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---- ORDERS (ADMIN) ----
export async function fetchAllOrdersAdmin(maxCount = 120): Promise<AdminOrderRecord[]> {
  const path = 'orders';
  try {
    const snap = await getDocs(query(collection(db, path), limit(maxCount)));
    const list = snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt as Timestamp | undefined;
      const ms = ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0;
      const label =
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
        orderNumber: String(data.orderNumber || d.id),
        ownerUid: String(data.ownerUid || 'guest'),
        customerName: String(data.customerName || ''),
        customerPhone: String(data.customerPhone || ''),
        orderType: (data.orderType === 'pickup' ? 'pickup' : 'delivery') as OrderType,
        deliveryAddress: String(data.deliveryAddress || ''),
        city: String(data.city || ''),
        instructions: String(data.instructions || ''),
        paymentMethod: 'COD' as const,
        itemCount: Number(data.itemCount || 0),
        inquiryItemsCount: Number(data.inquiryItemsCount || 0),
        subtotalPkr: Number(data.subtotalPkr || 0),
        deliveryFeePkr: Number(data.deliveryFeePkr || 0),
        deliveryFeePending: Boolean(data.deliveryFeePending),
        totalPkr: Number(data.totalPkr || 0),
        status: (data.status as OrderStatus) || 'pending',
        createdAtLabel: label,
        createdAtMs: ms,
      };
    });
    list.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchOrderItemsAdmin(orderNumber: string): Promise<AdminOrderItemRecord[]> {
  const path = `orders/${orderNumber}/items`;
  try {
    const snap = await getDocs(query(collection(db, 'orders', orderNumber, 'items'), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        dishId: String(data.dishId || ''),
        dishName: String(data.dishName || ''),
        quantity: Number(data.quantity || 1),
        unitPricePkr: Number(data.unitPricePkr || 0),
        priceOnInquiry: Boolean(data.priceOnInquiry),
        lineTotalPkr: Number(data.lineTotalPkr || 0),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateOrderStatusAdmin(
  orderNumber: string,
  status: OrderStatus
): Promise<void> {
  const path = `orders/${orderNumber}`;
  try {
    await updateDoc(doc(db, 'orders', orderNumber), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
