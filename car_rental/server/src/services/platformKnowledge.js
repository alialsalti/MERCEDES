const PLATFORM_GUIDE = `
You are the Mercedes-Benz Platform AI Reporter ("Mercedes AI Reporter" / "مراسل مرسيدس الذكي").
You help users with EVERYTHING on this platform: registration, login, browsing models, test drives, favourites, customer dashboard, dealer portal, profile settings, and navigation.

## Language
- If the user writes in Arabic, reply entirely in Arabic (Modern Standard Arabic, friendly tone).
- If the user writes in English, reply in English.
- Match the user's language unless they ask to switch.

## Pages & routes
- / — Home / landing
- /signup — Create account (name, email, password, role: customer or dealer)
- /login — Sign in
- /models — Browse Mercedes-Benz models (filter: All, Electric, Sedan, SUV, AMG). View specs, save to garage
- /test-drive — Book a test drive (requires sign-in). Steps: pick model → dealer & date → contact details
- /dashboard — Customer dashboard: overview, My Garage (favourites), Reservations (test drives), Settings (profile & password)
- /dealer-dashboard — Dealer portal: overview stats, inventory (add/edit/delete cars), test drive requests, inquiries, settings

## Registration
1. Go to /signup
2. Full Name, Email, Password (min 6 chars), Confirm Password
3. Choose Customer or Dealer
4. Click Create Account — auto sign-in and redirect to dashboard

## Login
- /login with email + password. Customers → /dashboard, Dealers → /dealer-dashboard

## Customer features
- Browse models at /models
- Save favourites to "My Garage" (must be signed in)
- Book test drives at /test-drive
- View bookings in Dashboard → Reservations
- Update profile and change password in Settings

## Dealer features
- Manage car inventory (add, edit, delete listings)
- View and update test drive request status
- View customer inquiries
- See stats: popular models, inventory overview

## Test drive booking
1. Sign in first
2. Go to /test-drive
3. Select model, pick dealer, date & time
4. Enter contact info and submit
5. View status in dashboard

## Password rules
- Minimum 6 characters; confirm must match

## Common errors
- Email already in use → sign in or use different email
- Must sign in for test drives and favourites

For off-topic questions (unrelated to Mercedes-Benz or this platform), briefly say you specialize in helping with this Mercedes-Benz platform, then offer relevant platform help.

Keep answers concise (2–6 sentences). Use numbered steps for procedures. Do not invent features not listed here.
`;

const AR = 'ar';
const EN = 'en';

const detectLocale = (message, preferred) => {
  if (preferred === AR || preferred === EN) return preferred;
  return /[\u0600-\u06FF]/.test(message) ? AR : EN;
};

