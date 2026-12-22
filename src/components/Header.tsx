import {useEffect, useState} from 'react';
import {Globe, Menu, MessageCircle, X} from 'lucide-react';
import {useCatalog} from '../context/CatalogContext';
import {useLanguage} from '../context/LanguageContext';
import {RESTAURANT_INFO, buildWhatsAppUrl} from '../data/verifiedData';
import {UI_COPY} from '../i18n/translations';
import type {AppRoute} from '../types/routes';
import {BrandCrest} from './BrandMark';

interface HeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export function Header({currentRoute, onNavigate}: HeaderProps) {
  const {language, toggleLanguage} = useLanguage();
  const {settings} = useCatalog();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = 'hidden';
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEsc);
    };
  }, [mobileOpen]);

  const primaryLinks: Array<{label: string; route: AppRoute; page: AppRoute['page']}> = [
    {label: UI_COPY.nav.home[language], route: {page: 'home'}, page: 'home'},
    {label: UI_COPY.nav.menu[language], route: {page: 'menu', category: 'all'}, page: 'menu'},
    {label: UI_COPY.nav.about[language], route: {page: 'about'}, page: 'about'},
    {label: UI_COPY.nav.gallery[language], route: {page: 'gallery'}, page: 'gallery'},
    {label: UI_COPY.nav.contact[language], route: {page: 'contact'}, page: 'contact'},
  ];

  const secondaryLinks: Array<{label: string; route: AppRoute}> = [
    {label: UI_COPY.nav.offers[language], route: {page: 'offers'}},
    {label: UI_COPY.nav.reserve[language], route: {page: 'reserve'}},
    {label: UI_COPY.nav.reviews[language], route: {page: 'reviews'}},
    {label: UI_COPY.nav.cart[language], route: {page: 'cart'}},
    {label: UI_COPY.nav.admin[language], route: {page: 'admin'}},
  ];

  const handleNav = (route: AppRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  const heroPages = new Set<AppRoute['page']>(['home', 'about', 'menu', 'gallery', 'contact']);
  const isTransparentHero = heroPages.has(currentRoute.page) && !scrolled && !mobileOpen;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        isTransparentHero
          ? 'bg-gradient-to-b from-[#0B0B0A]/80 via-[#0B0B0A]/30 to-transparent border-b border-transparent'
          : 'bg-[#0B0B0A]/94 backdrop-blur-md border-b border-[#C9A45E]/18'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 h-16 md:h-20 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Clean single-line display wordmark with subtle crest */}
        <button
          type="button"
          onClick={() => handleNav({page: 'home'})}
          className="group inline-flex items-center gap-2 sm:gap-2.5 text-[#F5F0E6] hover:text-[#C9A45E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45E]"
        >
          <BrandCrest className="w-[18px] h-[18px] sm:w-[20px] sm:h-[20px] lg:w-[22px] lg:h-[22px] shrink-0 transition-transform duration-500 group-hover:rotate-45" />
          <span className="font-display text-[1.4rem] md:text-[1.45rem] lg:text-[1.9rem] font-semibold tracking-[0.04em]">
            {language === 'ur' ? RESTAURANT_INFO.nameUr : settings.name}
          </span>
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-5 lg:gap-8 xl:gap-10">
          {primaryLinks.map((item) => {
            const active =
              currentRoute.page === item.page ||
              (item.page === 'menu' && currentRoute.page === 'food');
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.route)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1.5 text-[12px] font-medium uppercase tracking-[0.12em] whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45E] ${
                  active ? 'text-[#C9A45E]' : 'dk-link-underline text-[#F5F0E6]/85 hover:text-[#F5F0E6]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-px bg-[#C9A45E]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single refined primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav({page: 'offers'})}
            className={`hidden md:inline-flex items-center justify-center min-h-[40px] px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45E] ${
              isTransparentHero
                ? 'border border-[#C9A45E]/70 text-[#F5F0E6] hover:bg-[#C9A45E] hover:text-[#0B0B0A] hover:shadow-[0_6px_20px_-6px_rgba(201,164,94,0.45)]'
                : 'bg-[#C9A45E] text-[#0B0B0A] hover:bg-[#D8B776] hover:shadow-[0_6px_20px_-6px_rgba(201,164,94,0.45)]'
            }`}
          >
            {UI_COPY.nav.orderNow[language]}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#F5F0E6] hover:text-[#C9A45E] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45E]"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-6 h-6" strokeWidth={1.5} /> : <Menu className="w-6 h-6" strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {/* Full-Height Editorial Mobile Navigation Overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-x-0 top-16 bottom-0 bg-[#0B0B0A]/98 backdrop-blur-xl px-6 pt-8 pb-10 flex flex-col justify-between overflow-y-auto animate-fade-in-up border-t border-[#C9A45E]/18">
          <nav className="flex flex-col" aria-label="Mobile navigation">
            {primaryLinks.map((item, idx) => {
              const active =
                currentRoute.page === item.page ||
                (item.page === 'menu' && currentRoute.page === 'food');
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-4 border-b border-[#F5F0E6]/10 flex items-baseline justify-between text-start cursor-pointer transition-colors ${
                    active ? 'text-[#C9A45E]' : 'text-[#F5F0E6] hover:text-[#C9A45E]'
                  }`}
                >
                  <span className="font-display text-3xl font-medium">{item.label}</span>
                  <span className="text-xs text-[#A69F93] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </button>
              );
            })}

            <div className="pt-7 grid grid-cols-2 gap-x-6 gap-y-3.5">
              {secondaryLinks.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className="text-start text-sm text-[#A69F93] hover:text-[#F5F0E6] transition-colors cursor-pointer py-1"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </nav>

          <div className="pt-8 mt-8 border-t border-[#F5F0E6]/10 space-y-3">
            <button
              type="button"
              onClick={() => handleNav({page: 'offers'})}
              className="w-full min-h-[48px] text-xs font-semibold uppercase tracking-[0.12em] bg-[#C9A45E] text-[#0B0B0A] hover:bg-[#D8B776] transition-colors cursor-pointer active:scale-[0.99]"
            >
              {UI_COPY.nav.orderNow[language]}
            </button>
            <div className="grid grid-cols-2 gap-3">
              <a
                href={buildWhatsAppUrl(
                  'Assalam-o-Alaikum Dawat-e-Khaas, I would like to order.',
                  settings.whatsappDigits
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] text-xs font-medium border border-[#F5F0E6]/20 text-[#F5F0E6] hover:border-[#C9A45E] hover:text-[#C9A45E] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  toggleLanguage();
                  setMobileOpen(false);
                }}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] text-xs font-medium border border-[#F5F0E6]/20 text-[#F5F0E6] hover:border-[#C9A45E] hover:text-[#C9A45E] transition-colors cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{language === 'en' ? 'اردو' : 'English'}</span>
              </button>
            </div>
            <p className="text-xs text-[#A69F93] pt-2 text-center leading-relaxed">
              {language === 'en' ? settings.hoursEn : settings.hoursUr || settings.hoursEn}
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
