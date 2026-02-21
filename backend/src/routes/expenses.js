const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get FX rate
function getFxRate(from, to) {
  if (from === to) return 1;
  const rate = db.prepare(
    'SELECT rate FROM fx_rates WHERE from_currency = ? AND to_currency = ? ORDER BY fetched_at DESC LIMIT 1'
  ).get(from, to);
  return rate ? rate.rate : (from === 'USD' ? 83.0 : 0.012);
}

// Get all expenses for a group
router.get('/group/:groupId', authenticateToken, (req, res) => {
  const membership = db.prepare(
    'SELECT role FROM group_members WHERE group_id = ? AND user_id = ?'
  ).get(req.params.groupId, req.user.id);

  if (!membership) {
    return res.status(403).json({ error: 'Not a member of this group' });
  }

  const { month, year, category } = req.query;
  let query = `
    SELECT e.*, u.name as paid_by_name, u.email as paid_by_email
    FROM expenses e
    JOIN users u ON e.paid_by = u.id
    WHERE e.group_id = ?
  `;
  const params = [req.params.groupId];

  if (month && year) {
    query += ` AND strftime('%m', e.created_at) = ? AND strftime('%Y', e.created_at) = ?`;
    params.push(String(month).padStart(2, '0'), String(year));
  }

  if (category) {
    query += ` AND e.category = ?`;
    params.push(category);
  }

  query += ' ORDER BY e.created_at DESC';

  const expenses = db.prepare(query).all(...params);

  // Attach splits to each expense
  const getSplits = db.prepare(`
    SELECT es.*, u.name as user_name, u.email as user_email
    FROM expense_splits es
    JOIN users u ON es.user_id = u.id
    WHERE es.expense_id = ?
  `);

  const result = expenses.map(expense => ({
    ...expense,
    splits: getSplits.all(expense.id)
  }));

  res.json(result);
});

