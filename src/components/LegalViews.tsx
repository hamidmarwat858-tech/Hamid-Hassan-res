import {useCatalog} from '../context/CatalogContext';
import {useLanguage} from '../context/LanguageContext';
import {OrnamentDivider} from './OrnamentDivider';

export function PrivacyPolicyView() {
  const {language} = useLanguage();
  const {settings} = useCatalog();

  return (
    <div className="pt-20 bg-[#F5F0E6] text-[#1A1815] min-h-screen">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-16 md:py-24">
        <OrnamentDivider theme="light" align="left" className="mb-6" />
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#96702E] mb-3">
          {language === 'en' ? 'Legal' : 'قانونی معلومات'}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1A1815]">
          {language === 'en' ? 'Privacy Policy' : 'پرائیویسی پالیسی'}
        </h1>
        <p className="mt-3 text-sm text-[#5E564A]">
          {language === 'en'
            ? 'Applies to Dawat-e-Khaas (Circular Road, Dera Ismail Khan).'
            : 'دعوتِ خاص (سرکلر روڈ، ڈیرہ اسماعیل خان) کے لیے لاگو۔'}
        </p>

        <div className="mt-12 space-y-9 border-t border-[#1A1815]/12 pt-10 text-sm sm:text-base text-[#5E564A] leading-[1.8]">
          <section>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1A1815] mb-2.5">
              {language === 'en' ? '1. Information You Provide' : '1. آپ کی فراہم کردہ معلومات'}
            </h2>
            <p>
              {language === 'en'
                ? 'When placing a food order, requesting a table reservation, submitting a review, or contacting us, we collect only the details necessary to fulfill your request—such as your name, phone number, delivery address, booking date and time, and any special instructions.'
                : 'آرڈر، میز بکنگ، تبصرہ یا رابطہ کرتے وقت ہم صرف وہ معلومات لیتے ہیں جو آپ کی درخواست مکمل کرنے کے لیے ضروری ہوں، جیسے نام، فون نمبر، پتہ، تاریخ اور وقت۔'}
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1A1815] mb-2.5">
              {language === 'en' ? '2. How We Use Information' : '2. معلومات کا استعمال'}
            </h2>
            <p>
              {language === 'en'
                ? 'Your details are used strictly to prepare and deliver orders, confirm table bookings, respond to inquiries, and improve service quality. We do not sell or rent personal customer information to third parties.'
                : 'آپ کی معلومات صرف آرڈر کی تیاری، ڈیلیوری، میز بکنگ کی تصدیق اور رابطے کے جواب کے لیے استعمال ہوتی ہیں۔ ہم ذاتی معلومات کسی تیسرے فریق کو فروخت نہیں کرتے۔'}
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1A1815] mb-2.5">
              {language === 'en' ? '3. Local Preferences' : '3. مقامی ترجیحات'}
            </h2>
            <p>
              {language === 'en'
                ? 'This website stores your selected language preference (English or Urdu) in your browser so pages open in your preferred reading direction.'
                : 'یہ ویب سائٹ آپ کی زبان کی ترجیح (انگریزی یا اردو) آپ کے براؤزر میں محفوظ رکھتی ہے تاکہ ہر صفحہ آپ کی پسند کے مطابق کھلے۔'}
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1A1815] mb-2.5">
              {language === 'en' ? '4. Contact for Privacy Requests' : '4. پرائیویسی رابطہ'}
            </h2>
            <p>
              {language === 'en'
                ? `To update or remove information submitted to ${settings.name}, please call or message ${settings.phoneDisplay} during opening hours (${settings.hoursEn}).`
                : `اپنی معلومات میں تبدیلی یا حذف کرنے کے لیے اوقاتِ کار میں ${settings.phoneDisplay} پر رابطہ کریں۔`}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function TermsView() {
  const {language} = useLanguage();
  const {settings} = useCatalog();

  return (
    <div className="pt-20 bg-[#F5F0E6] text-[#1A1815] min-h-screen">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-16 md:py-24">
        <OrnamentDivider theme="light" align="left" className="mb-6" />
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#96702E] mb-3">
          {language === 'en' ? 'Legal' : 'قانونی معلومات'}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1A1815]">
          {language === 'en' ? 'Terms & Conditions' : 'شرائط و ضوابط'}
        </h1>
        <p className="mt-3 text-sm text-[#5E564A]">
          {language === 'en'
            ? 'Governing orders, menu prices, and reservations at Dawat-e-Khaas.'
            : 'دعوتِ خاص پر آرڈرز، قیمتوں اور میز بکنگ کے قواعد۔'}
        </p>

        <div className="mt-12 space-y-9 border-t border-[#1A1815]/12 pt-10 text-sm sm:text-base text-[#5E564A] leading-[1.8]">
          <section>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1A1815] mb-2.5">
              {language === 'en' ? '1. Menu Pricing & Availability' : '1. مینو کی قیمتیں اور دستیابی'}
            </h2>
            <p>
              {language === 'en'
                ? 'Confirmed prices are shown in Pakistani Rupees (PKR). Items marked "Price on inquiry" must be confirmed directly with the restaurant by phone or WhatsApp before placing an order.'
                : 'تصدیق شدہ قیمتیں پاکستانی روپے میں درج ہیں۔ جن اشیاء پر "قیمت رابطے پر" لکھا ہے ان کی تصدیق آرڈر سے پہلے فون یا واٹس ایپ پر کریں۔'}
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1A1815] mb-2.5">
              {language === 'en' ? '2. Delivery Charges & Confirmation' : '2. ڈیلیوری چارجز اور تصدیق'}
            </h2>
            <p>
              {language === 'en'
                ? 'No order is considered finalized until confirmed directly by Dawat-e-Khaas staff. Any applicable delivery fee is confirmed based on your area in Dera Ismail Khan.'
                : 'کوئی بھی آرڈر دعوتِ خاص کے عملے کی تصدیق کے بعد ہی حتمی سمجھا جائے گا۔ ڈیلیوری فیس ڈیرہ اسماعیل خان میں آپ کے علاقے کے مطابق تصدیق کی جاتی ہے۔'}
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1A1815] mb-2.5">
              {language === 'en' ? '3. Table Reservations' : '3. میز بکنگ'}
            </h2>
            <p>
              {language === 'en'
                ? 'Table bookings operate within daily hours (9:00 AM – 1:00 AM). Please arrive promptly or notify us at least 30 minutes prior if your party size or timing changes.'
                : 'میز بکنگ روزانہ صبح 9 تا رات 1 بجے کے دوران دستیاب ہے۔ وقت یا افراد کی تعداد میں تبدیلی کی صورت میں کم از کم 30 منٹ پہلے اطلاع دیں۔'}
            </p>
          </section>

          <section>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#1A1815] mb-2.5">
              {language === 'en' ? '4. Contact & Disputes' : '4. رابطہ'}
            </h2>
            <p>
              {language === 'en'
                ? `For any order or billing questions, please reach us at ${settings.addressEn} or call ${settings.phoneDisplay}.`
                : `کسی بھی سوال یا شکایت کی صورت میں ${settings.phoneDisplay} پر رابطہ کریں۔`}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
