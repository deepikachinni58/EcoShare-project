import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import { CAMPUS, CAMPUS_LOCATION_OPTIONS } from '../data/campusLocations';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [locationNotice, setLocationNotice] = useState('');
  const [savingLocation, setSavingLocation] = useState(false);

  const saveLocation = async (event) => {
    setLocationNotice('');
    setSavingLocation(true);
    const result = await updateUser({ location: event.target.value });
    setSavingLocation(false);
    setLocationNotice(result.success ? 'Campus pickup location saved.' : result.message);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl mx-auto">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">
            My Account
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your personal profile details.
          </p>
        </div>

        <Card>
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <div className="h-16 w-16 rounded-full bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 text-2xl font-bold">
                {user?.name ? user.name[0].toUpperCase() : 'U'}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100">{user?.name}</h3>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-6 space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest self-center">
                  Account ID
                </span>
                <span className="col-span-2 text-sm text-slate-300 font-mono select-all">
                  {user?._id}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest self-center">
                  Email
                </span>
                <span className="col-span-2 text-sm text-slate-300">
                  {user?.email}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 items-center">
                <label htmlFor="profile-location" className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Campus location
                </label>
                <select
                  id="profile-location"
                  className="eco-profile-location-select col-span-2"
                  value={user?.location || CAMPUS_LOCATION_OPTIONS[0]}
                  onChange={saveLocation}
                  disabled={savingLocation}
                >
                  {CAMPUS_LOCATION_OPTIONS.map((location) => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>
                {locationNotice && <span className="col-span-3 text-xs text-slate-400" role="status">{locationNotice}</span>}
              </div>

              <div className="grid grid-cols-3 gap-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest self-center">
                  Campus
                </span>
                <span className="col-span-2 text-sm text-slate-300">
                  {CAMPUS.name}, {CAMPUS.city}, {CAMPUS.region}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest self-center">
                  Address
                </span>
                <span className="col-span-2 text-sm text-slate-300">
                  {CAMPUS.address}
                </span>
              </div>

              {user?.createdAt && (
                <div className="grid grid-cols-3 gap-4">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest self-center">
                    Registered On
                  </span>
                  <span className="col-span-2 text-sm text-slate-300">
                    {new Date(user.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
