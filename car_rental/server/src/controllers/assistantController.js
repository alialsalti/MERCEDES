const {
  PLATFORM_GUIDE,
  detectLocale,
  matchLocalReply,
  getPageHint,
} = require('../services/platformKnowledge');
const { callOpenAI } = require('../services/aiOpenAI');
const { recommendCars } = require('../services/carRecommender');
const { suggestListing } = require('../services/listingHelper');
const { buildLiveContext, getSuggestionsForPage } = require('../services/assistantContext');

const MAX_HISTORY = 12;

const chat = async (req, res) => {
  const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';
  const page = typeof req.body.page === 'string' ? req.body.page : 'general';
  const localeInput = req.body.locale === 'ar' ? 'ar' : req.body.locale === 'en' ? 'en' : null;
  const history = Array.isArray(req.body.history) ? req.body.history.slice(-MAX_HISTORY) : [];
  const bookingStep = typeof req.body.bookingStep === 'number' ? req.body.bookingStep : null;

  if (!message) {
    return res.status(400).json({ message: 'Message is required' });
  }

  const locale = detectLocale(message, localeInput);
  const pageHint = getPageHint(page, locale);
  const liveContext = await buildLiveContext(req, page);
  const langInstruction =
    locale === 'ar'
      ? 'Respond in Arabic (Modern Standard Arabic). Use the live data below when answering about inventory, dealers, or the user\'s bookings.'
      : 'Respond in English. Use the live platform data below when answering about cars, dealers, or the user\'s bookings.';

  let stepHint = '';
  if (page === 'test-drive' && bookingStep !== null) {
    const steps = locale === 'ar'
      ? ['اختيار السيارة', 'الوكيل والتاريخ', 'بيانات الاتصال']
      : ['model selection', 'dealer & date', 'contact details'];
    stepHint = `\nTest-drive wizard step ${bookingStep + 1}/3: ${steps[bookingStep] || 'unknown'}.`;
  }

  const systemContent = `${PLATFORM_GUIDE}\n\n${langInstruction}\n\nContext: ${pageHint}${stepHint}\n\n${liveContext}`;

  const openAiMessages = [
    { role: 'system', content: systemContent },
    ...history
      .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: message },
  ];

  try {
    let reply = await callOpenAI(openAiMessages);
    let source = 'openai';

    if (!reply) {
      reply = matchLocalReply(message, locale);
      source = 'local';
    }

    res.json({
      reply,
      source,
      locale,
      suggestions: getSuggestionsForPage(page, locale),
    });
  } catch (error) {
    console.error('Assistant error:', error.message);
    res.status(500).json({ message: 'Assistant is temporarily unavailable' });
  }
};

const recommend = async (req, res) => {
  const { budget, priority, size } = req.body || {};
  const locale = req.body?.locale === 'ar' ? 'ar' : 'en';

  const validBudget = ['entry', 'mid', 'luxury', 'premium'].includes(budget) ? budget : 'mid';
  const validPriority = ['electric', 'performance', 'luxury', 'family', 'city'].includes(priority)
    ? priority
    : 'luxury';
  const validSize = ['compact', 'midsize', 'large'].includes(size) ? size : 'midsize';

  try {
    const result = await recommendCars(
      { budget: validBudget, priority: validPriority, size: validSize },
      locale
    );
    res.json(result);
  } catch (error) {
    console.error('Recommend error:', error.message);
    res.status(500).json({ message: 'Could not generate recommendations' });
  }
};

const listingHelp = async (req, res) => {
  if (!req.user || req.user.role !== 'dealer') {
    return res.status(403).json({ message: 'Dealer access required' });
  }

  const { name, power, range, acc, price } = req.body || {};
  const locale = req.body?.locale === 'ar' ? 'ar' : 'en';

  if (!name || !String(name).trim()) {
    return res.status(400).json({ message: 'Model name is required' });
  }

  try {
    const result = await suggestListing({ name, power, range, acc, price, locale });
    res.json(result);
  } catch (error) {
    console.error('Listing help error:', error.message);
    res.status(500).json({ message: 'Could not generate listing suggestions' });
  }
};

module.exports = { chat, recommend, listingHelp };