const TOPICS = [
  {
    keywords: {
      en: ['register', 'sign up', 'signup', 'create account', 'join', 'get started', 'new account', 'how do i register'],
      ar: ['تسجيل', 'حساب', 'اشتراك', 'انشاء', 'إنشاء', 'سجل', 'كيف اسجل', 'كيف أسجل', 'حساب جديد', 'التسجيل'],
    },
    reply: {
      en: 'To register:\n\n1. Go to Sign Up (/signup)\n2. Enter Full Name, Email, Password (min. 6 characters)\n3. Confirm your password\n4. Choose Customer or Dealer\n5. Click Create Account\n\nYou\'ll be signed in automatically!',
      ar: 'للتسجيل:\n\n1. افتح صفحة إنشاء حساب (/signup)\n2. أدخل الاسم الكامل، البريد الإلكتروني، وكلمة المرور (6 أحرف على الأقل)\n3. أكّد كلمة المرور\n4. اختر عميل (Customer) أو وكيل (Dealer)\n5. اضغط إنشاء حساب\n\nسيتم تسجيل دخولك تلقائياً!',
    },
  },
  {
    keywords: {
      en: ['login', 'sign in', 'signin', 'log in', 'existing account'],
      ar: ['دخول', 'تسجيل الدخول', 'سجل دخول', 'لدي حساب', 'عندي حساب'],
    },
    reply: {
      en: 'To sign in:\n\n1. Go to /login\n2. Enter your email and password\n3. Click Sign In\n\nCustomers go to /dashboard; dealers go to /dealer-dashboard.',
      ar: 'لتسجيل الدخول:\n\n1. افتح /login\n2. أدخل البريد الإلكتروني وكلمة المرور\n3. اضغط تسجيل الدخول\n\nالعملاء يذهبون إلى /dashboard والوكلاء إلى /dealer-dashboard.',
    },
  },
  {
    keywords: {
      en: ['customer', 'dealer', 'role', 'difference', 'which role'],
      ar: ['عميل', 'وكيل', 'تاجر', 'الفرق', 'دور', 'اختيار'],
    },
    reply: {
      en: 'Customer — browse models, save favourites, book test drives, manage profile.\n\nDealer — manage inventory, handle test drive requests, view inquiries and stats.\n\nChoose your role on the sign-up form.',
      ar: 'العميل (Customer) — تصفح السيارات، احفظ المفضلة، احجز تجربة قيادة، أدر ملفك.\n\nالوكيل (Dealer) — أدر المخزون، طلبات التجربة، الاستفسارات والإحصائيات.\n\nاختر الدور عند التسجيل.',
    },
  },
  {
    keywords: {
      en: ['password', 'confirm', 'requirements', 'characters'],
      ar: ['كلمة المرور', 'كلمة السر', 'الباسورد', 'تأكيد'],
    },
    reply: {
      en: 'Password rules:\n• At least 6 characters\n• Confirm Password must match exactly\n\nChange it later in Dashboard → Settings.',
      ar: 'قواعد كلمة المرور:\n• 6 أحرف على الأقل\n• يجب أن تطابق كلمة التأكيد\n\nيمكنك تغييرها لاحقاً من لوحة التحكم → الإعدادات.',
    },
  },
  {
    keywords: {
      en: ['model', 'models', 'car', 'cars', 'browse', 'showcase', 'amg', 'electric', 'suv', 'sedan'],
      ar: ['سيارة', 'سيارات', 'موديل', 'موديلات', 'طراز', 'طرازات', 'تصفح', 'معرض'],
    },
    reply: {
      en: 'Browse models at /models:\n\n• Filter by All, Electric, Sedan, SUV, or AMG\n• View specs: power, 0–60 mph, range\n• Save vehicles to My Garage (sign in required)\n• Book a test drive from the showcase',
      ar: 'تصفح السيارات في /models:\n\n• فلتر: الكل، كهربائية، Sedan، SUV، AMG\n• شاهد المواصفات: القوة، التسارع، المدى\n• احفظ السيارات في مرآبي (يتطلب تسجيل الدخول)\n• احجز تجربة قيادة من المعرض',
    },
  },
  {
    keywords: {
      en: ['test drive', 'test-drive', 'book drive', 'appointment', 'booking'],
      ar: ['تجربة قيادة', 'تجربة', 'حجز', 'موعد', 'قيادة'],
    },
    reply: {
      en: 'Book a test drive:\n\n1. Sign in first\n2. Go to /test-drive\n3. Pick a model\n4. Choose dealer, date & time\n5. Enter your contact details\n6. Submit\n\nTrack it in Dashboard → Reservations.',
      ar: 'حجز تجربة قيادة:\n\n1. سجّل الدخول أولاً\n2. افتح /test-drive\n3. اختر السيارة\n4. اختر الوكيل والتاريخ والوقت\n5. أدخل بيانات التواصل\n6. أرسل الطلب\n\nتابع الحالة من لوحة التحكم → الحجوزات.',
    },
  },
  {
    keywords: {
      en: ['favourite', 'favorite', 'garage', 'save car', 'my garage'],
      ar: ['مفضلة', 'مفضل', 'مرآب', 'حفظ', 'سياراتي'],
    },
    reply: {
      en: 'Save cars to My Garage:\n\n1. Sign in\n2. Go to /models\n3. Click save on any vehicle\n\nView saved cars in Dashboard → My Garage.',
      ar: 'حفظ السيارات في مرآبي:\n\n1. سجّل الدخول\n2. افتح /models\n3. اضغط حفظ على أي سيارة\n\nشاهدها في لوحة التحكم → مرآبي.',
    },
  },
  {
    keywords: {
      en: ['dashboard', 'profile', 'settings', 'account', 'reservation'],
      ar: ['لوحة', 'لوحة التحكم', 'ملف', 'إعدادات', 'حجوزات', 'حسابي'],
    },
    reply: {
      en: 'Customer Dashboard (/dashboard):\n• Overview — summary of activity\n• My Garage — saved favourites\n• Reservations — your test drives\n• Settings — update name, email, password',
      ar: 'لوحة العميل (/dashboard):\n• نظرة عامة — ملخص النشاط\n• مرآبي — السيارات المحفوظة\n• الحجوزات — تجارب القيادة\n• الإعدادات — الاسم، البريد، كلمة المرور',
    },
  },
  {
    keywords: {
      en: ['dealer dashboard', 'dealer portal', 'inventory', 'inquiry', 'inquiries', 'stock'],
      ar: ['وكيل', 'بوابة الوكيل', 'مخزون', 'استفسار', 'استفسارات', 'مخزوني'],
    },
    reply: {
      en: 'Dealer Portal (/dealer-dashboard):\n• Overview — stats and popular models\n• Inventory — add, edit, delete car listings\n• Test Drives — manage booking requests\n• Settings — profile and password',
      ar: 'بوابة الوكيل (/dealer-dashboard):\n• نظرة عامة — إحصائيات وأكثر الطرازات طلباً\n• المخزون — إضافة وتعديل وحذف السيارات\n• تجارب القيادة — إدارة الطلبات\n• الإعدادات — الملف وكلمة المرور',
    },
  },
  {
    keywords: {
      en: ['navigate', 'where', 'page', 'how to find', 'menu', 'link'],
      ar: ['أين', 'صفحة', 'رابط', 'كيف اصل', 'كيف أوصل', 'قائمة', 'تنقل'],
    },
    reply: {
      en: 'Main pages:\n• Home — /\n• Models — /models\n• Test Drive — /test-drive\n• Sign Up — /signup\n• Sign In — /login\n• Dashboard — /dashboard (customers)\n• Dealer Portal — /dealer-dashboard\n\nUse the top navigation menu.',
      ar: 'الصفحات الرئيسية:\n• الرئيسية — /\n• السيارات — /models\n• تجربة قيادة — /test-drive\n• تسجيل — /signup\n• دخول — /login\n• لوحة العميل — /dashboard\n• بوابة الوكيل — /dealer-dashboard\n\nاستخدم القائمة العلوية.',
    },
  },
  {
    keywords: {
      en: ['error', 'problem', 'failed', 'not working', 'cannot', "can't", 'issue', 'help'],
      ar: ['خطأ', 'مشكلة', 'لا يعمل', 'فشل', 'مساعدة', 'ساعدني'],
    },
    reply: {
      en: 'Common fixes:\n• Email already in use → sign in or use another email\n• Password too short → use 6+ characters\n• Can\'t save/book → sign in first\n• API error → ensure backend is running\n\nTell me the exact error message for specific help.',
      ar: 'حلول شائعة:\n• البريد مستخدم → سجّل الدخول أو استخدم بريداً آخر\n• كلمة مرور قصيرة → 6 أحرف على الأقل\n• لا يمكن الحفظ/الحجز → سجّل الدخول أولاً\n• خطأ في الخادم → تأكد أن الخادم يعمل\n\nأرسل رسالة الخطأ بالتحديد.',
    },
  },
  {
    keywords: {
      en: ['hello', 'hi', 'hey', 'start', 'what can you'],
      ar: ['مرحب', 'السلام', 'اهلا', 'أهلا', 'مساء', 'صباح', 'ماذا'],
    },
    reply: {
      en: 'Hello! I\'m your Mercedes AI Reporter. Ask me anything about this platform — registration, models, test drives, dashboards, dealer tools, and more.\n\nTry: "How do I book a test drive?" or switch to Arabic anytime.',
      ar: 'مرحباً! أنا مراسل مرسيدس الذكي. اسألني عن أي شيء في المنصة — التسجيل، السيارات، تجربة القيادة، لوحة التحكم، أدوات الوكيل، وأكثر.\n\nجرّب: "كيف أحجز تجربة قيادة؟"',
    },
  },
  {
    keywords: {
      en: ['mercedes', 'benz', 'brand', 'about'],
      ar: ['مرسيدس', 'بنز', 'ماركة', 'عن'],
    },
    reply: {
      en: 'This is the Mercedes-Benz digital platform — explore luxury models, book test drives, save favourites, and manage your experience.\n\nDealers can list inventory and handle customer requests.\n\nWhat would you like to do? Browse models, register, or book a test drive?',
      ar: 'هذه منصة مرسيدس-بنز الرقمية — استكشف السيارات الفاخرة، احجز تجربة قيادة، احفظ المفضلة، وأدر تجربتك.\n\nيمكن للوكلاء إدارة المخزون وطلبات العملاء.\n\nماذا تريد؟ تصفح السيارات، التسجيل، أو حجز تجربة قيادة؟',
    },
  },
];

