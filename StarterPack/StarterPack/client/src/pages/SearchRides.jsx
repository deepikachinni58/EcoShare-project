import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Car, Check, Clock3, ExternalLink, MapPin, Search, SlidersHorizontal, Star, Users } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { toRideView } from '../services/mobility';
import CampusLocationOptions from '../components/CampusLocationOptions';
import { CAMPUS_LOCATION_LIST_ID } from '../data/campusLocations';

const SearchRides = () => {
  const { user } = useAuth();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [activeRoute, setActiveRoute] = useState({ from: '', to: '' });
  const [requested, setRequested] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [notice, setNotice] = useState('');
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get('/rides', { params: activeRoute })
      .then(({ data }) => {
        if (active) {
          setRides(data.filter((ride) => ride.seats > 0 && ride.status === 'Available').map(toRideView));
          setError('');
        }
      })
      .catch(() => {
        if (active) setError('Could not load rides. Check that the backend is running and try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [activeRoute]);

  const availableRides = useMemo(() => rides.filter((ride) => ride.seats > 0 && ride.status === 'Available'), [rides]);

  const submitSearch = () => setActiveRoute({ from, to });

  const requestRide = async (id) => {
    setPendingRequests((items) => [...items, id]);
    try {
      const { data } = await api.post(`/rides/request/${id}`, { user: user?.name || 'Guest' });
      if (data.message?.startsWith('No seats')) {
        setNotice(data.message);
        return;
      }
      setRequested((items) => [...items, id]);
      setRides((items) => items.map((ride) => ride.id === id
        ? { ...ride, seats: ride.seats - 1, status: ride.seats <= 1 ? 'Full' : ride.status }
        : ride));
      setNotice(data.message || 'Ride request accepted.');
    } catch (error) {
      setNotice(error.response?.data?.message || 'Could not request this ride. Please try again.');
    } finally {
      setPendingRequests((items) => items.filter((item) => item !== id));
    }
    window.setTimeout(() => setNotice(''), 2800);
  };

  return (
    <DashboardLayout>
      <div className="eco-page-wrap">
        <header className="eco-page-header">
          <div><span className="eco-heading-kicker">SHARE THE JOURNEY</span><h1>Find a campus ride</h1><p>Search available carpools and request a seat in a few clicks.</p></div>
          <div className="eco-page-header-icon eco-header-car"><Car size={27} /></div>
        </header>

        <section className="eco-ride-search-panel">
          <div className="eco-ride-search-title"><div><Search size={17} /><strong>Where are you headed?</strong></div><button onClick={() => { setFrom(''); setTo(''); setActiveRoute({ from: '', to: '' }); }}><SlidersHorizontal size={15} /> Reset filters</button></div>
          <div className="eco-ride-search-fields">
            <label><span>Pickup location</span><div><MapPin size={16} /><input list={CAMPUS_LOCATION_LIST_ID} value={from} onChange={(event) => setFrom(event.target.value)} placeholder="e.g. AU Main Gate" /></div></label>
            <span className="eco-search-route-arrow"><ArrowRight size={17} /></span>
            <label><span>Destination</span><div><MapPin size={16} /><input list={CAMPUS_LOCATION_LIST_ID} value={to} onChange={(event) => setTo(event.target.value)} placeholder="e.g. Rajampeta Bus Station" /></div></label>
            <button className="eco-button eco-button-primary eco-search-submit" onClick={submitSearch}>Search rides <Search size={15} /></button>
          </div>
          <CampusLocationOptions />
          <div className="eco-search-hint"><Clock3 size={14} /> Showing rides available today <span>·</span> Requesting a seat is free</div>
        </section>

        <section className="eco-page-results">
          <div className="eco-page-results-heading"><div><span className="eco-heading-kicker">YOUR WAY, TOGETHER</span><h2>{availableRides.length} rides near campus</h2></div><span className="eco-sort-label">Sorted by departure time</span></div>
          {loading ? <div className="eco-empty eco-empty-large"><strong>Loading available rides…</strong></div>
            : error ? <div className="eco-empty eco-empty-large" role="alert"><strong>{error}</strong></div>
              : availableRides.length ? availableRides.map((ride) => (
            <article className="eco-ride-card eco-search-ride-card" key={ride.id}>
              <div className={`eco-avatar eco-avatar-${ride.color}`}>{ride.initials}</div>
              <div className="eco-ride-main">
                <div className="eco-driver-line"><strong>{ride.name}</strong><span className="eco-rating"><Star size={13} fill="currentColor" /> {ride.rating} <span>({ride.reviews} reviews)</span></span><span className="eco-ride-tag">{ride.tag}</span></div>
                <div className="eco-route">
                  <div className="eco-route-marker"><span className="eco-marker-dot" /><span className="eco-route-line" /><MapPin size={14} /></div>
                  <div className="eco-route-stops"><span>{ride.from}</span><span>{ride.to}</span></div>
                  <div className="eco-route-times"><span>{ride.time}</span><span>~ 20 min</span></div>
                </div>
                <div className="eco-ride-meta"><span><Users size={14} /> {ride.seats} seats left</span><span><Car size={14} /> {ride.car}</span></div>
                <a className="eco-ride-map-link" href={ride.mapUrl} target="_blank" rel="noreferrer"><MapPin size={13} /> View pickup and drop-off on map <ExternalLink size={12} /></a>
              </div>
              <div className="eco-ride-action"><strong>{ride.price}</strong><span>per seat</span><button disabled={requested.includes(ride.id) || pendingRequests.includes(ride.id) || ride.seats <= 0} className={`eco-button ${requested.includes(ride.id) ? 'eco-button-requested' : 'eco-button-outline'}`} onClick={() => requestRide(ride.id)}>{requested.includes(ride.id) ? <><Check size={14} /> Requested</> : ride.seats <= 0 ? 'Full' : 'Request seat'}</button></div>
            </article>
          )) : <div className="eco-empty eco-empty-large"><Search size={25} /><strong>No rides match that route</strong><span>Try changing your pickup or destination.</span></div>}
          <p className="eco-demo-disclaimer">Ride listings and requests are connected to the campus mobility server.</p>
        </section>
      </div>
      {notice && <div className="eco-toast"><Check size={17} />{notice}</div>}
    </DashboardLayout>
  );
};

export default SearchRides;
