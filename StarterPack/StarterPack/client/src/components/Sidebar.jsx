import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, User, CircleHelp, MapPin, Leaf, ArrowUpRight, Car, Bike, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CAMPUS } from '../data/campusLocations';

const Sidebar = ({ isOpen }) => {
  const { user } = useAuth();

  const links = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Student dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Search rides', path: '/rides', icon: Car },
    { name: 'Bike sharing', path: '/bikes', icon: Bike },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <aside
      className={`eco-sidebar fixed md:sticky top-[68px] left-0 h-[calc(100vh-68px)] w-64 border-r transition-transform duration-300 z-30 md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
    >
      <div className="p-5 flex flex-col h-full justify-between">
        <div className="space-y-8">
          <div>
            <span className="eco-sidebar-label">
              Workspace
            </span>
            <nav className="space-y-1.5">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    end={link.path === '/'}
                    className={({ isActive }) =>
                      `eco-sidebar-link flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${isActive
                        ? 'is-active'
                        : ''
                      }`
                    }
                  >
                    <Icon size={18} />
                    <span>{link.name}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {user && (
            <div>
              <span className="eco-sidebar-label">
                Your campus
              </span>
              <div className="eco-campus-card">
                <span className="eco-campus-icon"><MapPin size={16} /></span>
                <div><strong>{CAMPUS.name}</strong><small>{CAMPUS.city}, {CAMPUS.region}</small></div>
              </div>
            </div>
          )}
        </div>

        <div className="eco-sidebar-bottom">
          <div className="eco-sidebar-promo">
            <div className="eco-promo-leaf"><Leaf size={17} /></div>
            <strong>Move more.<br />Waste less.</strong>
            <p>Every shared trip makes campus a little greener.</p>
            <span>Our community impact <ArrowUpRight size={13} /></span>
          </div>
          <a href={`mailto:${CAMPUS.email}`} className="eco-help-link">
            <CircleHelp size={15} /><span>Help & support</span>
          </a>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
