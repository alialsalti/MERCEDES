import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../api/auth';
import './AuthPage.css';
import { useToast } from '../components/useToast';
import { useAuth } from '../context/useAuth';
import { useLocale } from '../context/LocaleContext';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const auth = useAuth();
  const { t } = useLocale();

  useEffect(() => {
    if (!auth.isAuthenticated) return;
    navigate(auth.isDealer ? '/dealer-dashboard' : '/dashboard', { replace: true });
  }, [auth.isAuthenticated, auth.isDealer, navigate]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (message) setMessage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      email: form.email.trim().toLowerCase(),
      password: form.password,
    };

    if (!payload.email || !payload.password) {
      setMessage(t('login.emailRequired'));
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const response = await login(payload);
      auth.login(response.token);
      toast.success(t('toast.signedIn'), { title: t('toast.welcomeBack') });
      navigate(response.user?.role === 'dealer' ? '/dealer-dashboard' : '/dashboard', { replace: true });
    } catch (error) {
      setMessage(error.message);
      toast.error(error.message || t('toast.signInFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" style={{ backgroundImage: 'url(https://lh3.googleusercontent.com/aida-public/AB6AXuChEiV_wJl6RZ5lNEJZrvuV0OR65bRzRevb75pJVPnFsOPo3Y_7Pw8Fhujri57BKCLxR7kxhFTEq5q_mNsab5hlspxjTdzs827yp-p_1KYg_njN9hfRcPyuUcoxlbp2h5rtC2iq99l7tfZx0dyvMryqrafD9Xr5O0Psk94VanSaE31AcqQAu7cJfN-U-U4ikwbo_U8WprsWcXmltKwXws7kSwoPqifPjTLv5yYVnc2mxHLM3AZ7f8493H8oLsMEW9WqMOLOvcNc9K0)' }} />
      <div className="auth-panel">
        <div className="auth-brand">{t('common.brand')}</div>
        <h1>{t('login.title')}</h1>
        <p className="auth-sub">{t('login.sub')}</p>

        <div className="auth-form-box">
          <h2>{t('login.formTitle')}</h2>
          <p>{t('login.formSub')}</p>
          <form onSubmit={handleSubmit}>
            <label className="auth-field">
              {t('login.email')}
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
            </label>
            <label className="auth-field">
              {t('login.password')}
              <div className="auth-field-row">
                <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="********" required minLength={6} />
                <a href="#forgot" className="auth-forgot">{t('login.forgot')}</a>
              </div>
            </label>
            {message && <p className="auth-message error">{message}</p>}
            <button type="submit" className="btn primary auth-submit" disabled={loading}>
              {loading ? t('login.signingIn') : t('login.signIn')}
            </button>
          </form>
          <p className="auth-switch">
            {t('login.newHere')}{' '}
            <Link to="/signup">{t('login.createAccount')}</Link>
          </p>
        </div>

        <div className="auth-footer-links">
          <a href="#privacy">{t('common.privacyPolicy')}</a>
          <a href="#legal">{t('common.legalNotice')}</a>
          <a href="#cookies">{t('common.cookies')}</a>
          <a href="#sustainability">{t('common.sustainability')}</a>
        </div>
      </div>
    </div>
  );
};

export default Login;
