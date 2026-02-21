# Shareit - Multi-User Group Expense Tracker

A full-stack expense splitting application (Web + Mobile PWA) with offline-first support, Splitwise-style expense splitting, and multi-currency conversion (USD ↔ INR).

## Features (MVP)

- **Authentication** — Register, login, JWT-based sessions
- **Group Management** — Create groups, add/remove members, role-based permissions (Owner, Admin, Member, Viewer)
- **Expense Tracking** — Log expenses in under 10 seconds with category tags
- **Split Expenses** — Equal, exact-amount, or percentage-based splitting
- **Multi-Currency** — USD (default) & INR support with automatic FX conversion
- **Offline-First** — Works offline via IndexedDB; syncs when back online
- **Monthly Summaries** — Per-category and per-member breakdowns
- **CSV Export** — Download expense data as CSV
- **PWA Support** — Installable on mobile devices as a native-like app

## Tech Stack

| Layer      | Technology                          |
| ---------- | ----------------------------------- |
| Frontend   | React 18, TypeScript, Tailwind CSS  |
| Build      | Vite + PWA Plugin                   |
| Backend    | Node.js, Express                    |
| Database   | SQLite (via better-sqlite3)         |
| Auth       | JWT (jsonwebtoken + bcryptjs)       |
| Offline    | IndexedDB (via idb library)         |

## Prerequisites

- **Node.js** v18 or later — [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)

## Getting Started

### Quick Start (Windows with PowerShell)

**Easiest method** — Run the automated setup script:

```powershell
cd C:\Users\RBACH19\Vibecoding\shareit
.\setup-and-run.ps1
```

This script will:
- Check if Node.js is installed
- Find and add Node.js to PATH if needed
- Install all dependencies
- Guide you through starting the servers

**Or start servers directly** (after setup):

```powershell
# Terminal 1 - Backend
.\start-backend.ps1

# Terminal 2 - Frontend
.\start-frontend.ps1
```

### Manual Setup

#### 1. Install Node.js

