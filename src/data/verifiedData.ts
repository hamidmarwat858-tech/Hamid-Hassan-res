import aboutCharcoalChefImg from '../assets/images/about_charcoal_chef_1797961968939.jpg';
import ambianceDiningHallImg from '../assets/images/ambiance_dining_hall_1797959536474.jpg';
import beefHaleemBowlImg from '../assets/images/beef_haleem_bowl_1797959537024.jpg';
import coupleHandiDealImg from '../assets/images/couple_handi_deal_1797958863013.jpg';
import heroDastarkhwanHalalImg from '../assets/images/hero_dastarkhwan_halal_1797962420598.jpg';
import honeyChilliWingsImg from '../assets/images/honey_chilli_wings_1797958865211.jpg';
import kabuliPulaoPlatterImg from '../assets/images/kabuli_pulao_platter_1797959537149.jpg';
import karahiCopperWokImg from '../assets/images/karahi_copper_wok_1797959536078.jpg';
import menuTandoorNaanImg from '../assets/images/menu_tandoor_naan_1797961970165.jpg';
import mintMargaritaDuoImg from '../assets/images/mint_margarita_duo_1797959537792.jpg';
import mozzarellaSticksImg from '../assets/images/mozzarella_sticks_1797958863982.jpg';
import reserveTableHalalImg from '../assets/images/reserve_table_halal_1797962418928.jpg';
import royalFamilyBbqImg from '../assets/images/royal_family_bbq_1797958864295.jpg';
import shahiTukrayDessertImg from '../assets/images/shahi_tukray_dessert_1797959538273.jpg';
import specialPlatterImg from '../assets/images/special_platter_1797958864756.jpg';
import zingerComboGourmetImg from '../assets/images/zinger_combo_gourmet_1797961970624.jpg';

export type Language = 'en' | 'ur';

export type LocalizedText = {
  en: string;
  ur: string;
};

export type DishTag =
  | 'deal'
  | 'popular'
  | 'bestseller'
  | 'spicy'
  | 'chef_pick'
  | 'vegetarian'
  | 'drink'
  | 'dessert';

export interface VerifiedDish {
  id: string;
  slug: string;
  name: LocalizedText;
  categoryId: string;
  description: LocalizedText;
  contents?: LocalizedText[];
  serves?: LocalizedText;
  pricePkr: number | null;
  originalPricePkr?: number | null;
  imageUrl?: string;
  imageAlt?: LocalizedText;
  tags: DishTag[];
  verifiedPriceSource: boolean;
}

export interface VerifiedCategory {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  itemNote: LocalizedText;
}

export interface GalleryItem {
  id: string;
  imageUrl: string;
  title: LocalizedText;
  caption: LocalizedText;
  dishSlug?: string;
}

export const RESTAURANT_INFO = {
  name: 'Dawat-e-Khaas',
  nameUr: 'دعوتِ خاص',
  tagline: {
    en: 'Circular Road · Dera Ismail Khan',
    ur: 'سرکلر روڈ · ڈیرہ اسماعیل خان',
  },
  address: {
    en: 'Circular Road, Behind State Life Building East, Dera Ismail Khan, Khyber Pakhtunkhwa, Pakistan',
    ur: 'سرکلر روڈ، اسٹیٹ لائف بلڈنگ ایسٹ کے پیچھے، ڈیرہ اسماعیل خان، خیبر پختونخوا، پاکستان',
  },
  shortAddress: {
    en: 'Circular Road, Behind State Life Building East, D.I. Khan',
    ur: 'سرکلر روڈ، اسٹیٹ لائف بلڈنگ ایسٹ کے پیچھے، ڈیرہ اسماعیل خان',
  },
  phoneDisplay: '0335 4733377',
  phoneHref: 'tel:+923354733377',
  whatsappDigits: '923354733377',
  hours: {
    en: '9:00 AM – 1:00 AM (Daily)',
    ur: 'صبح 9:00 تا رات 1:00 بجے (روزانہ)',
  },
  existingMenuUrl: 'https://dawat-e-khaas.vercel.app/',
  email: null as string | null,
  deliveryFeePkr: null as number | null,
  socialLinks: [] as Array<{label: string; href: string}>,
};

export function buildWhatsAppUrl(message: string, digits?: string): string {
  const cleanDigits = (digits ?? RESTAURANT_INFO.whatsappDigits).replace(/\D/g, '');
  const target = cleanDigits.length >= 7 ? cleanDigits : RESTAURANT_INFO.whatsappDigits;
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
}

export function normalizePkWhatsAppDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('92')) return digits;
  if (digits.startsWith('0')) return `92${digits.slice(1)}`;
  return digits;
}

