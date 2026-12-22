import {useState} from 'react';
import {ArrowLeft, ArrowRight, MessageCircle, ShoppingBag, Trash2} from 'lucide-react';
import {useCart} from '../context/CartContext';
import {useCatalog} from '../context/CatalogContext';
import {useLanguage} from '../context/LanguageContext';
import {formatPkr} from '../data/verifiedData';
import type {AppRoute} from '../types/routes';
import {Button} from './Button';
import {DishImage} from './DishImage';
import {OrnamentDivider} from './OrnamentDivider';

export function CartView({onNavigate}: {onNavigate: (route: AppRoute) => void}) {
  const {language} = useLanguage();
  const {settings} = useCatalog();
  const {
    items,
    totalQuantity,
    pricedSubtotalPkr,
    inquiryItemsCount,
    updateQuantity,
    removeItem,
    clearCart,
    getWhatsAppOrderUrl,
  } = useCart();
  const [instructions, setInstructions] = useState('');

  return (
    <div className="pt-20 bg-[#F5F0E6] text-[#1A1815] min-h-screen">
      <section className="bg-[#141311] text-[#F5F0E6] py-16 sm:py-20 border-b border-[#F5F0E6]/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A45E] mb-3">
            {language === 'en' ? 'Your Order Ledger' : 'آپ کے آرڈر کی تفصیل'}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.7rem] font-medium leading-[1.04]">
            {language === 'en' ? 'Shopping Cart' : 'شاپنگ کارٹ'}
          </h1>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-14 pb-28">
        <button
          type="button"
          onClick={() => onNavigate({page: 'menu', category: 'all'})}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#5E564A] hover:text-[#1A1815] transition-colors mb-10 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{language === 'en' ? 'Continue Browsing Menu' : 'مزید ڈشز دیکھیں'}</span>
        </button>

        {items.length === 0 ? (
          <div className="py-20 px-6 text-center max-w-2xl mx-auto">
            <OrnamentDivider theme="light" align="center" className="mb-7" />
            <ShoppingBag className="w-10 h-10 text-[#96702E]/45 mx-auto mb-5" strokeWidth={1.2} />
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1A1815]">
              {language === 'en' ? 'Your bill is empty.' : 'آپ کا کارٹ خالی ہے۔'}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#5E564A] max-w-md mx-auto leading-relaxed">
              {language === 'en'
                ? 'Explore our feasts, platters, and signature dishes to compile your order.'
                : 'آرڈر تیار کرنے کے لیے مینو سے اپنی پسندیدہ ڈیلز اور ڈشز شامل کریں۔'}
            </p>
            <Button
              variant="dark"
              className="mt-8"
              onClick={() => onNavigate({page: 'menu', category: 'all'})}
            >
              {language === 'en' ? 'Explore Menu' : 'مینو دیکھیں'}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left: Parchment Ledger Item List */}
            <div className="lg:col-span-8 divide-y divide-[#1A1815]/12 border-t border-b border-[#1A1815]/12">
              {items.map(({dish, quantity, lineTotalPkr}) => (
                <div key={dish.id} className="py-7 flex flex-col sm:flex-row gap-6">
                  <button
                    type="button"
                    onClick={() => onNavigate({page: 'food', slug: dish.slug})}
                    className="w-full sm:w-36 aspect-[4/3] shrink-0 overflow-hidden cursor-pointer bg-[#141311]"
                  >
                    <DishImage
                      src={dish.imageUrl}
                      alt={dish.name[language]}
                      title={dish.name[language]}
                      className="w-full h-full"
                    />
                  </button>

                  <div className="flex-1 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="font-display text-2xl sm:text-[1.8rem] font-medium text-[#1A1815]">
                          <button
                            type="button"
                            onClick={() => onNavigate({page: 'food', slug: dish.slug})}
                            className="hover:text-[#96702E] transition-colors cursor-pointer text-start"
                          >
                            {dish.name[language]}
                          </button>
                        </h2>
                        <p className="text-xs text-[#5E564A] mt-1 tabular-nums" dir="ltr">
                          {dish.pricePkr !== null
                            ? `${formatPkr(dish.pricePkr)} each`
                            : language === 'en'
                              ? 'Price on inquiry'
                              : 'قیمت رابطے پر'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(dish.id)}
                        className="p-2 text-[#5E564A] hover:text-[#8C3F2B] transition-colors cursor-pointer"
                        aria-label={`Remove ${dish.name.en}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <div className="inline-flex items-center border border-[#1A1815]/20 bg-[#FAF7F1]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(dish.id, quantity - 1)}
                          className="w-11 h-11 flex items-center justify-center hover:bg-[#EAE2D3] transition-colors cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="w-10 text-center text-sm font-semibold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(dish.id, quantity + 1)}
                          className="w-11 h-11 flex items-center justify-center hover:bg-[#EAE2D3] transition-colors cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <span className="font-display text-2xl font-semibold text-[#1A1815] tabular-nums" dir="ltr">
                        {lineTotalPkr !== null
                          ? formatPkr(lineTotalPkr)
                          : language === 'en'
                            ? 'Confirm on call'
                            : 'رابطے پر تصدیق'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <div className="py-5 flex items-center justify-between">
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8C3F2B] hover:underline cursor-pointer"
                >
                  {language === 'en' ? 'Clear Entire Cart' : 'مکمل کارٹ خالی کریں'}
                </button>
                <span className="text-xs uppercase tracking-[0.12em] text-[#5E564A] tabular-nums">
                  {totalQuantity}{' '}
                  {language === 'en'
                    ? totalQuantity === 1
                      ? 'item total'
                      : 'items total'
                    : 'کل اشیاء'}
                </span>
              </div>
            </div>

            {/* Right: Bill Summary */}
            <aside className="lg:col-span-4 bg-[#FAF7F1] border border-[#1A1815]/10 p-7 sm:p-9 space-y-6 lg:sticky lg:top-28">
              <h2 className="font-display text-3xl font-medium text-[#1A1815]">
                {language === 'en' ? 'Bill Summary' : 'بل کا خلاصہ'}
              </h2>

              <div className="space-y-3 text-sm pt-4 border-t border-[#1A1815]/12">
                <div className="flex items-baseline justify-between">
                  <span className="text-[#5E564A]">
                    {language === 'en' ? 'Priced Items Subtotal' : 'تصدیق شدہ اشیاء کی قیمت'}
                  </span>
                  <span className="font-display text-2xl font-semibold tabular-nums" dir="ltr">
                    {formatPkr(pricedSubtotalPkr)}
                  </span>
                </div>

                {inquiryItemsCount > 0 && (
                  <div className="flex justify-between text-xs text-[#96702E]">
                    <span>
                      {language === 'en'
                        ? 'Items awaiting price confirmation'
                        : 'قیمت کی تصدیق والی اشیاء'}
                    </span>
                    <span className="font-semibold tabular-nums">{inquiryItemsCount}</span>
                  </div>
                )}

                <div className="flex justify-between text-xs text-[#5E564A]">
                  <span>{language === 'en' ? 'Delivery Charge' : 'ڈیلیوری فیس'}</span>
                  <span>{language === 'en' ? 'Confirmed on order' : 'آرڈر پر تصدیق'}</span>
                </div>
              </div>

              <label className="block pt-2">
                <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#5E564A] block mb-2">
                  {language === 'en'
                    ? 'Address or Special Instructions'
                    : 'پتہ یا خصوصی ہدایات'}
                </span>
                <textarea
                  rows={3}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder={
                    language === 'en'
                      ? 'Optional note attached to your WhatsApp order...'
                      : 'واٹس ایپ آرڈر کے لیے اضافی ہدایات...'
                  }
                  className="w-full px-0 py-2.5 text-sm bg-transparent border-b border-[#1A1815]/25 focus:outline-none focus:border-[#96702E]"
                />
              </label>

              <div className="space-y-3">
                <Button
                  variant="gold"
                  className="w-full h-12"
                  onClick={() => onNavigate({page: 'checkout'})}
                >
                  <span>{language === 'en' ? 'Proceed to Checkout' : 'چیک آؤٹ کریں'}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </Button>

                <a
                  href={getWhatsAppOrderUrl(instructions)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-12 inline-flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] bg-[#141311] text-[#F5F0E6] hover:bg-[#24211D] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    {language === 'en'
                      ? `Send on WhatsApp (${settings.phoneDisplay})`
                      : 'واٹس ایپ پر آرڈر بھیجیں'}
                  </span>
                </a>
              </div>

              <p className="text-xs text-[#5E564A] leading-relaxed">
                {language === 'en'
                  ? 'Proceed to Checkout to submit a recorded Cash on Delivery or Pickup order. Prices are verified against our live catalog upon submission.'
                  : 'کیش آن ڈیلیوری یا پک اپ آرڈر محفوظ کرنے کے لیے چیک آؤٹ کریں۔'}
              </p>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}
