const { callOpenAI } = require('./aiOpenAI');

const VALID_CATEGORIES = ['Electric', 'Sedan', 'SUV', 'AMG'];

const inferCategory = ({ name, power, range, acc }) => {
  const n = (name || '').toLowerCase();
  const hp = parseInt(String(power || '').replace(/\D/g, ''), 10) || 0;
  const hasRange = range && range !== '—' && String(range).trim().length > 0;

  if (n.includes('amg') || n.includes('gt') && hp >= 500) return 'AMG';
  if (n.includes('g-class') || n.includes('g class') || n.includes('gle') || n.includes('gls') || n.includes('suv')) return 'SUV';
  if (hasRange || n.startsWith('eq') || n.includes('eqe') || n.includes('eqs') || n.includes('electric')) return 'Electric';
  if (hp >= 550) return 'AMG';
  return 'Sedan';
};

const taglineTemplates = {
  Electric: {
    en: (name) => `${name} — silent power, intelligent luxury.`,
    ar: (name) => `${name} — قوة هادئة وفخامة ذكية.`,
  },
  Sedan: {
    en: (name) => `${name} — the benchmark of modern luxury.`,
    ar: (name) => `${name} — معيار الفخامة العصرية.`,
  },
  SUV: {
    en: (name) => `${name} — commanding presence, everyday versatility.`,
    ar: (name) => `${name} — حضور قوي وتنوع يومي.`,
  },
  AMG: {
    en: (name) => `${name} — motorsport DNA for the street.`,
    ar: (name) => `${name} — DNA رياضي للشارع.`,
  },
};

const suggestListing = async ({ name, power, range, acc, price, locale = 'en' }) => {
  const trimmedName = (name || '').trim();
  if (!trimmedName) {
    const err = new Error('NAME_REQUIRED');
    throw err;
  }

  const category = inferCategory({ name: trimmedName, power, range, acc });
  let tagline = taglineTemplates[category]?.[locale === 'ar' ? 'ar' : 'en']?.(trimmedName)
    || taglineTemplates.Sedan.en(trimmedName);

  const aiPrompt = locale === 'ar'
    ? `اكتب شعاراً تسويقياً قصيراً (سطر واحد، 8-12 كلمة) لسيارة Mercedes-Benz: "${trimmedName}". الفئة: ${category}. المواصفات: قوة ${power || '—'}, مدى ${range || '—'}. أجب بالعربية فقط بدون علامات اقتباس.`
    : `Write a short luxury marketing tagline (one line, 8-12 words) for Mercedes-Benz "${trimmedName}". Category: ${category}. Specs: power ${power || '—'}, range ${range || '—'}. Reply with tagline only, no quotes.`;

  const aiTagline = await callOpenAI(
    [
      { role: 'system', content: 'You write concise Mercedes-Benz marketing taglines.' },
      { role: 'user', content: aiPrompt },
    ],
    { maxTokens: 80, temperature: 0.7 }
  );

  if (aiTagline) tagline = aiTagline.replace(/^["']|["']$/g, '');

  return {
    category: VALID_CATEGORIES.includes(category) ? category : 'Sedan',
    tagline,
    source: aiTagline ? 'openai' : 'local',
  };
};

module.exports = { suggestListing, inferCategory };
