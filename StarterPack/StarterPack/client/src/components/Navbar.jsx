import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bell, LogOut, Menu, Leaf, Bike, Car } from 'lucide-react';
import { CAMPUS } from '../data/campusLocations';

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="eco-navbar sticky top-0 z-40 px-5 md:px-8 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {user && (
          <button
            onClick={onToggleSidebar}
            className="md:hidden text-slate-500 hover:text-slate-900 p-2 rounded-lg hover:bg-slate-100 transition-colors"
            aria-label="Toggle navigation"
          >
            <Menu size={20} />
          </button>
        )}
        <Link to="/" className="eco-brand" aria-label={`EcoShare at ${CAMPUS.name}`}>
          <span className="eco-brand-icon"><Leaf size={19} fill="currentColor" /></span>
          <span>eco<span>share</span></span>
        </Link>
        <div className="eco-top-links">
          <Link to="/rides"><Car size={15} /> Rides</Link>
          <Link to="/bikes"><Bike size={15} /> Bikes</Link>
          {user && <Link to="/dashboard">Dashboard</Link>}
        </div>
        <span className="eco-navbar-campus">Rajampet, Andhra Pradesh</span>
      </div>

      <div className="flex items-center gap-3 md:gap-5">
        {user ? (
          <>
            <button className="eco-notification" aria-label="Notifications" onClick={() => window.alert('You’re all caught up!')}>
              <Bell size={18} /><i />
            </button>
            <span className="eco-navbar-divider" />
            <Link
              to="/profile"
              className="eco-user-link"
            >
              <div className="eco-user-avatar">{user.name ? user.name.slice(0, 1).toUpperCase() : 'U'}</div>
              <span className="hidden sm:inline">{user.name}</span>
            </Link>
            <button onClick={handleLogout} className="eco-logout" aria-label="Logout"><LogOut size={16} /></button>
          </>
        ) : (
          <div className="flex items-center gap-4">
            <Link to="/login" className="eco-nav-login">
              Login
            </Link>
            <Link to="/register">
              <span className="eco-button eco-button-primary">Join the community</span>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
