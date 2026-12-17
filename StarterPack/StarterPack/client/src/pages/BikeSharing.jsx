import React, { useEffect, useMemo, useState } from 'react';
import { Bike, Check, ExternalLink, Leaf, MapPin, Search, ShieldCheck, Zap } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { toBikeView } from '../services/mobility';
import { CAMPUS } from '../data/campusLocations';

const BikeSharing = () => {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All types');
  const [availabilityFilter, setAvailabilityFilter] = useState('Available');
  const [pendingReservations, setPendingReservations] = useState([]);
  const [notice, setNotice] = useState('');
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/bikes')
      .then(({ data }) => {
        setBikes(data.map(toBikeView));
        setError('');
      })
      .catch(() => setError('Could not load bikes. Check that the backend is running and try again.'))
      .finally(() => setLoading(false));
  }, []);

  const filteredBikes = useMemo(() => bikes.filter((bike) => {
    const matchesQuery = `${bike.name} ${bike.station} ${bike.type}`.toLowerCase().includes(query.toLowerCase());
    const matchesType = filter === 'All types' || bike.type === filter;
    const matchesAvailability = availabilityFilter === 'All'
      || (availabilityFilter === 'Available' ? bike.available : !bike.available);
    return matchesQuery && matchesType && matchesAvailability;
  }), [availabilityFilter, bikes, filter, query]);

  const reserveBike = async (id) => {
    setPendingReservations((items) => [...items, id]);
    try {
      const { data } = await api.post(`/bikes/book/${id}`, { user: user?.name || 'Guest' });
      if (data.message === 'Bike not found' || data.message === 'Already Booked!') {
        setNotice(data.message);
      } else {
        setBikes((items) => items.map((bike) => bike.id === id
          ? { ...bike, available: false, reservedByYou: true }
          : bike));
        setAvailabilityFilter('Reserved');
        setNotice(data.message || 'Bike reserved.');
      }
    } catch (error) {
      setNotice(error.response?.data?.message || 'Could not reserve this bike. Please try again.');
    } finally {
      setPendingReservations((items) => items.filter((item) => item !== id));
    }
    window.setTimeout(() => setNotice(''), 2800);
  };

  const cancelReservation = async (id) => {
    setPendingReservations((items) => [...items, id]);
    try {
      const { data } = await api.post(`/bikes/cancel/${id}`);
      setBikes((items) => items.map((bike) => bike.id === id
        ? { ...bike, available: true, reservedByYou: false }
        : bike));
      setAvailabilityFilter('Available');
      setNotice(data.message || 'Bike reservation cancelled.');
    } catch (error) {
      setNotice(error.response?.data?.message || 'Could not cancel this reservation. Please try again.');
    } finally {
      setPendingReservations((items) => items.filter((item) => item !== id));
    }
    window.setTimeout(() => setNotice(''), 2800);
  };

  return (
    <DashboardLayout>
      <div className="eco-page-wrap">
        <header className="eco-page-header eco-bike-page-header">
          <div><span className="eco-heading-kicker">ROLL INTO YOUR DAY</span><h1>Campus bike sharing</h1><p>Find an available bike at {CAMPUS.name}, {CAMPUS.city}.</p></div>
          <div className="eco-page-header-icon eco-header-bike"><Bike size={30} /></div>
        </header>

        <section className="eco-bike-overview">
          <div className="eco-bike-overview-icon"><Bike size={20} /></div><div><strong>{bikes.filter((bike) => bike.available).length} bikes ready to ride</strong><span>Live campus availability</span></div>
          <span className="eco-live-status"><i /> Live availability</span>
        </section>

        <section className="eco-bike-tools">
          <label className="eco-bike-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search bikes or stations..." /></label>
          <div className="eco-bike-filters" aria-label="Bike availability">
            {[
              { label: `Available (${bikes.filter((bike) => bike.available).length})`, value: 'Available' },
              { label: `Reserved (${bikes.filter((bike) => !bike.available).length})`, value: 'Reserved' },
              { label: `All (${bikes.length})`, value: 'All' },
            ].map((option) => <button key={option.value} className={availabilityFilter === option.value ? 'is-selected' : ''} onClick={() => setAvailabilityFilter(option.value)}>{option.label}</button>)}
          </div>
          <div className="eco-bike-filters" aria-label="Bike type">
            {['All types', 'Standard bike', 'Electric bike'].map((option) => <button key={option} className={filter === option ? 'is-selected' : ''} onClick={() => setFilter(option)}>{option}</button>)}
          </div>
        </section>

        <section className="eco-bike-page-grid">
          {loading ? <div className="eco-empty eco-empty-large"><strong>Loading available bikes…</strong></div>
            : error ? <div className="eco-empty eco-empty-large" role="alert"><strong>{error}</strong></div>
              : filteredBikes.map((bike) => (
            <article className="eco-bike-large-card" key={bike.id}>
              <div className={`eco-bike-large-art eco-bike-${bike.color}`}>
                <span className="eco-bike-status"><span /> {bike.available ? 'Available' : bike.reservedByYou ? 'Reserved by you' : 'Reserved'}</span>
                <Bike size={96} strokeWidth={1.15} />
                {bike.type === 'Electric bike' && <span className="eco-bike-electric"><Zap size={13} fill="currentColor" /> E-bike</span>}
              </div>
              <div className="eco-bike-large-body">
                <div className="eco-bike-title"><strong>{bike.name}</strong><span>{bike.price}</span></div>
                <span className="eco-bike-type">{bike.type}</span>
                <p className="eco-bike-location"><MapPin size={15} /> {bike.station}<span>· {bike.distance}</span></p>
                <a className="eco-ride-map-link" href={bike.mapUrl} target="_blank" rel="noreferrer"><MapPin size={13} /> View pickup on map <ExternalLink size={12} /></a>
                <p className="eco-bike-return-locations">Return at: {bike.returnLocations.join(', ')}</p>
                <div className="eco-bike-spec"><span><Zap size={14} /> {bike.range}</span><span><ShieldCheck size={14} /> Helmet included</span></div>
                <button
                  disabled={pendingReservations.includes(bike.id) || (!bike.available && !bike.reservedByYou)}
                  className={`eco-button ${bike.available ? 'eco-button-primary' : 'eco-button-outline'} eco-bike-reserve-button`}
                  onClick={() => bike.available ? reserveBike(bike.id) : cancelReservation(bike.id)}
                >
                  {pendingReservations.includes(bike.id)
                    ? 'Please wait…'
                    : bike.available
                      ? 'Reserve this bike'
                      : bike.reservedByYou
                        ? 'Cancel reservation'
                        : 'Reserved'}
                </button>
              </div>
            </article>
          ))}
          {!loading && !error && !filteredBikes.length && <div className="eco-empty eco-empty-large"><Bike size={25} /><strong>No bikes found</strong><span>Try a different search or category.</span></div>}
        </section>

        <aside className="eco-bike-guidance"><Leaf size={18} /><div><strong>Ride responsibly</strong><span>Use marked bike lanes and return your ride to any campus station when you’re done.</span></div></aside>
        <p className="eco-demo-disclaimer">Bike availability and reservations are connected to the campus mobility server.</p>
      </div>
      {notice && <div className="eco-toast"><Check size={17} />{notice}</div>}
    </DashboardLayout>
  );
};

export default BikeSharing;
