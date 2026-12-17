import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bike, Car, CheckCircle2, Leaf, MapPin, ShieldCheck, Users } from 'lucide-react';
import Navbar from '../components/Navbar';
import CampusMap from '../components/CampusMap';
import { CAMPUS } from '../data/campusLocations';

const Home = () => (
  <div className="eco-home">
    <Navbar />
    <main>
      <section className="eco-home-hero">
        <div className="eco-home-hero-copy">
          <div className="eco-eyebrow"><span className="eco-live-dot" /> CAMPUS TRAVEL, REIMAGINED</div>
          <h1>Better journeys<br />start <em>together.</em></h1>
          <p>Share a ride, find a bike, and make getting around campus a little easier — and a lot greener.</p>
          <div className="eco-home-actions">
            <Link to="/rides" className="eco-button eco-button-primary">Find your ride <ArrowRight size={16} /></Link>
            <Link to="/bikes" className="eco-button eco-button-ghost"><Bike size={16} /> Explore bikes</Link>
          </div>
          <div className="eco-home-trust"><ShieldCheck size={16} /><span>Campus community, safer together</span><span className="eco-trust-divider" /><Users size={16} /><span>Made for students & staff</span></div>
        </div>
        <div className="eco-home-illustration" aria-hidden="true">
          <div className="eco-home-sun" />
          <div className="eco-home-cloud eco-home-cloud-one" />
          <div className="eco-home-cloud eco-home-cloud-two" />
          <div className="eco-home-hill eco-home-hill-back" />
          <div className="eco-home-hill eco-home-hill-front" />
          <div className="eco-home-campus"><div /><div /><div /><span /></div>
          <div className="eco-home-road" />
          <div className="eco-home-illustration-bike"><Bike size={112} strokeWidth={1.15} /></div>
          <div className="eco-home-floating eco-home-floating-top"><Leaf size={15} /> 2.4 tons CO₂ saved</div>
          <div className="eco-home-floating eco-home-floating-bottom"><MapPin size={15} /> {CAMPUS.name} · {CAMPUS.city}</div>
        </div>
      </section>

      <section className="eco-home-impact" aria-label="EcoShare community impact">
        <div><strong>1,248</strong><span>campus members</span></div>
        <div><strong>86</strong><span>rides shared today</span></div>
        <div><strong>32</strong><span>bikes ready to ride</span></div>
        <div><strong>18.6 kg</strong><span>CO₂ saved by you</span></div>
      </section>

      <section className="eco-home-section">
        <div className="eco-home-section-heading">
          <div><span className="eco-heading-kicker">ONE CAMPUS. MANY WAYS TO MOVE.</span><h2>Find your way around.</h2></div>
          <p>Choose the ride that fits your day.</p>
        </div>
        <div className="eco-home-feature-grid">
          <article className="eco-home-feature eco-feature-rides">
            <div className="eco-home-feature-icon"><Car size={21} /></div>
            <span className="eco-heading-kicker">GO TOGETHER</span>
            <h3>Carpool rides</h3>
            <p>Find a ride going your way, meet your campus community, and split the cost.</p>
            <Link to="/rides">Browse rides <ArrowRight size={15} /></Link>
            <div className="eco-feature-decor"><Car size={74} strokeWidth={1} /></div>
          </article>
          <article className="eco-home-feature eco-feature-bikes">
            <div className="eco-home-feature-icon"><Bike size={21} /></div>
            <span className="eco-heading-kicker">TAKE THE SCENIC ROUTE</span>
            <h3>Shared bikes</h3>
            <p>Pick up a bike at a nearby station and get where you’re going at your own pace.</p>
            <Link to="/bikes">Find a bike <ArrowRight size={15} /></Link>
            <div className="eco-feature-decor"><Bike size={78} strokeWidth={1} /></div>
          </article>
        </div>
      </section>

      <section className="eco-home-campus-map">
        <div className="eco-home-section-heading">
          <div><span className="eco-heading-kicker">OUR CAMPUS</span><h2>Find us in Rajampet.</h2></div>
          <p>Annamacharya University, Andhra Pradesh</p>
        </div>
        <div className="eco-home-campus-map-grid">
          <CampusMap />
          <div className="eco-home-campus-address">
            <span className="eco-heading-kicker">CAMPUS ADDRESS</span>
            <h3>{CAMPUS.name}</h3>
            <p>{CAMPUS.address}</p>
            <a href={`mailto:${CAMPUS.email}`}>{CAMPUS.email}</a>
          </div>
        </div>
      </section>

      <section className="eco-home-bottom">
        <div className="eco-home-bottom-icon"><CheckCircle2 size={19} /></div>
        <div><strong>Ready to make your commute count?</strong><span>Join your campus community and start moving smarter.</span></div>
        <Link to="/login" className="eco-button eco-button-primary">Get started <ArrowRight size={15} /></Link>
      </section>
    </main>
    <footer className="eco-home-footer">
      <Link to="/" className="eco-brand"><span className="eco-brand-icon"><Leaf size={17} fill="currentColor" /></span><span>eco<span>share</span></span></Link>
      <span className="eco-home-footer-address">{CAMPUS.name} · {CAMPUS.city}, {CAMPUS.region}</span>
      <span>© 2026 EcoShare Campus</span>
    </footer>
  </div>
);

export default Home;
