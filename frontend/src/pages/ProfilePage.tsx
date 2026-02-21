import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import { api } from '../api';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [currency, setCurrency] = useState(user?.default_currency || 'USD');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSave() {
    setSaving(true);
    setMessage('');
    try {
      await api.auth.updateProfile({ name, default_currency: currency });
      setMessage('Profile updated!');
    } catch (err: any) {
      setMessage('Error: ' + err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Profile</h1>

      <div className="card space-y-4">
        <div>
          <label className="block text-sm text-slate-400 mb-1">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm text-slate-400 mb-1">Email</label>
          <input type="email" value={user?.email || ''} disabled className="opacity-60 cursor-not-allowed" />
        </div>

        <div>
          <label className="block text-sm text-slate-400 mb-1">Default Currency</label>
          <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
            <option value="USD">USD ($)</option>
            <option value="INR">INR (₹)</option>
          </select>
        </div>

        {message && (
          <p className={`text-sm ${message.startsWith('Error') ? 'text-red-400' : 'text-emerald-400'}`}>
            {message}
          </p>
        )}

        <button onClick={handleSave} className="btn-primary w-full" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="card">
        <h3 className="font-medium mb-2">About Shareit</h3>
        <p className="text-slate-400 text-sm">
          A multi-user group expense tracking app with offline-first support,
          Splitwise-style expense splitting, and multi-currency conversion.
        </p>
        <p className="text-slate-500 text-xs mt-2">Version 1.0.0</p>
      </div>

      <button onClick={logout} className="btn-danger w-full">
        Sign Out
      </button>
    </div>
  );
}
