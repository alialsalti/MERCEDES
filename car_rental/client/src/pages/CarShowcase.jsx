import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useLocale } from '../context/LocaleContext';
import { useToast } from '../components/useToast';
import { addFavourite, getCars } from '../api/auth';
import { CAR_FILTER_TABS } from '../constants/carCategories';
import CarRecommender from '../components/CarRecommender';
import './CarShowcase.css';

const CarShowcase = () => {
  const [filter, setFilter] = useState('All');
  const [allCars, setAllCars] = useState([]);
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();
  const { t, translateCategory } = useLocale();
  const toast = useToast();

  const specs = useMemo(
    () => [
      { icon: 'bolt', label: t('showcase.power'), key: 'power' },
      { icon: 'speed', label: t('showcase.acceleration'), key: 'acc' },
      { icon: 'ev_station', label: t('showcase.range'), key: 'range' },
    ],
    [t]
  );

  useEffect(() => {
    const fetchCars = async () => {
      try {
        const cars = await getCars();
        setAllCars(cars);
        if (cars.length > 0) setActive(cars[0]);
      } catch {
        toast.error(t('toast.loadCarsFailed'));
      } finally {
        setLoading(false);
      }
    };
    fetchCars();
  }, [toast, t]);

  const handleSaveCar = async (car) => {
    if (!isAuthenticated) {
      toast.info(t('toast.signInToSave'));
      return;
    }
    try {
      await addFavourite({
        carId: car.id,
        carName: car.name,
        carPrice: car.price,
        carImage: car.image,
      });
      toast.success(t('toast.carSaved', { name: car.name }));
    } catch {
      toast.error(t('toast.saveCarFailed'));
    }
  };

  const filtered = filter === 'All' ? allCars : allCars.filter((c) => c.category === filter);

  if (loading || !active) {
    return (
      <div className="showcase-page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        {t('showcase.loading')}
      </div>
    );
  }

  return (
    <div className="showcase-page">
      <div
        className="showcase-hero"
        style={{ backgroundImage: `linear-gradient(to right, rgba(14,14,14,0.95) 40%, transparent 100%), url(${active.image})` }}
      >
        <div className="showcase-hero-content">
          <p className="eyebrow">{translateCategory(active.category)}</p>
          <h1>{active.name}</h1>
          <p className="showcase-tagline">{active.tagline}</p>
          <div className="showcase-specs-row">
            {specs.map((s) => (
              <div key={s.key} className="showcase-spec">
                <span className="material-symbols-outlined">{s.icon}</span>
                <div>
                  <strong>{active[s.key]}</strong>
                  <span>{s.label}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="showcase-hero-cta">
            <span className="showcase-price">{t('common.startingAt')} {active.price}</span>
            <button className="btn primary">{t('showcase.configure')}</button>
            <Link to="/test-drive" className="btn secondary">{t('showcase.bookTestDrive')}</Link>
          </div>
        </div>
      </div>

      <div className="showcase-recommender">
        <CarRecommender />
      </div>

      <div className="showcase-filter-bar">
        {CAR_FILTER_TABS.map((cat) => (
          <button
            key={cat}
            className={`showcase-filter-btn ${filter === cat ? 'active' : ''}`}
            onClick={() => setFilter(cat)}
          >
            {translateCategory(cat)}
          </button>
        ))}
      </div>

      <div className="showcase-grid">
        {filtered.map((car) => (
          <article
            key={car.id}
            className={`showcase-card ${active.id === car.id ? 'selected' : ''}`}
            onClick={() => setActive(car)}
            style={{ position: 'relative' }}
          >
            <div className="showcase-card-img" style={{ backgroundImage: `url(${car.image})` }}>
              <span className="showcase-card-badge">{translateCategory(car.category)}</span>
            </div>
            <button
              className="dash-saved-btn material-symbols-outlined"
              style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 5, background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%', padding: '0.5rem', color: 'white', cursor: 'pointer' }}
              onClick={(e) => {
                e.stopPropagation();
                handleSaveCar(car);
              }}
              title={t('showcase.saveToGarage')}
            >
              favorite_border
            </button>
            <div className="showcase-card-body">
              <h3>{car.name}</h3>
              <p>{t('common.startingAt')} {car.price}</p>
              <span className="showcase-card-arrow material-symbols-outlined">east</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default CarShowcase;
