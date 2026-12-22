import {ShoppingBag} from 'lucide-react';
import {useCart} from '../context/CartContext';
import {useLanguage} from '../context/LanguageContext';
import {formatPkr} from '../data/verifiedData';
import type {AppRoute} from '../types/routes';

export function FloatingCartBar({currentRoute}: {currentRoute: AppRoute}) {
  const {totalQuantity, pricedSubtotalPkr, isDrawerOpen, openDrawer} = useCart();
  const {language} = useLanguage();

  if (
    totalQuantity === 0 ||
    isDrawerOpen ||
    currentRoute.page === 'cart' ||
    currentRoute.page === 'checkout'
  ) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={openDrawer}
      className="fixed bottom-5 start-5 sm:start-auto sm:end-6 z-30 h-12 px-5 inline-flex items-center gap-3 bg-[#0B0B0A]/95 backdrop-blur-md text-[#F5F0E6] border border-[#C9A45E]/55 shadow-2xl hover:bg-[#C9A45E] hover:text-[#0B0B0A] transition-colors cursor-pointer animate-fade-in-up"
      aria-label={language === 'en' ? 'Open shopping cart' : 'کارٹ کھولیں'}
    >
      <ShoppingBag className="w-4 h-4 shrink-0" />
      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] whitespace-nowrap tabular-nums">
        {language === 'en' ? `Bill (${totalQuantity})` : `کارٹ (${totalQuantity})`}
      </span>
      {pricedSubtotalPkr > 0 && (
        <>
          <span aria-hidden="true" className="opacity-35">
            ·
          </span>
          <span className="text-xs font-semibold tabular-nums whitespace-nowrap" dir="ltr">
            {formatPkr(pricedSubtotalPkr)}
          </span>
        </>
      )}
    </button>
  );
}
