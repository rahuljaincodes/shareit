import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { Group, GroupMember, CATEGORIES, SplitMethod } from '../types';
import { offlineDB, isOnline } from '../offlineStore';

export default function AddExpensePage() {
  const { id: groupId } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [category, setCategory] = useState('general');
  const [paidBy, setPaidBy] = useState('');
  const [splitMethod, setSplitMethod] = useState<SplitMethod>('equal');
  const [splits, setSplits] = useState<Record<string, number>>({});
  const [percentages, setPercentages] = useState<Record<string, number>>({});
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (groupId) {
      api.groups.get(groupId).then((data: any) => {
        setGroup(data);
        setMembers(data.members || []);
        setCurrency(data.base_currency || 'USD');
        setPaidBy(user?.id || '');
        // Select all members by default
        const allIds = new Set<string>((data.members || []).map((m: GroupMember) => m.id));
        setSelectedMembers(allIds);
      });
    }
  }, [groupId]);

  // Recalculate splits when amount or method changes
  useEffect(() => {
    const amountNum = parseFloat(amount) || 0;
    const selected = Array.from(selectedMembers);

    if (splitMethod === 'equal' && selected.length > 0) {
      const perPerson = Math.round((amountNum / selected.length) * 100) / 100;
      const newSplits: Record<string, number> = {};
      selected.forEach((id, i) => {
        // Last person gets remainder to handle rounding
        if (i === selected.length - 1) {
          const allocated = perPerson * (selected.length - 1);
          newSplits[id] = Math.round((amountNum - allocated) * 100) / 100;
        } else {
          newSplits[id] = perPerson;
        }
      });
      setSplits(newSplits);
    }

    if (splitMethod === 'percentage') {
      const newSplits: Record<string, number> = {};
      selected.forEach((id) => {
        const pct = percentages[id] || 0;
        newSplits[id] = Math.round((amountNum * pct / 100) * 100) / 100;
      });
      setSplits(newSplits);
    }
  }, [amount, splitMethod, selectedMembers, percentages]);

  function toggleMember(memberId: string) {
    const next = new Set(selectedMembers);
    if (next.has(memberId)) {
      next.delete(memberId);
    } else {
      next.add(memberId);
    }
    setSelectedMembers(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const amountNum = parseFloat(amount);
    if (!amountNum || amountNum <= 0) {
      setError('Enter a valid amount');
      return;
    }

    const selected = Array.from(selectedMembers);
    if (selected.length === 0) {
      setError('Select at least one member to split with');
      return;
    }

    const splitEntries = selected.map((userId) => ({
      user_id: userId,
      amount: splits[userId] || 0,
      percentage: percentages[userId],
    }));

    const splitTotal = splitEntries.reduce((s, e) => s + e.amount, 0);
    if (Math.abs(splitTotal - amountNum) > 0.01) {
      setError(`Splits total (${splitTotal.toFixed(2)}) doesn't match amount (${amountNum.toFixed(2)})`);
      return;
    }

    setLoading(true);

    const expenseData = {
      id: uuidv4(),
      group_id: groupId!,
      description,
      amount: amountNum,
      currency,
      category,
      paid_by: paidBy,
      splits: splitEntries,
    };

    try {
      if (isOnline()) {
        await api.expenses.create(expenseData);
      } else {
        // Store offline
        await offlineDB.addPendingExpense({
          ...expenseData,
          created_at: new Date().toISOString(),
          synced: false,
        });
      }
      navigate(`/groups/${groupId}`);
    } catch (err: any) {
      setError(err.message || 'Failed to add expense');
    } finally {
      setLoading(false);
    }
  }

  if (!group) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  const currencySymbol = currency === 'INR' ? '₹' : '$';

  return (
    <div className="space-y-4 pb-4">
      <div>
        <button onClick={() => navigate(-1)} className="text-slate-400 text-sm hover:text-slate-300 mb-1">
          ← Back
        </button>
        <h1 className="text-xl font-bold">Add Expense</h1>
        <p className="text-slate-500 text-sm">{group.name}</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-2 rounded-lg text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Description */}
        <div className="card space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-1">What's it for? *</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Dinner, Uber, Groceries..."
              required
              autoFocus
            />
          </div>

          {/* Amount & Currency */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-sm text-slate-400 mb-1">Amount *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                  {currencySymbol}
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="pl-7"
                  required
                />
              </div>
            </div>
            <div className="w-24">
              <label className="block text-sm text-slate-400 mb-1">Currency</label>
              <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                <option value="USD">USD</option>
                <option value="INR">INR</option>
              </select>
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm text-slate-400 mb-1">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Paid by */}
          <div>
            <label className="block text-sm text-slate-400 mb-1">Paid by</label>
            <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} {m.id === user?.id ? '(You)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Split */}
        <div className="card space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-2">Split Method</label>
            <div className="flex gap-2">
              {(['equal', 'exact', 'percentage'] as SplitMethod[]).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setSplitMethod(method)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                    splitMethod === method
                      ? 'bg-primary-600 text-white'
                      : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                  }`}
                >
                  {method.charAt(0).toUpperCase() + method.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">Split between</label>
            <div className="space-y-2">
              {members.map((member) => (
                <div
                  key={member.id}
                  className={`flex items-center gap-3 p-2.5 rounded-lg border transition-colors cursor-pointer ${
                    selectedMembers.has(member.id)
                      ? 'border-primary-500/50 bg-primary-500/5'
                      : 'border-slate-700 bg-slate-800/50'
                  }`}
                  onClick={() => splitMethod === 'equal' && toggleMember(member.id)}
                >
                  {splitMethod === 'equal' && (
                    <input
                      type="checkbox"
                      checked={selectedMembers.has(member.id)}
                      onChange={() => toggleMember(member.id)}
                      className="accent-primary-500"
                    />
                  )}
                  <span className="flex-1 text-sm">
                    {member.name}
                    {member.id === user?.id && (
                      <span className="text-slate-500 text-xs ml-1">(You)</span>
                    )}
                  </span>

                  {splitMethod === 'equal' && selectedMembers.has(member.id) && (
                    <span className="text-sm text-primary-400">
                      {currencySymbol}{(splits[member.id] || 0).toFixed(2)}
                    </span>
                  )}

                  {splitMethod === 'exact' && (
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={splits[member.id] || ''}
                      onChange={(e) => {
                        setSplits((prev) => ({ ...prev, [member.id]: parseFloat(e.target.value) || 0 }));
                        setSelectedMembers((prev) => {
                          const next = new Set(prev);
                          if (parseFloat(e.target.value) > 0) next.add(member.id);
                          else next.delete(member.id);
                          return next;
                        });
                      }}
                      className="w-24 text-right text-sm"
                      placeholder="0.00"
                      onClick={(e) => e.stopPropagation()}
                    />
                  )}

                  {splitMethod === 'percentage' && (
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="1"
                        min="0"
                        max="100"
                        value={percentages[member.id] || ''}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value) || 0;
                          setPercentages((prev) => ({ ...prev, [member.id]: val }));
                          setSelectedMembers((prev) => {
                            const next = new Set(prev);
                            if (val > 0) next.add(member.id);
                            else next.delete(member.id);
                            return next;
                          });
                        }}
                        className="w-16 text-right text-sm"
                        placeholder="0"
                        onClick={(e) => e.stopPropagation()}
                      />
                      <span className="text-slate-500 text-xs">%</span>
                      <span className="text-primary-400 text-xs ml-1">
                        {currencySymbol}{(splits[member.id] || 0).toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Split total indicator */}
          {amount && (
            <div className="flex justify-between text-sm pt-2 border-t border-slate-700/50">
              <span className="text-slate-400">Split total</span>
              <span
                className={
                  Math.abs(
                    Object.values(splits).reduce((s, v) => s + v, 0) - (parseFloat(amount) || 0)
                  ) < 0.01
                    ? 'text-emerald-400'
                    : 'text-red-400'
                }
              >
                {currencySymbol}
                {Object.values(splits)
                  .reduce((s, v) => s + v, 0)
                  .toFixed(2)}{' '}
                / {currencySymbol}{parseFloat(amount || '0').toFixed(2)}
              </span>
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">
            Cancel
          </button>
          <button type="submit" className="btn-primary flex-1" disabled={loading}>
            {loading ? 'Adding...' : isOnline() ? 'Add Expense' : 'Save Offline'}
          </button>
        </div>
      </form>
    </div>
  );
}
