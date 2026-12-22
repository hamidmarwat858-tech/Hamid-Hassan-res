import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {
  buildWhatsAppUrl,
  formatPkr,
  type VerifiedDish,
} from '../data/verifiedData';
import {useCatalog} from './CatalogContext';
import {useLanguage} from './LanguageContext';
import {useToast} from './ToastContext';

export interface CartEntry {
  dishId: string;
  quantity: number;
}

export interface HydratedCartItem {
  dish: VerifiedDish;
  quantity: number;
  lineTotalPkr: number | null;
}

interface CartContextValue {
  items: HydratedCartItem[];
  totalQuantity: number;
  pricedSubtotalPkr: number;
  inquiryItemsCount: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  getItemQuantity: (dishId: string) => number;
  addItem: (dish: VerifiedDish, quantity?: number) => void;
  updateQuantity: (dishId: string, quantity: number) => void;
  removeItem: (dishId: string) => void;
  clearCart: () => void;
  getWhatsAppOrderUrl: (note?: string) => string;
}

const STORAGE_KEY = 'dawat-e-khaas-cart-v1';

const CartContext = createContext<CartContextValue | undefined>(undefined);

function readInitialCart(): CartEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is CartEntry =>
          entry &&
          typeof entry.dishId === 'string' &&
          typeof entry.quantity === 'number' &&
          Number.isFinite(entry.quantity) &&
          entry.quantity > 0
      )
      .map((entry) => ({
        dishId: entry.dishId,
        quantity: Math.min(50, Math.floor(entry.quantity)),
      }));
  } catch {
    return [];
  }
}

export function CartProvider({children}: {children: React.ReactNode}) {
  const {language} = useLanguage();
  const {notify} = useToast();
  const {dishes, settings} = useCatalog();
  const [entries, setEntries] = useState<CartEntry[]>(() => readInitialCart());
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignore storage errors
    }
  }, [entries]);

  const items = useMemo<HydratedCartItem[]>(() => {
    return entries
      .map((entry) => {
        const dish = dishes.find((d) => d.id === entry.dishId);
        if (!dish) return null;
        return {
          dish,
          quantity: entry.quantity,
          lineTotalPkr: dish.pricePkr !== null ? dish.pricePkr * entry.quantity : null,
        };
      })
      .filter((item): item is HydratedCartItem => item !== null);
  }, [entries, dishes]);

  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const pricedSubtotalPkr = useMemo(
    () => items.reduce((sum, item) => sum + (item.lineTotalPkr ?? 0), 0),
    [items]
  );

  const inquiryItemsCount = useMemo(
    () => items.reduce((sum, item) => sum + (item.lineTotalPkr === null ? item.quantity : 0), 0),
    [items]
  );

  const getItemQuantity = useCallback(
    (dishId: string) => entries.find((e) => e.dishId === dishId)?.quantity ?? 0,
    [entries]
  );

  const addItem = useCallback(
    (dish: VerifiedDish, quantity = 1) => {
      const safeQty = Math.max(1, Math.min(50, Math.floor(quantity)));
      setEntries((prev) => {
        const existing = prev.find((e) => e.dishId === dish.id);
        if (existing) {
          return prev.map((e) =>
            e.dishId === dish.id
              ? {...e, quantity: Math.min(50, e.quantity + safeQty)}
              : e
          );
        }
        return [...prev, {dishId: dish.id, quantity: safeQty}];
      });
      notify(
        language === 'en'
          ? `Added ${safeQty}x ${dish.name.en} to cart`
          : `${safeQty}× ${dish.name.ur} کارٹ میں شامل کر دیا گیا`,
        'success'
      );
    },
    [language, notify]
  );

  const updateQuantity = useCallback((dishId: string, quantity: number) => {
    const safeQty = Math.floor(quantity);
    setEntries((prev) => {
      if (safeQty <= 0) {
        return prev.filter((e) => e.dishId !== dishId);
      }
      return prev.map((e) =>
        e.dishId === dishId ? {...e, quantity: Math.min(50, safeQty)} : e
      );
    });
  }, []);

  const removeItem = useCallback(
    (dishId: string) => {
      const removed = dishes.find((d) => d.id === dishId);
      setEntries((prev) => prev.filter((e) => e.dishId !== dishId));
      if (removed) {
        notify(
          language === 'en'
            ? `Removed ${removed.name.en} from cart`
            : `${removed.name.ur} کارٹ سے ہٹا دیا گیا`,
          'info'
        );
      }
    },
    [dishes, language, notify]
  );

  const clearCart = useCallback(() => {
    setEntries([]);
    notify(
      language === 'en' ? 'Cart cleared' : 'کارٹ خالی کر دیا گیا',
      'info'
    );
  }, [language, notify]);

  const getWhatsAppOrderUrl = useCallback(
    (note?: string) => {
      const lines = items.map((item, idx) => {
        const priceLabel =
          item.lineTotalPkr !== null ? formatPkr(item.lineTotalPkr) : 'Price on inquiry';
        return `${idx + 1}. ${item.quantity}x ${item.dish.name.en} — ${priceLabel}`;
      });
      const summary = [
        'Assalam-o-Alaikum Dawat-e-Khaas, I would like to place the following order / bill inquiry:',
        '',
        ...lines,
        '',
        `Priced Items Subtotal: ${formatPkr(pricedSubtotalPkr)}`,
        ...(inquiryItemsCount > 0
          ? [`Items Requiring Price Confirmation: ${inquiryItemsCount}`]
          : []),
        'Delivery Fee: Please confirm for my address',
        ...(note?.trim() ? ['', `Instructions: ${note.trim()}`] : []),
      ].join('\n');
      return buildWhatsAppUrl(summary, settings.whatsappDigits);
    },
    [items, pricedSubtotalPkr, inquiryItemsCount, settings.whatsappDigits]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalQuantity,
        pricedSubtotalPkr,
        inquiryItemsCount,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        getItemQuantity,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        getWhatsAppOrderUrl,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
