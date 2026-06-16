import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signup } from '../api/auth';
import './AuthPage.css';
import { useToast } from '../components/useToast';
import { useAuth } from '../context/useAuth';
import { useLocale } from '../context/LocaleContext';

const Signup = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'customer' });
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
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (message) setMessage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name: form.name.trim().replace(/\s+/g, ' '),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      role: form.role,
    };

    if (!payload.name || !payload.email || !payload.password) {
      setMessage(t('signup.required'));
      return;
    }
    if (payload.password.length < 6) {
      setMessage(t('signup.passwordShort'));
      return;
    }
    if (form.password !== form.confirmPassword) {
      setMessage(t('signup.passwordMismatch'));
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const response = await signup(payload);
      auth.login(response.token);
      toast.success(t('toast.accountCreated'), { title: t('toast.welcomeAboard') });
      navigate(response.user?.role === 'dealer' ? '/dealer-dashboard' : '/dashboard', { replace: true });
    } catch (error) {
      setMessage(error.message);
      toast.error(error.message || t('toast.signupFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page signup-page">
      <div
        className="auth-bg"
        style={{ backgroundImage: 'url(https://lh3.googleusercontent.com/aida-public/AB6AXuDIGGrnTGzaODIr_tkjZ0aeEYyD9kyP7XX2THKoGVwtfYNYwNkV39jaxEgDZIPd9jlXfjHMNkJkqa6IZ79PILaeSk3BD5U9gqZNteDqgfrrIE7tLjMI9yD7JSY5u6E9aGJkcSj80daam12izIdl-xKLATGHPAio9SXxWiiS9K-uBnCJqJTc6f0du-yjlKA-FKdSeoiI1wN9xEnirhAcR4DI1VirG1joUtGXi1nV-2P_OkJRcmEA3FzTsgxHPOisRY2AX2j7EnPgrow)' }}
      />
      <div className="auth-panel">
        <div className="auth-brand">{t('common.brand')}</div>
        <h1>{t('signup.title')}</h1>
        <p className="auth-sub">{t('signup.sub')}</p>

        <div className="auth-form-box">
          <h2>{t('signup.formTitle')}</h2>
          <p>{t('signup.formSub')}</p>
          <form onSubmit={handleSubmit}>
            <label className="auth-field">
              {t('signup.fullName')}
              <input name="name" type="text" value={form.name} onChange={handleChange} placeholder={t('signup.namePlaceholder')} required />
            </label>
            <label className="auth-field">
              {t('signup.email')}
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
            </label>
            <label className="auth-field">
              {t('signup.password')}
              <input name="password" type="password" value={form.password} onChange={handleChange} placeholder={t('signup.passwordPlaceholder')} required minLength={6} />
            </label>
            <label className="auth-field">
              {t('signup.confirmPassword')}
              <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder={t('signup.confirmPlaceholder')} required minLength={6} />
            </label>
            <div className="auth-role-picker">
              <button
                type="button"
                className={`auth-role-btn ${form.role === 'customer' ? 'active' : ''}`}
                onClick={() => setForm((prev) => ({ ...prev, role: 'customer' }))}
              >
                <span className="material-symbols-outlined">person</span>
                {t('signup.customer')}
              </button>
              <button
                type="button"
                className={`auth-role-btn ${form.role === 'dealer' ? 'active' : ''}`}
                onClick={() => setForm((prev) => ({ ...prev, role: 'dealer' }))}
              >
                <span className="material-symbols-outlined">storefront</span>
                {t('signup.dealer')}
              </button>
            </div>
            {message && <p className="auth-message error">{message}</p>}
            <button type="submit" className="btn primary auth-submit" disabled={loading}>
              {loading ? t('signup.creating') : t('signup.createAccount')}
            </button>
          </form>
          <p className="auth-switch">
            {t('signup.haveAccount')} <Link to="/login">{t('signup.signIn')}</Link>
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

export default Signup;
