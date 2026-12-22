import {useEffect, useMemo, useState} from 'react';
import {
  ArrowLeft,
  Check,
  MessageCircle,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {useCart} from '../context/CartContext';
import {useCatalog} from '../context/CatalogContext';
import {useLanguage} from '../context/LanguageContext';
import {
  MENU_BANNER_IMAGE,
  VERIFIED_CATEGORIES,
  buildWhatsAppUrl,
  formatPkr,
  type DishTag,
  type VerifiedDish,
} from '../data/verifiedData';
import {UI_COPY} from '../i18n/translations';
import type {AppRoute} from '../types/routes';
import {Button} from './Button';
import {DishImage} from './DishImage';
import {OrnamentDivider} from './OrnamentDivider';

type PriceFilter = 'all' | 'priced' | 'inquiry';
type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'name_asc';

interface MenuViewProps {
  initialCategory?: string;
  onNavigate: (route: AppRoute) => void;
}

function EditorialDishCard({
  dish,
  onNavigate,
}: {
  dish: VerifiedDish;
  onNavigate: (route: AppRoute) => void;
}) {
  const {language} = useLanguage();
  const {addItem, getItemQuantity} = useCart();
  const [qty, setQty] = useState(1);
  const inCartQty = getItemQuantity(dish.id);
  const category = VERIFIED_CATEGORIES.find((c) => c.id === dish.categoryId);
  const savings =
    dish.originalPricePkr && dish.pricePkr ? dish.originalPricePkr - dish.pricePkr : null;

  return (
    <article className="group flex flex-col h-full">
      <button
        type="button"
        onClick={() => onNavigate({page: 'food', slug: dish.slug})}
        className="block w-full aspect-[4/3] overflow-hidden cursor-pointer bg-[#141311] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45E]"
      >
        <DishImage
          src={dish.imageUrl}
          alt={dish.imageAlt?.[language] || dish.name[language]}
          title={dish.name[language]}
          className="w-full h-full"
          imgClassName="dk-image-zoom"
        />
      </button>

      <div className="pt-5 flex flex-col flex-1">
        {/* Quiet Unboxed Metadata */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] uppercase tracking-[0.14em] text-[#5E564A] mb-2">
          <span>{category?.name[language]}</span>
          {dish.tags.includes('bestseller') && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#96702E] font-semibold">
                {language === 'en' ? 'House Favorite' : 'زیادہ پسندیدہ'}
              </span>
            </>
          )}
          {dish.tags.includes('chef_pick') && !dish.tags.includes('bestseller') && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#96702E] font-medium">
                {language === 'en' ? "Chef's Pick" : 'شیف کا انتخاب'}
              </span>
            </>
          )}
          {dish.tags.includes('spicy') && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#8C3F2B] font-medium">
                {language === 'en' ? 'Spicy' : 'چٹ پٹا'}
              </span>
            </>
          )}
          {dish.tags.includes('vegetarian') && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#2E6146] font-medium">
                {language === 'en' ? 'Veg' : 'سبزی'}
              </span>
            </>
          )}
        </div>

        <h2 className="font-display text-2xl sm:text-[1.75rem] font-medium text-[#1A1815] leading-snug">
          <button
            type="button"
            onClick={() => onNavigate({page: 'food', slug: dish.slug})}
            className="text-start hover:text-[#96702E] transition-colors cursor-pointer"
          >
            {dish.name[language]}
          </button>
        </h2>

        <p className="mt-2 text-sm text-[#5E564A] leading-relaxed line-clamp-2 flex-1">
          {dish.description[language]}
        </p>

        {/* Price Baseline */}
        <div className="mt-5 pt-4 border-t border-[#1A1815]/12 flex items-center justify-between gap-3">
          <div className="tabular-nums" dir="ltr">
            {dish.pricePkr !== null ? (
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-lg font-semibold text-[#1A1815]">
                  {formatPkr(dish.pricePkr)}
                </span>
                {dish.originalPricePkr && (
                  <span className="text-xs text-[#5E564A] line-through">
                    {formatPkr(dish.originalPricePkr)}
                  </span>
                )}
                {savings && savings > 0 && (
                  <span className="text-[11px] text-[#96702E] font-medium">
                    · {UI_COPY.common.save[language]} {formatPkr(savings)}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[#96702E]">
                {UI_COPY.common.priceOnInquiry[language]}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate({page: 'food', slug: dish.slug})}
            className="dk-link-underline text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E564A] hover:text-[#1A1815] transition-colors cursor-pointer whitespace-nowrap shrink-0 py-1"
          >
            {language === 'en' ? 'Details' : 'تفصیل'}
          </button>
        </div>

        {/* Quantity + Working Add to Cart */}
        <div className="mt-4 flex items-center gap-2.5">
          <div className="inline-flex items-center border border-[#1A1815]/18 bg-[#FAF7F1] shrink-0">
            <button
              type="button"
              onClick={() => setQty((n) => Math.max(1, n - 1))}
              className="w-10 h-11 flex items-center justify-center text-sm hover:bg-[#EAE2D3] transition-colors cursor-pointer"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="w-8 text-center text-xs font-semibold tabular-nums">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((n) => Math.min(20, n + 1))}
              className="w-10 h-11 flex items-center justify-center text-sm hover:bg-[#EAE2D3] transition-colors cursor-pointer"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              addItem(dish, qty);
              setQty(1);
            }}
            className="flex-1 h-11 inline-flex items-center justify-center gap-2 px-4 text-[11px] font-semibold uppercase tracking-[0.14em] bg-[#141311] text-[#F5F0E6] hover:bg-[#C9A45E] hover:text-[#0B0B0A] transition-colors cursor-pointer whitespace-nowrap"
          >
            {inCartQty > 0 ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>
                  {language === 'en' ? `Add (${inCartQty} in cart)` : `شامل (${inCartQty})`}
                </span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>{language === 'en' ? 'Add to Cart' : 'کارٹ میں شامل'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

function LedgerDishRow({
  dish,
  onNavigate,
}: {
  dish: VerifiedDish;
  onNavigate: (route: AppRoute) => void;
}) {
  const {language} = useLanguage();
  const {addItem, getItemQuantity} = useCart();
  const inCartQty = getItemQuantity(dish.id);
  const category = VERIFIED_CATEGORIES.find((c) => c.id === dish.categoryId);

  return (
    <article className="group py-7 border-b border-[#1A1815]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
      <div className="max-w-xl">
        <div className="flex flex-wrap items-center gap-x-2 text-[11px] uppercase tracking-[0.14em] text-[#5E564A] mb-1.5">
          <span>{category?.name[language]}</span>
          {dish.tags.includes('spicy') && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#8C3F2B] font-medium">
                {language === 'en' ? 'Spicy' : 'چٹ پٹا'}
              </span>
            </>
          )}
          {dish.tags.includes('bestseller') && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#96702E] font-medium">
                {language === 'en' ? 'House Favorite' : 'زیادہ پسندیدہ'}
              </span>
            </>
          )}
        </div>
        <h3 className="font-display text-2xl sm:text-[1.85rem] font-medium text-[#1A1815]">
          <button
            type="button"
            onClick={() => onNavigate({page: 'food', slug: dish.slug})}
            className="text-start hover:text-[#96702E] transition-colors cursor-pointer"
          >
            {dish.name[language]}
          </button>
        </h3>
        <p className="mt-1.5 text-sm text-[#5E564A] leading-relaxed">{dish.description[language]}</p>
      </div>

      <div className="flex flex-wrap sm:flex-nowrap items-center gap-5 shrink-0">
        <div className="sm:text-end tabular-nums" dir="ltr">
          {dish.pricePkr !== null ? (
            <span className="font-display text-2xl font-semibold text-[#1A1815]">
              {formatPkr(dish.pricePkr)}
            </span>
          ) : (
            <span className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[#96702E] whitespace-nowrap">
              {UI_COPY.common.priceOnInquiry[language]}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => addItem(dish, 1)}
          className="h-11 px-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] border border-[#1A1815]/25 text-[#1A1815] hover:bg-[#141311] hover:text-[#F5F0E6] hover:border-[#141311] transition-colors cursor-pointer whitespace-nowrap"
        >
          {inCartQty > 0 ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>
            {inCartQty > 0
              ? language === 'en'
                ? `In Bill (${inCartQty})`
                : `شامل (${inCartQty})`
              : language === 'en'
                ? 'Add Inquiry'
                : 'شامل کریں'}
          </span>
        </button>
      </div>
    </article>
  );
}

export function MenuView({initialCategory = 'all', onNavigate}: MenuViewProps) {
  const {language} = useLanguage();
  const {dishes, settings} = useCatalog();
  const {totalQuantity, openDrawer} = useCart();

  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [selectedTags, setSelectedTags] = useState<DishTag[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
  }, [initialCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: dishes.length,
      deals: dishes.filter((d) => d.tags.includes('deal')).length,
    };
    for (const cat of VERIFIED_CATEGORIES) {
      counts[cat.id] = dishes.filter((d) => d.categoryId === cat.id).length;
    }
    return counts;
  }, [dishes]);

  const toggleTag = (tag: DishTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    searchQuery.trim() !== '' ||
    priceFilter !== 'all' ||
    selectedTags.length > 0 ||
    sortBy !== 'featured';

  const resetAllFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setPriceFilter('all');
    setSelectedTags([]);
    setSortBy('featured');
  };

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = dishes.filter((dish) => {
      if (selectedCategory === 'deals') {
        if (!dish.tags.includes('deal')) return false;
      } else if (selectedCategory !== 'all' && dish.categoryId !== selectedCategory) {
        return false;
      }
      if (priceFilter === 'priced' && dish.pricePkr === null) return false;
      if (priceFilter === 'inquiry' && dish.pricePkr !== null) return false;
      if (selectedTags.some((tag) => !dish.tags.includes(tag))) return false;
      if (!q) return true;
      const contentsText = (dish.contents || [])
        .map((c) => `${c.en} ${c.ur}`)
        .join(' ')
        .toLowerCase();
      const cat = VERIFIED_CATEGORIES.find((c) => c.id === dish.categoryId);
      return (
        dish.name.en.toLowerCase().includes(q) ||
        dish.name.ur.toLowerCase().includes(q) ||
        dish.description.en.toLowerCase().includes(q) ||
        dish.description.ur.toLowerCase().includes(q) ||
        contentsText.includes(q) ||
        (cat?.name.en.toLowerCase().includes(q) ?? false)
      );
    });

    const sorted = [...list];
    if (sortBy === 'price_asc') {
      sorted.sort((a, b) => (a.pricePkr ?? Number.MAX_SAFE_INTEGER) - (b.pricePkr ?? Number.MAX_SAFE_INTEGER));
    } else if (sortBy === 'price_desc') {
      sorted.sort((a, b) => (b.pricePkr ?? -1) - (a.pricePkr ?? -1));
    } else if (sortBy === 'name_asc') {
      sorted.sort((a, b) => a.name[language].localeCompare(b.name[language]));
    }
    return sorted;
  }, [dishes, selectedCategory, searchQuery, priceFilter, selectedTags, sortBy, language]);

  // Separate photographed plates from unphotographed tasting-ledger grill cuts
  const photographedDishes = useMemo(
    () => filteredDishes.filter((d) => Boolean(d.imageUrl)),
    [filteredDishes]
  );
  const ledgerDishes = useMemo(
    () => filteredDishes.filter((d) => !d.imageUrl),
    [filteredDishes]
  );

  const activeCategoryMeta = VERIFIED_CATEGORIES.find((c) => c.id === selectedCategory);
  const tagOptions: Array<{tag: DishTag; label: string}> = [
    {tag: 'bestseller', label: language === 'en' ? 'House Favorite' : 'زیادہ پسندیدہ'},
    {tag: 'chef_pick', label: language === 'en' ? "Chef's Pick" : 'شیف کا انتخاب'},
    {tag: 'spicy', label: language === 'en' ? 'Spicy' : 'چٹ پٹا'},
    {tag: 'vegetarian', label: language === 'en' ? 'Vegetarian' : 'سبزی خور'},
  ];

  return (
    <div className="bg-[#F5F0E6] text-[#1A1815] min-h-screen">
      {/* Full-Bleed Dark Photographic Banner (supports transparent header) */}
      <section className="relative min-h-[54vh] flex items-end bg-[#0B0B0A] text-[#F5F0E6] overflow-hidden">
        <div className="absolute inset-0">
          <DishImage
            src={MENU_BANNER_IMAGE}
            alt="Freshly baked butter naan and simmering copper karahi at Dawat-e-Khaas"
            title={settings.name}
            className="w-full h-full"
            imgClassName="object-[62%_center] md:object-right"
            priority
          />
        </div>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,11,10,0.72) 0%, rgba(11,11,10,0.34) 45%, rgba(11,11,10,0.88) 100%)',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none rtl:scale-x-[-1]"
          style={{
            background:
              'linear-gradient(90deg, rgba(11,11,10,0.9) 0%, rgba(11,11,10,0.58) 50%, transparent 100%)',
          }}
        />

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 pt-32 pb-14 md:pb-16 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A45E] mb-3">
              {language === 'en' ? 'Culinary Offerings' : 'دعوتِ خاص کا مینو'}
            </p>
            <h1 className="font-display text-[clamp(2.6rem,5.2vw,4.5rem)] font-medium leading-[1.02] text-balance">
              {selectedCategory === 'deals'
                ? language === 'en'
                  ? 'Feasts & Combo Deals'
                  : 'خصوصی ڈیلز اور کومبوز'
                : activeCategoryMeta
                  ? activeCategoryMeta.name[language]
                  : language === 'en'
                    ? 'The Complete Menu'
                    : 'ہمارا مکمل مینو'}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#F5F0E6]/78 leading-relaxed max-w-xl">
              {language === 'en'
                ? 'From live charcoal grill platters and slow-simmered handis to classic desserts and student combos. Seasonal grill cuts marked “Price on inquiry” may still be added to your bill.'
                : 'لائیو چارکول باربی کیو، روایتی ہانڈی، خوشبودار پلاؤ، میٹھے اور خصوصی کومبوز۔ جن اشیاء کی علیحدہ قیمت موجود نہیں وہ "قیمت رابطے پر" کے ساتھ آپ کے آرڈر میں شامل کی جا سکتی ہیں۔'}
            </p>
          </div>

          <button
            type="button"
            onClick={openDrawer}
            className="self-start md:self-end h-12 inline-flex items-center gap-2.5 px-7 text-[11px] font-semibold uppercase tracking-[0.14em] bg-[#C9A45E] text-[#0B0B0A] hover:bg-[#D8B776] hover:shadow-[0_8px_24px_-8px_rgba(201,164,94,0.45)] transition-all duration-300 active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>
              {language === 'en' ? 'View Bill' : 'کارٹ دیکھیں'}
              {totalQuantity > 0 ? ` (${totalQuantity})` : ''}
            </span>
          </button>
        </div>
      </section>

      {/* Refined Sticky Filter & Category Rail */}
      <section className="sticky top-16 md:top-20 z-20 bg-[#FAF7F1]/95 backdrop-blur-md border-b border-[#1A1815]/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 pt-4 pb-3 space-y-3.5">
          {/* Row 1: Bottom-border search + minimal controls */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#5E564A] absolute top-1/2 -translate-y-1/2 start-0 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  language === 'en'
                    ? 'Search dishes, platters, ingredients...'
                    : 'ڈش، ڈیل یا اجزاء تلاش کریں...'
                }
                className="w-full ps-7 pe-8 py-2.5 text-sm bg-transparent border-b border-[#1A1815]/20 text-[#1A1815] placeholder:text-[#5E564A]/75 focus:outline-none focus:border-[#96702E] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute top-1/2 -translate-y-1/2 end-0 p-1.5 text-[#5E564A] hover:text-[#1A1815] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 lg:ms-auto">
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className={`inline-flex items-center gap-2 py-2 px-3 text-xs font-semibold uppercase tracking-[0.12em] border-b transition-colors cursor-pointer whitespace-nowrap ${
                  showFilters || selectedTags.length > 0 || priceFilter !== 'all'
                    ? 'text-[#96702E] border-[#96702E]'
                    : 'text-[#1A1815] border-transparent hover:border-[#1A1815]/30'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{language === 'en' ? 'Filters' : 'فلٹرز'}</span>
                {selectedTags.length + (priceFilter !== 'all' ? 1 : 0) > 0 && (
                  <span className="tabular-nums">
                    ({selectedTags.length + (priceFilter !== 'all' ? 1 : 0)})
                  </span>
                )}
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort menu items"
                className="py-2 pe-2 text-xs font-medium bg-transparent border-b border-[#1A1815]/20 text-[#1A1815] focus:outline-none focus:border-[#96702E] cursor-pointer"
              >
                <option value="featured">{language === 'en' ? 'Sort: Featured' : 'ترتیب: منتخب'}</option>
                <option value="price_asc">
                  {language === 'en' ? 'Price: Low to High' : 'قیمت: کم سے زیادہ'}
                </option>
                <option value="price_desc">
                  {language === 'en' ? 'Price: High to Low' : 'قیمت: زیادہ سے کم'}
                </option>
                <option value="name_asc">{language === 'en' ? 'Name: A–Z' : 'نام: الف تا ی'}</option>
              </select>

              <span className="text-[11px] uppercase tracking-[0.14em] text-[#5E564A] tabular-nums whitespace-nowrap">
                {filteredDishes.length}{' '}
                {language === 'en'
                  ? filteredDishes.length === 1
                    ? 'selection'
                    : 'selections'
                  : 'ڈشز'}
              </span>
            </div>
          </div>

          {/* Expandable Dietary & Price Filter Row */}
          {showFilters && (
            <div className="pt-3 border-t border-[#1A1815]/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {(['all', 'priced', 'inquiry'] as PriceFilter[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPriceFilter(mode)}
                    className={`py-1.5 text-xs font-medium border-b transition-colors cursor-pointer whitespace-nowrap ${
                      priceFilter === mode
                        ? 'text-[#96702E] border-[#96702E] font-semibold'
                        : 'text-[#5E564A] border-transparent hover:text-[#1A1815]'
                    }`}
                  >
                    {mode === 'all'
                      ? language === 'en'
                        ? 'All Pricing'
                        : 'تمام قیمتیں'
                      : mode === 'priced'
                        ? language === 'en'
                          ? 'Confirmed Prices'
                          : 'تصدیق شدہ قیمتیں'
                        : language === 'en'
                          ? 'Price on Inquiry'
                          : 'قیمت رابطے پر'}
                  </button>
                ))}
                <span aria-hidden="true" className="text-[#1A1815]/20 hidden sm:inline">
                  |
                </span>
                {tagOptions.map(({tag, label}) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`py-1.5 text-xs font-medium border-b transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'text-[#1A1815] border-[#1A1815] font-semibold'
                          : 'text-[#5E564A] border-transparent hover:text-[#1A1815]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-xs font-semibold text-[#8C3F2B] hover:underline cursor-pointer whitespace-nowrap"
                >
                  {language === 'en' ? 'Reset All' : 'سب صاف کریں'}
                </button>
              )}
            </div>
          )}

          {/* Row 2: Horizontal Underline Category Tabs */}
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar pt-1">
            {[
              {id: 'all', label: UI_COPY.common.allCategories[language], count: categoryCounts.all},
              {
                id: 'deals',
                label: language === 'en' ? 'Deals & Combos' : 'ڈیلز اور کومبوز',
                count: categoryCounts.deals,
              },
              ...VERIFIED_CATEGORIES.map((c) => ({
                id: c.id,
                label: c.name[language],
                count: categoryCounts[c.id] || 0,
              })),
            ].map((tab) => {
              const active = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`inline-flex items-baseline gap-1.5 pb-2.5 text-xs tracking-wide border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#1A1815] border-[#C9A45E] font-semibold'
                      : 'text-[#5E564A] border-transparent hover:text-[#1A1815] font-medium'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`tabular-nums text-[10px] ${
                      active ? 'text-[#96702E]' : 'text-[#5E564A]/65'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Menu Content */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-14 sm:py-20 pb-28">
        {filteredDishes.length === 0 ? (
          <div className="py-20 px-6 text-center max-w-2xl mx-auto">
            <OrnamentDivider theme="light" align="center" className="mb-7" />
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1A1815]">
              {activeCategoryMeta && searchQuery.trim() === '' && selectedTags.length === 0
                ? language === 'en'
                  ? `${activeCategoryMeta.name.en} — Daily Offerings`
                  : `${activeCategoryMeta.name.ur} — یومیہ فہرست`
                : language === 'en'
                  ? 'No matching dishes found.'
                  : 'کوئی ڈش نہیں ملی۔'}
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#5E564A] leading-relaxed">
              {activeCategoryMeta && searchQuery.trim() === ''
                ? language === 'en'
                  ? `${activeCategoryMeta.name.en} is part of our kitchen's master menu, with dishes and market pricing shared directly by our staff. Message us on WhatsApp for today's selections.`
                  : 'یہ زمرہ دعوتِ خاص کے اصل مینو کا حصہ ہے۔ آج کی دستیاب ڈشز اور قیمتوں کے لیے واٹس ایپ پر رابطہ کریں۔'
                : language === 'en'
                  ? 'Try adjusting your search keywords, price filter, or dietary tags.'
                  : 'اپنی تلاش یا فلٹرز تبدیل کر کے دوبارہ دیکھیں۔'}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button variant="dark" onClick={resetAllFilters}>
                {language === 'en' ? 'View Full Menu' : 'تمام اشیاء دیکھیں'}
              </Button>
              {activeCategoryMeta && (
                <a
                  href={buildWhatsAppUrl(
                    `Assalam-o-Alaikum Dawat-e-Khaas, please share today's ${activeCategoryMeta.name.en} menu items and prices.`,
                    settings.whatsappDigits
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] border border-[#1A1815]/25 text-[#1A1815] hover:border-[#96702E] hover:text-[#96702E] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>
                    {language === 'en'
                      ? `Ask for ${activeCategoryMeta.name.en}`
                      : 'واٹس ایپ پر پوچھیں'}
                  </span>
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-20">
            {/* Photographed Plates — Editorial Unboxed Grid */}
            {photographedDishes.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-9 gap-y-14">
                {photographedDishes.map((dish) => (
                  <EditorialDishCard key={dish.id} dish={dish} onNavigate={onNavigate} />
                ))}
              </div>
            )}

            {/* Printed-Menu Style Tasting Ledger for unphotographed grill cuts */}
            {ledgerDishes.length > 0 && (
              <div className="pt-4">
                <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#1A1815]/18">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.22em] text-[#96702E] mb-2">
                      {language === 'en' ? 'From the Live Charcoal Grill' : 'لائیو چارکول گرل سے'}
                    </p>
                    <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1A1815]">
                      {language === 'en' ? 'Seasonal Cuts & Specialties' : 'خصوصی باربی کیو کٹس'}
                    </h2>
                  </div>
                  <p className="text-xs text-[#5E564A] max-w-xs sm:text-end leading-relaxed">
                    {language === 'en'
                      ? 'Add any cut directly to your bill inquiry — our team confirms live market pricing before preparation.'
                      : 'یہ اشیاء اپنے آرڈر میں شامل کریں؛ تیاری سے پہلے عملہ تازہ قیمت کی تصدیق کرے گا۔'}
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-x-16">
                  {ledgerDishes.map((dish) => (
                    <LedgerDishRow key={dish.id} dish={dish} onNavigate={onNavigate} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

interface FoodDetailsViewProps {
  slug: string;
  onNavigate: (route: AppRoute) => void;
}

export function FoodDetailsView({slug, onNavigate}: FoodDetailsViewProps) {
  const {language} = useLanguage();
  const {dishes, settings} = useCatalog();
  const {addItem, getItemQuantity, openDrawer} = useCart();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [slug]);

  const dish = dishes.find((d) => d.slug === slug);

  if (!dish) {
    return (
      <div className="pt-32 pb-28 bg-[#F5F0E6] text-[#1A1815] min-h-screen text-center px-5">
        <OrnamentDivider theme="light" align="center" className="mb-6" />
        <h1 className="font-display text-4xl sm:text-5xl font-medium">
          {language === 'en' ? 'Dish Not Found' : 'ڈش دستیاب نہیں'}
        </h1>
        <Button
          variant="dark"
          className="mt-8"
          onClick={() => onNavigate({page: 'menu', category: 'all'})}
        >
          {language === 'en' ? 'Return to Menu' : 'مینو پر واپس جائیں'}
        </Button>
      </div>
    );
  }

  const category = VERIFIED_CATEGORIES.find((c) => c.id === dish.categoryId);
  const inCartQty = getItemQuantity(dish.id);
  const lineTotal = dish.pricePkr !== null ? dish.pricePkr * quantity : null;
  const savings =
    dish.originalPricePkr && dish.pricePkr ? dish.originalPricePkr - dish.pricePkr : null;

  const whatsappMessage =
    lineTotal !== null
      ? `Assalam-o-Alaikum Dawat-e-Khaas, I would like to order: ${quantity}x ${dish.name.en} (${formatPkr(lineTotal)}). Please confirm availability and delivery fee.`
      : `Assalam-o-Alaikum Dawat-e-Khaas, could you please share the price and availability for: ${quantity}x ${dish.name.en}?`;

  const related = dishes.filter((d) => d.id !== dish.id && d.imageUrl).slice(0, 3);

  return (
    <div className="pt-20 bg-[#F5F0E6] text-[#1A1815] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-12 md:py-16 lg:py-20">
        <button
          type="button"
          onClick={() => onNavigate({page: 'menu', category: 'all'})}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#5E564A] hover:text-[#1A1815] transition-colors mb-10 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{language === 'en' ? 'Back to Menu' : 'مینو پر واپس'}</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Gallery Frame */}
          <div className="lg:col-span-7 lg:sticky lg:top-28">
            <DishImage
              src={dish.imageUrl}
              alt={dish.imageAlt?.[language] || dish.name[language]}
              title={dish.name[language]}
              className="w-full aspect-[4/3] bg-[#141311]"
              priority
            />
          </div>

          {/* Right: Editorial Tasting Dossier */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#5E564A] mb-4">
              <span>{category?.name[language]}</span>
              {dish.serves && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{dish.serves[language]}</span>
                </>
              )}
              {dish.tags.includes('bestseller') && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#96702E] font-semibold">
                    {language === 'en' ? 'House Favorite' : 'زیادہ پسندیدہ'}
                  </span>
                </>
              )}
              {dish.tags.includes('spicy') && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#8C3F2B] font-medium">
                    {language === 'en' ? 'Spicy' : 'چٹ پٹا'}
                  </span>
                </>
              )}
              {dish.tags.includes('vegetarian') && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#2E6146] font-medium">
                    {language === 'en' ? 'Vegetarian' : 'سبزی خور'}
                  </span>
                </>
              )}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-medium leading-[1.06] text-[#1A1815] text-balance">
              {dish.name[language]}
            </h1>

            <div className="mt-5 flex flex-wrap items-baseline gap-3.5 tabular-nums" dir="ltr">
              {dish.pricePkr !== null ? (
                <>
                  <span className="font-display text-3xl sm:text-4xl font-semibold text-[#1A1815]">
                    {formatPkr(dish.pricePkr)}
                  </span>
                  {dish.originalPricePkr && (
                    <span className="text-sm text-[#5E564A] line-through">
                      {formatPkr(dish.originalPricePkr)}
                    </span>
                  )}
                  {savings && savings > 0 && (
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#96702E]">
                      {UI_COPY.common.save[language]} {formatPkr(savings)}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-xs uppercase tracking-[0.16em] font-semibold text-[#96702E]">
                  {UI_COPY.common.priceOnInquiry[language]}
                </span>
              )}
            </div>

            <p className="mt-6 text-[15px] sm:text-base text-[#5E564A] leading-[1.75]">
              {dish.description[language]}
            </p>

            {dish.contents && (
              <div className="mt-8 pt-6 border-t border-[#1A1815]/12">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E564A] mb-4">
                  {language === 'en' ? 'Included in this Platter' : 'اس ڈیل میں شامل اشیاء'}
                </h2>
                <ul className="divide-y divide-[#1A1815]/10 text-sm text-[#1A1815]">
                  {dish.contents.map((entry, idx) => (
                    <li key={idx} className="py-2.5 flex items-center justify-between gap-4">
                      <span>{entry[language]}</span>
                      <span className="text-[11px] text-[#96702E] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Quantity + Primary Add to Cart + Direct WhatsApp */}
            <div className="mt-9 pt-7 border-t border-[#1A1815]/12 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3.5 items-stretch sm:items-center">
                <div className="inline-flex items-center border border-[#1A1815]/20 bg-[#FAF7F1] self-start">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-12 h-12 flex items-center justify-center text-lg hover:bg-[#EAE2D3] transition-colors cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="w-12 text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="w-12 h-12 flex items-center justify-center text-lg hover:bg-[#EAE2D3] transition-colors cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <Button
                  variant="dark"
                  className="flex-1 h-12"
                  onClick={() => {
                    addItem(dish, quantity);
                    openDrawer();
                  }}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    {lineTotal !== null
                      ? `${language === 'en' ? 'Add to Cart' : 'کارٹ میں شامل'} · ${formatPkr(lineTotal)}`
                      : language === 'en'
                        ? 'Add to Bill Inquiry'
                        : 'آرڈر لسٹ میں شامل کریں'}
                  </span>
                </Button>
              </div>

              <a
                href={buildWhatsAppUrl(whatsappMessage, settings.whatsappDigits)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-12 inline-flex items-center justify-center gap-2 px-6 text-xs font-semibold uppercase tracking-[0.14em] border border-[#1A1815]/22 text-[#1A1815] hover:border-[#96702E] hover:text-[#96702E] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {language === 'en'
                    ? 'Ask or Order on WhatsApp'
                    : 'واٹس ایپ پر یہ ڈش آرڈر کریں'}
                </span>
              </a>

              {inCartQty > 0 && (
                <p className="text-xs text-[#96702E] font-medium">
                  {language === 'en'
                    ? `Currently ${inCartQty} in your bill.`
                    : `اس وقت ${inCartQty} آپ کے کارٹ میں موجود ہیں۔`}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Related Selections */}
        <div className="mt-24 pt-14 border-t border-[#1A1815]/12">
          <div className="mb-10 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#96702E] mb-2">
                {language === 'en' ? 'Continue Exploring' : 'مزید انتخاب'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1A1815]">
                {language === 'en' ? 'More From the Table' : 'دعوتِ خاص کی مزید ڈشز'}
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-9 gap-y-14">
            {related.map((item) => (
              <EditorialDishCard key={item.id} dish={item} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
