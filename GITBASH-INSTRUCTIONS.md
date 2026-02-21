# Running Shareit in Git Bash

## Quick Start

1. **Open Git Bash** (not PowerShell)
   - Right-click in the shareit folder
   - Select "Git Bash Here"
   - Or open Git Bash and navigate to the shareit folder

2. **Run the setup script:**
   ```bash
   ./setup-and-run.sh
   ```

3. **In a second Git Bash window, start the frontend:**
   ```bash
   ./start-frontend.sh
   ```

## Alternative: Run each part separately

### Terminal 1 - Backend:
```bash
cd backend
npm install
npm run dev
```

### Terminal 2 - Frontend:
```bash
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

## Troubleshooting

If you get "permission denied" errors, make the scripts executable:
```bash
chmod +x setup-and-run.sh start-backend.sh start-frontend.sh
```

If Node.js is not found, install it from https://nodejs.org/