// Create expense
router.post('/', authenticateToken, (req, res) => {
  const { group_id, description, amount, currency, category, paid_by, splits } = req.body;

  if (!group_id || !description || !amount || !splits || splits.length === 0) {
    return res.status(400).json({ error: 'group_id, description, amount, and splits are required' });
  }

  // Check membership
  const membership = db.prepare(
    'SELECT role FROM group_members WHERE group_id = ? AND user_id = ?'
  ).get(group_id, req.user.id);

  if (!membership || membership.role === 'viewer') {
    return res.status(403).json({ error: 'Viewers cannot add expenses' });
  }

  const expenseCurrency = currency || 'USD';
  const paidBy = paid_by || req.user.id;

  // Calculate FX conversions
  let amountUsd, amountInr, fxRate;
  if (expenseCurrency === 'USD') {
    fxRate = getFxRate('USD', 'INR');
    amountUsd = amount;
    amountInr = Math.round(amount * fxRate * 100) / 100;
  } else {
    fxRate = getFxRate('INR', 'USD');
    amountInr = amount;
    amountUsd = Math.round(amount * fxRate * 100) / 100;
  }

  const expenseId = uuidv4();

  // Validate splits sum
  const splitTotal = splits.reduce((sum, s) => sum + (s.amount || 0), 0);
  if (Math.abs(splitTotal - amount) > 0.01) {
    return res.status(400).json({
      error: `Split amounts (${splitTotal}) must equal expense amount (${amount})`
    });
  }

  const transaction = db.transaction(() => {
    db.prepare(`
      INSERT INTO expenses (id, group_id, description, amount, currency, amount_usd, amount_inr, fx_rate, category, paid_by, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(expenseId, group_id, description, amount, expenseCurrency, amountUsd, amountInr, fxRate, category || 'general', paidBy, req.user.id);

    for (const split of splits) {
      db.prepare(`
        INSERT INTO expense_splits (id, expense_id, user_id, amount, percentage)
        VALUES (?, ?, ?, ?, ?)
      `).run(uuidv4(), expenseId, split.user_id, split.amount, split.percentage || null);
    }

    db.prepare('UPDATE groups SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(group_id);
  });

  transaction();

  const expense = db.prepare('SELECT * FROM expenses WHERE id = ?').get(expenseId);
  const expenseSplits = db.prepare(`
    SELECT es.*, u.name as user_name FROM expense_splits es
    JOIN users u ON es.user_id = u.id WHERE es.expense_id = ?
  `).all(expenseId);

  res.status(201).json({ ...expense, splits: expenseSplits });
});

// Update expense
router.put('/:id', authenticateToken, (req, res) => {
  const expense = db.prepare('SELECT * FROM expenses WHERE id = ?').get(req.params.id);
  if (!expense) {
    return res.status(404).json({ error: 'Expense not found' });
  }

  const membership = db.prepare(
    'SELECT role FROM group_members WHERE group_id = ? AND user_id = ?'
  ).get(expense.group_id, req.user.id);

  if (!membership || membership.role === 'viewer') {
    return res.status(403).json({ error: 'Cannot edit this expense' });
  }

  // Members can only edit their own expenses
  if (membership.role === 'member' && expense.created_by !== req.user.id) {
    return res.status(403).json({ error: 'Members can only edit their own expenses' });
  }

  const { description, amount, currency, category, paid_by, splits } = req.body;

  const transaction = db.transaction(() => {
    const updates = [];
    const values = [];

    if (description) { updates.push('description = ?'); values.push(description); }
    if (category) { updates.push('category = ?'); values.push(category); }
    if (paid_by) { updates.push('paid_by = ?'); values.push(paid_by); }

    if (amount !== undefined) {
      const expCurrency = currency || expense.currency;
      let amountUsd, amountInr, fxRate;
      if (expCurrency === 'USD') {
        fxRate = getFxRate('USD', 'INR');
        amountUsd = amount;
        amountInr = Math.round(amount * fxRate * 100) / 100;
      } else {
        fxRate = getFxRate('INR', 'USD');
        amountInr = amount;
        amountUsd = Math.round(amount * fxRate * 100) / 100;
      }
      updates.push('amount = ?, currency = ?, amount_usd = ?, amount_inr = ?, fx_rate = ?');
      values.push(amount, expCurrency, amountUsd, amountInr, fxRate);
    }

    if (updates.length > 0) {
      values.push(req.params.id);
      db.prepare(`UPDATE expenses SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(...values);
    }

    if (splits && splits.length > 0) {
      db.prepare('DELETE FROM expense_splits WHERE expense_id = ?').run(req.params.id);
      for (const split of splits) {
        db.prepare('INSERT INTO expense_splits (id, expense_id, user_id, amount, percentage) VALUES (?, ?, ?, ?, ?)')
          .run(uuidv4(), req.params.id, split.user_id, split.amount, split.percentage || null);
      }
    }
  });

  transaction();

  const updated = db.prepare('SELECT * FROM expenses WHERE id = ?').get(req.params.id);
  const expenseSplits = db.prepare(`
    SELECT es.*, u.name as user_name FROM expense_splits es
    JOIN users u ON es.user_id = u.id WHERE es.expense_id = ?
  `).all(req.params.id);

  res.json({ ...updated, splits: expenseSplits });
});

// Delete expense
router.delete('/:id', authenticateToken, (req, res) => {
  const expense = db.prepare('SELECT * FROM expenses WHERE id = ?').get(req.params.id);
  if (!expense) {
    return res.status(404).json({ error: 'Expense not found' });
  }

  const membership = db.prepare(
    'SELECT role FROM group_members WHERE group_id = ? AND user_id = ?'
  ).get(expense.group_id, req.user.id);

  if (!membership || membership.role === 'viewer') {
    return res.status(403).json({ error: 'Cannot delete this expense' });
  }

  if (membership.role === 'member' && expense.created_by !== req.user.id) {
    return res.status(403).json({ error: 'Members can only delete their own expenses' });
  }

  db.prepare('DELETE FROM expenses WHERE id = ?').run(req.params.id);
  res.json({ message: 'Expense deleted' });
});

