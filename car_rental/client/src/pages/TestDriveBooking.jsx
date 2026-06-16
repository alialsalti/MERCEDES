import { useState, useEffect, useMemo } from 'react';
import './TestDriveBooking.css';
import { bookTestDrive, getCars, getDealers } from '../api/auth';
import { useToast } from '../components/useToast';
import { useLocale } from '../context/LocaleContext';
import { useAssistantPage } from '../context/AssistantPageContext';

const TestDriveBooking = () => {
  const [step, setStep] = useState(0);
  const [models, setModels] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [selected, setSelected] = useState({ model: null, color: 'Manufaktur Alpine Grey Solid', dealer: null, date: '', time: '' });
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', consent: false });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const { t, translateCategory } = useLocale();
  const { setPageContext } = useAssistantPage();

  const STEPS = useMemo(
    () => [t('testDrive.stepModel'), t('testDrive.stepDealer'), t('testDrive.stepContact')],
    [t]
  );

  useEffect(() => {
    setPageContext({
      bookingStep: step,
      selectedModel: selected.model?.name || null,
      selectedDealer: selected.dealer?.name || null,
    });
    return () => setPageContext({});
  }, [step, selected.model, selected.dealer, setPageContext]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [carsData, dealersData] = await Promise.all([getCars(), getDealers()]);
        setModels(carsData);
        setDealers(dealersData);
      } catch {
        toast.error(t('toast.loadBookingFailed'));
      } finally {
        setPageLoading(false);
      }
    };
    fetchInitialData();
  }, [toast, t]);

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await bookTestDrive({
        modelId: selected.model.id,
        modelName: selected.model.name,
        dealerId: selected.dealer.id,
        dealerName: selected.dealer.name,
        date: selected.date,
        time: selected.time,
        color: selected.color,
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
      });
      setSubmitted(true);
      toast.success(t('toast.testDriveBooked'));
    } catch (error) {
      toast.error(error.message || t('toast.testDriveFailed'));
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="tdb-success">
        <span className="material-symbols-outlined tdb-success-icon">check_circle</span>
        <h2>{t('testDrive.confirmed')}</h2>
        <p>{t('testDrive.confirmedSub')}</p>
        <p className="tdb-success-detail">
          {selected.model?.name} · {selected.dealer?.name}
        </p>
      </div>
    );
  }

  if (pageLoading) {
    return (
      <div className="tdb-page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        {t('testDrive.loading')}
      </div>
    );
  }

  return (
    <div className="tdb-page">
      <div className="tdb-hero">
        <p className="eyebrow">{t('testDrive.eyebrow')}</p>
        <h1>{t('testDrive.title')}</h1>
        <p className="tdb-hero-sub">{t('testDrive.heroSub')}</p>
      </div>

      <div className="tdb-stepper">
        {STEPS.map((label, i) => (
          <div key={label} className={`tdb-step ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
            <div className="tdb-step-circle">{i < step ? '✓' : i + 1}</div>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <div className="tdb-content">
        {step === 0 && (
          <div className="tdb-section">
            <h2 className="tdb-section-title">{t('testDrive.selectModel')}</h2>
            <div className="tdb-model-grid">
              {models.map((m) => (
                <button
                  key={m.id}
                  className={`tdb-model-card ${selected.model?.id === m.id ? 'selected' : ''}`}
                  onClick={() => setSelected((p) => ({ ...p, model: m }))}
                >
                  <div className="tdb-model-img" style={{ backgroundImage: `url(${m.image})` }} />
                  <div className="tdb-model-info">
                    <span className="tdb-model-label">{translateCategory(m.category)}</span>
                    <strong>{m.name}</strong>
                  </div>
                  {selected.model?.id === m.id && (
                    <span className="tdb-checkmark material-symbols-outlined">check_circle</span>
                  )}
                </button>
              ))}
            </div>

            <div className="tdb-config-card">
              <h3>{t('testDrive.selectedConfig')}</h3>
              <div className="tdb-config-rows">
                <div className="tdb-config-row"><span>{t('testDrive.model')}</span><strong>{selected.model?.name ?? '—'}</strong></div>
                <div className="tdb-config-row"><span>{t('testDrive.colour')}</span><strong>{selected.color}</strong></div>
                <div className="tdb-config-row"><span>{t('testDrive.dealer')}</span><strong>{selected.dealer?.name ?? t('common.notSelected')}</strong></div>
                <div className="tdb-config-row"><span>{t('testDrive.schedule')}</span><strong>{selected.date && selected.time ? `${selected.date} · ${selected.time}` : t('common.notSelected')}</strong></div>
              </div>
              <p className="tdb-config-note">{t('testDrive.configNote')}</p>
            </div>

            <div className="tdb-concierge">
              <span className="material-symbols-outlined">support_agent</span>
              <div>
                <h4>{t('testDrive.concierge')}</h4>
                <p>{t('testDrive.conciergeHelp')}</p>
              </div>
              <button className="btn secondary">{t('testDrive.contactUs')}</button>
            </div>

            <div className="tdb-nav">
              <button className="btn primary" disabled={!selected.model} onClick={() => setStep(1)}>
                {t('common.continue')}
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="tdb-section">
            <h2 className="tdb-section-title">{t('testDrive.locatePartner')}</h2>
            <p className="tdb-section-sub">{t('testDrive.locateSub')}</p>
            {dealers.length === 0 && (
              <p className="tdb-step-hint tdb-step-hint--warn" role="status">{t('testDrive.noDealers')}</p>
            )}
            <div className="tdb-dealer-list">
              {dealers.map((d) => (
                <button
                  key={d.id}
                  className={`tdb-dealer-card ${selected.dealer?.id === d.id ? 'selected' : ''}`}
                  onClick={() => setSelected((p) => ({ ...p, dealer: d }))}
                >
                  <span className="material-symbols-outlined tdb-dealer-icon">location_on</span>
                  <div>
                    <strong>{d.name}</strong>
                    <p>{d.address}</p>
                  </div>
                  {selected.dealer?.id === d.id && (
                    <span className="tdb-checkmark material-symbols-outlined">check_circle</span>
                  )}
                </button>
              ))}
            </div>

            <div className="tdb-datetime-row">
              <label className="tdb-field">
                {t('testDrive.preferredDate')}
                <input
                  type="date"
                  value={selected.date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setSelected((p) => ({ ...p, date: e.target.value }))}
                />
              </label>
              <label className="tdb-field">
                {t('testDrive.preferredTime')} <span className="tdb-required">{t('testDrive.required')}</span>
                <select value={selected.time} onChange={(e) => setSelected((p) => ({ ...p, time: e.target.value }))}>
                  <option value="">{t('testDrive.selectTime')}</option>
                  {['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'].map((time) => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </label>
            </div>

            {(() => {
              const missing = [];
              if (!selected.dealer) missing.push(t('testDrive.dealerLocation'));
              if (!selected.date) missing.push(t('testDrive.date'));
              if (!selected.time) missing.push(t('testDrive.timeSlot'));
              const step1Ok = missing.length === 0;
              const missingPhrase =
                missing.length === 0
                  ? ''
                  : missing.length === 1
                    ? missing[0]
                    : missing.length === 2
                      ? `${missing[0]} ${t('testDrive.and')} ${missing[1]}`
                      : `${missing.slice(0, -1).join(', ')}, ${t('testDrive.and')} ${missing[missing.length - 1]}`;
              return (
                <>
                  {!step1Ok && (
                    <p className="tdb-step-hint" role="status">
                      {t('testDrive.continueDisabled')} {missingPhrase}. {t('testDrive.timeHint')}
                    </p>
                  )}
                  <div className="tdb-nav">
                    <button type="button" className="btn secondary" onClick={() => setStep(0)}>{t('common.back')}</button>
                    <button type="button" className="btn primary" disabled={!step1Ok} onClick={() => setStep(2)}>
                      {t('common.continue')}
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {step === 2 && (
          <div className="tdb-section">
            <h2 className="tdb-section-title">{t('testDrive.contactTitle')}</h2>
            <p className="tdb-section-sub">{t('testDrive.contactSub')}</p>
            <form className="tdb-contact-form" onSubmit={handleSubmit}>
              <div className="tdb-form-row">
                <label className="tdb-field">
                  {t('testDrive.firstName')}
                  <input name="firstName" type="text" value={form.firstName} onChange={handleFormChange} required />
                </label>
                <label className="tdb-field">
                  {t('testDrive.lastName')}
                  <input name="lastName" type="text" value={form.lastName} onChange={handleFormChange} required />
                </label>
              </div>
              <label className="tdb-field">
                {t('testDrive.email')}
                <input name="email" type="email" value={form.email} onChange={handleFormChange} required />
              </label>
              <label className="tdb-field">
                {t('testDrive.phone')}
                <input name="phone" type="tel" value={form.phone} onChange={handleFormChange} required />
              </label>

              <div className="tdb-summary-box">
                <h4>{t('testDrive.summary')}</h4>
                <div className="tdb-config-rows">
                  <div className="tdb-config-row"><span>{t('testDrive.model')}</span><strong>{selected.model?.name}</strong></div>
                  <div className="tdb-config-row"><span>{t('testDrive.dealer')}</span><strong>{selected.dealer?.name}</strong></div>
                  <div className="tdb-config-row"><span>{t('testDrive.dateTime')}</span><strong>{selected.date} at {selected.time}</strong></div>
                </div>
              </div>

              <label className="tdb-consent">
                <input name="consent" type="checkbox" checked={form.consent} onChange={handleFormChange} required />
                <span>
                  {t('testDrive.consent')}{' '}
                  <a href="#privacy">{t('common.privacyPolicy')}</a>
                </span>
              </label>

              <div className="tdb-nav">
                <button type="button" className="btn secondary" onClick={() => setStep(1)}>{t('common.back')}</button>
                <button type="submit" className="btn primary" disabled={loading}>
                  {loading ? t('testDrive.confirming') : t('testDrive.confirm')}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default TestDriveBooking;