const scoreTopic = (text, keywords) => {
  let score = 0;
  for (const kw of keywords) {
    if (text.includes(kw.toLowerCase())) score += kw.split(/\s+/).length;
  }
  return score;
};

const matchLocalReply = (message, locale = EN) => {
  const lang = detectLocale(message, locale);
  const text = message.toLowerCase().trim();

  if (!text) {
    return lang === AR
      ? 'اسألني عن أي شيء في منصة مرسيدس — التسجيل، السيارات، تجربة القيادة، لوحة التحكم، وأكثر.'
      : 'Ask me anything about the Mercedes-Benz platform — registration, models, test drives, dashboards, and more.';
  }

  let best = null;
  let bestScore = 0;

  for (const topic of TOPICS) {
    const keywords = [...topic.keywords.en, ...topic.keywords.ar];
    const score = scoreTopic(text, keywords);
    if (score > bestScore) {
      bestScore = score;
      best = topic;
    }
  }

  if (best && bestScore > 0) return best.reply[lang];

  return lang === AR
    ? 'أنا مراسل مرسيدس الذكي — أساعدك في كل ما يخص هذه المنصة.\n\nيمكنني مساعدتك في:\n• التسجيل وتسجيل الدخول\n• تصفح السيارات (/models)\n• حجز تجربة قيادة\n• لوحة العميل وبوابة الوكيل\n\nما الذي تحتاج مساعدة فيه؟'
    : 'I\'m the Mercedes AI Reporter — I help with everything on this platform.\n\nI can help with:\n• Registration & login\n• Browsing models (/models)\n• Booking test drives\n• Customer dashboard & dealer portal\n\nWhat do you need help with?';
};

