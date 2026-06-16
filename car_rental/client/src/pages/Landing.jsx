import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useLocale } from '../context/LocaleContext';
import { getFeaturedCars } from '../api/auth';
import CarRecommender from '../components/CarRecommender';

const Landing = () => {
  const { isAuthenticated } = useAuth();
  const { t, translateCategory } = useLocale();
  const [featuredCars, setFeaturedCars] = useState([]);

  const innovationHighlights = useMemo(
    () => [
      { icon: 'bolt', title: t('landing.innov1Title'), copy: t('landing.innov1Copy') },
      { icon: 'auto_awesome', title: t('landing.innov2Title'), copy: t('landing.innov2Copy') },
      { icon: 'eco', title: t('landing.innov3Title'), copy: t('landing.innov3Copy') },
      { icon: 'security', title: t('landing.innov4Title'), copy: t('landing.innov4Copy') },
    ],
    [t]
  );

  const aiSteps = useMemo(
    () => [t('landing.aiStep1'), t('landing.aiStep2'), t('landing.aiStep3')],
    [t]
  );

  const memberBenefits = useMemo(
    () => [
      { title: t('landing.benefit1Title'), copy: t('landing.benefit1Copy'), icon: 'calendar_today' },
      { title: t('landing.benefit2Title'), copy: t('landing.benefit2Copy'), icon: 'build_circle' },
      { title: t('landing.benefit3Title'), copy: t('landing.benefit3Copy'), icon: 'insights' },
    ],
    [t]
  );

  useEffect(() => {
    getFeaturedCars().then(setFeaturedCars).catch(() => {});
  }, []);

  return (
    <section className="landing-page replicate">
      <section className="hero-section">
        <div
          className="hero-image"
          style={{
            backgroundImage:
              'linear-gradient(180deg, rgba(0,0,0,0.05), rgba(0,0,0,0.9)), url(https://lh3.googleusercontent.com/aida-public/AB6AXuChEiV_wJl6RZ5lNEJZrvuV0OR65bRzRevb75pJVPnFsOPo3Y_7Pw8Fhujri57BKCLxR7kxhFTEq5q_mNsab5hlspxjTdzs827yp-p_1KYg_njN9hfRcPyuUcoxlbp2h5rtC2iq99l7tfZx0dyvMryqrafD9Xr5O0Psk94VanSaE31AcqQAu7cJfN-U-U4ikwbo_U8WprsWcXmltKwXws7kSwoPqifPjTLv5yYVnc2mxHLM3AZ7f8493H8oLsMEW9WqMOLOvcNc9K0',
          }}
        >
          <div className="hero-overlay" />
        </div>
        <div className="hero-copy">
          <p className="eyebrow">{t('landing.heroEyebrow')}</p>
          <h1>{t('landing.heroTitle')}</h1>
          <p className="subline">{t('landing.heroSub')}</p>
          <div className="hero-cta">
            <Link to="/models" className="btn primary">{t('landing.exploreModels')}</Link>
            <Link to="/test-drive" className="btn secondary">{t('landing.bookTestDrive')}</Link>
          </div>
          <div className="hero-details">
            <span>{t('landing.heroDetail1')}</span>
            <span>{t('landing.heroDetail2')}</span>
          </div>
        </div>
      </section>

      <section className="member-section">
        <div className="member-section-inner">
          {isAuthenticated ? (
            <>
              <div className="member-heading">
                <p className="eyebrow">{t('landing.membersEyebrow')}</p>
                <h2>{t('landing.membersTitle')}</h2>
              </div>
              <div className="member-grid">
                {memberBenefits.map((benefit) => (
                  <article key={benefit.title} className="member-card">
                    <span className="material-symbols-outlined">{benefit.icon}</span>
                    <h3>{benefit.title}</h3>
                    <p>{benefit.copy}</p>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div className="member-cta">
              <p>{t('landing.memberCta')}</p>
              <div className="hero-cta">
                <Link to="/login" className="btn primary">{t('landing.signIn')}</Link>
                <Link to="/signup" className="btn secondary">{t('landing.createAccount')}</Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="featured-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{t('landing.featuredEyebrow')}</p>
            <h2>{t('landing.featuredTitle')}</h2>
          </div>
          <div className="carousel-controls">
            <button aria-label={t('common.previous')} className="control">←</button>
            <button aria-label={t('common.next')} className="control">→</button>
          </div>
        </div>
        <div className="featured-grid">
          {featuredCars.map((car) => (
            <article key={car.id} className="model-card">
              <div className="model-image" style={{ backgroundImage: `url(${car.image})` }}>
                <div className="model-labels">
                  <p>{translateCategory(car.category)}</p>
                  <h3>{car.name}</h3>
                </div>
              </div>
              <div className="model-footer">
                <span>{car.price}</span>
                <span className="arrow">↗</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="innovation-section">
        <div className="innovation-heading">
          <p className="eyebrow">{t('landing.innovationEyebrow')}</p>
          <h2>{t('landing.innovationTitle')}</h2>
        </div>
        <div className="innovation-grid">
          {innovationHighlights.map((item) => (
            <article key={item.title} className="innovation-card">
              <span className="icon material-symbols-outlined">{item.icon}</span>
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="ai-section">
        <div className="ai-panel">
          <h2>{t('landing.aiTitle')}</h2>
          <p>{t('landing.aiCopy')}</p>
          <div className="ai-steps">
            {aiSteps.map((step) => (
              <div key={step} className="ai-step">
                <span>{step}</span>
              </div>
            ))}
          </div>
          <Link to="/models" className="btn primary">{t('landing.startConfig')}</Link>
        </div>
        <div className="ai-visual">
          <CarRecommender compact />
        </div>
      </section>

      <footer className="luxury-footer">
        <div className="footer-grid">
          <div>
            <div className="brand">{t('landing.footerBrand')}</div>
            <p>{t('landing.footerTagline')}</p>
          </div>
          <div>
            <h4>{t('landing.vehicles')}</h4>
            <ul>
              <li>{t('landing.electric')}</li>
              <li>{t('landing.sedans')}</li>
              <li>{t('landing.suvs')}</li>
              <li>{t('landing.amgPerf')}</li>
            </ul>
          </div>
          <div>
            <h4>{t('landing.experience')}</h4>
            <ul>
              <li>{t('landing.financial')}</li>
              <li>{t('landing.mercedesMe')}</li>
              <li>{t('landing.sustainability')}</li>
              <li>{t('landing.careers')}</li>
            </ul>
          </div>
          <div>
            <h4>{t('landing.connect')}</h4>
            <div className="footer-icons">
              <span className="material-symbols-outlined">share</span>
              <span className="material-symbols-outlined">location_on</span>
              <span className="material-symbols-outlined">mail</span>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="footer-links">
            <span>{t('common.privacyPolicy')}</span>
            <span>{t('common.legalNotice')}</span>
            <span>{t('common.cookies')}</span>
            <span>{t('common.contact')}</span>
            <span>{t('common.sustainability')}</span>
          </div>
          <p>{t('common.allRights')}</p>
        </div>
      </footer>
    </section>
  );
};

export default Landing;
