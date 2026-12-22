import {useEffect} from 'react';
import {ArrowRight, MessageCircle, ShoppingBag, Trash2, X} from 'lucide-react';
import {useCart} from '../context/CartContext';
import {useLanguage} from '../context/LanguageContext';
import {formatPkr} from '../data/verifiedData';
import type {AppRoute} from '../types/routes';
import {DishImage} from './DishImage';

interface CartDrawerProps {
  onNavigate: (route: AppRoute) => void;
}

export function CartDrawer({onNavigate}: CartDrawerProps) {
  const {
    items,
    totalQuantity,
    pricedSubtotalPkr,
    inquiryItemsCount,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearCart,
    getWhatsAppOrderUrl,
  } = useCart();
  const {language} = useLanguage();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', handleEsc);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B0B0A]/75 backdrop-blur-[3px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={language === 'en' ? 'Shopping Cart' : 'شاپنگ کارٹ'}
      onClick={closeDrawer}
    >
      <div
        className="w-full max-w-md bg-[#F5F0E6] text-[#1A1815] h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 bg-[#0B0B0A] text-[#F5F0E6] flex items-center justify-between border-b border-[#C9A45E]/20">
          <div className="flex items-center gap-3.5">
            <ShoppingBag className="w-5 h-5 text-[#C9A45E]" strokeWidth={1.6} />
            <div>
              <h2 className="font-display text-2xl font-medium leading-none">
                {language === 'en' ? 'Your Bill' : 'آپ کا آرڈر'}
              </h2>
              <p className="text-[11px] tracking-[0.14em] uppercase text-[#A69F93] mt-1.5 tabular-nums">
                {totalQuantity}{' '}
                {language === 'en'
                  ? totalQuantity === 1
                    ? 'selection'
                    : 'selections'
                  : 'اشیاء منتخب'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="w-11 h-11 flex items-center justify-center text-[#F5F0E6]/80 hover:text-[#C9A45E] transition-colors cursor-pointer"
            aria-label="Close cart drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <ShoppingBag className="w-10 h-10 text-[#96702E]/45 mb-5" strokeWidth={1.2} />
              <p className="font-display text-3xl font-medium text-[#1A1815]">
                {language === 'en' ? 'Your bill is empty.' : 'آپ کا کارٹ خالی ہے۔'}
              </p>
              <p className="mt-2.5 text-sm text-[#5E564A] max-w-xs leading-relaxed">
                {language === 'en'
                  ? 'Explore our charcoal platters, handis, and signature feasts to begin your order.'
                  : 'اپنا آرڈر بنانے کے لیے مینو سے ڈیلز یا ڈشز شامل کریں۔'}
              </p>
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  onNavigate({page: 'menu', category: 'all'});
                }}
                className="mt-7 h-11 px-7 text-xs font-semibold uppercase tracking-[0.14em] bg-[#141311] text-[#F5F0E6] hover:bg-[#C9A45E] hover:text-[#0B0B0A] transition-colors cursor-pointer"
              >
                {language === 'en' ? 'Explore Menu' : 'مینو دیکھیں'}
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#1A1815]/12">
              {items.map(({dish, quantity, lineTotalPkr}) => (
                <li key={dish.id} className="py-5 flex gap-4">
                  <DishImage
                    src={dish.imageUrl}
                    alt={dish.name[language]}
                    title={dish.name[language]}
                    className="w-20 h-20 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          closeDrawer();
                          onNavigate({page: 'food', slug: dish.slug});
                        }}
                        className="font-display text-xl font-medium text-[#1A1815] hover:text-[#96702E] text-start leading-snug cursor-pointer"
                      >
                        {dish.name[language]}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(dish.id)}
                        className="p-1.5 text-[#5E564A] hover:text-[#8C3F2B] transition-colors cursor-pointer shrink-0"
                        aria-label={`Remove ${dish.name.en}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-xs text-[#5E564A] mt-0.5 tabular-nums" dir="ltr">
                      {dish.pricePkr !== null
                        ? `${formatPkr(dish.pricePkr)} each`
                        : language === 'en'
                          ? 'Price on inquiry'
                          : 'قیمت رابطے پر'}
                    </p>

                    <div className="mt-3.5 flex items-center justify-between gap-3">
                      <div className="inline-flex items-center border border-[#1A1815]/18 bg-[#FAF7F1]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(dish.id, quantity - 1)}
                          className="w-9 h-9 flex items-center justify-center text-sm hover:bg-[#EAE2D3] transition-colors cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-xs font-semibold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(dish.id, quantity + 1)}
                          className="w-9 h-9 flex items-center justify-center text-sm hover:bg-[#EAE2D3] transition-colors cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-[#1A1815] tabular-nums" dir="ltr">
                        {lineTotalPkr !== null ? formatPkr(lineTotalPkr) : '—'}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && (
          <div className="p-6 bg-[#FAF7F1] border-t border-[#1A1815]/12 space-y-5">
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#5E564A]">
                  {language === 'en' ? 'Priced Subtotal' : 'تصدیق شدہ کل رقم'}
                </span>
                <span className="font-display text-2xl font-semibold text-[#1A1815] tabular-nums" dir="ltr">
                  {formatPkr(pricedSubtotalPkr)}
                </span>
              </div>
              {inquiryItemsCount > 0 && (
                <div className="flex items-center justify-between text-xs text-[#96702E]">
                  <span>
                    {language === 'en'
                      ? 'Items pending price confirmation'
                      : 'قیمت کی تصدیق والی اشیاء'}
                  </span>
                  <span className="font-semibold tabular-nums">{inquiryItemsCount}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-xs text-[#5E564A]">
                <span>{language === 'en' ? 'Delivery Charge' : 'ڈیلیوری چارجز'}</span>
                <span>{language === 'en' ? 'Confirmed on order' : 'آرڈر پر تصدیق'}</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  onNavigate({page: 'checkout'});
                }}
                className="w-full h-12 inline-flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] bg-[#C9A45E] text-[#0B0B0A] hover:bg-[#D8B776] transition-colors cursor-pointer"
              >
                <span>{language === 'en' ? 'Proceed to Checkout' : 'چیک آؤٹ کریں'}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>

              <a
                href={getWhatsAppOrderUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-11 inline-flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] bg-[#141311] text-[#F5F0E6] hover:bg-[#24211D] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {language === 'en' ? 'Order via WhatsApp' : 'واٹس ایپ پر آرڈر بھیجیں'}
                </span>
              </a>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    closeDrawer();
                    onNavigate({page: 'cart'});
                  }}
                  className="h-10 text-xs font-medium border border-[#1A1815]/20 text-[#1A1815] hover:border-[#96702E] hover:text-[#96702E] transition-colors cursor-pointer"
                >
                  {language === 'en' ? 'View Full Cart' : 'مکمل کارٹ دیکھیں'}
                </button>
                <button
                  type="button"
                  onClick={clearCart}
                  className="h-10 text-xs font-medium border border-[#1A1815]/15 text-[#5E564A] hover:border-[#8C3F2B] hover:text-[#8C3F2B] transition-colors cursor-pointer"
                >
                  {language === 'en' ? 'Clear Cart' : 'کارٹ صاف کریں'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
