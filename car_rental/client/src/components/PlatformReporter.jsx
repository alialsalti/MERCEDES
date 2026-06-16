import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { askAssistant } from '../api/assistant';
import { useLocale } from '../context/LocaleContext';
import { useAssistantPage } from '../context/AssistantPageContext';
import './PlatformReporter.css';
const formatReply = (text) =>
  text.replace(/\*\*(.*?)\*\*/g, '$1').replace(/`(.*?)`/g, '$1');

const pageFromPath = (pathname) => {
  const path = pathname.replace(/^\//, '') || 'landing';
  return path || 'landing';
};

const PlatformReporter = () => {
  const location = useLocation();
  const page = pageFromPath(location.pathname);
  const { locale, isRtl, t } = useLocale();
  const { pageContext } = useAssistantPage();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [source, setSource] = useState('local');
  const messagesEndRef = useRef(null);

  const defaultSuggestions = useMemo(
    () => [t('reporter.suggest1'), t('reporter.suggest2'), t('reporter.suggest3'), t('reporter.suggest4')],
    [t]
  );

  useEffect(() => {
    setMessages([{ role: 'assistant', content: t('reporter.welcome') }]);
    setSuggestions(defaultSuggestions);
  }, [locale, t, defaultSuggestions]);

  useEffect(() => {
    if (messages.length <= 1) {
      setSuggestions(defaultSuggestions);
    }
  }, [page, defaultSuggestions, messages.length]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: 'user', content: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const history = messages
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .map((m) => ({ role: m.role, content: m.content }));

      const data = await askAssistant({
        message: trimmed,
        page,
        locale,
        history,
        bookingStep: page === 'test-drive' ? pageContext.bookingStep : undefined,
      });

      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
      if (Array.isArray(data.suggestions) && data.suggestions.length) {
        setSuggestions(data.suggestions);
      } else {
        setSuggestions(defaultSuggestions);
      }
      if (data.source) setSource(data.source);
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: t('reporter.error') }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="platform-reporter">
      {open && (
        <div
          className={`platform-reporter-panel ${isRtl ? 'rtl' : ''}`}
          role="dialog"
          aria-label={t('reporter.title')}
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          <div className="platform-reporter-header">
            <div className="platform-reporter-header-info">
              <div className="platform-reporter-avatar">
                <span className="material-symbols-outlined">support_agent</span>
              </div>
              <div>
                <h3>{t('reporter.title')}</h3>
                <p>{t('reporter.subtitle')}</p>
              </div>
            </div>
            <button
              type="button"
              className="platform-reporter-close"
              onClick={() => setOpen(false)}
              aria-label={t('reporter.close')}
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <div className="platform-reporter-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`platform-reporter-msg ${msg.role}`}>
                {formatReply(msg.content)}
              </div>
            ))}
            {loading && (
              <div className="platform-reporter-msg assistant typing">{t('reporter.thinking')}</div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="platform-reporter-suggestions">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                className="platform-reporter-suggestion"
                onClick={() => sendMessage(s)}
                disabled={loading}
              >
                {s}
              </button>
            ))}
          </div>

          <form className="platform-reporter-input-row" onSubmit={handleSubmit}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('reporter.placeholder')}
              disabled={loading}
              aria-label={t('reporter.placeholder')}
              dir={isRtl ? 'rtl' : 'ltr'}
            />
            <button type="submit" disabled={loading || !input.trim()} aria-label={t('reporter.send')}>
              <span className="material-symbols-outlined">send</span>
            </button>
          </form>

          <div className="platform-reporter-badge">
            {source === 'openai' ? t('reporter.poweredAi') : t('reporter.poweredLocal')}
          </div>
        </div>
      )}

      <button
        type="button"
        className="platform-reporter-toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t('reporter.toggle')}
      >
        <span className="material-symbols-outlined">support_agent</span>
        <span>{t('reporter.toggle')}</span>
      </button>
    </div>
  );
};

export default PlatformReporter;
