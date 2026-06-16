const Car = require('../models/Car');

const parsePrice = (priceStr) => {
  if (!priceStr || priceStr === '—') return 150000;
  const n = parseInt(String(priceStr).replace(/[^0-9]/g, ''), 10);
  return Number.isFinite(n) ? n : 150000;
};

const parseHp = (powerStr) => {
  if (!powerStr) return 0;
  const m = String(powerStr).match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 0;
};

const budgetBand = (price) => {
  if (price < 85000) return 'entry';
  if (price < 120000) return 'mid';
  if (price < 160000) return 'luxury';
  return 'premium';
};

const scoreCar = (car, prefs) => {
  let score = 0;
  const price = parsePrice(car.price);
  const hp = parseHp(car.power);
  const band = budgetBand(price);
  const name = (car.name || '').toLowerCase();

  if (prefs.budget === band) score += 25;
  else if (Math.abs(['entry', 'mid', 'luxury', 'premium'].indexOf(prefs.budget) - ['entry', 'mid', 'luxury', 'premium'].indexOf(band)) === 1) {
    score += 12;
  }

  const priority = prefs.priority || 'luxury';
  if (priority === 'electric' && car.category === 'Electric') score += 35;
  if (priority === 'performance' && (car.category === 'AMG' || hp >= 500)) score += 35;
  if (priority === 'luxury' && (car.category === 'Sedan' || name.includes('maybach') || name.includes('s-class'))) score += 30;
  if (priority === 'family' && car.category === 'SUV') score += 35;
  if (priority === 'city' && (car.category === 'Electric' || car.category === 'Sedan')) score += 20;

  const size = prefs.size || 'midsize';
  if (size === 'large' && car.category === 'SUV') score += 20;
  if (size === 'compact' && car.category === 'Electric') score += 15;
  if (size === 'midsize' && car.category === 'Sedan') score += 15;

  if (car.status === 'in_stock') score += 10;
  if (car.isFeatured) score += 5;

  return score;
};

const buildReason = (car, prefs, locale) => {
  const en = [];
  const ar = [];

  if (car.category === 'Electric') {
    en.push('strong electric range and zero local emissions');
    ar.push('مدى كهربائي ممتاز وانبعاثات صفرية محلياً');
  }
  if (car.category === 'AMG') {
    en.push('AMG performance for driving enthusiasts');
    ar.push('أداء AMG لعشاق القيادة');
  }
  if (car.category === 'SUV') {
    en.push('spacious SUV ideal for families');
    ar.push('SUV واسعة مثالية للعائلات');
  }
  if (car.category === 'Sedan') {
    en.push('refined luxury sedan comfort');
    ar.push('سيدان فاخرة براحة استثنائية');
  }
  if (prefs.priority === 'electric' && car.category === 'Electric') {
    en.push('matches your electric priority');
    ar.push('تطابق أولويتك للسيارات الكهربائية');
  }
  if (parsePrice(car.price) >= 160000) {
    en.push('flagship prestige positioning');
    ar.push('مستوى flagship من الفخامة');
  }

  const list = locale === 'ar' ? ar : en;
  if (list.length === 0) {
    return locale === 'ar'
      ? 'توازن ممتاز بين الفخامة والتكنولوجيا.'
      : 'Excellent balance of luxury and technology.';
  }
  return list.slice(0, 2).join(locale === 'ar' ? '، ' : ', ') + '.';
};

const recommendCars = async (prefs, locale = 'en') => {
  const cars = await Car.findAll();
  if (!cars.length) {
    return { recommendations: [], source: 'local' };
  }

  const scored = cars
    .map((car) => ({
      car: car.toJSON(),
      score: scoreCar(car, prefs),
      reason: buildReason(car, prefs, locale),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return {
    recommendations: scored.map(({ car, score, reason }) => ({
      id: car.id,
      name: car.name,
      category: car.category,
      price: car.price,
      tagline: car.tagline,
      image: car.image,
      power: car.power,
      range: car.range,
      score,
      reason,
    })),
    source: 'local',
  };
};

module.exports = { recommendCars, parsePrice };
