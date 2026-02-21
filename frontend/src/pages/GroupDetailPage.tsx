import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { Group, Expense, BalanceResponse, Debt } from '../types';

type Tab = 'expenses' | 'balances' | 'members' | 'summary';

export default function GroupDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [group, setGroup] = useState<Group | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [balanceData, setBalanceData] = useState<BalanceResponse | null>(null);
  const [tab, setTab] = useState<Tab>('expenses');
  const [loading, setLoading] = useState(true);
  const [addMemberEmail, setAddMemberEmail] = useState('');
  const [addMemberError, setAddMemberError] = useState('');
  const [showAddMember, setShowAddMember] = useState(false);

  useEffect(() => {
    if (id) loadGroup();
  }, [id]);

  useEffect(() => {
    if (id && tab === 'expenses') loadExpenses();
    if (id && tab === 'balances') loadBalances();
  }, [id, tab]);

  async function loadGroup() {
    try {
      const data = (await api.groups.get(id!)) as Group;
      setGroup(data);
    } catch {
      navigate('/groups');
    } finally {
      setLoading(false);
    }
  }

  async function loadExpenses() {
    try {
      const data = (await api.expenses.listByGroup(id!)) as Expense[];
      setExpenses(data);
    } catch (e) {
      console.error(e);
    }
  }

  async function loadBalances() {
    try {
      const data = (await api.groups.getBalances(id!)) as BalanceResponse;
      setBalanceData(data);
    } catch (e) {
      console.error(e);
    }
  }

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    setAddMemberError('');
    try {
      await api.groups.addMember(id!, { email: addMemberEmail });
      setAddMemberEmail('');
      setShowAddMember(false);
      loadGroup();
    } catch (err: any) {
      setAddMemberError(err.message);
    }
  }

  async function handleRemoveMember(userId: string) {
    if (!confirm('Remove this member?')) return;
    try {
      await api.groups.removeMember(id!, userId);
      loadGroup();
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function handleDeleteExpense(expenseId: string) {
    if (!confirm('Delete this expense?')) return;
    try {
      await api.expenses.delete(expenseId);
      loadExpenses();
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function handleExportCSV() {
    try {
      const csv = await api.expenses.exportCSV(id!);
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${group?.name || 'expenses'}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      alert('Export failed: ' + err.message);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  if (!group) return null;

  const isAdminOrOwner = group.currentUserRole === 'owner' || group.currentUserRole === 'admin';
  const canAddExpense = group.currentUserRole !== 'viewer';
  const currencySymbol = group.base_currency === 'INR' ? '₹' : '$';

  return (
    <div className="space-y-4">
      {/* Group header */}
      <div className="flex items-start justify-between">
        <div>
          <button onClick={() => navigate('/groups')} className="text-slate-400 text-sm hover:text-slate-300 mb-1">
            ← Groups
          </button>
          <h1 className="text-xl font-bold">{group.name}</h1>
          {group.description && <p className="text-slate-500 text-sm">{group.description}</p>}
        </div>
        <div className="flex gap-2">
          {canAddExpense && (
            <Link to={`/groups/${id}/expense/new`} className="btn-primary text-sm">
              + Expense
            </Link>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-700 -mx-4 px-4">
        {(['expenses', 'balances', 'members', 'summary'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-2 text-sm font-medium capitalize transition-colors border-b-2 ${
              tab === t
                ? 'text-primary-400 border-primary-400'
                : 'text-slate-500 border-transparent hover:text-slate-300'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'expenses' && (
        <ExpensesTab
          expenses={expenses}
          currencySymbol={currencySymbol}
          userId={user?.id || ''}
          onDelete={handleDeleteExpense}
          onExport={handleExportCSV}
        />
      )}

      {tab === 'balances' && (
        <BalancesTab
          balanceData={balanceData}
          currencySymbol={currencySymbol}
        />
      )}

      {tab === 'members' && (
        <MembersTab
          group={group}
          isAdminOrOwner={isAdminOrOwner}
          showAddMember={showAddMember}
          setShowAddMember={setShowAddMember}
          addMemberEmail={addMemberEmail}
          setAddMemberEmail={setAddMemberEmail}
          addMemberError={addMemberError}
          onAddMember={handleAddMember}
          onRemoveMember={handleRemoveMember}
          currentUserId={user?.id || ''}
        />
      )}

      {tab === 'summary' && (
        <SummaryTab groupId={id!} currencySymbol={currencySymbol} />
      )}
    </div>
  );
}

// --- Sub-components ---

function ExpensesTab({
  expenses,
  currencySymbol,
  userId,
  onDelete,
  onExport,
}: {
  expenses: Expense[];
  currencySymbol: string;
  userId: string;
  onDelete: (id: string) => void;
  onExport: () => void;
}) {
  const categoryIcon: Record<string, string> = {
    food: '🍔',
    transport: '🚗',
    accommodation: '🏨',
    entertainment: '🎬',
    shopping: '🛍️',
    utilities: '💡',
    health: '🏥',
    general: '📋',
    other: '📦',
  };

  if (expenses.length === 0) {
    return (
      <div className="card text-center py-8">
        <p className="text-3xl mb-3">💸</p>
        <p className="text-slate-400">No expenses yet</p>
        <p className="text-slate-500 text-sm mt-1">Add your first expense to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button onClick={onExport} className="text-xs text-slate-400 hover:text-slate-200">
          📥 Export CSV
        </button>
      </div>

      {expenses.map((expense) => (
        <div key={expense.id} className="card">
          <div className="flex items-start justify-between">
            <div className="flex gap-3">
              <span className="text-2xl">{categoryIcon[expense.category] || '📋'}</span>
              <div>
                <h3 className="font-medium">{expense.description}</h3>
                <p className="text-slate-400 text-xs mt-0.5">
                  Paid by {expense.paid_by === userId ? 'You' : expense.paid_by_name}
                </p>
                <p className="text-slate-500 text-xs">
                  {new Date(expense.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-semibold">
                {currencySymbol}{expense.amount.toFixed(2)}
              </p>
              <p className="text-slate-500 text-xs">{expense.currency}</p>
            </div>
          </div>

          {/* Splits */}
          {expense.splits && expense.splits.length > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-700/50">
              <p className="text-xs text-slate-500 mb-1.5">Split between:</p>
              <div className="flex flex-wrap gap-1">
                {expense.splits.map((split) => (
                  <span
                    key={split.user_id}
                    className="badge bg-slate-700/50 text-slate-300 text-xs"
                  >
                    {split.user_name || split.user_id.slice(0, 6)} · {currencySymbol}{split.amount.toFixed(2)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="mt-2 flex justify-end">
            <button
              onClick={() => onDelete(expense.id)}
              className="text-xs text-red-400/60 hover:text-red-400"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function BalancesTab({
  balanceData,
  currencySymbol,
}: {
  balanceData: BalanceResponse | null;
  currencySymbol: string;
}) {
  if (!balanceData) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Individual balances */}
      <div>
        <h3 className="text-sm font-medium text-slate-400 mb-2">Member Balances</h3>
        <div className="space-y-2">
          {balanceData.balances.map((b) => (
            <div key={b.user_id} className="card flex items-center justify-between">
              <div>
                <p className="font-medium">{b.name}</p>
                <p className="text-xs text-slate-500">
                  Paid {currencySymbol}{b.total_paid.toFixed(2)} · Owes {currencySymbol}{b.total_owed.toFixed(2)}
                </p>
              </div>
              <span
                className={`font-semibold ${
                  b.balance > 0 ? 'text-emerald-400' : b.balance < 0 ? 'text-red-400' : 'text-slate-400'
                }`}
              >
                {b.balance > 0 ? '+' : ''}{currencySymbol}{b.balance.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Simplified debts */}
      {balanceData.debts.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-slate-400 mb-2">Settle Up</h3>
          <div className="space-y-2">
            {balanceData.debts.map((debt: Debt, i: number) => (
              <div key={i} className="card flex items-center gap-3">
                <div className="flex-1">
                  <p className="text-sm">
                    <span className="font-medium text-red-400">{debt.from.name}</span>
                    {' → '}
                    <span className="font-medium text-emerald-400">{debt.to.name}</span>
                  </p>
                </div>
                <span className="font-semibold text-amber-400">
                  {currencySymbol}{debt.amount.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MembersTab({
  group,
  isAdminOrOwner,
  showAddMember,
  setShowAddMember,
  addMemberEmail,
  setAddMemberEmail,
  addMemberError,
  onAddMember,
  onRemoveMember,
  currentUserId,
}: {
  group: Group;
  isAdminOrOwner: boolean;
  showAddMember: boolean;
  setShowAddMember: (v: boolean) => void;
  addMemberEmail: string;
  setAddMemberEmail: (v: string) => void;
  addMemberError: string;
  onAddMember: (e: React.FormEvent) => void;
  onRemoveMember: (userId: string) => void;
  currentUserId: string;
}) {
  const roleColors: Record<string, string> = {
    owner: 'badge-amber',
    admin: 'badge-blue',
    member: 'badge-green',
    viewer: 'badge-red',
  };

  return (
    <div className="space-y-3">
      {isAdminOrOwner && (
        <div>
          {!showAddMember ? (
            <button
              onClick={() => setShowAddMember(true)}
              className="btn-secondary w-full text-sm"
            >
              + Add Member
            </button>
          ) : (
            <form onSubmit={onAddMember} className="card space-y-3">
              {addMemberError && (
                <p className="text-red-400 text-xs">{addMemberError}</p>
              )}
              <input
                type="email"
                placeholder="Member's email address"
                value={addMemberEmail}
                onChange={(e) => setAddMemberEmail(e.target.value)}
                required
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddMember(false)}
                  className="btn-secondary flex-1 text-sm"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1 text-sm">
                  Add
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {group.members?.map((member) => (
        <div key={member.id} className="card flex items-center justify-between">
          <div>
            <p className="font-medium">
              {member.name}
              {member.id === currentUserId && (
                <span className="text-slate-500 text-xs ml-1">(you)</span>
              )}
            </p>
            <p className="text-slate-500 text-xs">{member.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={roleColors[member.role] || 'badge'}>{member.role}</span>
            {isAdminOrOwner && member.id !== currentUserId && member.role !== 'owner' && (
              <button
                onClick={() => onRemoveMember(member.id)}
                className="text-red-400/60 hover:text-red-400 text-xs"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function SummaryTab({ groupId, currencySymbol }: { groupId: string; currencySymbol: string }) {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.expenses.getSummary(groupId)
      .then((data) => setSummary(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [groupId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  if (!summary) {
    return <p className="text-slate-400 text-center py-8">No data available</p>;
  }

  // Group category summaries by month
  const monthlyTotals: Record<string, { total: number; count: number; categories: Record<string, number> }> = {};
  for (const s of summary.category_summaries || []) {
    if (!monthlyTotals[s.month]) {
      monthlyTotals[s.month] = { total: 0, count: 0, categories: {} };
    }
    monthlyTotals[s.month].total += s.total_amount;
    monthlyTotals[s.month].count += s.expense_count;
    monthlyTotals[s.month].categories[s.category] = (monthlyTotals[s.month].categories[s.category] || 0) + s.total_amount;
  }

  const months = Object.keys(monthlyTotals).sort().reverse();

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-slate-400">Monthly Breakdown</h3>

      {months.length === 0 ? (
        <p className="text-slate-500 text-center py-8">No expenses recorded yet</p>
      ) : (
        months.map((month) => {
          const data = monthlyTotals[month];
          return (
            <div key={month} className="card">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-semibold">
                  {new Date(month + '-01').toLocaleString('default', { month: 'long', year: 'numeric' })}
                </h4>
                <span className="font-bold text-primary-400">
                  {currencySymbol}{data.total.toFixed(2)}
                </span>
              </div>
              <p className="text-slate-500 text-xs mb-2">{data.count} expense{data.count !== 1 ? 's' : ''}</p>
              <div className="space-y-1">
                {Object.entries(data.categories).map(([cat, amount]) => (
                  <div key={cat} className="flex justify-between text-sm">
                    <span className="text-slate-400 capitalize">{cat}</span>
                    <span>{currencySymbol}{(amount as number).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })
      )}

      {/* Per-user breakdown */}
      {summary.user_summaries && summary.user_summaries.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-slate-400 mb-2">Per-Member Summary</h3>
          {summary.user_summaries.map((us: any, i: number) => (
            <div key={i} className="card flex justify-between items-center mb-2">
              <div>
                <p className="font-medium text-sm">{us.name}</p>
                <p className="text-xs text-slate-500">{us.month}</p>
              </div>
              <div className="text-right text-sm">
                <p className="text-emerald-400">Paid: {currencySymbol}{us.total_paid.toFixed(2)}</p>
                <p className="text-red-400">Owes: {currencySymbol}{us.total_owed.toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
