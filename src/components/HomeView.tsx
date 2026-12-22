import {useEffect, useRef, useState} from 'react';
import {ArrowRight, Clock, Globe, MapPin, Phone, ShoppingBag, Star} from 'lucide-react';
import {useCart} from '../context/CartContext';
import {useCatalog} from '../context/CatalogContext';
import {useLanguage} from '../context/LanguageContext';
import {
  ABOUT_HEARTH_IMAGE,
  GALLERY_ITEMS,
  HERO_IMAGE,
  RESERVE_TABLE_IMAGE,
  VERIFIED_CATEGORIES,
  buildWhatsAppUrl,
  formatPkr,
} from '../data/verifiedData';
import {UI_COPY} from '../i18n/translations';
import {fetchApprovedReviews, type ReviewRecord} from '../services/adminService';
import type {AppRoute} from '../types/routes';
import {BrandCrest} from './BrandMark';
import {Button, LinkButton} from './Button';
import {DishImage} from './DishImage';
import {OrnamentDivider} from './OrnamentDivider';
import {Reveal} from './Reveal';
import {SectionHeader} from './SectionHeader';

interface HomeViewProps {
  onNavigate: (route: AppRoute) => void;
  onOpenLightbox: (index: number) => void;
}

export function HomeView({onNavigate, onOpenLightbox}: HomeViewProps) {
  const {language, toggleLanguage} = useLanguage();
  const {dishes, settings} = useCatalog();
  const {addItem} = useCart();
  const [approvedReviews, setApprovedReviews] = useState<ReviewRecord[]>([]);
  const heroBgRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    fetchApprovedReviews().then((list) => {
      if (active) setApprovedReviews(list.slice(0, 3));
    });
    return () => {
      active = false;
    };
  }, []);

  // Subtle compositor-only hero parallax respecting prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    let rafId = 0;
    const updateParallax = () => {
      rafId = 0;
      const el = heroBgRef.current;
      if (!el) return;
      const y = Math.min(window.scrollY, window.innerHeight);
      el.style.transform = `translate3d(0, ${y * 0.16}px, 0)`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateParallax);
    };

    window.addEventListener('scroll', onScroll, {passive: true});
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const royalFeast = dishes.find((d) => d.id === 'royal-family-bbq-feast');
  const coupleDeal = dishes.find((d) => d.id === 'khaas-couple-deal');
  const specialPlatter = dishes.find((d) => d.id === 'special-platter');
  const studentCombo = dishes.find((d) => d.id === 'student-fast-food-combo');

  const signatureClassics = dishes.filter((d) =>
    [
      'chicken-makhni-handi',
      'afghan-kabuli-pulao',
      'beef-haleem',
      'honey-chilli-wings',
      'mozzarella-cheese-sticks',
      'shahi-tukray',
    ].includes(d.id)
  );

  const featuredPlates = [royalFeast, coupleDeal, specialPlatter].filter(
    (d): d is NonNullable<typeof d> => Boolean(d)
  );

  const showcaseGallery = GALLERY_ITEMS.slice(0, 6);
  const taglineText = language === 'en' ? settings.taglineEn : settings.taglineUr || settings.taglineEn;
  const addressText = language === 'en' ? settings.addressEn : settings.addressUr || settings.addressEn;
  const hoursText = language === 'en' ? settings.hoursEn : settings.hoursUr || settings.hoursEn;
  const telHref = `tel:+${settings.whatsappDigits}`;

  const quickWhatsAppHref = buildWhatsAppUrl(
    'Assalam-o-Alaikum Dawat-e-Khaas, I would like to place an order.',
    settings.whatsappDigits
  );

  return (
    <div className="w-full bg-[#0B0B0A]">
      {/* 1. Full-Viewport Cinematic Hero */}
      <section className="relative min-h-[100svh] w-full flex flex-col justify-between bg-[#0B0B0A] overflow-hidden">
        <div
          ref={heroBgRef}
          className="absolute -inset-y-8 inset-x-0 will-change-transform"
        >
          <div className="w-full h-full hero-ken-burns">
            <DishImage
              src={HERO_IMAGE}
              alt="Dawat-e-Khaas signature Pakistani charcoal BBQ feast on obsidian stone"
              title={settings.name}
              className="w-full h-full"
              imgClassName="object-[72%_center] md:object-right"
              priority
            />
          </div>
        </div>

        {/* Rich Asymmetric Atmospheric Scrims */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,11,10,0.68) 0%, rgba(11,11,10,0.28) 38%, rgba(11,11,10,0.72) 82%, rgba(11,11,10,0.96) 100%)',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none rtl:scale-x-[-1]"
          style={{
            background:
              'linear-gradient(90deg, rgba(11,11,10,0.88) 0%, rgba(11,11,10,0.62) 42%, rgba(11,11,10,0.12) 78%, transparent 100%)',
          }}
        />

        {/* Top Spacer for Transparent Header */}
        <div className="h-24 shrink-0" aria-hidden="true" />

        {/* Editorial Headline Composition */}
        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-12 md:py-16">
          <div className="max-w-2xl xl:max-w-3xl">
            <div className="hero-stagger-1 flex items-center gap-3 mb-7">
              <BrandCrest className="w-4 h-4 shrink-0" />
              <span className="h-px w-8 bg-[#C9A45E]/50" aria-hidden="true" />
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C9A45E]">
                {taglineText}
              </p>
            </div>

            <h1 className="hero-stagger-2 font-display text-[clamp(2.35rem,5.8vw,5.4rem)] font-medium leading-[0.98] tracking-[-0.015em] text-[#F5F0E6] text-balance">
              {language === 'en' ? (
                <>
                  Royal Pakistani <span className="italic font-normal text-[#D8B776]">Hospitality</span>, Reimagined.
                </>
              ) : (
                UI_COPY.hero.headline.ur
              )}
            </h1>

            <p className="hero-stagger-3 mt-7 text-[15px] sm:text-base lg:text-[17px] text-[#F5F0E6]/78 leading-[1.7] max-w-lg font-normal">
              {UI_COPY.hero.subheadline[language]}
            </p>

            <div className="hero-stagger-4 mt-10 flex flex-wrap items-center gap-4 sm:gap-5">
              <Button variant="gold" onClick={() => onNavigate({page: 'offers'})}>
                <span>{UI_COPY.nav.orderNow[language]}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Button>
              <Button
                variant="outlineLight"
                onClick={() => onNavigate({page: 'menu', category: 'all'})}
              >
                <span>{UI_COPY.hero.exploreMenu[language]}</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom Architectural Strip */}
        <div className="relative z-10 w-full border-t border-[#F5F0E6]/10 bg-[#0B0B0A]/35 backdrop-blur-[2px]">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5 text-[11px] sm:text-xs text-[#F5F0E6]/72">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#C9A45E] shrink-0" />
                <span>{hoursText}</span>
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-[#F5F0E6]/20">
                |
              </span>
              <a
                href={telHref}
                className="inline-flex items-center gap-1.5 hover:text-[#C9A45E] transition-colors tabular-nums"
                dir="ltr"
              >
                <Phone className="w-3.5 h-3.5 text-[#C9A45E] shrink-0" />
                <span>{settings.phoneDisplay}</span>
              </a>
              <span aria-hidden="true" className="hidden md:inline text-[#F5F0E6]/20">
                |
              </span>
              <button
                type="button"
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1.5 text-[#C9A45E] hover:text-[#F5F0E6] transition-colors cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{language === 'en' ? 'اردو' : 'English'}</span>
              </button>
            </div>

            <div className="hidden md:flex items-center gap-3 tracking-[0.22em] text-[10px] uppercase text-[#F5F0E6]/55" aria-hidden="true">
              <span>{language === 'en' ? 'Scroll' : 'نیچے'}</span>
              <span className="w-px h-6 bg-[#F5F0E6]/15 relative overflow-hidden">
                <span className="absolute inset-0 bg-[#C9A45E] animate-scroll-cue" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Signature Feasts — Alternating Full-Bleed Plates (Warm Limestone) */}
      <section className="bg-[#F5F0E6] text-[#1A1815] py-20 sm:py-28 lg:py-32">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <Reveal>
            <SectionHeader
              theme="light"
              kicker={UI_COPY.sections.featuredKicker[language]}
              title={UI_COPY.sections.featuredTitle[language]}
              subtitle={UI_COPY.sections.featuredSubtitle[language]}
              action={
                <button
                  type="button"
                  onClick={() => onNavigate({page: 'offers'})}
                  className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1815] dk-link-underline hover:text-[#96702E] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{language === 'en' ? 'View All Feasts' : 'تمام ڈیلز دیکھیں'}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                </button>
              }
            />
          </Reveal>

          <div className="mt-14 lg:mt-20 space-y-20 lg:space-y-28">
            {featuredPlates.map((dish, idx) => {
              const reverse = idx % 2 === 1;
              const savings =
                dish.originalPricePkr && dish.pricePkr
                  ? dish.originalPricePkr - dish.pricePkr
                  : null;
              return (
                <Reveal key={dish.id} delayMs={60}>
                  <article className="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
                    <button
                      type="button"
                      onClick={() => onNavigate({page: 'food', slug: dish.slug})}
                      className={`lg:col-span-7 block w-full aspect-[4/3] overflow-hidden cursor-pointer bg-[#141311] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45E] ${
                        reverse ? 'lg:order-2' : ''
                      }`}
                    >
                      <DishImage
                        src={dish.imageUrl}
                        alt={dish.imageAlt?.[language] || dish.name[language]}
                        title={dish.name[language]}
                        className="w-full h-full"
                        imgClassName="dk-image-zoom"
                      />
                    </button>

                    <div
                      className={`lg:col-span-5 flex flex-col justify-center ${
                        reverse ? 'lg:order-1 lg:pe-4' : 'lg:ps-4'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] uppercase tracking-[0.16em] text-[#5E564A] mb-4">
                        <span className="text-[#96702E] font-semibold tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true" className="text-[#1A1815]/25">
                          ·
                        </span>
                        <span>{dish.serves?.[language]}</span>
                        {savings && savings > 0 && (
                          <>
                            <span aria-hidden="true" className="text-[#1A1815]/25">
                              ·
                            </span>
                            <span className="text-[#96702E] font-semibold tabular-nums">
                              {UI_COPY.common.save[language]} {formatPkr(savings)}
                            </span>
                          </>
                        )}
                      </div>

                      <h3 className="font-display text-3xl sm:text-4xl lg:text-[2.95rem] font-medium leading-[1.06] text-[#1A1815] text-balance">
                        <button
                          type="button"
                          onClick={() => onNavigate({page: 'food', slug: dish.slug})}
                          className="text-start hover:text-[#96702E] transition-colors cursor-pointer"
                        >
                          {dish.name[language]}
                        </button>
                      </h3>

                      <p className="mt-5 text-[15px] text-[#5E564A] leading-[1.7] max-w-md">
                        {dish.description[language]}
                      </p>

                      {dish.contents && (
                        <ul className="mt-7 pt-5 border-t border-[#1A1815]/12 grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-5 text-[13px] text-[#1A1815]/90">
                          {dish.contents.map((item, cIdx) => (
                            <li key={cIdx} className="flex items-center gap-2.5">
                              <span className="w-1 h-1 rotate-45 bg-[#96702E] shrink-0" />
                              <span>{item[language]}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-8 pt-6 border-t border-[#1A1815]/12 flex flex-wrap items-center justify-between gap-5">
                        <div className="flex items-baseline gap-3 tabular-nums" dir="ltr">
                          {dish.pricePkr !== null && (
                            <span className="font-display text-3xl sm:text-[2.1rem] font-semibold text-[#1A1815]">
                              {formatPkr(dish.pricePkr)}
                            </span>
                          )}
                          {dish.originalPricePkr && (
                            <span className="text-sm text-[#5E564A] line-through">
                              {formatPkr(dish.originalPricePkr)}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          <Button variant="dark" onClick={() => addItem(dish, 1)}>
                            <ShoppingBag className="w-4 h-4" />
                            <span>{language === 'en' ? 'Add to Cart' : 'کارٹ میں شامل'}</span>
                          </Button>
                          <button
                            type="button"
                            onClick={() => onNavigate({page: 'food', slug: dish.slug})}
                            className="dk-link-underline text-xs font-semibold uppercase tracking-[0.12em] text-[#1A1815] hover:text-[#96702E] transition-colors cursor-pointer py-2"
                          >
                            {UI_COPY.common.viewDetails[language]}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. The Open Charcoal Hearth — Story Split (Obsidian) */}
      <section className="bg-[#0B0B0A] text-[#F5F0E6] py-20 sm:py-28 lg:py-32">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-stretch">
            <Reveal className="lg:col-span-7">
              <div className="w-full h-full min-h-[300px] sm:min-h-[420px] overflow-hidden bg-[#141311]">
                <DishImage
                  src={ABOUT_HEARTH_IMAGE}
                  alt="Master chef tending glowing charcoal skewers at Dawat-e-Khaas hearth"
                  title={settings.name}
                  className="w-full aspect-[4/3] lg:aspect-auto lg:h-full"
                />
              </div>
            </Reveal>

            <Reveal className="lg:col-span-5 flex flex-col justify-center" delayMs={100}>
              <OrnamentDivider theme="dark" align="left" className="mb-7" />
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A45E] mb-3.5">
                {UI_COPY.sections.storyKicker[language]}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[3.1rem] font-medium leading-[1.06] text-[#F5F0E6] text-balance">
                {UI_COPY.sections.storyTitle[language]}
              </h2>
              <p className="mt-6 text-[15px] text-[#A69F93] leading-[1.75] max-w-md">
                {UI_COPY.sections.storyBody[language]}
              </p>

              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-7 py-7 border-y border-[#F5F0E6]/10 text-sm">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A45E] mb-2">
                    {UI_COPY.footer.hoursLabel[language]}
                  </p>
                  <p className="text-[#F5F0E6] font-normal leading-snug">{hoursText}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A45E] mb-2">
                    {language === 'en' ? 'Direct Line' : 'براہِ راست رابطہ'}
                  </p>
                  <a
                    href={telHref}
                    className="text-[#F5F0E6] hover:text-[#C9A45E] transition-colors tabular-nums"
                    dir="ltr"
                  >
                    {settings.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-6">
                <Button variant="gold" onClick={() => onNavigate({page: 'reserve'})}>
                  {UI_COPY.sections.reserveAction[language]}
                </Button>
                <button
                  type="button"
                  onClick={() => onNavigate({page: 'about'})}
                  className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F0E6] dk-link-underline hover:text-[#C9A45E] transition-colors cursor-pointer py-2"
                >
                  <span>{UI_COPY.sections.readStory[language]}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. Curated Tasting Showcase (Soft Ivory — Editorial Unboxed Grid) */}
      <section className="bg-[#FAF7F1] text-[#1A1815] py-20 sm:py-28 lg:py-32">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <Reveal>
            <SectionHeader
              theme="light"
              kicker={language === 'en' ? 'From the Kitchen' : 'باورچی خانے کی خصوصی پیشکش'}
              title={language === 'en' ? 'Signature Plates & Classics' : 'منتخب روایتی اور کلاسک ڈشز'}
              action={
                <button
                  type="button"
                  onClick={() => onNavigate({page: 'menu', category: 'all'})}
                  className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1815] dk-link-underline hover:text-[#96702E] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{UI_COPY.hero.exploreMenu[language]}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                </button>
              }
            />
          </Reveal>

          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-9 gap-y-14">
            {signatureClassics.map((dish, idx) => {
              const category = VERIFIED_CATEGORIES.find((c) => c.id === dish.categoryId);
              return (
                <Reveal key={dish.id} delayMs={(idx % 3) * 70}>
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
                      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#5E564A] mb-2">
                        <span>{category?.name[language]}</span>
                        {dish.tags.includes('spicy') && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#8C3F2B] font-medium">
                              {language === 'en' ? 'Spicy' : 'چٹ پٹا'}
                            </span>
                          </>
                        )}
                      </div>

                      <h3 className="font-display text-2xl sm:text-[1.75rem] font-medium text-[#1A1815] leading-snug">
                        <button
                          type="button"
                          onClick={() => onNavigate({page: 'food', slug: dish.slug})}
                          className="text-start hover:text-[#96702E] transition-colors cursor-pointer"
                        >
                          {dish.name[language]}
                        </button>
                      </h3>

                      <p className="mt-2.5 text-sm text-[#5E564A] leading-relaxed line-clamp-2 flex-1">
                        {dish.description[language]}
                      </p>

                      <div className="mt-5 pt-4 border-t border-[#1A1815]/12 flex items-center justify-between gap-4">
                        <span className="tabular-nums text-[15px] font-semibold text-[#1A1815]" dir="ltr">
                          {dish.pricePkr !== null ? (
                            formatPkr(dish.pricePkr)
                          ) : (
                            <span className="font-medium text-xs uppercase tracking-wider text-[#96702E]">
                              {UI_COPY.common.priceOnInquiry[language]}
                            </span>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => onNavigate({page: 'food', slug: dish.slug})}
                          className="dk-link-underline text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1A1815] hover:text-[#96702E] transition-colors cursor-pointer whitespace-nowrap py-1"
                        >
                          {UI_COPY.common.viewDetails[language]}
                        </button>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {/* Photographic Solo Combo Spotlight */}
          {studentCombo && (
            <Reveal className="mt-20 lg:mt-24" delayMs={80}>
              <article className="group bg-[#141311] text-[#F5F0E6] grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
                <button
                  type="button"
                  onClick={() => onNavigate({page: 'food', slug: studentCombo.slug})}
                  className="lg:col-span-5 block w-full aspect-[4/3] lg:aspect-auto overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45E]"
                >
                  <DishImage
                    src={studentCombo.imageUrl}
                    alt={studentCombo.name[language]}
                    title={studentCombo.name[language]}
                    className="w-full h-full min-h-[260px]"
                    imgClassName="dk-image-zoom"
                  />
                </button>
                <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-center">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A45E] mb-3">
                    {language === 'en' ? 'Solo Value · 1 Guest' : 'خصوصی کومبو · 1 فرد'}
                  </p>
                  <h3 className="font-display text-3xl sm:text-4xl font-medium text-[#F5F0E6] leading-tight">
                    {studentCombo.name[language]}
                  </h3>
                  <p className="mt-4 text-[15px] text-[#A69F93] leading-relaxed max-w-xl">
                    {studentCombo.description[language]}
                  </p>
                  <div className="mt-8 pt-6 border-t border-[#F5F0E6]/10 flex flex-wrap items-center justify-between gap-6">
                    <div className="flex items-baseline gap-3 tabular-nums" dir="ltr">
                      {studentCombo.pricePkr && (
                        <span className="font-display text-3xl sm:text-4xl font-semibold text-[#C9A45E]">
                          {formatPkr(studentCombo.pricePkr)}
                        </span>
                      )}
                      {studentCombo.originalPricePkr && (
                        <span className="text-sm text-[#A69F93] line-through">
                          {formatPkr(studentCombo.originalPricePkr)}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      <Button variant="gold" onClick={() => addItem(studentCombo, 1)}>
                        <ShoppingBag className="w-4 h-4" />
                        <span>{language === 'en' ? 'Add to Cart' : 'کارٹ میں شامل'}</span>
                      </Button>
                      <button
                        type="button"
                        onClick={() => onNavigate({page: 'food', slug: studentCombo.slug})}
                        className="dk-link-underline text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F0E6] hover:text-[#C9A45E] transition-colors cursor-pointer py-2"
                      >
                        {UI_COPY.common.viewDetails[language]}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          )}
        </div>
      </section>

      {/* 5. Culinary Directory — 11 Chapters (Smoked Charcoal) */}
      <section className="bg-[#141311] text-[#F5F0E6] py-20 sm:py-28 lg:py-32">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <Reveal>
            <SectionHeader
              theme="dark"
              kicker={language === 'en' ? 'The Complete Table' : 'مکمل فہرستِ طعام'}
              title={UI_COPY.sections.categoriesTitle[language]}
              action={
                <button
                  type="button"
                  onClick={() => onNavigate({page: 'menu', category: 'all'})}
                  className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A45E] dk-link-underline hover:text-[#F5F0E6] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{UI_COPY.hero.exploreMenu[language]}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                </button>
              }
            />
          </Reveal>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-[#F5F0E6]/10">
            {VERIFIED_CATEGORIES.map((category, idx) => (
              <button
                key={category.id}
                type="button"
                onClick={() => onNavigate({page: 'menu', category: category.id})}
                className="group text-start py-7 px-1 md:pe-8 border-b border-[#F5F0E6]/10 flex items-start justify-between gap-5 hover:border-[#C9A45E]/40 transition-colors cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2.5 text-[11px] tracking-[0.16em] uppercase mb-2 tabular-nums">
                    <span className="text-[#C9A45E]">{String(idx + 1).padStart(2, '0')}</span>
                    <span aria-hidden="true" className="text-[#F5F0E6]/20">
                      ·
                    </span>
                    <span className="text-[#A69F93]">{category.itemNote[language]}</span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-[1.7rem] font-medium text-[#F5F0E6] group-hover:text-[#D8B776] transition-colors">
                    {category.name[language]}
                  </h3>
                  <p className="mt-2 text-xs sm:text-[13px] text-[#A69F93] leading-relaxed">
                    {category.description[language]}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#A69F93]/60 group-hover:text-[#C9A45E] transition-all duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 shrink-0 mt-8 rtl:rotate-180" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Gallery Exhibition Strip — Asymmetric Mosaic (Obsidian) */}
      <section className="bg-[#0B0B0A] text-[#F5F0E6] py-20 sm:py-28 lg:py-32">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <Reveal>
            <SectionHeader
              theme="dark"
              kicker={UI_COPY.sections.galleryKicker[language]}
              title={UI_COPY.sections.galleryTitle[language]}
              action={
                <button
                  type="button"
                  onClick={() => onNavigate({page: 'gallery'})}
                  className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#C9A45E] dk-link-underline hover:text-[#F5F0E6] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{UI_COPY.sections.viewGallery[language]}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                </button>
              }
            />
          </Reveal>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5">
            {showcaseGallery.map((item, idx) => {
              const spanClass =
                idx === 0 || idx === 3
                  ? 'lg:col-span-7 aspect-[16/10]'
                  : idx === 1 || idx === 2
                    ? 'lg:col-span-5 aspect-[4/3] lg:aspect-auto'
                    : 'lg:col-span-6 aspect-[16/10]';
              return (
                <Reveal key={item.id} delayMs={(idx % 3) * 70} className={spanClass}>
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(idx)}
                    className="group relative w-full h-full min-h-[220px] overflow-hidden bg-[#141311] text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45E]"
                  >
                    <DishImage
                      src={item.imageUrl}
                      alt={item.title[language]}
                      title={item.title[language]}
                      className="w-full h-full"
                      imgClassName="dk-image-zoom"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0A]/88 via-[#0B0B0A]/18 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-6">
                      <p className="font-display text-2xl sm:text-[1.7rem] font-medium text-[#F5F0E6]">
                        {item.title[language]}
                      </p>
                      <p className="text-xs text-[#F5F0E6]/78 mt-1 line-clamp-1">
                        {item.caption[language]}
                      </p>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Honest Guest Voices (Warm Limestone) */}
      <section className="bg-[#F5F0E6] text-[#1A1815] py-20 sm:py-26 lg:py-30">
        <Reveal className="max-w-5xl mx-auto px-5 sm:px-8 text-center">
          <OrnamentDivider theme="light" align="center" className="mb-7" />
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#96702E] mb-3">
            {UI_COPY.sections.reviewsKicker[language]}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.95rem] font-medium text-[#1A1815] text-balance">
            {UI_COPY.sections.reviewsTitle[language]}
          </h2>
          {approvedReviews.length > 0 ? (
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-10 text-start">
              {approvedReviews.map((rev) => (
                <article
                  key={rev.id}
                  className="pt-6 border-t border-[#1A1815]/15 flex flex-col justify-between gap-6"
                >
                  <div>
                    <div
                      className="flex items-center gap-1 text-[#96702E] mb-4"
                      aria-label={`${rev.rating} out of 5 stars`}
                    >
                      {Array.from({length: 5}).map((_, i) => (
                        <Star
                          key={i}
                          className="w-3.5 h-3.5"
                          fill={i < rev.rating ? 'currentColor' : 'none'}
                        />
                      ))}
                    </div>
                    <p className="font-display text-xl sm:text-[1.35rem] leading-snug text-[#1A1815] line-clamp-4">
                      “{rev.comment}”
                    </p>
                  </div>
                  <div className="text-xs text-[#5E564A]">
                    <p className="font-semibold text-[#1A1815]">{rev.authorName}</p>
                    <p className="capitalize mt-0.5">
                      {rev.visitType.replace('_', ' ')} · {rev.createdAtLabel}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 max-w-xl mx-auto">
              <p className="font-display italic text-2xl sm:text-3xl text-[#1A1815]/90">
                {UI_COPY.sections.reviewsEmptyTitle[language]}
              </p>
              <p className="mt-4 text-sm sm:text-base text-[#5E564A] leading-relaxed">
                {UI_COPY.sections.reviewsEmptyBody[language]}
              </p>
            </div>
          )}
          <div className="mt-10">
            <Button variant="outlineDark" onClick={() => onNavigate({page: 'reviews'})}>
              <span>{UI_COPY.nav.reviews[language]}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Button>
          </div>
        </Reveal>
      </section>

      {/* 8. Evening Table Invitation Split (Smoked Charcoal) */}
      <section className="bg-[#141311] text-[#F5F0E6] border-t border-[#F5F0E6]/8">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 overflow-hidden bg-[#0B0B0A]">
            <DishImage
              src={RESERVE_TABLE_IMAGE}
              alt="Candlelit private dining table at Dawat-e-Khaas"
              title={settings.name}
              className="w-full aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[500px]"
            />
          </div>

          <Reveal className="lg:col-span-6 px-5 sm:px-10 lg:px-16 py-16 sm:py-22 lg:py-24 flex flex-col justify-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A45E] mb-3.5">
              {UI_COPY.sections.visitKicker[language]}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[3.1rem] font-medium leading-[1.06] text-[#F5F0E6] text-balance">
              {UI_COPY.sections.visitTitle[language]}
            </h2>

            <div className="mt-9 space-y-4 text-sm sm:text-[15px] text-[#F5F0E6]/85 max-w-md">
              <div className="flex items-start gap-3.5">
                <MapPin className="w-4 h-4 text-[#C9A45E] shrink-0 mt-1" />
                <p className="leading-relaxed">{addressText}</p>
              </div>
              <div className="flex items-center gap-3.5">
                <Clock className="w-4 h-4 text-[#C9A45E] shrink-0" />
                <p>{hoursText}</p>
              </div>
              <div className="flex items-center gap-3.5">
                <Phone className="w-4 h-4 text-[#C9A45E] shrink-0" />
                <a
                  href={telHref}
                  className="hover:text-[#C9A45E] transition-colors tabular-nums"
                  dir="ltr"
                >
                  {settings.phoneDisplay}
                </a>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Button variant="gold" onClick={() => onNavigate({page: 'reserve'})}>
                {UI_COPY.sections.reserveAction[language]}
              </Button>
              <LinkButton
                variant="outlineLight"
                href={quickWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {UI_COPY.sections.whatsappLabel[language]}
              </LinkButton>
              <LinkButton variant="outlineLight" href={telHref}>
                {UI_COPY.sections.callLabel[language]}
              </LinkButton>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
