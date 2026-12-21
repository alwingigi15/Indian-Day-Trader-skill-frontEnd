# Trader Web: a website for the Indian Day Trader tools

A dark, trading-style website for the tools in the sibling folder
`../indian-day-trader-skill`. Every command is a button, and the output shows
on the page just like in the terminal. All the results are shown as tables
and cards.

**Nothing is ever bought or sold by this website.** It runs the same tools
you run in the terminal, and those tools never place orders.

```
Documents/indian-day-trader-skill/
├── indian-day-trader-skill/    ← the trading tools
│   └── backend/                ← the Python server (lives with the tools it runs)
│       ├── .env                ← PostgreSQL details for the logins (git-ignored, never commit it)
│       ├── auth.py             ← register / log in / log out, stored in PostgreSQL
│       ├── requirements.txt    ← psycopg (the PostgreSQL driver)
│       ├── commands.py         ← the list of buttons and the command each runs
│       └── server.py           ← the Python bridge
└── trader-web/                 ← this website
    ├── start.bat               ← double-click to start everything
    └── frontend/               ← the React website (Vite + React 19)
        ├── index.html
        ├── vite.config.js      ← sends /api/... to the Python server
        └── src/
            ├── main.jsx        ← starts the app
            ├── App.jsx         ← top bar, menu, the three screens
            ├── RunContext.jsx  ← shared state: runs, output, market status, auto-check
            ├── api.js          ← talks to the Python server
            ├── format.js       ← ₹, %, R and India-time helpers
            ├── styles.css      ← the black / green / red theme
            ├── hooks/          ← useFiles (saved results), useClock (IST clock)
            ├── components/     ← StepCard, Terminal, PriceLadder, OddsBar, DayProgress, ui
            └── pages/          ← Dashboard, Steps, Results, NotFound
```

## Accounts (log in / register)

The website opens on a **Log in** page. Everything else (and every `/api/...`
call except the four below) needs a login.

| Screen | Fields |
|---|---|
| **Register** | Name, Date of birth (the **Age** box fills itself in), Email, Password. Under 18 cannot register: the button locks on the page, the server refuses with 403, and the database has a check that blocks it too |
| **Log in** | Email and password. 5 wrong passwords for one email = wait 15 minutes |

| API | What it does |
|---|---|
| `POST /api/auth/register` | `{name, dob: "YYYY-MM-DD", email, password}` → creates the account and logs in |
| `POST /api/auth/login` | `{email, password}` → logs in |
| `POST /api/auth/logout` | ends the session |
| `GET /api/auth/me` | the logged-in user (with age), or 401 |

Stored in the PostgreSQL database from `backend/.env` (`DB_HOST`, `DB_PORT`,
`DB_USER`, `DB_PASSWORD`, `DB_NAME`, `SSL_MODE`). The server creates the tables
on first start:

- `users`: id, name, dob, email (unique, any case), password_hash, created_at, last_login_at.
  Age is not stored (it would go stale); it is worked out from `dob`.
- `sessions`: a SHA-256 of each login token, the user, and when it expires (7 days).

Passwords are stored only as a salted **scrypt** hash. The browser keeps the
login in an `HttpOnly`, `SameSite=Strict` cookie.

## The three screens

| Screen | What it shows |
|---|---|
| **Dashboard** | NSE open/closed with a live IST clock, today's progress (7 steps), key tiles (watchlist, entry, odds, safety, order, alarms), the current trade on a price ladder with open P&L, your rules, the alarms (with a 2-minute auto-check switch) and the top of the watchlist |
| **Run steps** | 15 buttons in trading-day order, a **one-click "plan the trade"** button (exit plan → odds → shares → safety → order slip → alarms, stops at the first problem), the terminal output with green/red highlights, and a run log |
| **Results** | One tab per step: a sortable, searchable watchlist; the entry; the exit plan on a price ladder; the odds with every past trade; the order ticket; PASS/BLOCK with reasons; alarms and latest prices |

Buttons are **locked until the step before them is done** (for example, "Plan
the exit" needs `trader/entry.json`). Every result shows a date chip: green =
today, amber = an old result from another day.

## Run it

You need **Python 3.8+** (you have 3.15) and **Node.js 20+** (you have 20.16).

### First time only: install the packages
```
cd indian-day-trader-skill
python -m pip install -r backend\requirements.txt
cd ..\trader-web\frontend
npm install
```
PostgreSQL must be running with the details in `backend/.env`.

### Every day: the easy way
Double-click **`start.bat`**. It opens the Python server in its own window,
starts the website, and opens it in your browser at **http://localhost:5173**.

### Every day: by hand (two terminals)

| Terminal 1: the Python server | Terminal 2: the website |
|---|---|
| `cd indian-day-trader-skill` | `cd trader-web\frontend` |
| `python backend\server.py` | `npm run dev` |

Then open **http://localhost:5173**.

### One terminal only (finished build)
```
cd trader-web\frontend
npm run build
cd ..\..\indian-day-trader-skill
python backend\server.py
```
Then open **http://127.0.0.1:8000**. The Python server shows the built website
too. Run `npm run build` again after you change the React code.

## Settings

| Setting | How | Default |
|---|---|---|
| Where the tools are | environment variable `TRADER_ROOT` | the folder that holds `backend/` |
| Where the website is | environment variable `TRADER_WEB` | `../trader-web` next to the tools folder |
| Server port | environment variable `TRADER_PORT` | `8000` (if you change it, change `vite.config.js` too) |
| Your trading rules | `trader/config.json` in the tools folder | budget, max loss, `paper: true` |

## Adding a new button

Add one entry to `STEPS` in `backend/commands.py`: `id`, `group`, `title`,
`explain`, `script`, `args`, `inputs`, `needs`, `creates` and `codes` (what
each exit code means). Restart the server and the button appears on the
**Run steps** screen. Nothing to change in React.

## Safety

1. The server only listens on `127.0.0.1` (this computer). Never change it to `0.0.0.0`.
2. Only the commands in `commands.py` can run. There is no "run anything" box.
3. Commands are passed as a list (no shell), and the stock symbol is checked
   against a strict pattern, so nothing extra can be sneaked in.
4. Only one step runs at a time, so two tools never write the same file.
5. There is no button that places or approves orders.

## When something goes wrong

| Problem | Fix |
|---|---|
| Top bar says **Server offline** | In `indian-day-trader-skill` run `python backend\server.py` (or use `start.bat`) |
| Server says *Cannot find the trading tools* | Keep `backend` inside `indian-day-trader-skill`, or set `TRADER_ROOT` |
| `start.bat` says *Cannot find ...\backend\server.py* | Keep `trader-web` and `indian-day-trader-skill` side by side |
| `fromisoformat` errors in the output | The old Python 3.6 ran it. `python --version` must say 3.8+ |
| Server says *Cannot use the database* | Start PostgreSQL and check `backend/.env` |
| Server says *The PostgreSQL driver is missing* | In `indian-day-trader-skill` run `python -m pip install -r backend\requirements.txt` |
| `Address already in use` | The server is already running in another window |
| A button stays *Running* for minutes | Normal for "Scan for setups" (~500 stocks). It stops by itself after 10 minutes at most |
| Results show amber "old" chips | Those steps were not run today. Run them again |

*Practice software that reads public data and does arithmetic. Not financial advice.*