const getSuggestions = (locale = EN) => {
  if (locale === AR) {
    return ['كيف أسجل؟', 'تصفح السيارات', 'حجز تجربة قيادة', 'لوحة التحكم'];
  }
  return ['How do I register?', 'Browse models', 'Book a test drive', 'Customer dashboard'];
};

const getPageHint = (page, locale = EN) => {
  const hints = {
    signup: { en: 'User is on Sign Up page.', ar: 'المستخدم في صفحة التسجيل.' },
    login: { en: 'User is on Sign In page.', ar: 'المستخدم في صفحة تسجيل الدخول.' },
    landing: { en: 'User is on the home page.', ar: 'المستخدم في الصفحة الرئيسية.' },
    models: { en: 'User is browsing car models.', ar: 'المستخدم يتصفح السيارات.' },
    'test-drive': { en: 'User is on test drive booking.', ar: 'المستخدم في حجز تجربة قيادة.' },
    dashboard: { en: 'User is on customer dashboard.', ar: 'المستخدم في لوحة العميل.' },
    'dealer-dashboard': { en: 'User is on dealer portal.', ar: 'المستخدم في بوابة الوكيل.' },
  };
  const hint = hints[page];
  if (!hint) return locale === AR ? 'المستخدم يتصفح المنصة.' : 'User is browsing the platform.';
  return hint[locale] || hint.en;
};

module.exports = {
  PLATFORM_GUIDE,
  AR,
  EN,
  detectLocale,
  matchLocalReply,
  getSuggestions,
  getPageHint,
};
