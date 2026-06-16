import { useLocale } from '../context/LocaleContext';
import { LOCALES } from '../i18n/translations';

const LanguageSwitcher = ({ className = '' }) => {
  const { locale, toggleLocale, t } = useLocale();

  return (
    <button
      type="button"
      className={`lang-switcher ${className}`.trim()}
      onClick={toggleLocale}
      aria-label={t('lang.ariaSwitch')}
      title={locale === LOCALES.en ? t('lang.switchToAr') : t('lang.switchToEn')}
    >
      <span className="material-symbols-outlined">language</span>
      <span>{locale === LOCALES.en ? t('lang.switchToAr') : t('lang.switchToEn')}</span>
    </button>
  );
};

export default LanguageSwitcher;