// Get monthly summary
router.get('/summary/:groupId', authenticateToken, (req, res) => {
  const membership = db.prepare(
    'SELECT role FROM group_members WHERE group_id = ? AND user_id = ?'
  ).get(req.params.groupId, req.user.id);

  if (!membership) {
    return res.status(403).json({ error: 'Not a member of this group' });
  }

  const summaries = db.prepare(`
    SELECT 
      strftime('%Y-%m', created_at) as month,
      COUNT(*) as expense_count,
      SUM(amount) as total_amount,
      SUM(amount_usd) as total_usd,
      SUM(amount_inr) as total_inr,
      currency,
      category,
      AVG(amount) as avg_amount
    FROM expenses
    WHERE group_id = ?
    GROUP BY strftime('%Y-%m', created_at), category
    ORDER BY month DESC
  `).all(req.params.groupId);

  // Also get per-user summary
  const userSummaries = db.prepare(`
    SELECT 
      strftime('%Y-%m', e.created_at) as month,
      u.name,
      u.id as user_id,
      SUM(e.amount) as total_paid,
      (SELECT COALESCE(SUM(es.amount), 0) FROM expense_splits es 
       JOIN expenses e2 ON es.expense_id = e2.id 
       WHERE e2.group_id = ? AND es.user_id = u.id 
       AND strftime('%Y-%m', e2.created_at) = strftime('%Y-%m', e.created_at)) as total_owed
    FROM expenses e
    JOIN users u ON e.paid_by = u.id
    WHERE e.group_id = ?
    GROUP BY strftime('%Y-%m', e.created_at), u.id
    ORDER BY month DESC
  `).all(req.params.groupId, req.params.groupId);

  res.json({ category_summaries: summaries, user_summaries: userSummaries });
});

// Export expenses as CSV
router.get('/export/:groupId', authenticateToken, (req, res) => {
  const membership = db.prepare(
    'SELECT role FROM group_members WHERE group_id = ? AND user_id = ?'
  ).get(req.params.groupId, req.user.id);

  if (!membership) {
    return res.status(403).json({ error: 'Not a member of this group' });
  }

  const group = db.prepare('SELECT name FROM groups WHERE id = ?').get(req.params.groupId);

  const expenses = db.prepare(`
    SELECT e.description, e.amount, e.currency, e.amount_usd, e.amount_inr, 
           e.category, e.created_at, u.name as paid_by
    FROM expenses e
    JOIN users u ON e.paid_by = u.id
    WHERE e.group_id = ?
    ORDER BY e.created_at DESC
  `).all(req.params.groupId);

  // Build CSV
  const headers = ['Date', 'Description', 'Amount', 'Currency', 'Amount (USD)', 'Amount (INR)', 'Category', 'Paid By'];
  const rows = expenses.map(e => [
    e.created_at,
    `"${e.description}"`,
    e.amount,
    e.currency,
    e.amount_usd,
    e.amount_inr,
    e.category,
    `"${e.paid_by}"`
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${group.name}_expenses.csv"`);
  res.send(csv);
});

// Sync endpoint for offline expenses
router.post('/sync', authenticateToken, (req, res) => {
  const { expenses: offlineExpenses } = req.body;

  if (!offlineExpenses || !Array.isArray(offlineExpenses)) {
    return res.status(400).json({ error: 'expenses array is required' });
  }

  const results = [];

  const transaction = db.transaction(() => {
    for (const exp of offlineExpenses) {
      try {
        const existing = db.prepare('SELECT id FROM expenses WHERE id = ?').get(exp.id);
        if (existing) {
          results.push({ id: exp.id, status: 'already_exists' });
          continue;
        }

        const expCurrency = exp.currency || 'USD';
        let amountUsd, amountInr, fxRate;
        if (expCurrency === 'USD') {
          fxRate = getFxRate('USD', 'INR');
          amountUsd = exp.amount;
          amountInr = Math.round(exp.amount * fxRate * 100) / 100;
        } else {
          fxRate = getFxRate('INR', 'USD');
          amountInr = exp.amount;
          amountUsd = Math.round(exp.amount * fxRate * 100) / 100;
        }

        db.prepare(`
          INSERT INTO expenses (id, group_id, description, amount, currency, amount_usd, amount_inr, fx_rate, category, paid_by, created_by, synced)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
        `).run(exp.id, exp.group_id, exp.description, exp.amount, expCurrency, amountUsd, amountInr, fxRate, exp.category || 'general', exp.paid_by, req.user.id);

        if (exp.splits) {
          for (const split of exp.splits) {
            db.prepare('INSERT INTO expense_splits (id, expense_id, user_id, amount, percentage) VALUES (?, ?, ?, ?, ?)')
              .run(uuidv4(), exp.id, split.user_id, split.amount, split.percentage || null);
          }
        }

        results.push({ id: exp.id, status: 'synced' });
      } catch (err) {
        results.push({ id: exp.id, status: 'error', message: err.message });
      }
    }
  });

  transaction();
  res.json({ results });
});

module.exports = router;
