import { openDB, IDBPDatabase } from 'idb';

const DB_NAME = 'shareit-offline';
const DB_VERSION = 1;

interface OfflineExpense {
  id: string;
  group_id: string;
  description: string;
  amount: number;
  currency: string;
  category: string;
  paid_by: string;
  splits: { user_id: string; amount: number }[];
  created_at: string;
  synced: boolean;
}

let dbInstance: IDBPDatabase | null = null;

async function getDB() {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Offline expenses queue
      if (!db.objectStoreNames.contains('pending_expenses')) {
        const store = db.createObjectStore('pending_expenses', { keyPath: 'id' });
        store.createIndex('group_id', 'group_id');
        store.createIndex('synced', 'synced');
      }

      // Cached data
      if (!db.objectStoreNames.contains('cached_groups')) {
        db.createObjectStore('cached_groups', { keyPath: 'id' });
      }

      if (!db.objectStoreNames.contains('cached_expenses')) {
        const store = db.createObjectStore('cached_expenses', { keyPath: 'id' });
        store.createIndex('group_id', 'group_id');
      }
    },
  });

  return dbInstance;
}

export const offlineDB = {
  // Pending expenses (offline queue)
  async addPendingExpense(expense: OfflineExpense) {
    const db = await getDB();
    await db.put('pending_expenses', expense);
  },

  async getPendingExpenses(): Promise<OfflineExpense[]> {
    const db = await getDB();
    return db.getAllFromIndex('pending_expenses', 'synced', 0);
  },

  async markExpenseSynced(id: string) {
    const db = await getDB();
    const expense = await db.get('pending_expenses', id);
    if (expense) {
      expense.synced = true;
      await db.put('pending_expenses', expense);
    }
  },

  async clearSyncedExpenses() {
    const db = await getDB();
    const tx = db.transaction('pending_expenses', 'readwrite');
    const index = tx.store.index('synced');
    let cursor = await index.openCursor(1);
    while (cursor) {
      await cursor.delete();
      cursor = await cursor.continue();
    }
  },

  // Cached groups
  async cacheGroups(groups: any[]) {
    const db = await getDB();
    const tx = db.transaction('cached_groups', 'readwrite');
    for (const group of groups) {
      await tx.store.put(group);
    }
    await tx.done;
  },

  async getCachedGroups(): Promise<any[]> {
    const db = await getDB();
    return db.getAll('cached_groups');
  },

  // Cached expenses
  async cacheExpenses(expenses: any[]) {
    const db = await getDB();
    const tx = db.transaction('cached_expenses', 'readwrite');
    for (const exp of expenses) {
      await tx.store.put(exp);
    }
    await tx.done;
  },

  async getCachedExpenses(groupId: string): Promise<any[]> {
    const db = await getDB();
    return db.getAllFromIndex('cached_expenses', 'group_id', groupId);
  },
};

// Sync manager
export async function syncPendingExpenses(): Promise<{ synced: number; failed: number }> {
  const pending = await offlineDB.getPendingExpenses();
  if (pending.length === 0) return { synced: 0, failed: 0 };

  try {
    const { api } = await import('./api');
    const result = await api.expenses.sync(pending) as any;

    let synced = 0;
    let failed = 0;
    for (const r of result.results) {
      if (r.status === 'synced' || r.status === 'already_exists') {
        await offlineDB.markExpenseSynced(r.id);
        synced++;
      } else {
        failed++;
      }
    }

    await offlineDB.clearSyncedExpenses();
    return { synced, failed };
  } catch {
    return { synced: 0, failed: pending.length };
  }
}

// Online/offline detection
export function isOnline(): boolean {
  return navigator.onLine;
}

export function onConnectionChange(callback: (online: boolean) => void) {
  window.addEventListener('online', () => callback(true));
  window.addEventListener('offline', () => callback(false));
}