Download and install Node.js from [https://nodejs.org/](https://nodejs.org/) (LTS version recommended).

After installing, verify in a new terminal:
```bash
node --version   # should show v18+
npm --version    # should show 9+
```

#### 2. Install Dependencies

```bash
cd shareit

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
cd ..
```

#### 3. Start the Application

**Run them separately (recommended):**
```bash
# Terminal 1 — Backend (http://localhost:3001)
cd backend
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm run dev
```

### 4. Open the App

Navigate to **http://localhost:5173** in your browser.

1. **Register** a new account
2. **Create a group** (e.g., "Trip to Goa")
3. **Add members** by their email addresses
4. **Add expenses** and choose how to split them
5. View **balances** to see who owes whom
6. **Export** expense data as CSV

## Project Structure

```
shareit/
├── backend/
│   ├── src/
│   │   ├── index.js          # Express entry point
│   │   ├── database.js       # SQLite setup & schema
│   │   ├── middleware/
│   │   │   └── auth.js       # JWT authentication
│   │   └── routes/
│   │       ├── auth.js       # Register, login, profile
│   │       ├── groups.js     # Groups CRUD, members, balances
│   │       └── expenses.js   # Expenses CRUD, splits, sync, export
│   ├── data/                  # SQLite database (auto-created)
│   ├── .env                   # Environment config
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── main.tsx           # React entry
│   │   ├── App.tsx            # Router setup
│   │   ├── api.ts             # API client
│   │   ├── types.ts           # TypeScript types
│   │   ├── AuthContext.tsx     # Auth state management
│   │   ├── offlineStore.ts    # IndexedDB offline support
│   │   ├── components/
│   │   │   └── Layout.tsx     # App shell with navigation
│   │   └── pages/
│   │       ├── LoginPage.tsx
│   │       ├── RegisterPage.tsx
│   │       ├── DashboardPage.tsx
│   │       ├── GroupsPage.tsx
│   │       ├── CreateGroupPage.tsx
│   │       ├── GroupDetailPage.tsx
│   │       ├── AddExpensePage.tsx
│   │       └── ProfilePage.tsx
│   ├── public/
│   │   └── favicon.svg
│   ├── index.html
│   ├── vite.config.ts         # Vite + PWA config
│   ├── tailwind.config.js
│   └── package.json
├── package.json               # Workspace root
└── README.md
```

## API Endpoints

### Auth
| Method | Endpoint          | Description      |
| ------ | ----------------- | ---------------- |
| POST   | /api/auth/register | Register user    |
| POST   | /api/auth/login    | Login            |
| GET    | /api/auth/me       | Get profile      |
| PUT    | /api/auth/me       | Update profile   |
| GET    | /api/auth/search   | Search users     |

### Groups
| Method | Endpoint                        | Description          |
| ------ | ------------------------------- | -------------------- |
| GET    | /api/groups                     | List my groups       |
| POST   | /api/groups                     | Create group         |
| GET    | /api/groups/:id                 | Get group details    |
| PUT    | /api/groups/:id                 | Update group         |
| DELETE | /api/groups/:id                 | Delete group         |
| POST   | /api/groups/:id/members         | Add member           |
| PUT    | /api/groups/:id/members/:userId | Change member role   |
| DELETE | /api/groups/:id/members/:userId | Remove member        |
| GET    | /api/groups/:id/balances        | Get balances & debts |

### Expenses
| Method | Endpoint                      | Description          |
| ------ | ----------------------------- | -------------------- |
| GET    | /api/expenses/group/:groupId  | List group expenses  |
| POST   | /api/expenses                 | Create expense       |
| PUT    | /api/expenses/:id             | Update expense       |
| DELETE | /api/expenses/:id             | Delete expense       |
| GET    | /api/expenses/summary/:groupId| Monthly summary      |
| GET    | /api/expenses/export/:groupId | Export CSV           |
| POST   | /api/expenses/sync            | Sync offline data    |

## Roles & Permissions

| Role    | Add Expenses | Edit Own | Edit All | Manage Members | Delete Group |
| ------- | ------------ | -------- | -------- | -------------- | ------------ |
| Owner   | ✅           | ✅       | ✅       | ✅             | ✅           |
| Admin   | ✅           | ✅       | ✅       | ✅             | ❌           |
| Member  | ✅           | ✅       | ❌       | ❌             | ❌           |
| Viewer  | ❌           | ❌       | ❌       | ❌             | ❌           |

## Mobile Experience

The app is built as a **Progressive Web App (PWA)**. On mobile browsers:

1. Open the app URL
2. Tap "Add to Home Screen" (or the browser install prompt)
3. The app runs fullscreen like a native app
4. Works offline — expenses are queued and synced when reconnected

## Environment Variables

Create `backend/.env`:
```
PORT=3001
JWT_SECRET=your-secret-key-here
DB_PATH=./data/shareit.db
```

## Troubleshooting

### Node.js not recognized

If you get "node is not recognized":
1. Download Node.js from https://nodejs.org/ (LTS version)
2. Run the installer
3. **Close and reopen** PowerShell/Terminal
4. Run `node --version` to verify
5. If still not found, run `.\setup-and-run.ps1` which will find and configure it

### npm install fails

- Make sure you're running as Administrator if you get permission errors
- Try deleting `node_modules` and `package-lock.json`, then run `npm install` again
- Check your internet connection (npm needs to download packages)

### Port already in use

If you get `EADDRINUSE` error:
- Backend (3001): Another process is using port 3001
- Frontend (5173): Another app is using port 5173
- Kill the process or change the port in the config files

### SQLite errors on Windows

If you get better-sqlite3 compilation errors:
```powershell
npm install --global windows-build-tools
cd backend
npm rebuild better-sqlite3
```

## License

MIT
