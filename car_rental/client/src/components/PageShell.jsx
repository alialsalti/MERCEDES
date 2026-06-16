import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useToast } from './useToast';
import { useAuth } from '../context/useAuth';
import { useLocale } from '../context/LocaleContext';
import PlatformReporter from './PlatformReporter';
import LanguageSwitcher from './LanguageSwitcher';

const PageShell = () => {
  const { isAuthenticated, isDealer, user, logout } = useAuth();
  const { t } = useLocale();
  const toast = useToast();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.info(t('toast.signedOut'));
    navigate('/', { replace: true });
    setMenuOpen(false);
  };

  const navItems = [
    { labelKey: 'nav.models', path: '/models' },
    { labelKey: 'nav.testDrive', path: '/test-drive' },
  ];

  if (isAuthenticated) {
    if (isDealer) {
      navItems.push({ labelKey: 'nav.dealerPortal', path: '/dealer-dashboard' });
    } else {
      navItems.push({ labelKey: 'nav.dashboard', path: '/dashboard' });
    }
  }

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="page-shell">
      <nav className="hero-nav">
        <div className="hero-nav-inner">
          <Link to="/" className="hero-brand" style={{ textDecoration: 'none' }}>
            {t('common.brand')}
          </Link>

          <div className="hero-links">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                {t(item.labelKey)}
              </NavLink>
            ))}
          </div>

          <div className="hero-actions">
            <LanguageSwitcher />

            {isAuthenticated ? (
              <>
                <div className="hero-user-chip">
                  <span className="material-symbols-outlined">person</span>
                  <span>{user?.name || t('common.member')}</span>
                </div>
                <button className="hero-logout btn ghost" type="button" onClick={handleLogout}>
                  {t('nav.signOut')}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hero-icon" title={t('nav.signIn')}>
                  <span className="material-symbols-outlined">person</span>
                </Link>
                <Link to="/signup" className="hero-icon" title={t('nav.createAccount')}>
                  <span className="material-symbols-outlined">person_add</span>
                </Link>
              </>
            )}

            <button
              className="hero-hamburger"
              type="button"
              aria-label={t('nav.toggleMenu')}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span className="material-symbols-outlined">
                {menuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="mobile-menu">
            <LanguageSwitcher className="mobile-lang-switcher" />
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => (isActive ? 'active' : '')}
                onClick={closeMenu}
              >
                {t(item.labelKey)}
              </NavLink>
            ))}
            {isAuthenticated ? (
              <button className="mobile-menu-logout" onClick={handleLogout}>
                <span className="material-symbols-outlined">logout</span>
                {t('nav.signOut')}
              </button>
            ) : (
              <>
                <NavLink to="/login" onClick={closeMenu}>{t('nav.signIn')}</NavLink>
                <NavLink to="/signup" onClick={closeMenu}>{t('nav.createAccount')}</NavLink>
              </>
            )}
          </div>
        )}
      </nav>
      <main>
        <Outlet />
      </main>
      <PlatformReporter />
    </div>
  );
};

export default PageShell;
