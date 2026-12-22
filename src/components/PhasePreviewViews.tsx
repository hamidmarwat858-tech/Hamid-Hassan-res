import React, {useEffect, useState} from 'react';
import {
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShoppingBag,
  Star,
} from 'lucide-react';
import {useCart} from '../context/CartContext';
import {useCatalog} from '../context/CatalogContext';
import {useLanguage} from '../context/LanguageContext';
import {useToast} from '../context/ToastContext';
import {
  AMBIANCE_IMAGE,
  GALLERY_ITEMS,
  HERO_IMAGE,
  buildWhatsAppUrl,
  formatPkr,
} from '../data/verifiedData';
import {
  fetchApprovedReviews,
  submitCustomerReview,
  type ReviewRecord,
  type ReviewVisitType,
} from '../services/adminService';
import {parseUserFacingError} from '../services/orderService';
import type {AppRoute} from '../types/routes';
import {Button} from './Button';
import {DishImage} from './DishImage';
import {OrnamentDivider} from './OrnamentDivider';
import {Reveal} from './Reveal';

export function OffersView({onNavigate}: {onNavigate: (route: AppRoute) => void}) {
  const {language} = useLanguage();
  const {dishes, offers, settings} = useCatalog();
  const {addItem} = useCart();

  const deals = dishes.filter((d) => d.tags.includes('deal'));
  const activeCustomOffers = offers.filter((o) => o.active);

  return (
    <div className="pt-20 bg-[#0B0B0A] text-[#F5F0E6] min-h-screen">
      <section className="bg-[#141311] py-16 sm:py-22 border-b border-[#F5F0E6]/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <OrnamentDivider theme="dark" align="left" className="mb-6" />
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A45E] mb-3">
            {language === 'en' ? 'Feasts & Promotions' : 'تصدیق شدہ آفرز'}
          </p>
          <h1 className="font-display text-[clamp(2.5rem,5vw,4.4rem)] font-medium leading-[1.04]">
            {language === 'en' ? (
              <>
                Signature <span className="italic font-normal text-[#D8B776]">Deals</span> & Sharing Platters
              </>
            ) : (
              'خصوصی ڈیلز اور آفرز'
            )}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#A69F93] max-w-2xl leading-relaxed">
            {language === 'en'
              ? 'Thoughtfully composed platters designed for couples, families, and solo cravings — with clear PKR pricing and genuine savings.'
              : 'جوڑوں، خاندانوں اور دوستوں کے لیے تیار کردہ خصوصی ڈیلز اور فیملی پلٹرز۔'}
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-16 sm:py-24 space-y-20 lg:space-y-28">
        {/* Admin-managed active custom offers */}
        {activeCustomOffers.map((offer, idx) => (
          <Reveal key={offer.id} delayMs={60}>
            <article className="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center pb-16 border-b border-[#F5F0E6]/10">
              {offer.imageUrl && (
                <div className={`lg:col-span-6 overflow-hidden bg-[#141311] ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <DishImage
                    src={offer.imageUrl}
                    alt={language === 'en' ? offer.titleEn : offer.titleUr || offer.titleEn}
                    title={offer.titleEn}
                    className="w-full aspect-[4/3]"
                    imgClassName="dk-image-zoom"
                  />
                </div>
              )}
              <div className={`${offer.imageUrl ? 'lg:col-span-6' : 'lg:col-span-12 max-w-3xl'} flex flex-col justify-center ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#C9A45E] mb-4">
                  <span>{language === 'en' ? 'Limited Promotion' : 'خصوصی پروموشن'}</span>
                  {offer.discountLabel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{offer.discountLabel}</span>
                    </>
                  )}
                  {offer.validUntil && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#A69F93]">
                        {language === 'en' ? `Valid until ${offer.validUntil}` : `آخری تاریخ ${offer.validUntil}`}
                      </span>
                    </>
                  )}
                </div>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-medium text-[#F5F0E6] leading-tight">
                  {language === 'en' ? offer.titleEn : offer.titleUr || offer.titleEn}
                </h2>
                <p className="mt-4 text-[15px] text-[#A69F93] leading-relaxed">
                  {language === 'en' ? offer.descriptionEn : offer.descriptionUr || offer.descriptionEn}
                </p>

                <div className="mt-8 pt-6 border-t border-[#F5F0E6]/10 flex flex-wrap items-center justify-between gap-5">
                  <div className="flex items-baseline gap-3 tabular-nums" dir="ltr">
                    {offer.pricePkr !== null && (
                      <span className="font-display text-3xl font-semibold text-[#C9A45E]">
                        {formatPkr(offer.pricePkr)}
                      </span>
                    )}
                    {offer.originalPricePkr !== null && (
                      <span className="text-sm text-[#A69F93] line-through">
                        {formatPkr(offer.originalPricePkr)}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    {offer.linkedDishSlug && (
                      <Button
                        variant="gold"
                        onClick={() => onNavigate({page: 'food', slug: offer.linkedDishSlug})}
                      >
                        {language === 'en' ? 'View Deal Details' : 'تفصیلات دیکھیں'}
                      </Button>
                    )}
                    <a
                      href={buildWhatsAppUrl(
                        `Assalam-o-Alaikum Dawat-e-Khaas, I would like to inquire about the offer: ${offer.titleEn}.`,
                        settings.whatsappDigits
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-11 inline-flex items-center gap-2 px-5 text-xs font-semibold uppercase tracking-[0.14em] border border-[#F5F0E6]/25 text-[#F5F0E6] hover:border-[#C9A45E] hover:text-[#C9A45E] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{language === 'en' ? 'Ask on WhatsApp' : 'واٹس ایپ پر پوچھیں'}</span>
                    </a>
                  </div>
                </div>
              </div>
            </article>
          </Reveal>
        ))}

        {/* Verified menu deal platters */}
        {deals.map((deal, idx) => {
          const reverse = idx % 2 === 1;
          const savings =
            deal.originalPricePkr && deal.pricePkr ? deal.originalPricePkr - deal.pricePkr : null;
          return (
            <Reveal key={deal.id} delayMs={60}>
              <article className="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
                <button
                  type="button"
                  onClick={() => onNavigate({page: 'food', slug: deal.slug})}
                  className={`lg:col-span-6 block w-full aspect-[4/3] overflow-hidden bg-[#141311] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45E] ${
                    reverse ? 'lg:order-2' : ''
                  }`}
                >
                  <DishImage
                    src={deal.imageUrl}
                    alt={deal.name[language]}
                    title={deal.name[language]}
                    className="w-full h-full"
                    imgClassName="dk-image-zoom"
                  />
                </button>
                <div className={`lg:col-span-6 flex flex-col justify-center ${reverse ? 'lg:order-1' : ''}`}>
                  <div className="flex flex-wrap items-center gap-2.5 text-[11px] uppercase tracking-[0.18em] text-[#A69F93] mb-4">
                    <span className="text-[#C9A45E] tabular-nums">{String(idx + 1).padStart(2, '0')}</span>
                    <span aria-hidden="true">·</span>
                    <span>{deal.serves?.[language]}</span>
                    {savings && savings > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#C9A45E] font-semibold tabular-nums">
                          {language === 'en' ? 'Save' : 'بچت'} {formatPkr(savings)}
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.95rem] font-medium text-[#F5F0E6] leading-[1.06]">
                    <button
                      type="button"
                      onClick={() => onNavigate({page: 'food', slug: deal.slug})}
                      className="text-start hover:text-[#D8B776] transition-colors cursor-pointer"
                    >
                      {deal.name[language]}
                    </button>
                  </h2>
                  <p className="mt-4 text-[15px] text-[#A69F93] leading-relaxed max-w-lg">
                    {deal.description[language]}
                  </p>
                  {deal.contents && (
                    <ul className="mt-7 pt-5 border-t border-[#F5F0E6]/10 grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-5 text-[13px] text-[#F5F0E6]/88">
                      {deal.contents.map((c, cIdx) => (
                        <li key={cIdx} className="flex items-center gap-2.5">
                          <span className="w-1 h-1 rotate-45 bg-[#C9A45E] shrink-0" />
                          <span>{c[language]}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-8 pt-6 border-t border-[#F5F0E6]/10 flex flex-wrap items-center justify-between gap-5">
                    <div className="flex items-baseline gap-3 tabular-nums" dir="ltr">
                      {deal.pricePkr && (
                        <span className="font-display text-3xl sm:text-4xl font-semibold text-[#C9A45E]">
                          {formatPkr(deal.pricePkr)}
                        </span>
                      )}
                      {deal.originalPricePkr && (
                        <span className="text-sm text-[#A69F93] line-through">
                          {formatPkr(deal.originalPricePkr)}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      <Button variant="gold" onClick={() => addItem(deal, 1)}>
                        <ShoppingBag className="w-4 h-4" />
                        <span>{language === 'en' ? 'Add to Cart' : 'کارٹ میں شامل'}</span>
                      </Button>
                      <button
                        type="button"
                        onClick={() => onNavigate({page: 'food', slug: deal.slug})}
                        className="dk-link-underline text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F0E6] hover:text-[#C9A45E] transition-colors cursor-pointer py-2"
                      >
                        {language === 'en' ? 'View Details' : 'تفصیلات'}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </section>
    </div>
  );
}

export function GalleryView({onOpenLightbox}: {onOpenLightbox: (index: number) => void}) {
  const {language} = useLanguage();

  return (
    <div className="bg-[#0B0B0A] text-[#F5F0E6] min-h-screen">
      {/* Full-Bleed Dark Exhibition Hero (transparent header compatible) */}
      <section className="relative min-h-[54vh] flex items-end bg-[#0B0B0A] overflow-hidden">
        <div className="absolute inset-0">
          <DishImage
            src={HERO_IMAGE}
            alt="Dawat-e-Khaas culinary exhibition"
            className="w-full h-full"
            priority
          />
        </div>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,11,10,0.74) 0%, rgba(11,11,10,0.45) 45%, rgba(11,11,10,0.96) 100%)',
          }}
        />
        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 pt-32 pb-14">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A45E] mb-3">
            {language === 'en' ? 'Visual Archive' : 'تصویری گیلری'}
          </p>
          <h1 className="font-display text-[clamp(2.6rem,5.4vw,4.6rem)] font-medium leading-[1.02]">
            {language === 'en' ? (
              <>
                The <span className="italic font-normal text-[#D8B776]">Exhibition</span> Gallery
              </>
            ) : (
              'گیلری'
            )}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#F5F0E6]/75 max-w-xl leading-relaxed">
            {language === 'en'
              ? 'Charcoal smoke, burnished brass, hand-ground spices, and the quiet warmth of Dawat-e-Khaas after dusk.'
              : 'چارکول کے دھوئیں، روایتی مصالحوں اور دعوتِ خاص کے پُرسکون ماحول کی جھلکیاں۔'}
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 py-14 sm:py-20 pb-28">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5">
          {GALLERY_ITEMS.map((item, idx) => {
            const pattern = idx % 5;
            const spanClass =
              pattern === 0
                ? 'lg:col-span-7 aspect-[16/10]'
                : pattern === 1
                  ? 'lg:col-span-5 aspect-[4/3] lg:aspect-auto'
                  : 'lg:col-span-4 aspect-[4/3]';
            return (
              <Reveal key={item.id} delayMs={(idx % 3) * 60} className={spanClass}>
                <button
                  type="button"
                  onClick={() => onOpenLightbox(idx)}
                  className="group relative w-full h-full min-h-[240px] text-start bg-[#141311] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45E]"
                >
                  <DishImage
                    src={item.imageUrl}
                    alt={item.title[language]}
                    title={item.title[language]}
                    className="w-full h-full"
                    imgClassName="dk-image-zoom"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0A]/90 via-[#0B0B0A]/15 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-6">
                    <p className="font-display text-2xl font-medium text-[#F5F0E6]">
                      {item.title[language]}
                    </p>
                    <p className="mt-1 text-xs text-[#F5F0E6]/78 line-clamp-2">
                      {item.caption[language]}
                    </p>
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function ReviewsView() {
  const {language} = useLanguage();
  const {notify} = useToast();

  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [visitType, setVisitType] = useState<ReviewVisitType>('dine_in');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchApprovedReviews()
      .then((list) => {
        if (active) setReviews(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await submitCustomerReview({authorName, rating, comment, visitType});
      setSubmitted(true);
      setAuthorName('');
      setComment('');
      setRating(5);
      notify(
        language === 'en'
          ? 'Thank you! Your review was submitted for moderation.'
          : 'شکریہ! آپ کا تبصرہ منظوری کے لیے جمع ہو گیا۔',
        'success'
      );
    } catch (err) {
      setErrorMsg(parseUserFacingError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-20 bg-[#F5F0E6] text-[#1A1815] min-h-screen">
      <section className="bg-[#141311] text-[#F5F0E6] py-16 sm:py-22 border-b border-[#F5F0E6]/10">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center">
          <OrnamentDivider theme="dark" align="center" className="mb-6" />
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A45E] mb-3">
            {language === 'en' ? 'Customer Reviews' : 'مہمانوں کے تبصرے'}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.7rem] font-medium leading-[1.06]">
            {language === 'en' ? 'Genuine Guest Reflections' : 'صرف حقیقی تبصرے'}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#A69F93] max-w-xl mx-auto leading-relaxed">
            {language === 'en'
              ? 'We never publish fabricated testimonials. Every reflection below is written by a real guest and reviewed before publication.'
              : 'ہم جعلی تبصرے شامل نہیں کرتے۔ ہر تبصرہ تصدیق کے بعد شائع کیا جاتا ہے۔'}
          </p>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-14 py-16 sm:py-22 pb-28 grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
        {/* Left: Approved Reviews */}
        <div className="lg:col-span-7 space-y-8">
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1A1815] pb-4 border-b border-[#1A1815]/12">
            {language === 'en' ? 'Published Voices' : 'شائع شدہ تبصرے'}
          </h2>

          {loading ? (
            <div className="py-12 flex items-center gap-3 text-sm text-[#5E564A]">
              <Loader2 className="w-4 h-4 animate-spin text-[#96702E]" />
              <span>{language === 'en' ? 'Loading reviews...' : 'لوڈ ہو رہا ہے...'}</span>
            </div>
          ) : reviews.length === 0 ? (
            <div className="py-14 space-y-3">
              <p className="font-display italic text-2xl sm:text-3xl text-[#1A1815]/90">
                {language === 'en'
                  ? 'No reviews have been published yet.'
                  : 'ابھی کوئی تبصرہ شائع نہیں ہوا۔'}
              </p>
              <p className="text-sm sm:text-base text-[#5E564A] leading-relaxed max-w-lg">
                {language === 'en'
                  ? 'Have you dined with us or ordered from Dawat-e-Khaas? Be the first to share your honest feedback.'
                  : 'اگر آپ نے دعوتِ خاص سے کھانا کھایا ہے تو اپنا تجربہ یہاں بیان کریں۔'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#1A1815]/12">
              {reviews.map((rev) => (
                <article key={rev.id} className="py-8 space-y-4">
                  <div className="flex items-center gap-1 text-[#96702E]">
                    {Array.from({length: 5}).map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4"
                        fill={i < rev.rating ? 'currentColor' : 'none'}
                      />
                    ))}
                  </div>
                  <p className="font-display text-2xl leading-snug text-[#1A1815]">
                    “{rev.comment}”
                  </p>
                  <div className="text-xs text-[#5E564A]">
                    <span className="font-semibold text-[#1A1815]">{rev.authorName}</span>
                    <span className="mx-2 opacity-40">·</span>
                    <span className="capitalize">
                      {rev.visitType.replace('_', ' ')} · {rev.createdAtLabel}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Right: Review Submission Form */}
        <aside className="lg:col-span-5 bg-[#FAF7F1] p-7 sm:p-10 space-y-6 lg:sticky lg:top-28 border border-[#1A1815]/10">
          <h2 className="font-display text-3xl font-medium text-[#1A1815]">
            {language === 'en' ? 'Share Your Experience' : 'اپنا تبصرہ لکھیں'}
          </h2>

          {submitted ? (
            <div className="space-y-5 py-4">
              <CheckCircle2 className="w-8 h-8 text-[#2D6A4F]" />
              <p className="text-sm text-[#1A1815] leading-relaxed">
                {language === 'en'
                  ? 'Thank you for sharing your feedback! Your review has been received and will appear publicly once approved by our team.'
                  : 'شکریہ! آپ کا تبصرہ موصول ہو گیا ہے اور تصدیق کے بعد شائع کیا جائے گا۔'}
              </p>
              <Button variant="outlineDark" onClick={() => setSubmitted(false)}>
                {language === 'en' ? 'Write Another Review' : 'ایک اور تبصرہ لکھیں'}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#5E564A] block mb-2.5">
                  {language === 'en' ? 'Rating' : 'ریٹنگ'}
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-pressed={star <= rating}
                      className="p-1 text-[#96702E] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45E]"
                      aria-label={language === 'en' ? `Rate ${star} stars` : `${star} ستارے دیں`}
                    >
                      <Star className="w-6 h-6" fill={star <= rating ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
              </div>

              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#5E564A] block mb-1.5">
                  {language === 'en' ? 'Your Name *' : 'آپ کا نام *'}
                </span>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-0 py-2.5 text-sm bg-transparent border-b border-[#1A1815]/25 focus:outline-none focus:border-[#96702E] transition-colors"
                />
              </label>

              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#5E564A] block mb-1.5">
                  {language === 'en' ? 'Experience Type' : 'تجربے کی قسم'}
                </span>
                <select
                  value={visitType}
                  onChange={(e) => setVisitType(e.target.value as ReviewVisitType)}
                  className="w-full px-0 py-2.5 text-sm bg-transparent border-b border-[#1A1815]/25 focus:outline-none focus:border-[#96702E]"
                >
                  <option value="dine_in">{language === 'en' ? 'Dine-In' : 'ڈائن ان'}</option>
                  <option value="delivery">{language === 'en' ? 'Delivery' : 'ڈیلیوری'}</option>
                  <option value="pickup">{language === 'en' ? 'Pickup' : 'پک اپ'}</option>
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#5E564A] block mb-1.5">
                  {language === 'en' ? 'Your Review *' : 'آپ کی رائے *'}
                </span>
                <textarea
                  rows={4}
                  required
                  minLength={10}
                  maxLength={800}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={
                    language === 'en'
                      ? 'Share your thoughts on the food, service, or atmosphere...'
                      : 'کھانے اور سروس کے بارے میں اپنی رائے لکھیں...'
                  }
                  className="w-full px-0 py-2.5 text-sm bg-transparent border-b border-[#1A1815]/25 focus:outline-none focus:border-[#96702E] transition-colors"
                />
              </label>

              {errorMsg && (
                <p role="alert" className="text-xs text-[#8C3F2B]">
                  {errorMsg}
                </p>
              )}

              <Button type="submit" variant="dark" disabled={submitting} className="w-full mt-2">
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {submitting
                    ? language === 'en'
                      ? 'Submitting...'
                      : 'جمع ہو رہا ہے...'
                    : language === 'en'
                      ? 'Submit Review'
                      : 'تبصرہ جمع کریں'}
                </span>
              </Button>
            </form>
          )}
        </aside>
      </section>
    </div>
  );
}

export function ContactView() {
  const {language} = useLanguage();
  const {settings} = useCatalog();

  const address = language === 'en' ? settings.addressEn : settings.addressUr || settings.addressEn;
  const hours = language === 'en' ? settings.hoursEn : settings.hoursUr || settings.hoursEn;
  const waHref = buildWhatsAppUrl(
    'Assalam-o-Alaikum Dawat-e-Khaas, I have a question.',
    settings.whatsappDigits
  );
  const telHref = `tel:+${settings.whatsappDigits}`;

  return (
    <div className="bg-[#0B0B0A] text-[#F5F0E6] min-h-screen">
      {/* Full-Bleed Architectural Hero (transparent header compatible) */}
      <section className="relative min-h-[54vh] flex items-end bg-[#0B0B0A] overflow-hidden">
        <div className="absolute inset-0">
          <DishImage
            src={AMBIANCE_IMAGE}
            alt="Dawat-e-Khaas dining hall interior"
            title={settings.name}
            className="w-full h-full"
            priority
          />
        </div>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,11,10,0.74) 0%, rgba(11,11,10,0.45) 45%, rgba(11,11,10,0.94) 100%)',
          }}
        />
        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 pt-32 pb-14">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A45E] mb-3">
            {language === 'en' ? 'Contact & Directions' : 'ہم سے رابطہ کریں'}
          </p>
          <h1 className="font-display text-[clamp(2.6rem,5.4vw,4.6rem)] font-medium leading-[1.02]">
            {language === 'en' ? (
              <>
                Visit <span className="italic font-normal text-[#D8B776]">{settings.name}</span>
              </>
            ) : (
              'دعوتِ خاص کا پتہ اور رابطہ'
            )}
          </h1>
        </div>
      </section>

      <section className="bg-[#F5F0E6] text-[#1A1815]">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 px-5 sm:px-10 lg:px-14 py-16 sm:py-24 space-y-8">
            <div className="pb-7 border-b border-[#1A1815]/12 flex items-start gap-4">
              <MapPin className="w-5 h-5 text-[#96702E] mt-1 shrink-0" />
              <div>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E564A] mb-2">
                  {language === 'en' ? 'Address' : 'پتہ'}
                </h2>
                <p className="text-base sm:text-lg text-[#1A1815] leading-relaxed">{address}</p>
              </div>
            </div>

            <div className="pb-7 border-b border-[#1A1815]/12 flex items-start gap-4">
              <Clock className="w-5 h-5 text-[#96702E] mt-1 shrink-0" />
              <div>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E564A] mb-2">
                  {language === 'en' ? 'Opening Hours' : 'اوقاتِ کار'}
                </h2>
                <p className="text-base sm:text-lg text-[#1A1815]">{hours}</p>
              </div>
            </div>

            <div className="pb-7 border-b border-[#1A1815]/12 flex items-start gap-4">
              <Phone className="w-5 h-5 text-[#96702E] mt-1 shrink-0" />
              <div>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E564A] mb-2">
                  {language === 'en' ? 'Phone & WhatsApp' : 'فون اور واٹس ایپ'}
                </h2>
                <a
                  href={telHref}
                  className="text-lg font-semibold text-[#1A1815] hover:text-[#96702E] transition-colors tabular-nums"
                  dir="ltr"
                >
                  {settings.phoneDisplay}
                </a>
              </div>
            </div>

            {settings.email && (
              <div className="pb-7 border-b border-[#1A1815]/12 flex items-start gap-4">
                <Mail className="w-5 h-5 text-[#96702E] mt-1 shrink-0" />
                <div>
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5E564A] mb-2">
                    {language === 'en' ? 'Email' : 'ای میل'}
                  </h2>
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-base sm:text-lg text-[#1A1815] hover:text-[#96702E] transition-colors"
                    dir="ltr"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>
            )}

            <div className="pt-2 flex flex-wrap gap-4">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] bg-[#141311] text-[#F5F0E6] hover:bg-[#C9A45E] hover:text-[#0B0B0A] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
              <a
                href={telHref}
                className="min-h-[44px] inline-flex items-center gap-2 px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] border border-[#1A1815]/25 text-[#1A1815] hover:border-[#96702E] hover:text-[#96702E] transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>{language === 'en' ? 'Call Now' : 'کال کریں'}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#141311] text-[#F5F0E6] px-5 sm:px-10 lg:px-14 py-16 sm:py-24 flex flex-col justify-center">
            <OrnamentDivider theme="dark" align="left" className="mb-7" />
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C9A45E] mb-3">
              {language === 'en' ? 'Directions' : 'راستہ'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[3rem] font-medium leading-[1.08]">
              {language === 'en' ? 'Find Us in Dera Ismail Khan' : 'گوگل میپس'}
            </h2>
            <p className="mt-4 text-[15px] text-[#A69F93] leading-relaxed max-w-md">{address}</p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.addressEn)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-9 self-start min-h-[44px] inline-flex items-center gap-2 px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] border border-[#C9A45E]/70 text-[#C9A45E] hover:bg-[#C9A45E] hover:text-[#0B0B0A] transition-colors"
            >
              {language === 'en' ? 'Open in Google Maps' : 'گوگل میپس میں کھولیں'}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
