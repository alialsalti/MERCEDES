import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../context/LocaleContext';
import { getNested, translations } from '../i18n/translations';
import { getCarRecommendations } from '../api/assistant';
import './CarRecommender.css';

const STEPS = ['budget', 'priority', 'size'];

const CarRecommender = ({ compact = false }) => {
  const { t, translateCategory, isRtl, locale } = useLocale();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const currentKey = STEPS[step];
  const options =
    getNested(translations[locale], `recommender.options.${currentKey}`) ||
    getNested(translations.en, `recommender.options.${currentKey}`) ||
    {};

  const handlePick = async (value) => {
    const next = { ...answers, [currentKey]: value };
    setAnswers(next);

    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await getCarRecommendations({
        budget: next.budget,
        priority: next.priority,
        size: next.size,
        locale: isRtl ? 'ar' : 'en',
      });
      setResults(data.recommendations || []);
    } catch {
      setError(t('recommender.error'));
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(0);
    setAnswers({});
    setResults(null);
    setError('');
  };

  if (results) {
    return (
      <div className={`car-recommender ${compact ? 'compact' : ''}`} dir={isRtl ? 'rtl' : 'ltr'}>
        <div className="cr-header">
          <h3>{t('recommender.resultsTitle')}</h3>
          <button type="button" className="cr-reset" onClick={reset}>
            {t('recommender.startOver')}
          </button>
        </div>
        <div className="cr-results">
          {results.map((car) => (
            <article key={car.id} className="cr-card">
              {car.image && (
                <div className="cr-card-img" style={{ backgroundImage: `url(${car.image})` }} />
              )}
              <div className="cr-card-body">
                <span className="cr-badge">{translateCategory(car.category)}</span>
                <h4>{car.name}</h4>
                <p className="cr-tagline">{car.tagline}</p>
                <p className="cr-reason">{car.reason}</p>
                <div className="cr-meta">
                  <span>{car.price}</span>
                  {car.range && car.range !== '—' && <span>{car.range}</span>}
                </div>
                <Link to="/test-drive" className="btn secondary cr-cta">
                  {t('recommender.bookTestDrive')}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`car-recommender ${compact ? 'compact' : ''}`} dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="cr-header">
        <span className="material-symbols-outlined cr-icon">psychology</span>
        <div>
          <h3>{t('recommender.title')}</h3>
          <p>{t('recommender.subtitle')}</p>
        </div>
      </div>

      <div className="cr-progress">
        {STEPS.map((key, i) => (
          <span key={key} className={`cr-dot ${i <= step ? 'active' : ''}`} />
        ))}
      </div>

      <p className="cr-question">{t(`recommender.questions.${currentKey}`)}</p>

      {loading ? (
        <p className="cr-loading">{t('recommender.loading')}</p>
      ) : (
        <div className="cr-options">
          {Object.entries(options).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className="cr-option"
              onClick={() => handlePick(value)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {error && <p className="cr-error">{error}</p>}

      {step > 0 && !loading && (
        <button
          type="button"
          className="cr-back"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
        >
          {t('common.back')}
        </button>
      )}
    </div>
  );
};

export default CarRecommender;
