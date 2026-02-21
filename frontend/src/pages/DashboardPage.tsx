import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { Group } from '../types';
import { offlineDB } from '../offlineStore';

export default function DashboardPage() {
  const { user, isOnline } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGroups();
  }, []);

  async function loadGroups() {
    try {
      if (isOnline) {
        const data = (await api.groups.list()) as Group[];
        setGroups(data);
        offlineDB.cacheGroups(data);
      } else {
        const cached = await offlineDB.getCachedGroups();
        setGroups(cached);
      }
    } catch {
      const cached = await offlineDB.getCachedGroups();
      setGroups(cached);
    } finally {
      setLoading(false);
    }
  }

  const totalExpenses = groups.reduce((sum, g) => sum + (g.total_expenses || 0), 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold">
          Hey, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-400 text-sm mt-1">Here's your expense overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card text-center">
          <p className="text-3xl font-bold text-primary-400">{groups.length}</p>
          <p className="text-slate-400 text-xs mt-1">Groups</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-emerald-400">
            ${totalExpenses.toFixed(0)}
          </p>
          <p className="text-slate-400 text-xs mt-1">Total Tracked</p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="flex gap-3">
        <Link to="/groups/new" className="btn-primary flex-1 text-center text-sm">
          + New Group
        </Link>
      </div>

      {/* Recent Groups */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Your Groups</h2>
        {groups.length === 0 ? (
          <div className="card text-center py-8">
            <p className="text-slate-400 mb-3">No groups yet</p>
            <Link to="/groups/new" className="text-primary-400 hover:underline text-sm">
              Create your first group
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {groups.map((group) => (
              <Link
                key={group.id}
                to={`/groups/${group.id}`}
                className="card block hover:border-primary-500/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{group.name}</h3>
                    <p className="text-slate-400 text-xs mt-0.5">
                      {group.member_count} member{group.member_count !== 1 ? 's' : ''} · {group.base_currency}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      ${(group.total_expenses || 0).toFixed(2)}
                    </p>
                    <p className="text-slate-500 text-xs capitalize">{group.role}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