export function isSafeImageSrc(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^https:\/\//i.test(trimmed)) return true;
  if (/^data:image\/(png|jpe?g|webp|avif|gif);base64,/i.test(trimmed)) return true;
  if (trimmed.startsWith('./') && !trimmed.includes('..')) return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null') {
    try {
      const parsed = new URL(trimmed);
      if (parsed.origin === window.location.origin) return true;
    } catch {
      return false;
    }
  }
  return false;
}

export function formatPkr(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-PK')}`;
}

export const HERO_IMAGE = heroDastarkhwanHalalImg;
export const AMBIANCE_IMAGE = ambianceDiningHallImg;
export const ABOUT_HEARTH_IMAGE = aboutCharcoalChefImg;
export const RESERVE_TABLE_IMAGE = reserveTableHalalImg;
export const MENU_BANNER_IMAGE = menuTandoorNaanImg;
export const ZINGER_COMBO_IMAGE = zingerComboGourmetImg;

// Exact 11 verified master menu categories from dawat-e-khaas.vercel.app
export const VERIFIED_CATEGORIES: VerifiedCategory[] = [
  {
    id: 'appetizers',
    name: {en: 'Appetizers', ur: 'اسٹارٹرز'},
    description: {
      en: 'Signature sharing platter, honey chilli wings, and mozzarella sticks.',
      ur: 'خصوصی پلٹر، ہنی چلی ونگز اور موزریلا چیز اسٹکس۔',
    },
    itemNote: {en: '3 verified priced items', ur: '3 تصدیق شدہ اشیاء'},
  },
  {
    id: 'bbq',
    name: {en: 'BBQ', ur: 'باربی کیو'},
    description: {
      en: 'Kasturi Boti, Chicken Tikka Boti, Reshmi Kebab, and Mutton Seekh Kebab.',
      ur: 'کستوری بوٹی، چکن تکہ بوٹی، ریشمی اور مٹن سیخ کباب۔',
    },
    itemNote: {en: 'Royal Feast + 4 grill cuts', ur: 'رائل فیسٹ + 4 گرل اشیاء'},
  },
  {
    id: 'karahi',
    name: {en: 'Karahi & Handi', ur: 'کڑاہی اور ہانڈی'},
    description: {
      en: 'Traditional sizzling karahi and creamy Chicken Makhni Handi.',
      ur: 'روایتی کڑاہی اور چکن مکھنی ہانڈی۔',
    },
    itemNote: {en: 'Couple Deal + handi reference', ur: 'کپل ڈیل + ہانڈی'},
  },
  {
    id: 'pakistani',
    name: {en: 'Pakistani Cuisine', ur: 'پاکستانی پکوان'},
    description: {
      en: 'Regional classics including slow-cooked traditional Beef Haleem.',
      ur: 'روایتی پکوان بشمول دیر تک پکا ہوا بیف حلیم۔',
    },
    itemNote: {en: 'Prices confirmed on inquiry', ur: 'قیمت رابطے پر'},
  },
  {
    id: 'chinese',
    name: {en: 'Chinese', ur: 'چائنیز'},
    description: {
      en: 'Wok-tossed house specialties listed on the Dawat-e-Khaas menu.',
      ur: 'دعوتِ خاص کے مینو میں شامل چائنیز پکوان۔',
    },
    itemNote: {en: 'Full list on inquiry', ur: 'مکمل فہرست رابطے پر'},
  },
  {
    id: 'continental',
    name: {en: 'Italian Pasta & Continental', ur: 'پاستا اور کانٹی نینٹل'},
    description: {
      en: 'Rich pasta dishes and continental entrées prepared fresh to order.',
      ur: 'تازہ تیار کردہ پاستا اور کانٹی نینٹل پکوان۔',
    },
    itemNote: {en: 'Full list on inquiry', ur: 'مکمل فہرست رابطے پر'},
  },
  {
    id: 'pizza',
    name: {en: 'Pizza', ur: 'پیزا'},
    description: {
      en: 'Oven-baked pizzas from the Dawat-e-Khaas fast food kitchen.',
      ur: 'اوون سے تازہ نکلا پیزا۔',
    },
    itemNote: {en: 'Full list on inquiry', ur: 'مکمل فہرست رابطے پر'},
  },
  {
    id: 'burgers',
    name: {en: 'Burgers & Wraps', ur: 'برگر اور ریپس'},
    description: {
      en: 'Crispy Zinger Gold burgers, fries, and freshly grilled wraps.',
      ur: 'کرسپی زنگر گولڈ برگر، فرائز اور تازہ ریپس۔',
    },
    itemNote: {en: 'Student combo priced', ur: 'اسٹوڈنٹ کومبو درج'},
  },
  {
    id: 'rice',
    name: {en: 'Rice & Tandoor', ur: 'چاول اور تندور'},
    description: {
      en: 'Aromatic Afghan Kabuli Pulao and fresh blistered Butter Naan.',
      ur: 'خوشبودار افغانی کابلی پلاؤ اور تازہ بٹر نان۔',
    },
    itemNote: {en: 'Prices confirmed on inquiry', ur: 'قیمت رابطے پر'},
  },
  {
    id: 'beverages',
    name: {en: 'Beverages', ur: 'مشروبات'},
    description: {
      en: 'Chilled Fresh Mint Margaritas and refreshing soft drinks.',
      ur: 'ٹھنڈے فریش منٹ مارگریٹا اور سافٹ ڈرنکس۔',
    },
    itemNote: {en: 'Included in deals', ur: 'ڈیلز میں شامل'},
  },
  {
    id: 'desserts',
    name: {en: 'Desserts', ur: 'میٹھے'},
    description: {
      en: 'Classic Pakistani sweet finales including royal Shahi Tukray.',
      ur: 'روایتی میٹھے بشمول شاہی ٹکڑے۔',
    },
    itemNote: {en: 'Prices confirmed on inquiry', ur: 'قیمت رابطے پر'},
  },
];

