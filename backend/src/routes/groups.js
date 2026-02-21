const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all groups for the current user
router.get('/', authenticateToken, (req, res) => {
  const groups = db.prepare(`
    SELECT g.*, gm.role, 
           (SELECT COUNT(*) FROM group_members WHERE group_id = g.id) as member_count,
           (SELECT COALESCE(SUM(amount), 0) FROM expenses WHERE group_id = g.id) as total_expenses
    FROM groups g
    JOIN group_members gm ON g.id = gm.group_id
    WHERE gm.user_id = ?
    ORDER BY g.updated_at DESC
  `).all(req.user.id);

  res.json(groups);
});

// Create a new group
router.post('/', authenticateToken, (req, res) => {
  const { name, description, base_currency } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Group name is required' });
  }

  const groupId = uuidv4();
  const memberId = uuidv4();

  const insertGroup = db.prepare(
    'INSERT INTO groups (id, name, description, base_currency, created_by) VALUES (?, ?, ?, ?, ?)'
  );
  const insertMember = db.prepare(
    'INSERT INTO group_members (id, group_id, user_id, role) VALUES (?, ?, ?, ?)'
  );

  const transaction = db.transaction(() => {
    insertGroup.run(groupId, name, description || '', base_currency || 'USD', req.user.id);
    insertMember.run(memberId, groupId, req.user.id, 'owner');
  });

  transaction();

  const group = db.prepare('SELECT * FROM groups WHERE id = ?').get(groupId);
  res.status(201).json(group);
});

// Get a single group with members
router.get('/:id', authenticateToken, (req, res) => {
  const group = db.prepare('SELECT * FROM groups WHERE id = ?').get(req.params.id);
  if (!group) {
    return res.status(404).json({ error: 'Group not found' });
  }

  // Check membership
  const membership = db.prepare(
    'SELECT role FROM group_members WHERE group_id = ? AND user_id = ?'
  ).get(req.params.id, req.user.id);

  if (!membership) {
    return res.status(403).json({ error: 'Not a member of this group' });
  }

  const members = db.prepare(`
    SELECT u.id, u.name, u.email, gm.role, gm.joined_at
    FROM group_members gm
    JOIN users u ON gm.user_id = u.id
    WHERE gm.group_id = ?
    ORDER BY gm.joined_at
  `).all(req.params.id);

  res.json({ ...group, members, currentUserRole: membership.role });
});

