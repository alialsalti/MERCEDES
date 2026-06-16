const { Op } = require('sequelize');
const Car = require('../models/Car');
const Dealer = require('../models/Dealer');
const TestDrive = require('../models/TestDrive');
const Favourite = require('../models/Favourite');
const User = require('../models/User');

const getDealerKeys = async (userId) => {
  let user;
  try {
    user = await User.findByPk(userId, { attributes: ['id', 'dealerPartnerId'] });
  } catch {
    user = await User.findByPk(userId, { attributes: ['id'] });
  }
  if (!user) return [String(userId)];
  return [...new Set([user.id, user.dealerPartnerId].filter(Boolean).map(String))];
};

const buildLiveContext = async (req, page) => {
  const lines = [];
  const locale = req.body?.locale === 'ar' ? 'ar' : 'en';

  try {
    const cars = await Car.findAll({ attributes: ['id', 'name', 'category', 'price', 'status'], limit: 50 });
    const dealers = await Dealer.findAll({ attributes: ['id', 'name', 'address'] });

    if (locale === 'ar') {
      lines.push(`## بيانات حية — السيارات (${cars.length})`);
      cars.slice(0, 15).forEach((c) => {
        lines.push(`- ${c.name} (${c.category}) — ${c.price || '—'} — ${c.status}`);
      });
      lines.push(`## الوكلاء (${dealers.length})`);
      dealers.forEach((d) => lines.push(`- ${d.name}: ${d.address}`));
    } else {
      lines.push(`## Live catalog (${cars.length} models)`);
      cars.slice(0, 15).forEach((c) => {
        lines.push(`- ${c.name} [${c.category}] ${c.price || '—'} (${c.status})`);
      });
      lines.push(`## Dealer locations (${dealers.length})`);
      dealers.forEach((d) => lines.push(`- ${d.name}: ${d.address}`));
    }

    if (req.user) {
      if (req.user.role === 'customer') {
        const drives = await TestDrive.findAll({
          where: { userId: req.user.id },
          order: [['createdAt', 'DESC']],
          limit: 5,
        });
        const favs = await Favourite.findAll({ where: { userId: req.user.id }, limit: 10 });

        if (locale === 'ar') {
          lines.push(`## المستخدم: ${req.user.name || 'عميل'} (customer)`);
          lines.push(`حجوزات تجربة القيادة: ${drives.length}`);
          drives.forEach((td) => lines.push(`- ${td.modelName} @ ${td.dealerName} — ${td.date} ${td.status}`));
          lines.push(`المفضلة: ${favs.map((f) => f.carName).join(', ') || 'لا يوجد'}`);
        } else {
          lines.push(`## Logged-in customer: ${req.user.name || 'Member'}`);
          lines.push(`Test drives: ${drives.length}`);
          drives.forEach((td) => lines.push(`- ${td.modelName} at ${td.dealerName}, ${td.date} [${td.status}]`));
          lines.push(`Saved favourites: ${favs.map((f) => f.carName).join(', ') || 'none'}`);
        }
      }

      if (req.user.role === 'dealer') {
        const keys = await getDealerKeys(req.user.id);
        const inventory = await Car.findAll({ where: { dealerId: { [Op.in]: keys } } });
        const bookings = await TestDrive.findAll({
          where: { dealerId: { [Op.in]: keys }, status: { [Op.in]: ['pending', 'confirmed'] } },
          limit: 8,
        });

        if (locale === 'ar') {
          lines.push(`## الوكيل: ${req.user.name || 'dealer'}`);
          lines.push(`المخزون: ${inventory.length} سيارة`);
          lines.push(`حجوزات نشطة: ${bookings.length}`);
          bookings.forEach((b) => lines.push(`- ${b.modelName} ${b.date} (${b.status})`));
        } else {
          lines.push(`## Logged-in dealer: ${req.user.name || 'Dealer'}`);
          lines.push(`Inventory: ${inventory.length} vehicles`);
          lines.push(`Active bookings: ${bookings.length}`);
          bookings.forEach((b) => lines.push(`- ${b.modelName} on ${b.date} [${b.status}]`));
        }
      }
    }
  } catch (err) {
    console.error('assistantContext error:', err.message);
    lines.push('Live data temporarily unavailable.');
  }

  if (page === 'test-drive') {
    lines.push(
      locale === 'ar'
        ? '## تذكير: المستخدم في حجز تجربة قيادة — ساعده باختيار السيارة، الوكيل، والتاريخ خطوة بخطوة.'
        : '## User is booking a test drive — guide them through model, dealer, date/time, and contact steps.'
    );
  }

  return lines.join('\n');
};

const getSuggestionsForPage = (page, locale) => {
  const en = {
    landing: ['How do I register?', 'Recommend a car for me', 'Book a test drive', 'Browse models'],
    models: ['Which SUV should I choose?', 'Compare electric models', 'Book a test drive', 'Help me pick a budget'],
    'test-drive': ['Which model is best for families?', 'How do I pick a dealer?', 'What date should I choose?', 'Do I need an account?'],
    signup: ['How do I register?', 'Customer or dealer?', 'Password requirements', 'Browse models'],
    login: ['How do I sign in?', 'Forgot my password?', 'Create account', 'Book test drive'],
    dashboard: ['View my bookings', 'My saved cars', 'Book another test drive', 'Update profile'],
    'dealer-dashboard': ['Add a new car', 'Manage test drives', 'Set my showroom location', 'Inventory tips'],
  };
  const ar = {
    landing: ['كيف أسجل؟', 'اقترح سيارة لي', 'حجز تجربة قيادة', 'تصفح السيارات'],
    models: ['أي SUV تناسبني؟', 'قارن الكهربائية', 'حجز تجربة قيادة', 'مساعدة في الميزانية'],
    'test-drive': ['أفضل سيارة للعائلة؟', 'كيف أختار الوكيل؟', 'أي تاريخ مناسب؟', 'هل أحتاج حساب؟'],
    signup: ['كيف أسجل؟', 'عميل أم وكيل؟', 'قواعد كلمة المرور', 'تصفح السيارات'],
    login: ['كيف أسجل الدخول؟', 'نسيت كلمة المرور', 'إنشاء حساب', 'حجز تجربة'],
    dashboard: ['حجوزاتي', 'سياراتي المحفوظة', 'حجز جديد', 'تحديث الملف'],
    'dealer-dashboard': ['إضافة سيارة', 'إدارة الحجوزات', 'موقع المعرض', 'نصائح المخزون'],
  };

  const map = locale === 'ar' ? ar : en;
  return map[page] || map.landing;
};

module.exports = { buildLiveContext, getSuggestionsForPage };