// Strictly genuine items & verified prices sourced from dawat-e-khaas.vercel.app
export const VERIFIED_DISHES: VerifiedDish[] = [
  {
    id: 'royal-family-bbq-feast',
    slug: 'royal-family-bbq-feast',
    name: {
      en: 'Royal Family BBQ Feast',
      ur: 'رائل فیملی باربی کیو فیسٹ',
    },
    categoryId: 'bbq',
    description: {
      en: 'A grand charcoal BBQ platter designed for sharing, bringing together Kasturi Boti, Chicken Tikka Boti, Reshmi Kebab, and Mutton Seekh Kebab alongside Afghan Kabuli Pulao and soft drinks.',
      ur: 'چار افراد کے لیے شاندار چارکول باربی کیو ضیافت، جس میں کستوری بوٹی، چکن تکہ بوٹی، ریشمی کباب، مٹن سیخ کباب، افغانی کابلی پلاؤ اور مشروبات شامل ہیں۔',
    },
    contents: [
      {en: 'Kasturi Boti (8 pcs)', ur: 'کستوری بوٹی (8 پیس)'},
      {en: 'Chicken Tikka Boti (8 pcs)', ur: 'چکن تکہ بوٹی (8 پیس)'},
      {en: 'Reshmi Kebab (4 skewers)', ur: 'ریشمی کباب (4 سیخ)'},
      {en: 'Mutton Seekh Kebab (4 skewers)', ur: 'مٹن سیخ کباب (4 سیخ)'},
      {en: 'Large Afghan Kabuli Pulao', ur: 'بڑا افغانی کابلی پلاؤ'},
      {en: '4 Soft Drinks', ur: '4 سافٹ ڈرنکس'},
    ],
    serves: {en: '4 Guests', ur: '4 افراد'},
    pricePkr: 5499,
    originalPricePkr: 6800,
    imageUrl: royalFamilyBbqImg,
    imageAlt: {
      en: 'Royal Family BBQ Feast platter with kasturi boti, chicken tikka boti, reshmi kebabs, mutton seekh kebabs, and Afghan Kabuli pulao',
      ur: 'رائل فیملی باربی کیو فیسٹ پلٹر بمعہ کابلی پلاؤ',
    },
    tags: ['deal', 'bestseller', 'chef_pick'],
    verifiedPriceSource: true,
  },
  {
    id: 'khaas-couple-deal',
    slug: 'khaas-couple-deal',
    name: {
      en: 'Khaas Couple Deal',
      ur: 'خاص کپل ڈیل',
    },
    categoryId: 'karahi',
    description: {
      en: 'An intimate dinner for two pairing smoky Mutton Seekh Kebabs with rich Chicken Makhni Handi, warm Butter Naan, and chilled Mint Margaritas.',
      ur: 'دو افراد کے لیے خاص عشائیہ: مٹن سیخ کباب، ہاف چکن مکھنی ہانڈی، بٹر نان اور فریش منٹ مارگریٹا۔',
    },
    contents: [
      {en: 'Mutton Seekh Kebab (4 skewers)', ur: 'مٹن سیخ کباب (4 سیخ)'},
      {en: 'Half Chicken Makhni Handi', ur: 'ہاف چکن مکھنی ہانڈی'},
      {en: '2 Butter Naan', ur: '2 بٹر نان'},
      {en: '2 Fresh Mint Margaritas', ur: '2 فریش منٹ مارگریٹا'},
    ],
    serves: {en: '2 Guests', ur: '2 افراد'},
    pricePkr: 2899,
    originalPricePkr: 3450,
    imageUrl: coupleHandiDealImg,
    imageAlt: {
      en: 'Khaas Couple Deal featuring Chicken Makhni Handi in copper pot, mutton seekh kebabs, butter naan, and two mint margaritas',
      ur: 'خاص کپل ڈیل بمعہ چکن مکھنی ہانڈی اور منٹ مارگریٹا',
    },
    tags: ['deal', 'popular', 'chef_pick'],
    verifiedPriceSource: true,
  },
  {
    id: 'special-platter',
    slug: 'dawat-e-khaas-special-platter',
    name: {
      en: 'Dawat-e-Khaas Special Platter',
      ur: 'دعوتِ خاص اسپیشل پلٹر',
    },
    categoryId: 'appetizers',
    description: {
      en: 'Our signature combination starter platter combining hot wings, garlic bread, cheese rolls, and golden fish crackers with signature mint sauce.',
      ur: 'ہماری خصوصی شروعاتی ڈش: ہاٹ ونگز، گارلک بریڈ، چیز رولز اور گولڈن فش کریکرز بمعہ پودینہ چٹنی۔',
    },
    contents: [
      {en: 'Hot Wings', ur: 'ہاٹ ونگز'},
      {en: 'Garlic Bread', ur: 'گارلک بریڈ'},
      {en: 'Cheese Rolls', ur: 'چیز رولز'},
      {en: 'Golden Fish Crackers', ur: 'گولڈن فش کریکرز'},
      {en: 'Signature Mint Sauce', ur: 'خصوصی پودینہ چٹنی'},
    ],
    serves: {en: 'Sharing Starter', ur: 'شیئرنگ اسٹارٹر'},
    pricePkr: 1399,
    originalPricePkr: 1550,
    imageUrl: specialPlatterImg,
    imageAlt: {
      en: 'Dawat-e-Khaas Special Platter with hot wings, garlic bread, cheese rolls, fish crackers, and mint chutney',
      ur: 'دعوتِ خاص اسپیشل پلٹر',
    },
    tags: ['popular', 'bestseller'],
    verifiedPriceSource: true,
  },
  {
    id: 'honey-chilli-wings',
    slug: 'honey-chilli-wings',
    name: {
      en: 'Honey Chilli Wings',
      ur: 'ہنی چلی ونگز',
    },
    categoryId: 'appetizers',
    description: {
      en: 'Crispy fried chicken wings glazed with raw organic honey and crushed red chili flakes.',
      ur: 'خستہ فرائی چکن ونگز خالص شہد اور کٹی ہوئی لال مرچ کے تڑکے کے ساتھ۔',
    },
    pricePkr: 650,
    imageUrl: honeyChilliWingsImg,
    imageAlt: {
      en: 'Glossy Honey Chilli Wings topped with red chilli flakes and green scallions',
      ur: 'ہنی چلی ونگز',
    },
    tags: ['popular', 'spicy'],
    verifiedPriceSource: true,
  },
  {
    id: 'mozzarella-cheese-sticks',
    slug: 'mozzarella-cheese-sticks',
    name: {
      en: 'Mozzarella Cheese Sticks',
      ur: 'موزریلا چیز اسٹکس',
    },
    categoryId: 'appetizers',
    description: {
      en: 'Golden breaded mozzarella cheese sticks served warm with tangy marinara dipping sauce.',
      ur: 'سنہری خستہ موزریلا چیز اسٹکس ٹینگی میرینیرا ساس کے ساتھ۔',
    },
    pricePkr: 580,
    imageUrl: mozzarellaSticksImg,
    imageAlt: {
      en: 'Crispy golden Mozzarella Cheese Sticks served with tangy marinara dipping sauce',
      ur: 'موزریلا چیز اسٹکس',
    },
    tags: ['popular', 'vegetarian'],
    verifiedPriceSource: true,
  },
  {
    id: 'student-fast-food-combo',
    slug: 'student-fast-food-combo',
    name: {
      en: 'Student Fast Food Combo',
      ur: 'اسٹوڈنٹ فاسٹ فوڈ کومبو',
    },
    categoryId: 'burgers',
    description: {
      en: 'Pocket-friendly fast food combo pairing a Crispy Zinger Gold Burger with regular French fries and a chilled soft drink.',
      ur: 'مناسب قیمت میں کرسپی زنگر گولڈ برگر، ریگولر فرنچ فرائز اور ایک سافٹ ڈرنک۔',
    },
    contents: [
      {en: '1 Crispy Zinger Gold Burger', ur: '1 کرسپی زنگر گولڈ برگر'},
      {en: 'Regular French Fries', ur: 'ریگولر فرنچ فرائز'},
      {en: '1 Soft Drink', ur: '1 سافٹ ڈرنک'},
    ],
    serves: {en: '1 Guest', ur: '1 فرد'},
    pricePkr: 620,
    originalPricePkr: 850,
    imageUrl: ZINGER_COMBO_IMAGE,
    imageAlt: {
      en: 'Crispy Zinger Gold Burger on brioche bun with golden hand-cut fries and chilled soft drink',
      ur: 'اسٹوڈنٹ فاسٹ فوڈ کومبو بمعہ زنگر برگر، فرائز اور مشروب',
    },
    tags: ['deal', 'popular'],
    verifiedPriceSource: true,
  },
  // Verified standalone menu items referenced on dawat-e-khaas.vercel.app (standalone prices not publicly indexed)
  {
    id: 'chicken-makhni-handi',
    slug: 'chicken-makhni-handi',
    name: {en: 'Chicken Makhni Handi', ur: 'چکن مکھنی ہانڈی'},
    categoryId: 'karahi',
    description: {
      en: 'Velvety signature handi simmered in a rich butter-tomato gravy finished with fresh ginger and coriander. Featured in the Khaas Couple Deal; standalone price confirmed on inquiry.',
      ur: 'خصوصی کریمی بٹر گریوی میں تیار کی گئی چکن مکھنی ہانڈی۔ خاص کپل ڈیل میں شامل؛ علیحدہ قیمت رابطے پر تصدیق کی جائے گی۔',
    },
    pricePkr: null,
    imageUrl: karahiCopperWokImg,
    imageAlt: {
      en: 'Steaming Chicken Makhni Handi served in a hammered copper pot with ginger juliennes and fresh coriander',
      ur: 'چکن مکھنی ہانڈی',
    },
    tags: ['chef_pick'],
    verifiedPriceSource: false,
  },
  {
    id: 'beef-haleem',
    slug: 'beef-haleem',
    name: {en: 'Traditional Beef Haleem', ur: 'روایتی بیف حلیم'},
    categoryId: 'pakistani',
    description: {
      en: 'Slow-cooked traditional Beef Haleem finished with golden fried onions, ginger matchsticks, green chillies, and lime. Standalone price confirmed on inquiry.',
      ur: 'دیر تک پکا ہوا روایتی بیف حلیم، تلی ہوئی پیاز، ادرک اور لیموں کے ساتھ۔ قیمت رابطے پر۔',
    },
    pricePkr: null,
    imageUrl: beefHaleemBowlImg,
    imageAlt: {
      en: 'Traditional slow-cooked Beef Haleem garnished with crispy onions, ginger, coriander, and lime',
      ur: 'روایتی بیف حلیم',
    },
    tags: ['popular', 'chef_pick'],
    verifiedPriceSource: false,
  },
  {
    id: 'afghan-kabuli-pulao',
    slug: 'afghan-kabuli-pulao',
    name: {en: 'Afghan Kabuli Pulao', ur: 'افغانی کابلی پلاؤ'},
    categoryId: 'rice',
    description: {
      en: 'Fragrant long-grain basmati rice layered with glazed carrots, raisins, and toasted almonds. Featured in the Royal Family BBQ Feast; standalone price on inquiry.',
      ur: 'خوشبودار افغانی کابلی پلاؤ گاجر، کشمش اور بادام کے ساتھ۔ رائل فیملی باربی کیو فیسٹ میں شامل۔',
    },
    pricePkr: null,
    imageUrl: kabuliPulaoPlatterImg,
    imageAlt: {
      en: 'Fragrant Afghan Kabuli Pulao topped with caramelized carrots, raisins, and toasted almonds',
      ur: 'افغانی کابلی پلاؤ',
    },
    tags: ['popular'],
    verifiedPriceSource: false,
  },
  {
    id: 'shahi-tukray',
    slug: 'shahi-tukray',
    name: {en: 'Dawat-e-Khaas Shahi Tukray', ur: 'دعوتِ خاص شاہی ٹکڑے'},
    categoryId: 'desserts',
    description: {
      en: 'Deep-fried bread slices soaked in a sweet milk and cardamom reduction, garnished with nuts and silver leaf. Standalone price confirmed on inquiry.',
      ur: 'الائچی اور میٹھے دودھ کے گاڑھے ربڑی میں بھیگے خستہ ٹکڑے، خشک میوہ جات کے ساتھ۔ قیمت رابطے پر۔',
    },
    pricePkr: null,
    imageUrl: shahiTukrayDessertImg,
    imageAlt: {
      en: 'Royal Shahi Tukray dessert with rabri cream, slivered pistachios, and dried rose petals',
      ur: 'شاہی ٹکڑے',
    },
    tags: ['chef_pick', 'dessert', 'vegetarian'],
    verifiedPriceSource: false,
  },
  {
    id: 'fresh-mint-margarita',
    slug: 'fresh-mint-margarita',
    name: {en: 'Fresh Mint Margarita', ur: 'فریش منٹ مارگریٹا'},
    categoryId: 'beverages',
    description: {
      en: 'Chilled crushed-ice mint and lime refresher served with the Khaas Couple Deal and available standalone on inquiry.',
      ur: 'تازہ پودینے اور لیموں کا ٹھنڈا مشروب۔ خاص کپل ڈیل میں شامل۔',
    },
    pricePkr: null,
    imageUrl: mintMargaritaDuoImg,
    imageAlt: {
      en: 'Two tall chilled glasses of Fresh Mint Margarita with lime wheels and mint sprigs',
      ur: 'فریش منٹ مارگریٹا',
    },
    tags: ['drink', 'vegetarian'],
    verifiedPriceSource: false,
  },
  {
    id: 'kasturi-boti',
    slug: 'kasturi-boti',
    name: {en: 'Kasturi Boti', ur: 'کستوری بوٹی'},
    categoryId: 'bbq',
    description: {
      en: 'Charcoal-grilled Kasturi Boti featured in the Royal Family BBQ Feast (8 pcs). Standalone plate price confirmed on inquiry.',
      ur: 'کوئلوں پر تیار کستوری بوٹی جو رائل فیملی باربی کیو فیسٹ میں شامل ہے۔ علیحدہ قیمت رابطے پر۔',
    },
    pricePkr: null,
    tags: ['chef_pick'],
    verifiedPriceSource: false,
  },
  {
    id: 'chicken-tikka-boti',
    slug: 'chicken-tikka-boti',
    name: {en: 'Chicken Tikka Boti', ur: 'چکن تکہ بوٹی'},
    categoryId: 'bbq',
    description: {
      en: 'Smoky charcoal-grilled Chicken Tikka Boti featured in the Royal Family BBQ Feast. Standalone price confirmed on inquiry.',
      ur: 'چارکول پر بھنی ہوئی چکن تکہ بوٹی۔ رائل فیملی باربی کیو فیسٹ میں شامل۔',
    },
    pricePkr: null,
    tags: ['popular', 'spicy'],
    verifiedPriceSource: false,
  },
  {
    id: 'reshmi-kebab',
    slug: 'reshmi-kebab',
    name: {en: 'Reshmi Kebab', ur: 'ریشمی کباب'},
    categoryId: 'bbq',
    description: {
      en: 'Tender skewered Reshmi Kebab grilled over charcoal, featured in the Royal Family BBQ Feast. Standalone price confirmed on inquiry.',
      ur: 'نرم و ملائم ریشمی کباب۔ رائل فیملی باربی کیو فیسٹ میں شامل۔',
    },
    pricePkr: null,
    tags: [],
    verifiedPriceSource: false,
  },
  {
    id: 'mutton-seekh-kebab',
    slug: 'mutton-seekh-kebab',
    name: {en: 'Mutton Seekh Kebab', ur: 'مٹن سیخ کباب'},
    categoryId: 'bbq',
    description: {
      en: 'Spiced charcoal-grilled Mutton Seekh Kebab featured in both the Royal Family BBQ Feast and Khaas Couple Deal. Standalone price confirmed on inquiry.',
      ur: 'مصالحہ دار مٹن سیخ کباب۔ رائل فیسٹ اور کپل ڈیل دونوں میں شامل۔',
    },
    pricePkr: null,
    tags: ['bestseller', 'spicy'],
    verifiedPriceSource: false,
  },
  {
    id: 'crispy-zinger-gold-burger',
    slug: 'crispy-zinger-gold-burger',
    name: {en: 'Crispy Zinger Gold Burger', ur: 'کرسپی زنگر گولڈ برگر'},
    categoryId: 'burgers',
    description: {
      en: 'Signature burger featured in the Student Fast Food Combo (Rs. 620 combo with fries and drink). Standalone burger price confirmed on inquiry.',
      ur: 'اسٹوڈنٹ فاسٹ فوڈ کومبو میں شامل کرسپی زنگر گولڈ برگر۔ علیحدہ قیمت رابطے پر۔',
    },
    pricePkr: null,
    imageUrl: ZINGER_COMBO_IMAGE,
    imageAlt: {
      en: 'Crispy Zinger Gold Burger served warm on toasted brioche bun',
      ur: 'کرسپی زنگر گولڈ برگر',
    },
    tags: ['popular'],
    verifiedPriceSource: false,
  },
  {
    id: 'butter-naan',
    slug: 'butter-naan',
    name: {en: 'Butter Naan', ur: 'بٹر نان'},
    categoryId: 'rice',
    description: {
      en: 'Freshly baked tandoor naan brushed with butter, featured with the Khaas Couple Deal. Standalone price confirmed on inquiry.',
      ur: 'تندور سے تازہ نکلا مکھن لگا بٹر نان۔ خاص کپل ڈیل میں شامل۔',
    },
    pricePkr: null,
    imageUrl: MENU_BANNER_IMAGE,
    imageAlt: {
      en: 'Fresh blistered butter naan brushed with ghee and nigella seeds beside copper karahi',
      ur: 'بٹر نان',
    },
    tags: ['vegetarian'],
    verifiedPriceSource: false,
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-dastarkhwan',
    imageUrl: HERO_IMAGE,
    title: {en: 'The Royal Dastarkhwan', ur: 'شاہی دسترخوان'},
    caption: {
      en: 'Candlelit evening spread with charcoal seekh kebabs, saffron Kabuli pulao, and warm butter naan.',
      ur: 'موم بتی کی روشنی میں باربی کیو، کابلی پلاؤ اور تازہ بٹر نان کی ضیافت۔',
    },
    dishSlug: 'royal-family-bbq-feast',
  },
  {
    id: 'gal-hearth',
    imageUrl: ABOUT_HEARTH_IMAGE,
    title: {en: 'The Open Charcoal Hearth', ur: 'دہکتے کوئلوں کا تندور'},
    caption: {
      en: 'Hand-skewered cuts turned slowly over glowing embers for authentic smoky depth.',
      ur: 'روایتی ذائقے کے لیے دہکتے کوئلوں پر دھیمی آنچ پر تیار کباب۔',
    },
  },
  {
    id: 'gal-table',
    imageUrl: RESERVE_TABLE_IMAGE,
    title: {en: 'Private Evening Table', ur: 'پرسکون فیملی ٹیبل'},
    caption: {
      en: 'Warm smoked walnut, brushed brass, and brass lantern reflections ready for dinner.',
      ur: 'اخروٹ کی لکڑی، پیتل کے برتن اور پرکشش ماحول۔',
    },
  },
  {
    id: 'gal-ambiance',
    imageUrl: AMBIANCE_IMAGE,
    title: {en: 'Evening Dining Atmosphere', ur: 'شام کا پرکشش ماحول'},
    caption: {
      en: 'Warm brass lanterns, dark walnut slats, and intimate candlelit tables.',
      ur: 'پیتل کی روشنیاں، گہری لکڑی اور پرسکون خاندانی ماحول۔',
    },
  },
  {
    id: 'gal-tandoor',
    imageUrl: MENU_BANNER_IMAGE,
    title: {en: 'Butter Naan & Copper Karahi', ur: 'بٹر نان اور کاپر کڑاہی'},
    caption: {
      en: 'Freshly blistered tandoor naan brushed with ghee alongside simmering copper karahi.',
      ur: 'تندور سے تازہ نکلا بٹر نان اور گرم کاپر کڑاہی۔',
    },
    dishSlug: 'butter-naan',
  },
  {
    id: 'gal-zinger',
    imageUrl: ZINGER_COMBO_IMAGE,
    title: {en: 'Student Fast Food Combo', ur: 'اسٹوڈنٹ فاسٹ فوڈ کومبو'},
    caption: {
      en: 'Crispy Zinger Gold Burger paired with golden fries and a chilled drink.',
      ur: 'کرسپی زنگر گولڈ برگر، فرائز اور ٹھنڈا مشروب۔',
    },
    dishSlug: 'student-fast-food-combo',
  },
  {
    id: 'gal-royal',
    imageUrl: royalFamilyBbqImg,
    title: {en: 'Royal Family BBQ Feast', ur: 'رائل فیملی باربی کیو فیسٹ'},
    caption: {
      en: 'Kasturi Boti, Chicken Tikka Boti, Reshmi Kebab, Seekh Kebab, and Kabuli Pulao.',
      ur: 'کستوری بوٹی، تکہ بوٹی، ریشمی اور سیخ کباب مع کابلی پلاؤ۔',
    },
    dishSlug: 'royal-family-bbq-feast',
  },
  {
    id: 'gal-handi',
    imageUrl: karahiCopperWokImg,
    title: {en: 'Chicken Makhni Handi', ur: 'چکن مکھنی ہانڈی'},
    caption: {
      en: 'Simmered in velvety butter-tomato gravy and served bubbling in hammered copper.',
      ur: 'مکھن اور ٹماٹر کی گاڑھی گریوی میں تیار کردہ خصوصی ہانڈی۔',
    },
    dishSlug: 'chicken-makhni-handi',
  },
  {
    id: 'gal-pulao',
    imageUrl: kabuliPulaoPlatterImg,
    title: {en: 'Afghan Kabuli Pulao', ur: 'افغانی کابلی پلاؤ'},
    caption: {
      en: 'Fragrant basmati rice layered with glazed carrots, raisins, and toasted almonds.',
      ur: 'گاجر، کشمش اور بادام سے مزین خوشبودار کابلی پلاؤ۔',
    },
    dishSlug: 'afghan-kabuli-pulao',
  },
  {
    id: 'gal-haleem',
    imageUrl: beefHaleemBowlImg,
    title: {en: 'Traditional Beef Haleem', ur: 'روایتی بیف حلیم'},
    caption: {
      en: 'Slow-cooked comfort garnished with crisp caramelized onions, ginger, and lime.',
      ur: 'تلی ہوئی پیاز، ادرک اور لیموں کے ساتھ پیش کیا گیا روایتی بیف حلیم۔',
    },
    dishSlug: 'beef-haleem',
  },
  {
    id: 'gal-shahi',
    imageUrl: shahiTukrayDessertImg,
    title: {en: 'Dawat-e-Khaas Shahi Tukray', ur: 'دعوتِ خاص شاہی ٹکڑے'},
    caption: {
      en: 'Deep-fried bread slices soaked in sweet cardamom milk reduction with nuts.',
      ur: 'زعفرانی شاہی ٹکڑے ربڑی، پستہ اور گلاب کی پتیوں کے ساتھ۔',
    },
    dishSlug: 'shahi-tukray',
  },
  {
    id: 'gal-margarita',
    imageUrl: mintMargaritaDuoImg,
    title: {en: 'Fresh Mint Margarita', ur: 'فریش منٹ مارگریٹا'},
    caption: {
      en: 'Crushed ice, emerald mint leaves, and zesty lime served chilled.',
      ur: 'تازہ پودینے، برف اور لیموں کا فرحت بخش مشروب۔',
    },
    dishSlug: 'fresh-mint-margarita',
  },
  {
    id: 'gal-platter',
    imageUrl: specialPlatterImg,
    title: {en: 'Dawat-e-Khaas Special Platter', ur: 'دعوتِ خاص اسپیشل پلٹر'},
    caption: {
      en: 'Hot wings, garlic bread, cheese rolls, and golden fish crackers.',
      ur: 'ہاٹ ونگز، گارلک بریڈ، چیز رولز اور فش کریکرز۔',
    },
    dishSlug: 'dawat-e-khaas-special-platter',
  },
  {
    id: 'gal-couple',
    imageUrl: coupleHandiDealImg,
    title: {en: 'Khaas Couple Deal', ur: 'خاص کپل ڈیل'},
    caption: {
      en: 'Chicken Makhni Handi, Mutton Seekh Kebabs, Butter Naan, and Mint Margaritas.',
      ur: 'چکن مکھنی ہانڈی، مٹن سیخ کباب، بٹر نان اور منٹ مارگریٹا۔',
    },
    dishSlug: 'khaas-couple-deal',
  },
  {
    id: 'gal-wings',
    imageUrl: honeyChilliWingsImg,
    title: {en: 'Honey Chilli Wings', ur: 'ہنی چلی ونگز'},
    caption: {
      en: 'Crispy wings glazed with raw organic honey and red chili flakes.',
      ur: 'شہد اور کٹی ہوئی لال مرچ کی گلیز کے ساتھ کرسپی ونگز۔',
    },
    dishSlug: 'honey-chilli-wings',
  },
  {
    id: 'gal-sticks',
    imageUrl: mozzarellaSticksImg,
    title: {en: 'Mozzarella Cheese Sticks', ur: 'موزریلا چیز اسٹکس'},
    caption: {
      en: 'Golden breaded cheese sticks paired with tangy marinara sauce.',
      ur: 'سنہری چیز اسٹکس اور ٹینگی میرینیرا ساس۔',
    },
    dishSlug: 'mozzarella-cheese-sticks',
  },
];
