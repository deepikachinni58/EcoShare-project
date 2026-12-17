import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Bike, Car, Leaf, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CAMPUS } from '../data/campusLocations';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    const result = await login(formData.email, formData.password);
    setIsSubmitting(false);
    if (result.success) navigate('/dashboard');
    else setError(result.message);
  };

  return (
    <main className="eco-auth-page">
      <section className="eco-auth-story">
        <Link to="/" className="eco-brand"><span className="eco-brand-icon"><Leaf size={19} fill="currentColor" /></span><span>eco<span>share</span></span></Link>
        <div className="eco-auth-story-copy">
          <span className="eco-heading-kicker">{CAMPUS.name.toUpperCase()} · {CAMPUS.city.toUpperCase()}</span>
          <h1>Your campus.<br />Your community.<br /><em>One better way.</em></h1>
          <p>Find your ride, reserve a bike, and make every campus trip count.</p>
        </div>
        <div className="eco-auth-art">
          <div className="eco-auth-art-sun" />
          <div className="eco-auth-art-hill" />
          <div className="eco-auth-art-bike"><Bike size={88} strokeWidth={1.2} /></div>
          <div className="eco-auth-art-car"><Car size={53} strokeWidth={1.4} /></div>
        </div>
        <div className="eco-auth-story-foot"><ShieldCheck size={16} /> Built for your campus community</div>
      </section>

      <section className="eco-auth-form-side">
        <Link to="/" className="eco-auth-back">← Back to home</Link>
        <div className="eco-auth-form-wrap">
          <div className="eco-auth-heading"><span className="eco-heading-kicker">WELCOME BACK</span><h2>Sign in to EcoShare</h2><p>Your next campus trip is just around the corner.</p></div>
          <form className="eco-form" onSubmit={handleSubmit}>
            {error && <div className="eco-form-error" role="alert">{error}</div>}
            <label>Email address<input type="email" autoComplete="email" value={formData.email} onChange={(event) => setFormData({ ...formData, email: event.target.value })} placeholder="you@gmail.com" required /></label>
            <label>Password<input type="password" autoComplete="current-password" minLength="8" value={formData.password} onChange={(event) => setFormData({ ...formData, password: event.target.value })} placeholder="Your password" required /></label>
            <button type="submit" className="eco-button eco-button-primary eco-auth-submit" disabled={isSubmitting}>{isSubmitting ? 'Signing in…' : 'Sign in'} <ArrowRight size={16} /></button>
          </form>
          <div className="eco-demo-note"><ShieldCheck size={15} /><span>Use the email address and password you registered with to sign in.</span></div>
          <p className="eco-auth-switch">New to campus mobility? <Link to="/register">Create a student account</Link></p>
        </div>
        <span className="eco-auth-copyright">© 2026 EcoShare · {CAMPUS.name}, {CAMPUS.city}</span>
      </section>
    </main>
  );
};

export default Login;
