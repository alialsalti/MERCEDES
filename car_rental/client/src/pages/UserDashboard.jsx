import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useLocale } from '../context/LocaleContext';
import { getMyTestDrives, getMyFavourites, getProfile, updateProfile, changePassword } from '../api/auth';
import { useToast } from '../components/useToast';
import './Dashboard.css';

const UserDashboard = () => {
  const [activeNav, setActiveNav] = useState('dashboard');
  const { user, login } = useAuth();
  const { t, translateStatus } = useLocale();
  const [testDrives, setTestDrives] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [profile, setProfile] = useState({ name: '', email: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const navItems = useMemo(
    () => [
      { icon: 'dashboard', label: t('userDash.navDashboard'), id: 'dashboard' },
      { icon: 'directions_car', label: t('userDash.navGarage'), id: 'garage' },
      { icon: 'event_available', label: t('userDash.navReservations'), id: 'reservations' },
      { icon: 'settings', label: t('userDash.navSettings'), id: 'settings' },
    ],
    [t]
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [drivesRes, favsRes, profileRes] = await Promise.all([
          getMyTestDrives(),
          getMyFavourites(),
          getProfile(),
        ]);
        setTestDrives(drivesRes);
        setFavourites(favsRes);
        setProfile({ name: profileRes.name, email: profileRes.email });
      } catch {
        toast.error(t('toast.loadDashboardFailed'));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [toast, t]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await updateProfile(profile);
      if (res?.token) login(res.token);
      toast.success(t('toast.profileUpdated'));
    } catch {
      toast.error(t('toast.profileUpdateFailed'));
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await changePassword(passwordForm);
      toast.success(t('toast.passwordChanged'));
      setPasswordForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.message || t('toast.passwordChangeFailed'));
    }
  };

  if (loading) {
    return (
      <div className="dash-layout">
        <main className="dash-main">{t('common.loading')}</main>
      </div>
    );
  }

  return (
    <div className="dash-layout">
      <aside className="dash-sidebar">
        <div className="dash-profile">
          <div className="dash-avatar">{user?.name?.charAt(0).toUpperCase() || 'M'}</div>
          <div>
            <strong>{user?.name || t('userDash.memberAccess')}</strong>
            <span className="dash-tier">{t('common.eliteTier')}</span>
          </div>
        </div>
        <nav className="dash-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`dash-nav-item ${activeNav === item.id ? 'active' : ''}`}
              onClick={() => setActiveNav(item.id)}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="dash-main">
        {activeNav === 'dashboard' && (
          <>
            <div className="dash-greeting">
              <div>
                <h2>{t('userDash.goodMorning', { name: user?.name?.split(' ')[0] || t('common.member') })}</h2>
                <p>{t('userDash.welcome')}</p>
              </div>
              <div className="dash-weather">
                <span className="material-symbols-outlined">wb_sunny</span>
                <div>
                  <strong>Stuttgart, 18°C</strong>
                  <span>{t('userDash.localWeather')}</span>
                </div>
              </div>
            </div>

            <div className="dash-cards-row">
              <section className="dash-card">
                <h3 className="dash-card-title">{t('userDash.recentTestDrives')}</h3>
                {testDrives.slice(0, 2).length === 0 && (
                  <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{t('userDash.noTestDrives')}</p>
                )}
                {testDrives.slice(0, 2).map((td) => (
                  <div key={td.id} className="dash-booking-item">
                    <span className="material-symbols-outlined dash-booking-icon">directions_car</span>
                    <div>
                      <strong>{td.modelName}</strong>
                      <p>{td.date} · {td.time}</p>
                    </div>
                    <span className={`dash-badge ${td.status === 'confirmed' ? 'progress' : 'upcoming'}`}>
                      {translateStatus(td.status)}
                    </span>
                  </div>
                ))}
                {testDrives.length > 2 && (
                  <button className="btn secondary" onClick={() => setActiveNav('reservations')} style={{ marginTop: '1rem', width: '100%' }}>
                    {t('common.viewAll')}
                  </button>
                )}
              </section>

              <section className="dash-card">
                <h3 className="dash-card-title">{t('userDash.savedVehicles')}</h3>
                {favourites.slice(0, 2).length === 0 && (
                  <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{t('userDash.noSaved')}</p>
                )}
                {favourites.slice(0, 2).map((fav) => (
                  <div key={fav.id} className="dash-booking-item">
                    <span className="material-symbols-outlined dash-booking-icon" style={{ color: 'gold' }}>star</span>
                    <div>
                      <strong>{fav.carName}</strong>
                      <p>{fav.carPrice}</p>
                    </div>
                  </div>
                ))}
                {favourites.length > 2 && (
                  <button className="btn secondary" onClick={() => setActiveNav('garage')} style={{ marginTop: '1rem', width: '100%' }}>
                    {t('common.viewAll')}
                  </button>
                )}
              </section>
            </div>

            <section className="dash-card dash-ai-card" style={{ marginTop: '1rem' }}>
              <p className="eyebrow">{t('userDash.aiRec')}</p>
              <h3>{t('userDash.aiRecTitle')}</h3>
              <div
                className="dash-ai-img"
                style={{ backgroundImage: `url(https://lh3.googleusercontent.com/aida-public/AB6AXuChEiV_wJl6RZ5lNEJZrvuV0OR65bRzRevb75pJVPnFsOPo3Y_7Pw8Fhujri57BKCLxR7kxhFTEq5q_mNsab5hlspxjTdzs827yp-p_1KYg_njN9hfRcPyuUcoxlbp2h5rtC2iq99l7tfZx0dyvMryqrafD9Xr5O0Psk94VanSaE31AcqQAu7cJfN-U-U4ikwbo_U8WprsWcXmltKwXws7kSwoPqifPjTLv5yYVnc2mxHLM3AZ7f8493H8oLsMEW9WqMOLOvcNc9K0)` }}
              />
              <h4>{t('userDash.aiRecCar')}</h4>
              <p>{t('userDash.aiRecCopy')}</p>
              <Link to="/models" className="btn primary">{t('userDash.exploreModels')}</Link>
            </section>
          </>
        )}

        {activeNav === 'garage' && (
          <section className="dash-saved" style={{ minHeight: '60vh' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 className="dash-card-title" style={{ fontSize: '1.2rem', margin: 0 }}>{t('userDash.garageTitle')}</h3>
              <Link to="/models" className="btn secondary">{t('userDash.browseModels')}</Link>
            </div>
            {favourites.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted)' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '3rem', marginBottom: '1rem' }}>directions_car</span>
                <p>{t('userDash.noGarage')}</p>
              </div>
            ) : (
              <div className="dash-saved-grid">
                {favourites.map((car) => (
                  <div key={car.id} className="dash-saved-card">
                    <div className="dash-saved-img" style={{ backgroundImage: `url(${car.carImage})` }} />
                    <div className="dash-saved-info">
                      <strong>{car.carName}</strong>
                      <span>{t('common.startingFrom')} {car.carPrice}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeNav === 'reservations' && (
          <section className="dash-card" style={{ minHeight: '60vh' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 className="dash-card-title" style={{ fontSize: '1.2rem', margin: 0 }}>{t('userDash.allTestDrives')}</h3>
              <Link to="/test-drive" className="btn secondary">{t('userDash.bookNew')}</Link>
            </div>
            {testDrives.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted)' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '3rem', marginBottom: '1rem' }}>calendar_today</span>
                <p>{t('userDash.noReservations')}</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {testDrives.map((td) => (
                  <div key={td.id} className="dash-booking-item" style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '12px' }}>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: '0 0 0.25rem', fontSize: '1rem' }}>{td.modelName}</h4>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--muted)' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '1rem', verticalAlign: 'text-bottom', marginRight: '4px' }}>location_on</span>
                        {td.dealerName}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <strong style={{ display: 'block', marginBottom: '0.25rem' }}>{td.date} at {td.time}</strong>
                      <span className={`dash-badge ${td.status === 'confirmed' ? 'progress' : 'upcoming'}`}>
                        {translateStatus(td.status)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeNav === 'settings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <section className="dash-card">
              <h3 className="dash-card-title" style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>{t('userDash.profileInfo')}</h3>
              <form onSubmit={handleProfileUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px' }}>
                <label className="auth-field">
                  {t('userDash.fullName')}
                  <input type="text" value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} required />
                </label>
                <label className="auth-field">
                  {t('userDash.email')}
                  <input type="email" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} required />
                </label>
                <button type="submit" className="btn primary" style={{ marginTop: '0.5rem' }}>{t('userDash.updateProfile')}</button>
              </form>
            </section>

            <section className="dash-card">
              <h3 className="dash-card-title" style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>{t('userDash.changePassword')}</h3>
              <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px' }}>
                <label className="auth-field">
                  {t('userDash.currentPassword')}
                  <input type="password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))} required />
                </label>
                <label className="auth-field">
                  {t('userDash.newPassword')}
                  <input type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))} required minLength={6} />
                </label>
                <button type="submit" className="btn secondary" style={{ marginTop: '0.5rem' }}>{t('userDash.changePassword')}</button>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default UserDashboard;
