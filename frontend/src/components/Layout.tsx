import React from 'react';
import { Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const TABS = [
  { path: '/dashboard', label: 'Home', icon: '🏠' },
  { path: '/groups', label: 'Groups', icon: '👥' },
  { path: '/profile', label: 'Profile', icon: '⚙️' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, isOnline, pendingSyncCount, syncNow } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col max-w-lg mx-auto">
      {/* Status bar */}
      {(!isOnline || pendingSyncCount > 0) && (
        <div className="bg-amber-600/20 border-b border-amber-500/30 px-4 py-2 flex items-center justify-between text-sm">
          {!isOnline ? (
            <span className="text-amber-400">📡 Offline mode</span>
          ) : (
            <span className="text-amber-400">
              {pendingSyncCount} expense{pendingSyncCount !== 1 ? 's' : ''} pending sync
            </span>
          )}
          {isOnline && pendingSyncCount > 0 && (
            <button onClick={syncNow} className="text-amber-300 underline text-xs">
              Sync now
            </button>
          )}
        </div>
      )}

      {/* Header */}
      <header className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <Link to="/dashboard" className="text-xl font-bold text-primary-400">
          Shareit
        </Link>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-red-400'}`} />
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto px-4 py-4">
        {children}
      </main>

      {/* Bottom navigation */}
      <nav className="border-t border-slate-800 bg-slate-900/95 backdrop-blur-sm">
        <div className="flex justify-around">
          {TABS.map((tab) => (
            <Link
              key={tab.path}
              to={tab.path}
              className={`flex flex-col items-center py-2 px-4 text-xs transition-colors ${
                location.pathname.startsWith(tab.path)
                  ? 'text-primary-400'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <span className="text-lg mb-0.5">{tab.icon}</span>
              {tab.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
