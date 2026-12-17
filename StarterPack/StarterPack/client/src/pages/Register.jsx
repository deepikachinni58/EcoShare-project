import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CAMPUS, CAMPUS_LOCATION_OPTIONS } from '../data/campusLocations';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useAuth();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setIsSubmitting(true);
    const result = await register(formData.name, formData.email, formData.password, formData.location);
    setIsSubmitting(false);
    if (result.success) setSuccess(result.message);
    else setError(result.message);
  };

  const updateField = (field) => (event) => setFormData((current) => ({ ...current, [field]: event.target.value }));

  return (
    <main className="eco-register-page">
      <header className="eco-register-header"><Link to="/" className="eco-brand"><span className="eco-brand-icon"><Leaf size={19} fill="currentColor" /></span><span>eco<span>share</span></span></Link><Link to="/login" className="eco-nav-login">Already a member? Sign in</Link></header>
      <section className="eco-register-card">
        <span className="eco-heading-kicker">JOIN {CAMPUS.name.toUpperCase()}</span>
        <h1>Create your account</h1>
        <p>Get ready for a smarter, greener way to get around.</p>
        <form className="eco-form" onSubmit={handleSubmit}>
          {error && <div className="eco-form-error" role="alert">{error}</div>}
          {success && <div className="eco-demo-note" role="status">{success}</div>}
          <label>Full name<input value={formData.name} onChange={updateField('name')} placeholder="Your name" autoComplete="name" required /></label>
          <label>Email address<input type="email" value={formData.email} onChange={updateField('email')} placeholder="you@gmail.com" autoComplete="email" required /></label>
          <label>Usual campus pickup
            <select value={formData.location} onChange={updateField('location')}>
              {CAMPUS_LOCATION_OPTIONS.map((location) => <option key={location} value={location}>{location}</option>)}
            </select>
          </label>
          <label>Password<input type="password" value={formData.password} onChange={updateField('password')} placeholder="At least 8 characters" minLength="8" maxLength="72" autoComplete="new-password" required /></label>
          <label>Confirm password<input type="password" value={formData.confirmPassword} onChange={updateField('confirmPassword')} placeholder="Enter your password again" minLength="8" maxLength="72" autoComplete="new-password" required /></label>
          <button type="submit" className="eco-button eco-button-primary eco-auth-submit" disabled={isSubmitting || Boolean(success)}>{isSubmitting ? 'Creating account…' : 'Create account'} <ArrowRight size={16} /></button>
        </form>
        {!success && <div className="eco-demo-note"><span>Create an account, then sign in to get started.</span></div>}
        {success && <p className="eco-auth-switch"><Link to="/login">Go to sign in</Link></p>}
      </section>
    </main>
  );
};

export default Register;
