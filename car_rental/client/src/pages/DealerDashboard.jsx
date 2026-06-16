import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/useAuth';
import { useLocale } from '../context/LocaleContext';
import { getAllTestDrives, updateTestDriveStatus, getProfile, updateProfile, changePassword, getInquiries, getDealerStats, getDealerCars, addCar, updateCar, deleteCar } from '../api/auth';
import { getListingSuggestions } from '../api/assistant';
import { useToast } from '../components/useToast';
import { CAR_CATEGORIES } from '../constants/carCategories';
import './AuthPage.css';
import './Dashboard.css';

const DealerDashboard = () => {
  const [activeNav, setActiveNav] = useState('dashboard');
  const { user, login } = useAuth();
  const { t, translateStatus, translateCategory, locale } = useLocale();
  const [testDrives, setTestDrives] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [stats, setStats] = useState({ popularModels: [], inventoryStats: [] });
  const [profile, setProfile] = useState({ name: '', email: '', dealerLocationName: '', dealerLocationAddress: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [dealerCars, setDealerCars] = useState([]);
  const [carForm, setCarForm] = useState({ id: '', category: 'Sedan', name: '', tagline: '', price: '', range: '', power: '', acc: '', image: '', quantity: 0, status: 'in_stock' });
  const [editingCarId, setEditingCarId] = useState(null);
  const [showCarForm, setShowCarForm] = useState(false);
  const [listingAiLoading, setListingAiLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const navItems = useMemo(
    () => [
      { icon: 'dashboard', label: t('dealerDash.navOverview'), id: 'dashboard' },
      { icon: 'inventory_2', label: t('dealerDash.navInventory'), id: 'inventory' },
      { icon: 'directions_car', label: t('dealerDash.navTestDrives'), id: 'test_drives' },
      { icon: 'settings', label: t('dealerDash.navSettings'), id: 'settings' },
    ],
    [t]
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [drivesRes, inqRes, statsRes, profileRes, carsRes] = await Promise.all([
          getAllTestDrives(),
          getInquiries(),
          getDealerStats(),
          getProfile(),
          getDealerCars(),
        ]);
        setTestDrives(drivesRes);
        setInquiries(inqRes);
        setStats(statsRes);
        setProfile({
          name: profileRes.name,
          email: profileRes.email,
          dealerLocationName: profileRes.dealerLocation?.name || '',
          dealerLocationAddress: profileRes.dealerLocation?.address || '',
        });
        setDealerCars(carsRes || []);
      } catch {
        toast.error(t('toast.loadPortalFailed'));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [toast, t]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await updateTestDriveStatus(id, status);
      setTestDrives((prev) => prev.map((td) => (td.id === id ? { ...td, status } : td)));
      toast.success(t('toast.statusUpdated', { status: translateStatus(status) }));
    } catch {
      toast.error(t('toast.statusUpdateFailed'));
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (!profile.dealerLocationName.trim() || !profile.dealerLocationAddress.trim()) {
      toast.error(t('dealerDash.locationRequired'));
      return;
    }
    try {
      const res = await updateProfile({
        name: profile.name,
        email: profile.email,
        dealerLocationName: profile.dealerLocationName,
        dealerLocationAddress: profile.dealerLocationAddress,
      });
      if (res?.token) login(res.token);
      if (res?.user?.dealerLocation) {
        setProfile((p) => ({
          ...p,
          dealerLocationName: res.user.dealerLocation.name,
          dealerLocationAddress: res.user.dealerLocation.address,
        }));
      }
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

  const handleAddCar = async (e) => {
    e.preventDefault();
    try {
      if (editingCarId) {
        await updateCar(editingCarId, carForm);
        setDealerCars((prev) => prev.map((car) => (car.id === editingCarId ? { ...car, ...carForm } : car)));
        toast.success(t('toast.carUpdated'));
        setEditingCarId(null);
      } else {
        const newCar = await addCar(carForm);
        setDealerCars((prev) => [...prev, newCar]);
        toast.success(t('toast.carAdded'));
      }
      setCarForm({ id: '', category: 'Sedan', name: '', tagline: '', price: '', range: '', power: '', acc: '', image: '', quantity: 0, status: 'in_stock' });
      setShowCarForm(false);
    } catch (err) {
      toast.error(err.message || t('toast.carSaveFailed'));
    }
  };

  const handleAiSuggest = async () => {
    if (!carForm.name.trim()) {
      toast.info(t('dealerDash.aiNameRequired'));
      return;
    }
    setListingAiLoading(true);
    try {
      const data = await getListingSuggestions({
        name: carForm.name,
        power: carForm.power,
        range: carForm.range,
        acc: carForm.acc,
        price: carForm.price,
        locale,
      });
      setCarForm((c) => ({ ...c, category: data.category, tagline: data.tagline }));
      toast.success(t('dealerDash.aiSuggestDone'));
    } catch (err) {
      toast.error(err.message || t('dealerDash.aiSuggestFailed'));
    } finally {
      setListingAiLoading(false);
    }
  };

  const handleEditCar = (car) => {
    setCarForm(car);
    setEditingCarId(car.id);
    setShowCarForm(true);
  };

  const handleDeleteCar = async (id) => {
    if (!window.confirm(t('toast.deleteCarConfirm'))) return;
    try {
      await deleteCar(id);
      setDealerCars((prev) => prev.filter((car) => car.id !== id));
      toast.success(t('toast.carDeleted'));
    } catch (err) {
      toast.error(err.message || t('toast.carDeleteFailed'));
    }
  };

  const handleCancelForm = () => {
    setShowCarForm(false);
    setEditingCarId(null);
    setCarForm({ id: '', category: 'Sedan', name: '', tagline: '', price: '', range: '', power: '', acc: '', image: '', quantity: 0, status: 'in_stock' });
  };

  if (loading) {
    return (
      <div className="dash-layout">
        <main className="dash-main">{t('dealerDash.loading')}</main>
      </div>
    );
  }

  return (
    <div className="dash-layout">
      <aside className="dash-sidebar">
        <div className="dash-profile">
          <div className="dash-avatar dealer">{user?.name?.charAt(0).toUpperCase() || 'D'}</div>
          <div>
            <strong>{t('dealerDash.portal')}</strong>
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
              <div className="dash-greeting-copy">
                <p className="dash-kicker">{t('dealerDash.commandCenter')}</p>
                <h2>{t('dealerDash.overviewTitle', { name: user?.name?.split(' ')[0] || 'Representative' })}</h2>
                <p>{t('dealerDash.overviewSub')}</p>
              </div>
              <div className="dash-weather">
                <div className="dash-weather-icon-wrap">
                  <span className="material-symbols-outlined">wb_sunny</span>
                </div>
                <div className="dash-weather-copy">
                  <span className="dash-weather-label">{t('dealerDash.localConditions')}</span>
                  <strong>Stuttgart, 18°C</strong>
                  <span>{t('dealerDash.weatherDetail')}</span>
                </div>
              </div>
            </div>

            <div className="dash-dealer-stats">
              {stats.inventoryStats.map((stat) => (
                <div key={stat.label} className={`dash-stat-card ${stat.color || ''}`}>
                  <div className="dash-stat-topline">
                    <span className={`material-symbols-outlined dash-stat-icon ${stat.color}`}>{stat.icon}</span>
                    <span className="dash-stat-label">{stat.label}</span>
                  </div>
                  <div className="dash-stat-body">
                    <h3>{stat.value}</h3>
                    <p>{t('common.updatedRealTime')}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="dash-cards-row">
              <section className="dash-card">
                <h3 className="dash-card-title">{t('dealerDash.newInquiries')}</h3>
                {inquiries.length === 0 && <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{t('dealerDash.noInquiries')}</p>}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {inquiries.map((inq) => (
                    <div key={inq.id} className="dash-inq-item" style={{ display: 'flex', gap: '1rem' }}>
                      <div className="dash-avatar mini" style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }}>{inq.avatar}</div>
                      <div>
                        <strong style={{ display: 'block', marginBottom: '0.2rem' }}>{inq.name}</strong>
                        <p style={{ fontSize: '0.85rem', margin: '0 0 0.5rem', color: 'var(--muted)' }}>{inq.note}</p>
                        <span className={`dash-badge ${inq.status === 'New' ? 'progress' : ''}`}>{translateStatus(inq.status)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="dash-card">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <h3 className="dash-card-title">{t('dealerDash.recentBookings')}</h3>
                  <button className="btn dash-view-all" onClick={() => setActiveNav('test_drives')}>{t('common.viewAll')}</button>
                </div>
                {testDrives.length === 0 && <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{t('dealerDash.noBookings')}</p>}
                {testDrives.slice(0, 3).map((td) => (
                  <div key={td.id} className="dash-booking-item" style={{ marginTop: '1rem' }}>
                    <span className="material-symbols-outlined dash-booking-icon">directions_car</span>
                    <div>
                      <strong>{td.firstName} {td.lastName}</strong>
                      <p>{td.modelName}</p>
                    </div>
                    <span className="dash-time">{td.date} {td.time}</span>
                  </div>
                ))}
              </section>
            </div>

            <section className="dash-insights" style={{ marginTop: '2rem' }}>
              <h3 className="dash-card-title">{t('dealerDash.popularModels')}</h3>
              <div className="dash-insights-bars">
                {stats.popularModels.map((m) => (
                  <div key={m.name} className="dash-insights-item">
                    <span>{m.name}</span>
                    <div className="dash-bar-track">
                      <div className="dash-bar-fill" style={{ width: `${m.pct}%` }} />
                    </div>
                    <strong>{m.pct}%</strong>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {activeNav === 'inventory' && (
          <section className="dash-card" style={{ minHeight: '80vh' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h3 className="dash-card-title" style={{ fontSize: '1.2rem', margin: 0 }}>{t('dealerDash.inventoryMgmt')}</h3>
              <button className="btn primary" onClick={() => setShowCarForm(!showCarForm)}>
                {showCarForm ? t('common.cancel') : t('dealerDash.addNewCar')}
              </button>
            </div>

            {showCarForm && (
              <form onSubmit={handleAddCar} style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem' }}>
                <h4 style={{ marginTop: 0, marginBottom: '1rem' }}>{editingCarId ? t('dealerDash.editCar') : t('dealerDash.addCarModel')}</h4>
                <div style={{ marginBottom: '1rem' }}>
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={handleAiSuggest}
                    disabled={listingAiLoading || !carForm.name.trim()}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '1rem', verticalAlign: 'middle', marginInlineEnd: '0.35rem' }}>auto_awesome</span>
                    {listingAiLoading ? t('dealerDash.aiSuggesting') : t('dealerDash.aiSuggest')}
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginBottom: '1rem' }}>
                  <label className="auth-field">
                    {t('dealerDash.carId')}
                    <input type="text" value={carForm.id} onChange={(e) => setCarForm((c) => ({ ...c, id: e.target.value }))} required disabled={editingCarId} />
                  </label>
                  <label className="auth-field">
                    {t('dealerDash.category')}
                    <select
                      value={carForm.category}
                      onChange={(e) => setCarForm((c) => ({ ...c, category: e.target.value }))}
                      required
                    >
                      <option value="">{t('dealerDash.selectCategory')}</option>
                      {CAR_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {translateCategory(cat)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="auth-field">
                    {t('dealerDash.modelName')}
                    <input type="text" value={carForm.name} onChange={(e) => setCarForm((c) => ({ ...c, name: e.target.value }))} required />
                  </label>
                  <label className="auth-field">
                    {t('dealerDash.tagline')}
                    <input type="text" value={carForm.tagline} onChange={(e) => setCarForm((c) => ({ ...c, tagline: e.target.value }))} />
                  </label>
                  <label className="auth-field">
                    {t('dealerDash.price')}
                    <input type="text" value={carForm.price} onChange={(e) => setCarForm((c) => ({ ...c, price: e.target.value }))} placeholder={t('dealerDash.pricePh')} />
                  </label>
                  <label className="auth-field">
                    {t('dealerDash.range')}
                    <input type="text" value={carForm.range} onChange={(e) => setCarForm((c) => ({ ...c, range: e.target.value }))} placeholder={t('dealerDash.rangePh')} />
                  </label>
                  <label className="auth-field">
                    {t('dealerDash.power')}
                    <input type="text" value={carForm.power} onChange={(e) => setCarForm((c) => ({ ...c, power: e.target.value }))} placeholder={t('dealerDash.powerPh')} />
                  </label>
                  <label className="auth-field">
                    {t('dealerDash.acceleration')}
                    <input type="text" value={carForm.acc} onChange={(e) => setCarForm((c) => ({ ...c, acc: e.target.value }))} placeholder={t('dealerDash.accPh')} />
                  </label>
                  <label className="auth-field">
                    {t('dealerDash.quantity')}
                    <input type="number" value={carForm.quantity} onChange={(e) => setCarForm((c) => ({ ...c, quantity: parseInt(e.target.value) || 0 }))} min="0" />
                  </label>
                  <label className="auth-field">
                    {t('dealerDash.status')}
                    <select value={carForm.status} onChange={(e) => setCarForm((c) => ({ ...c, status: e.target.value }))}>
                      <option value="in_stock">{t('status.in_stock')}</option>
                      <option value="in_transit">{t('status.in_transit')}</option>
                      <option value="pre_order">{t('status.pre_order')}</option>
                    </select>
                  </label>
                </div>
                <label className="auth-field">
                  {t('dealerDash.imageUrl')}
                  <input type="text" value={carForm.image} onChange={(e) => setCarForm((c) => ({ ...c, image: e.target.value }))} placeholder="https://..." />
                </label>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                  <button type="submit" className="btn primary">{editingCarId ? t('dealerDash.updateCar') : t('dealerDash.addCar')}</button>
                  <button type="button" className="btn secondary" onClick={handleCancelForm}>{t('common.cancel')}</button>
                </div>
              </form>
            )}

            {dealerCars.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--muted)', padding: '2rem' }}>{t('dealerDash.noInventory')}</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                {dealerCars.map((car) => (
                  <div key={car.id} className="dash-car-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
                    {car.image && (
                      <img src={car.image} alt={car.name} style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '8px', marginBottom: '1rem' }} />
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                      <div>
                        <h4 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem' }}>{car.name}</h4>
                        <p style={{ margin: '0 0 1rem', fontSize: '0.85rem', color: 'var(--muted)' }}>{translateCategory(car.category)}</p>
                      </div>
                      <span style={{ background: car.status === 'in_stock' ? 'rgba(0,200,0,0.2)' : car.status === 'in_transit' ? 'rgba(255,165,0,0.2)' : 'rgba(100,150,255,0.2)', color: car.status === 'in_stock' ? '#00ffa0' : car.status === 'in_transit' ? '#ffa500' : '#64b5ff', padding: '0.25rem 0.75rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                        {translateStatus(car.status)}
                      </span>
                    </div>
                    {car.tagline && <p style={{ margin: '0 0 0.5rem', fontSize: '0.9rem', fontStyle: 'italic', color: 'rgba(255,255,255,0.7)' }}>{car.tagline}</p>}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.85rem', marginBottom: '1rem', color: 'var(--muted)' }}>
                      {car.price && <div><strong>{t('dealerDash.price')}:</strong> {car.price}</div>}
                      {car.range && <div><strong>{t('dealerDash.range')}:</strong> {car.range}</div>}
                      {car.power && <div><strong>{t('dealerDash.power')}:</strong> {car.power}</div>}
                      {car.acc && <div><strong>{t('dealerDash.acceleration')}:</strong> {car.acc}</div>}
                      <div><strong>{t('dealerDash.qty')}:</strong> {car.quantity}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn secondary" onClick={() => handleEditCar(car)} style={{ flex: 1, padding: '0.5rem' }}>{t('common.edit')}</button>
                      <button className="btn ghost" onClick={() => handleDeleteCar(car.id)} style={{ flex: 1, padding: '0.5rem', color: '#ff6b6b' }}>{t('common.delete')}</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeNav === 'test_drives' && (
          <section className="dash-card" style={{ minHeight: '80vh' }}>
            <h3 className="dash-card-title" style={{ fontSize: '1.2rem', marginBottom: '1.5rem' }}>{t('dealerDash.allBookings')}</h3>
            {testDrives.length === 0 && <p>{t('dealerDash.noBookingsList')}</p>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {testDrives.map((td) => (
                <div key={td.id} className="dash-booking-item" style={{ background: 'rgba(255,255,255,0.02)', padding: '1.2rem', borderRadius: '12px', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem' }}>{td.firstName} {td.lastName} <span style={{ fontSize: '0.85rem', color: 'var(--muted)', fontWeight: 'normal' }}>({td.email})</span></h4>
                    <p style={{ margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>directions_car</span>
                      {td.modelName} - {td.color}
                    </p>
                    <p style={{ margin: '0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>event</span>
                      {td.date} at {td.time} at {td.dealerName}
                    </p>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-end' }}>
                    <span className={`dash-badge ${td.status === 'confirmed' ? 'progress' : td.status === 'completed' ? 'success' : td.status === 'cancelled' ? 'error' : 'upcoming'}`}>
                      {translateStatus(td.status)}
                    </span>
                    {td.status === 'pending' && (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn secondary" onClick={() => handleStatusUpdate(td.id, 'confirmed')} style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>{t('dealerDash.confirm')}</button>
                        <button className="btn ghost" onClick={() => handleStatusUpdate(td.id, 'cancelled')} style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem', color: '#ff6b6b' }}>{t('common.cancel')}</button>
                      </div>
                    )}
                    {td.status === 'confirmed' && (
                      <button className="btn primary" onClick={() => handleStatusUpdate(td.id, 'completed')} style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>{t('dealerDash.markCompleted')}</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeNav === 'settings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <section className="dash-card">
              <h3 className="dash-card-title" style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>{t('dealerDash.portalProfile')}</h3>
              <form onSubmit={handleProfileUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px' }}>
                <label className="auth-field">
                  {t('dealerDash.repName')}
                  <input type="text" value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} required />
                </label>
                <label className="auth-field">
                  {t('dealerDash.portalEmail')}
                  <input type="email" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} required />
                </label>
                <label className="auth-field">
                  {t('dealerDash.showroomName')}
                  <input
                    type="text"
                    value={profile.dealerLocationName}
                    onChange={(e) => setProfile((p) => ({ ...p, dealerLocationName: e.target.value }))}
                    placeholder={t('dealerDash.showroomNamePh')}
                    required
                  />
                </label>
                <label className="auth-field">
                  {t('dealerDash.streetAddress')}
                  <input
                    type="text"
                    value={profile.dealerLocationAddress}
                    onChange={(e) => setProfile((p) => ({ ...p, dealerLocationAddress: e.target.value }))}
                    placeholder={t('dealerDash.streetAddressPh')}
                    required
                  />
                  <span style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.35rem', display: 'block' }}>
                    {t('dealerDash.locationHint')}
                  </span>
                </label>
                <button type="submit" className="btn primary" style={{ marginTop: '0.5rem' }}>{t('dealerDash.updateCredentials')}</button>
              </form>
            </section>

            <section className="dash-card">
              <h3 className="dash-card-title" style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>{t('dealerDash.portalSecurity')}</h3>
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

export default DealerDashboard;
