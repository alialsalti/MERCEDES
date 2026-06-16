import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { LOCALES, getNested, interpolate, translations } from '../i18n/translations';

const STORAGE_KEY = 'mb-locale';

const LocaleContext = createContext(null);

export const LocaleProvider = ({ children }) => {
  const [locale, setLocaleState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === LOCALES.ar ? LOCALES.ar : LOCALES.en;
  });

  const isRtl = locale === LOCALES.ar;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [locale, isRtl]);

  const setLocale = useCallback((next) => {
    setLocaleState(next === LOCALES.ar ? LOCALES.ar : LOCALES.en);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === LOCALES.ar ? LOCALES.en : LOCALES.ar));
  }, []);

  const t = useCallback(
    (key, vars) => {
      const str =
        getNested(translations[locale], key) ??
        getNested(translations.en, key) ??
        key;
      return interpolate(str, vars);
    },
    [locale]
  );

  const translateCategory = useCallback(
    (cat) => t(`categories.${cat}`) || cat,
    [t]
  );

  const translateStatus = useCallback(
    (status) => {
      if (!status) return '';
      const key = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
      const lower = status.toLowerCase();
      return t(`status.${lower}`) || t(`status.${status}`) || t(`status.${key}`) || status;
    },
    [t]
  );

  const value = useMemo(
    () => ({
      locale,
      isRtl,
      setLocale,
      toggleLocale,
      t,
      translateCategory,
      translateStatus,
    }),
    [locale, isRtl, setLocale, toggleLocale, t, translateCategory, translateStatus]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
};

export const useLocale = () => {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used within LocaleProvider');
  return ctx;
};
