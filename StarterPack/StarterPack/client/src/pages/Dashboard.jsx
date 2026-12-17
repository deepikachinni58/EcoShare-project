import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight, Bike, Car, Check, Clock3, ExternalLink, Leaf, MapPin,
  Plus, Search, ShieldCheck, SlidersHorizontal, Star, Users, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { toBikeView, toRideView } from '../services/mobility';
import CampusLocationOptions from '../components/CampusLocationOptions';
import { CAMPUS_LOCATION_LIST_ID, CAMPUS } from '../data/campusLocations';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('rides');
  const [query, setQuery] = useState('');
  const [requestedRides, setRequestedRides] = useState([]);
  const [reservedBikes, setReservedBikes] = useState([]);
  const [pendingRideRequests, setPendingRideRequests] = useState([]);
  const [pendingBikeReservations, setPendingBikeReservations] = useState([]);
  const [rideList, setRideList] = useState([]);
  const [bikeList, setBikeList] = useState([]);
  const [rideBookingCount, setRideBookingCount] = useState(0);
  const [loadError, setLoadError] = useState('');
  const [showRideForm, setShowRideForm] = useState(false);
  const [notice, setNotice] = useState('');
  const [rideForm, setRideForm] = useState({ from: '', to: '', time: '', seats: '2', price: '' });
  const todayLabel = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date());

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/rides'), api.get('/bikes'), api.get('/bookings/summary')])
      .then(([{ data: rides }, { data: bikes }, { data: summary }]) => {
        if (active) {
          setRideList(rides.map(toRideView));
          setBikeList(bikes.map(toBikeView));
          setRideBookingCount(summary.rideBookings);
          setLoadError('');
        }
      })
      .catch(() => {
        if (active) setLoadError('Could not load campus listings. Check that the backend is running and try again.');
      });
    return () => { active = false; };
  }, []);

  const availableRides = useMemo(() => rideList.filter((ride) => ride.seats > 0 && ride.status !== 'Full'), [rideList]);

  const filteredRides = useMemo(() => availableRides.filter((ride) => {
    const searchText = `${ride.from} ${ride.to} ${ride.name}`.toLowerCase();
    return searchText.includes(query.toLowerCase());
  }), [availableRides, query]);

  const filteredBikes = useMemo(() => bikeList.filter((bike) => {
    return bike.available && `${bike.name} ${bike.station}`.toLowerCase().includes(query.toLowerCase());
  }), [bikeList, query]);

  const announce = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3200);
  };

  const requestRide = async (id) => {
    setPendingRideRequests((current) => [...current, id]);
    try {
      const { data } = await api.post(`/rides/request/${id}`, { user: user?.name || 'Guest' });
      if (data.message?.startsWith('No seats')) {
        announce(data.message);
        return;
      }
      setRequestedRides((current) => [...current, id]);
      setRideList((current) => current.map((ride) => ride.id === id
        ? { ...ride, seats: ride.seats - 1, status: ride.seats <= 1 ? 'Full' : ride.status }
        : ride));
      setRideBookingCount((count) => count + 1);
      announce(data.message || 'Ride request accepted.');
    } catch (error) {
      announce(error.response?.data?.message || 'Could not request this ride. Please try again.');
    } finally {
      setPendingRideRequests((current) => current.filter((rideId) => rideId !== id));
    }
  };

  const reserveBike = async (id) => {
    setPendingBikeReservations((current) => [...current, id]);
    try {
      const { data } = await api.post(`/bikes/book/${id}`, { user: user?.name || 'Guest' });
      setReservedBikes((current) => [...current, id]);
      setBikeList((current) => current.map((bike) => bike.id === id ? { ...bike, available: false } : bike));
      announce(data.message || 'Bike reserved.');
    } catch (error) {
      announce(error.response?.data?.message || 'Could not reserve this bike. Please try again.');
    } finally {
      setPendingBikeReservations((current) => current.filter((bikeId) => bikeId !== id));
    }
  };

  const postRide = async (event) => {
    event.preventDefault();
    const name = user?.name || 'You';
    try {
      const { data } = await api.post('/rides', {
        driver: name,
        from: rideForm.from,
        to: rideForm.to,
        time: rideForm.time,
        date: new Date().toISOString().slice(0, 10),
        seats: Number(rideForm.seats),
        price: Number(rideForm.price || 0),
      });
      setRideList((current) => [toRideView(data.ride), ...current]);
      setRideForm({ from: '', to: '', time: '', seats: '2', price: '' });
      setShowRideForm(false);
      setActiveTab('rides');
      announce(data.message || 'Your ride is now listed for the campus community.');
    } catch (error) {
      announce(error.response?.data?.message || 'Could not post your ride. Please try again.');
    }
  };

  return (
    <DashboardLayout>
      <div className="eco-dashboard">
        <section className="eco-hero">
          <div className="eco-hero-content">
            <div className="eco-eyebrow"><span className="eco-live-dot" /> {CAMPUS.name.toUpperCase()} · {CAMPUS.city.toUpperCase()}</div>
            <h1>Good morning{user?.name ? `, ${user.name.split(' ')[0]}` : ''}<span>.</span></h1>
            <p>Where are you headed today? Find a ride or hop on a bike.</p>
            <div className="eco-hero-actions">
              <button className="eco-button eco-button-primary" onClick={() => navigate('/rides')}>
                Find a ride <ArrowRight size={16} />
              </button>
              <button className="eco-button eco-button-ghost" onClick={() => setShowRideForm(true)}>
                <Plus size={16} /> Offer a ride
              </button>
            </div>
          </div>
          <div className="eco-hero-art" aria-hidden="true">
            <div className="eco-art-sun" />
            <div className="eco-art-hill eco-art-hill-back" />
            <div className="eco-art-hill eco-art-hill-front" />
            <div className="eco-art-road" />
            <div className="eco-art-bike"><Bike size={94} strokeWidth={1.2} /></div>
            <div className="eco-art-label"><Leaf size={14} /> Your greener commute starts here</div>
          </div>
          <div className="eco-hero-pattern" />
        </section>

        <section className="eco-stats" aria-label="Community impact">
          <div className="eco-stat-item">
            <div className="eco-stat-icon eco-stat-green"><Users size={18} /></div>
            <div><strong>1,248</strong><span>campus members</span></div>
          </div>
          <div className="eco-stat-item">
            <div className="eco-stat-icon eco-stat-yellow"><Car size={18} /></div>
            <div><strong>{rideBookingCount}</strong><span>ride seats booked</span></div>
          </div>
          <div className="eco-stat-item">
            <div className="eco-stat-icon eco-stat-blue"><Bike size={18} /></div>
            <div><strong>{bikeList.filter((bike) => bike.available).length}</strong><span>bikes available</span></div>
          </div>
          <div className="eco-stat-item eco-stat-impact">
            <div className="eco-stat-icon eco-stat-leaf"><Leaf size={18} /></div>
            <div><strong>2.4 tons</strong><span>CO₂ saved this month</span></div>
          </div>
        </section>

        <div className="eco-section-heading">
          <div>
            <div className="eco-heading-kicker">GET THERE TOGETHER</div>
            <h2>Explore campus mobility</h2>
          </div>
          <button className="eco-text-button" onClick={() => setActiveTab('activity')}>Your activity <ArrowRight size={15} /></button>
        </div>

        <div className="eco-workspace">
          <section className="eco-main-panel">
            <div className="eco-tab-row">
              <button className={`eco-tab ${activeTab === 'rides' ? 'is-active' : ''}`} onClick={() => setActiveTab('rides')}>
                <Car size={17} /> Carpool rides <span className="eco-tab-count">{availableRides.length}</span>
              </button>
              <button className={`eco-tab ${activeTab === 'bikes' ? 'is-active' : ''}`} onClick={() => setActiveTab('bikes')}>
                <Bike size={17} /> Shared bikes <span className="eco-tab-count">{bikeList.filter((bike) => bike.available).length}</span>
              </button>
              <button className={`eco-tab ${activeTab === 'activity' ? 'is-active' : ''}`} onClick={() => setActiveTab('activity')}>
                <Clock3 size={17} /> My activity
              </button>
            </div>

            {activeTab !== 'activity' && (
              <div className="eco-search-row">
                <label className="eco-search">
                  <Search size={17} />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={activeTab === 'rides' ? 'Search by destination or pickup...' : 'Search nearby bikes or stations...'}
                  />
                </label>
                <button className="eco-filter-button" type="button" onClick={() => setQuery('')}>
                  <SlidersHorizontal size={16} /><span>Clear</span>
                </button>
              </div>
            )}

            {activeTab === 'rides' && (
              <div className="eco-listing-content">
                {loadError && <p role="alert" className="eco-form-error">{loadError}</p>}
                <div className="eco-results-heading">
                  <div><strong>Rides near you</strong><span> · Today, {todayLabel}</span></div>
                  <button className="eco-inline-link" onClick={() => setShowRideForm(true)}><Plus size={15} /> Post a ride</button>
                </div>
                {filteredRides.length ? filteredRides.map((ride) => (
                  <article className="eco-ride-card" key={ride.id}>
                    <div className={`eco-avatar eco-avatar-${ride.color}`}>{ride.initials}</div>
                    <div className="eco-ride-main">
                      <div className="eco-driver-line">
                        <strong>{ride.name}</strong>
                        <span className="eco-rating"><Star size={13} fill="currentColor" /> {ride.rating} <span>({ride.reviews})</span></span>
                        <span className="eco-ride-tag">{ride.tag}</span>
                      </div>
                      <div className="eco-route">
                        <div className="eco-route-marker"><span className="eco-marker-dot" /><span className="eco-route-line" /><MapPin size={14} /></div>
                        <div className="eco-route-stops">
                          <span>{ride.from}</span>
                          <span>{ride.to}</span>
                        </div>
                        <div className="eco-route-times"><span>{ride.time}</span><span>~ 20 min</span></div>
                      </div>
                      <div className="eco-ride-meta">
                        <span><Users size={14} /> {ride.seats} seats</span>
                        <span><Car size={14} /> {ride.car}</span>
                      </div>
                      <a className="eco-ride-map-link" href={ride.mapUrl} target="_blank" rel="noreferrer"><MapPin size={13} /> View pickup and drop-off on map <ExternalLink size={12} /></a>
                    </div>
                    <div className="eco-ride-action">
                      <strong>{ride.price}</strong><span>per seat</span>
                      <button
                        className={`eco-button ${requestedRides.includes(ride.id) ? 'eco-button-requested' : 'eco-button-outline'}`}
                        disabled={requestedRides.includes(ride.id) || pendingRideRequests.includes(ride.id) || ride.seats <= 0}
                        onClick={() => requestRide(ride.id)}
                      >
                        {requestedRides.includes(ride.id) ? <><Check size={14} /> Requested</> : ride.seats <= 0 ? 'Full' : 'Request seat'}
                      </button>
                    </div>
                  </article>
                )) : <div className="eco-empty"><Search size={22} /><strong>No rides found</strong><span>Try another destination or clear your search.</span></div>}
                <button className="eco-load-more" onClick={() => announce('You’re viewing all available rides for today.')}>See all available rides <ArrowRight size={15} /></button>
              </div>
            )}

            {activeTab === 'bikes' && (
              <div className="eco-listing-content">
                {loadError && <p role="alert" className="eco-form-error">{loadError}</p>}
                <div className="eco-results-heading">
                  <div><strong>Available nearby</strong><span> · 3 stations around campus</span></div>
                  <span className="eco-availability"><span /> Live availability</span>
                </div>
                <div className="eco-bike-grid">
                  {filteredBikes.map((bike) => (
                    <article className="eco-bike-card" key={bike.id}>
                      <div className={`eco-bike-visual eco-bike-${bike.color}`}>
                        <span className="eco-bike-status"><span /> {bike.available ? 'Available' : 'Booked'}</span>
                        <Bike size={76} strokeWidth={1.25} />
                      </div>
                      <div className="eco-bike-card-body">
                        <div className="eco-bike-title"><strong>{bike.name}</strong><span>{bike.price}</span></div>
                        <p><MapPin size={14} /> {bike.station} <span>· {bike.distance}</span></p>
                        <a className="eco-ride-map-link" href={bike.mapUrl} target="_blank" rel="noreferrer"><MapPin size={13} /> View pickup map <ExternalLink size={12} /></a>
                        <p className="eco-bike-return-locations">Return at: {bike.returnLocations.join(', ')}</p>
                        <div className="eco-bike-bottom">
                          <span><ShieldCheck size={14} /> {bike.range}</span>
                          <button
                            className={`eco-button ${reservedBikes.includes(bike.id) ? 'eco-button-requested' : 'eco-button-outline'}`}
                            disabled={!bike.available || reservedBikes.includes(bike.id) || pendingBikeReservations.includes(bike.id)}
                            onClick={() => reserveBike(bike.id)}
                          >
                            {reservedBikes.includes(bike.id) ? <><Check size={14} /> Reserved</> : bike.available ? 'Reserve' : 'Unavailable'}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                  {!filteredBikes.length && <div className="eco-empty"><Bike size={22} /><strong>No bikes found</strong><span>Try searching for another station.</span></div>}
                </div>
                <div className="eco-bike-tip"><Leaf size={17} /><span><strong>Quick tip</strong> Return your bike to any marked campus station to end your trip.</span></div>
              </div>
            )}

            {activeTab === 'activity' && (
              <div className="eco-listing-content">
                <div className="eco-results-heading"><div><strong>Your recent activity</strong><span> · All your campus trips in one place</span></div></div>
                <div className="eco-activity-list">
                  {requestedRides.length === 0 && reservedBikes.length === 0 ? (
                    <div className="eco-empty"><Clock3 size={22} /><strong>Nothing here just yet</strong><span>Request a ride or reserve a bike to see your activity.</span></div>
                  ) : (
                    <>
                      {requestedRides.map((id) => {
                        const ride = rideList.find((item) => item.id === id);
                        return ride && <div className="eco-activity-item" key={`ride-${id}`}><div className="eco-activity-icon"><Car size={17} /></div><div><strong>Ride request sent</strong><span>{ride.from} to {ride.to} · {ride.time}</span></div><span className="eco-activity-pending">Pending</span></div>;
                      })}
                      {reservedBikes.map((id) => {
                        const bike = bikeList.find((item) => item.id === id);
                        return bike && <div className="eco-activity-item" key={`bike-${id}`}><div className="eco-activity-icon"><Bike size={17} /></div><div><strong>Bike reserved</strong><span>{bike.name} · {bike.station}</span></div><span className="eco-activity-confirmed">Reserved</span></div>;
                      })}
                    </>
                  )}
                  <div className="eco-activity-item"><div className="eco-activity-icon eco-past-icon"><Leaf size={17} /></div><div><strong>Campus commute completed</strong><span>Yesterday · 1.8 kg CO₂ saved</span></div><span className="eco-activity-complete">Completed</span></div>
                </div>
              </div>
            )}
          </section>

          <aside className="eco-side-column">
            <section className="eco-side-card eco-quick-card">
              <div className="eco-side-title"><div><div className="eco-heading-kicker">YOUR CAMPUS</div><h3>Quick actions</h3></div><span className="eco-sparkle">✳</span></div>
              <button className="eco-quick-action" onClick={() => setShowRideForm(true)}>
                <span className="eco-quick-icon eco-quick-car"><Car size={18} /></span><span><strong>Offer a ride</strong><small>Share your commute</small></span><ArrowRight size={16} />
              </button>
              <button className="eco-quick-action" onClick={() => navigate('/bikes')}>
                <span className="eco-quick-icon eco-quick-bike"><Bike size={18} /></span><span><strong>Find a bike</strong><small>{bikeList.filter((bike) => bike.available).length} bikes available now</small></span><ArrowRight size={16} />
              </button>
              <button className="eco-quick-action" onClick={() => setActiveTab('activity')}>
                <span className="eco-quick-icon eco-quick-history"><Clock3 size={18} /></span><span><strong>Ride history</strong><small>View your past trips</small></span><ArrowRight size={16} />
              </button>
            </section>

            <section className="eco-impact-card">
              <div className="eco-impact-top"><div className="eco-impact-icon"><Leaf size={19} /></div><span>YOUR IMPACT</span></div>
              <h3>Small rides.<br />Big difference.</h3>
              <p>Your shared trips have helped keep <strong>18.6 kg</strong> of CO₂ out of the air.</p>
              <div className="eco-impact-progress"><span /></div>
              <div className="eco-impact-footer"><span>Monthly goal</span><strong>62% <span>of 30 kg</span></strong></div>
              <div className="eco-impact-decoration">✳</div>
            </section>

            <div className="eco-safety-note"><ShieldCheck size={18} /><span><strong>Your safety comes first.</strong> All campus members are verified with their school email.</span></div>
          </aside>
        </div>
      </div>

      {notice && <div className="eco-toast"><Check size={17} />{notice}</div>}

      {showRideForm && (
        <div className="eco-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowRideForm(false);
        }}>
          <section className="eco-modal" role="dialog" aria-modal="true" aria-labelledby="post-ride-title">
            <div className="eco-modal-heading">
              <div><div className="eco-heading-kicker">SHARE YOUR COMMUTE</div><h2 id="post-ride-title">Offer a campus ride</h2></div>
              <button className="eco-modal-close" onClick={() => setShowRideForm(false)} aria-label="Close"><X size={19} /></button>
            </div>
            <p className="eco-modal-copy">Let fellow students know where you’re headed and share the ride.</p>
            <form onSubmit={postRide} className="eco-ride-form">
              <label>Pickup location<input list={CAMPUS_LOCATION_LIST_ID} required value={rideForm.from} onChange={(event) => setRideForm({ ...rideForm, from: event.target.value })} placeholder="e.g. AU Main Gate" /></label>
              <label>Going to<input list={CAMPUS_LOCATION_LIST_ID} required value={rideForm.to} onChange={(event) => setRideForm({ ...rideForm, to: event.target.value })} placeholder="e.g. Rajampeta Bus Station" /></label>
              <CampusLocationOptions />
              <div className="eco-form-row">
                <label>Departure time<input required type="time" value={rideForm.time} onChange={(event) => setRideForm({ ...rideForm, time: event.target.value })} /></label>
                <label>Available seats<select value={rideForm.seats} onChange={(event) => setRideForm({ ...rideForm, seats: event.target.value })}><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
              </div>
              <label>Contribution per seat <span className="eco-optional">(optional)</span><div className="eco-price-input"><span>₹</span><input type="number" min="0" step="0.5" value={rideForm.price} onChange={(event) => setRideForm({ ...rideForm, price: event.target.value })} placeholder="0.00" /></div></label>
              <div className="eco-form-actions"><button type="button" className="eco-button eco-button-cancel" onClick={() => setShowRideForm(false)}>Cancel</button><button type="submit" className="eco-button eco-button-primary"><Plus size={15} /> Post ride</button></div>
            </form>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Dashboard;
