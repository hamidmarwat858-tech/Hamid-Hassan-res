import {ArrowRight, Clock, MapPin, Phone} from 'lucide-react';
import {useCatalog} from '../context/CatalogContext';
import {useLanguage} from '../context/LanguageContext';
import {ABOUT_HEARTH_IMAGE, AMBIANCE_IMAGE, VERIFIED_CATEGORIES} from '../data/verifiedData';
import type {AppRoute} from '../types/routes';
import {Button} from './Button';
import {DishImage} from './DishImage';
import {OrnamentDivider} from './OrnamentDivider';
import {Reveal} from './Reveal';

interface AboutViewProps {
  onNavigate: (route: AppRoute) => void;
}

export function AboutView({onNavigate}: AboutViewProps) {
  const {language} = useLanguage();
  const {settings} = useCatalog();
  const addressText = language === 'en' ? settings.addressEn : settings.addressUr || settings.addressEn;
  const hoursText = language === 'en' ? settings.hoursEn : settings.hoursUr || settings.hoursEn;
  const telHref = `tel:+${settings.whatsappDigits}`;

  return (
    <div className="bg-[#0B0B0A]">
      {/* Full-Bleed Dark Photographic Hero (transparent header compatible) */}
      <section className="relative min-h-[68vh] flex items-end bg-[#0B0B0A] text-[#F5F0E6] overflow-hidden">
        <div className="absolute inset-0">
          <DishImage
            src={ABOUT_HEARTH_IMAGE}
            alt="Charcoal fire and traditional grilling craft at Dawat-e-Khaas"
            title={settings.name}
            className="w-full h-full"
            priority
          />
        </div>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,11,10,0.72) 0%, rgba(11,11,10,0.35) 42%, rgba(11,11,10,0.9) 100%)',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none rtl:scale-x-[-1]"
          style={{
            background:
              'linear-gradient(90deg, rgba(11,11,10,0.88) 0%, rgba(11,11,10,0.52) 48%, transparent 100%)',
          }}
        />

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 pt-36 pb-16 md:pb-20">
          <div className="max-w-3xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A45E] mb-4">
              {language === 'en' ? 'Our House & Heritage' : 'دعوتِ خاص کا تعارف'}
            </p>
            <h1 className="font-display text-[clamp(2.6rem,5.4vw,4.7rem)] font-medium leading-[1.03] text-balance">
              {language === 'en' ? (
                <>
                  Traditional Flavors, <span className="italic font-normal text-[#D8B776]">Shared</span> Hospitality.
                </>
              ) : (
                'ڈیرہ اسماعیل خان میں روایتی پاکستانی ذائقے اور مہمان نوازی'
              )}
            </h1>
            <p className="mt-6 text-[15px] sm:text-lg text-[#F5F0E6]/78 leading-[1.7] max-w-2xl">
              {language === 'en'
                ? 'Serving Circular Road behind State Life Building East from 9:00 AM to 1:00 AM daily, Dawat-e-Khaas brings together charcoal BBQ feasts, signature handis, fragrant rice dishes, crisp starters, fast food combos, and classic desserts.'
                : 'ڈیرہ اسماعیل خان کے سرکلر روڈ پر اسٹیٹ لائف بلڈنگ ایسٹ کے پیچھے روزانہ صبح 9 بجے سے رات 1 بجے تک دعوتِ خاص چارکول باربی کیو، روایتی ہانڈی، خوشبودار پلاؤ، کرسپی اسٹارٹرز، فاسٹ فوڈ کومبوز اور شاہی ٹکڑے پیش کرتا ہے۔'}
            </p>
          </div>
        </div>
      </section>

      {/* Editorial Manifesto Pull Quote */}
      <section className="bg-[#FAF7F1] text-[#1A1815] py-20 sm:py-26">
        <Reveal className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <OrnamentDivider theme="light" align="center" className="mb-8" />
          <blockquote className="font-display italic text-2xl sm:text-4xl lg:text-[2.65rem] font-normal leading-[1.28] text-[#1A1815] text-balance">
            {language === 'en'
              ? '“A great dastarkhwan welcomes every generation — the warmth of live charcoal beside the comfort of dishes everyone remembers.”'
              : '“ایک بہترین دسترخوان ہر نسل کو خوش آمدید کہتا ہے — جہاں چارکول کی خوشبو اور روایتی ذائقے سب کو ایک میز پر جوڑ دیتے ہیں۔”'}
          </blockquote>
          <p className="mt-7 text-[11px] uppercase tracking-[0.22em] text-[#96702E]">
            {settings.name} · Dera Ismail Khan
          </p>
        </Reveal>
      </section>

      {/* Split Story — Dining Room */}
      <section className="bg-[#F5F0E6] text-[#1A1815] py-20 sm:py-28">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          <Reveal className="lg:col-span-6">
            <DishImage
              src={AMBIANCE_IMAGE}
              alt="Dawat-e-Khaas dining room interior with warm brass pendant lanterns"
              title={settings.name}
              className="w-full aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[460px]"
            />
          </Reveal>
          <Reveal className="lg:col-span-6 flex flex-col justify-center space-y-6" delayMs={80}>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#96702E]">
              {language === 'en' ? 'The Table' : 'ہمارا دسترخوان'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.95rem] font-medium text-[#1A1815] leading-[1.08]">
              {language === 'en' ? 'What We Serve' : 'ہمارے باورچی خانے سے'}
            </h2>
            <p className="text-[15px] text-[#5E564A] leading-[1.75] max-w-xl">
              {language === 'en'
                ? 'Rather than limiting guests to a single cuisine, our kitchen prepares family-scale sharing platters alongside comforting desi classics like Chicken Makhni Handi, Afghan Kabuli Pulao, slow-cooked Beef Haleem, and Shahi Tukray—paired with burgers, wings, mozzarella sticks, pizza, pasta, and Chinese selections.'
                : 'ہماری کوشش ہے کہ خاندان، دوست اور طلباء سب ایک ہی میز پر اپنی پسند کے کھانے سے لطف اندوز ہوں—چاہے وہ رائل باربی کیو فیسٹ ہو، چکن مکھنی ہانڈی، افغانی کابلی پلاؤ، بیف حلیم، یا فاسٹ فوڈ کومبو۔'}
            </p>

            <div className="pt-6 border-t border-[#1A1815]/12 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
              {VERIFIED_CATEGORIES.slice(0, 6).map((cat, idx) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onNavigate({page: 'menu', category: cat.id})}
                  className="group flex items-baseline gap-2.5 text-start font-medium text-[#1A1815] hover:text-[#96702E] transition-colors cursor-pointer"
                >
                  <span className="text-[11px] text-[#96702E] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="dk-link-underline">{cat.name[language]}</span>
                </button>
              ))}
            </div>

            <div className="pt-5 flex flex-wrap items-center gap-4">
              <Button variant="dark" onClick={() => onNavigate({page: 'menu', category: 'all'})}>
                <span>{language === 'en' ? 'Explore the Menu' : 'مینو دیکھیں'}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Button>
              <Button variant="outlineDark" onClick={() => onNavigate({page: 'reserve'})}>
                <span>{language === 'en' ? 'Reserve a Table' : 'میز بک کروائیں'}</span>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Practical Details Band */}
      <section className="bg-[#141311] text-[#F5F0E6] py-16 sm:py-20 border-t border-[#F5F0E6]/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="flex items-start gap-4">
            <MapPin className="w-5 h-5 text-[#C9A45E] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#C9A45E] mb-2">
                {language === 'en' ? 'Location' : 'پتہ'}
              </h3>
              <p className="text-sm text-[#F5F0E6]/85 leading-relaxed">{addressText}</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Clock className="w-5 h-5 text-[#C9A45E] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#C9A45E] mb-2">
                {language === 'en' ? 'Opening Hours' : 'اوقاتِ کار'}
              </h3>
              <p className="text-sm text-[#F5F0E6]/85">{hoursText}</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Phone className="w-5 h-5 text-[#C9A45E] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#C9A45E] mb-2">
                {language === 'en' ? 'Phone & WhatsApp' : 'فون اور واٹس ایپ'}
              </h3>
              <a
                href={telHref}
                className="text-sm font-medium text-[#F5F0E6] hover:text-[#C9A45E] transition-colors tabular-nums"
                dir="ltr"
              >
                {settings.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