// Update group
router.put('/:id', authenticateToken, (req, res) => {
  const membership = db.prepare(
    'SELECT role FROM group_members WHERE group_id = ? AND user_id = ?'
  ).get(req.params.id, req.user.id);

  if (!membership || !['owner', 'admin'].includes(membership.role)) {
    return res.status(403).json({ error: 'Only owners and admins can update the group' });
  }

  const { name, description, base_currency } = req.body;
  const updates = [];
  const values = [];

  if (name) { updates.push('name = ?'); values.push(name); }
  if (description !== undefined) { updates.push('description = ?'); values.push(description); }
  if (base_currency) { updates.push('base_currency = ?'); values.push(base_currency); }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'Nothing to update' });
  }

  values.push(req.params.id);
  db.prepare(`UPDATE groups SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(...values);

  const group = db.prepare('SELECT * FROM groups WHERE id = ?').get(req.params.id);
  res.json(group);
});

// Delete group
router.delete('/:id', authenticateToken, (req, res) => {
  const membership = db.prepare(
    'SELECT role FROM group_members WHERE group_id = ? AND user_id = ?'
  ).get(req.params.id, req.user.id);

  if (!membership || membership.role !== 'owner') {
    return res.status(403).json({ error: 'Only the owner can delete the group' });
  }

  db.prepare('DELETE FROM groups WHERE id = ?').run(req.params.id);
  res.json({ message: 'Group deleted' });
});

// Add member to group
router.post('/:id/members', authenticateToken, (req, res) => {
  const membership = db.prepare(
    'SELECT role FROM group_members WHERE group_id = ? AND user_id = ?'
  ).get(req.params.id, req.user.id);

  if (!membership || !['owner', 'admin'].includes(membership.role)) {
    return res.status(403).json({ error: 'Only owners and admins can add members' });
  }

  const { user_id, email, role } = req.body;

  let targetUserId = user_id;
  if (!targetUserId && email) {
    const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    targetUserId = user.id;
  }

  if (!targetUserId) {
    return res.status(400).json({ error: 'User ID or email is required' });
  }

  const existing = db.prepare(
    'SELECT id FROM group_members WHERE group_id = ? AND user_id = ?'
  ).get(req.params.id, targetUserId);

  if (existing) {
    return res.status(409).json({ error: 'User is already a member' });
  }

  const memberId = uuidv4();
  const memberRole = role || 'member';

  db.prepare('INSERT INTO group_members (id, group_id, user_id, role) VALUES (?, ?, ?, ?)')
    .run(memberId, req.params.id, targetUserId, memberRole);

  db.prepare('UPDATE groups SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(req.params.id);

  const member = db.prepare(`
    SELECT u.id, u.name, u.email, gm.role, gm.joined_at
    FROM group_members gm JOIN users u ON gm.user_id = u.id
    WHERE gm.id = ?
  `).get(memberId);

  res.status(201).json(member);
});

// Update member role
router.put('/:id/members/:userId', authenticateToken, (req, res) => {
  const membership = db.prepare(
    'SELECT role FROM group_members WHERE group_id = ? AND user_id = ?'
  ).get(req.params.id, req.user.id);

  if (!membership || membership.role !== 'owner') {
    return res.status(403).json({ error: 'Only the owner can change roles' });
  }

  const { role } = req.body;
  if (!['admin', 'member', 'viewer'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role' });
  }

  db.prepare('UPDATE group_members SET role = ? WHERE group_id = ? AND user_id = ?')
    .run(role, req.params.id, req.params.userId);

  res.json({ message: 'Role updated' });
});

// Remove member from group
router.delete('/:id/members/:userId', authenticateToken, (req, res) => {
  const membership = db.prepare(
    'SELECT role FROM group_members WHERE group_id = ? AND user_id = ?'
  ).get(req.params.id, req.user.id);

  if (!membership || !['owner', 'admin'].includes(membership.role)) {
    return res.status(403).json({ error: 'Only owners and admins can remove members' });
  }

  if (req.params.userId === req.user.id) {
    return res.status(400).json({ error: 'Cannot remove yourself' });
  }

  db.prepare('DELETE FROM group_members WHERE group_id = ? AND user_id = ?')
    .run(req.params.id, req.params.userId);

  res.json({ message: 'Member removed' });
});

// Get group balances
router.get('/:id/balances', authenticateToken, (req, res) => {
  const membership = db.prepare(
    'SELECT role FROM group_members WHERE group_id = ? AND user_id = ?'
  ).get(req.params.id, req.user.id);

  if (!membership) {
    return res.status(403).json({ error: 'Not a member of this group' });
  }

  // Get all members
  const members = db.prepare(`
    SELECT u.id, u.name, u.email
    FROM group_members gm JOIN users u ON gm.user_id = u.id
    WHERE gm.group_id = ?
  `).all(req.params.id);

  // Calculate balances: paid - owed
  const balances = members.map(member => {
    const paid = db.prepare(
      'SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE group_id = ? AND paid_by = ?'
    ).get(req.params.id, member.id);

    const owed = db.prepare(
      'SELECT COALESCE(SUM(es.amount), 0) as total FROM expense_splits es JOIN expenses e ON es.expense_id = e.id WHERE e.group_id = ? AND es.user_id = ?'
    ).get(req.params.id, member.id);

    return {
      user_id: member.id,
      name: member.name,
      email: member.email,
      total_paid: paid.total,
      total_owed: owed.total,
      balance: Math.round((paid.total - owed.total) * 100) / 100
    };
  });

  // Calculate simplified debts
  const debts = calculateSimplifiedDebts(balances);

  res.json({ balances, debts });
});

function calculateSimplifiedDebts(balances) {
  const debts = [];
  const debtors = balances.filter(b => b.balance < 0).map(b => ({ ...b, remaining: Math.abs(b.balance) }));
  const creditors = balances.filter(b => b.balance > 0).map(b => ({ ...b, remaining: b.balance }));

  debtors.sort((a, b) => b.remaining - a.remaining);
  creditors.sort((a, b) => b.remaining - a.remaining);

  for (const debtor of debtors) {
    for (const creditor of creditors) {
      if (debtor.remaining <= 0 || creditor.remaining <= 0) continue;
      const amount = Math.min(debtor.remaining, creditor.remaining);
      if (amount > 0.01) {
        debts.push({
          from: { id: debtor.user_id, name: debtor.name },
          to: { id: creditor.user_id, name: creditor.name },
          amount: Math.round(amount * 100) / 100
        });
        debtor.remaining -= amount;
        creditor.remaining -= amount;
      }
    }
  }

  return debts;
}

module.exports = router;
