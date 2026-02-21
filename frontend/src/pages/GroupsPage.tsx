import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { Group } from '../types';

export default function GroupsPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.groups.list().then((data) => {
      setGroups(data as Group[]);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Groups</h1>
        <Link to="/groups/new" className="btn-primary text-sm">
          + Create
        </Link>
      </div>

      {groups.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-4xl mb-4">👥</p>
          <p className="text-slate-400 mb-2">No groups yet</p>
          <p className="text-slate-500 text-sm">Create a group to start splitting expenses</p>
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
                <div className="flex-1">
                  <h3 className="font-semibold">{group.name}</h3>
                  {group.description && (
                    <p className="text-slate-500 text-xs mt-0.5 truncate">{group.description}</p>
                  )}
                  <p className="text-slate-400 text-xs mt-1">
                    {group.member_count} member{group.member_count !== 1 ? 's' : ''} · {group.base_currency}
                  </p>
                </div>
                <div className="text-right ml-4">
                  <p className="text-sm font-medium text-primary-400">
                    ${(group.total_expenses || 0).toFixed(2)}
                  </p>
                  <span className={`text-xs capitalize ${
                    group.role === 'owner' ? 'text-amber-400' : 
                    group.role === 'admin' ? 'text-blue-400' : 'text-slate-500'
                  }`}>
                    {group.role}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
