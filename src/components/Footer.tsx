import {Clock, Globe, Mail, MapPin, Phone} from 'lucide-react';
import {useCatalog} from '../context/CatalogContext';
import {useLanguage} from '../context/LanguageContext';
import {RESTAURANT_INFO, buildWhatsAppUrl} from '../data/verifiedData';
import {UI_COPY} from '../i18n/translations';
import type {AppRoute} from '../types/routes';
import {BrandCrest} from './BrandMark';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({onNavigate}: FooterProps) {
  const {language, toggleLanguage} = useLanguage();
  const {settings} = useCatalog();
  const year = new Date().getFullYear();

  const exploreLinks: Array<{label: string; route: AppRoute}> = [
    {label: UI_COPY.nav.home[language], route: {page: 'home'}},
    {label: UI_COPY.nav.menu[language], route: {page: 'menu', category: 'all'}},
    {label: UI_COPY.nav.offers[language], route: {page: 'offers'}},
    {label: UI_COPY.nav.about[language], route: {page: 'about'}},
    {label: UI_COPY.nav.gallery[language], route: {page: 'gallery'}},
  ];

  const serviceLinks: Array<{label: string; route: AppRoute}> = [
    {label: UI_COPY.nav.reserve[language], route: {page: 'reserve'}},
    {label: UI_COPY.nav.reviews[language], route: {page: 'reviews'}},
    {label: UI_COPY.nav.cart[language], route: {page: 'cart'}},
    {label: UI_COPY.nav.contact[language], route: {page: 'contact'}},
    {label: UI_COPY.nav.admin[language], route: {page: 'admin'}},
  ];

  const whatsappHref = buildWhatsAppUrl(
    'Assalam-o-Alaikum Dawat-e-Khaas, I would like to inquire about your menu and ordering.',
    settings.whatsappDigits
  );
  const telHref = `tel:+${settings.whatsappDigits}`;
  const addressText = language === 'en' ? settings.addressEn : settings.addressUr || settings.addressEn;
  const hoursText = language === 'en' ? settings.hoursEn : settings.hoursUr || settings.hoursEn;

  return (
    <footer className="relative bg-[#0B0B0A] text-[#F5F0E6]">
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A45E]/45 to-transparent"
        aria-hidden="true"
      />
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-20 md:py-24">
        {/* Editorial Closing Wordmark Row */}
        <div className="pb-14 mb-14 border-b border-[#F5F0E6]/10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-4 max-w-xl">
            <button
              type="button"
              onClick={() => onNavigate({page: 'home'})}
              className="inline-flex items-center gap-3.5 text-[#F5F0E6] hover:text-[#C9A45E] transition-colors cursor-pointer group"
            >
              <BrandCrest className="w-8 h-8 shrink-0 transition-transform duration-500 group-hover:rotate-45" />
              <span className="font-display text-4xl sm:text-5xl font-medium tracking-[0.02em]">
                {language === 'ur' ? RESTAURANT_INFO.nameUr : settings.name}
              </span>
            </button>
            <p className="text-sm text-[#A69F93] leading-relaxed">
              {UI_COPY.footer.description[language]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate({page: 'reserve'})}
              className="min-h-[46px] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] bg-[#C9A45E] text-[#0B0B0A] hover:bg-[#D8B776] hover:shadow-[0_8px_24px_-8px_rgba(201,164,94,0.45)] transition-all duration-300 cursor-pointer active:scale-[0.98] whitespace-nowrap"
            >
              {UI_COPY.sections.reserveAction[language]}
            </button>
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-2 min-h-[46px] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] border border-[#F5F0E6]/22 text-[#F5F0E6] hover:border-[#C9A45E] hover:text-[#C9A45E] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'اردو ورژن' : 'English'}</span>
            </button>
          </div>
        </div>

        {/* Balanced Navigation & Contact Directory */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A45E] mb-5">
              {UI_COPY.footer.explore[language]}
            </h3>
            <ul className="space-y-3 text-sm text-[#A69F93]">
              {exploreLinks.map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.route)}
                    className="dk-link-underline hover:text-[#F5F0E6] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A45E] mb-5">
              {UI_COPY.footer.dining[language]}
            </h3>
            <ul className="space-y-3 text-sm text-[#A69F93]">
              {serviceLinks.map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.route)}
                    className="dk-link-underline hover:text-[#F5F0E6] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="sm:col-span-2 lg:col-span-6 space-y-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A45E] mb-5">
              {UI_COPY.footer.contactHeading[language]}
            </h3>
            <div className="space-y-3.5 text-sm text-[#A69F93]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C9A45E] mt-1 shrink-0" />
                <span className="leading-relaxed text-[#F5F0E6]/85">{addressText}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-[#C9A45E] shrink-0" />
                <span>{hoursText}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Phone className="w-4 h-4 text-[#C9A45E] shrink-0" />
                <a
                  href={telHref}
                  className="text-[#F5F0E6] hover:text-[#C9A45E] transition-colors tabular-nums"
                  dir="ltr"
                >
                  {settings.phoneDisplay}
                </a>
                <span aria-hidden="true" className="text-[#F5F0E6]/25">
                  ·
                </span>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#C9A45E] dk-link-underline"
                >
                  WhatsApp
                </a>
              </div>
              {settings.email && (
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#C9A45E] shrink-0" />
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-[#F5F0E6] hover:text-[#C9A45E] transition-colors"
                    dir="ltr"
                  >
                    {settings.email}
                  </a>
                </div>
              )}
            </div>
            <p className="text-xs text-[#A69F93]/75 leading-relaxed pt-2">
              {UI_COPY.footer.socialNote[language]}
            </p>
          </div>
        </div>

        <div className="mt-16 pt-6 border-t border-[#F5F0E6]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A69F93]">
          <p>
            © {year} {UI_COPY.footer.copyright[language]}
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate({page: 'privacy'})}
              className="hover:text-[#F5F0E6] transition-colors cursor-pointer"
            >
              {UI_COPY.nav.privacy[language]}
            </button>
            <button
              type="button"
              onClick={() => onNavigate({page: 'terms'})}
              className="hover:text-[#F5F0E6] transition-colors cursor-pointer"
            >
              {UI_COPY.nav.terms[language]}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
