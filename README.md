# Trader Web: a website for the Indian Day Trader tools

A dark, trading-style website for the tools in the sibling folder
`../indian-day-trader-skill`. Every command is a button, and the output shows
on the page just like in the terminal. All the results are shown as tables
and cards.

**Nothing is ever bought or sold by this website.** It runs the same tools
you run in the terminal, and those tools never place orders.

```
Documents/indian-day-trader-skill/
├── indian-day-trader-skill/    ← the trading tools (unchanged)
└── trader-web/                 ← this website
    ├── start.bat               ← double-click to start everything
    ├── backend/
    │   ├── commands.py         ← the list of buttons and the command each runs
    │   └── server.py           ← the Python bridge (built-in Python only)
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

### First time only: install the website's packages
```
cd trader-web\frontend
npm install
```

### Every day: the easy way
Double-click **`start.bat`**. It opens the Python server in its own window,
starts the website, and opens it in your browser at **http://localhost:5173**.

### Every day: by hand (two terminals)

| Terminal 1: the Python server | Terminal 2: the website |
|---|---|
| `cd trader-web` | `cd trader-web\frontend` |
| `python backend\server.py` | `npm run dev` |

Then open **http://localhost:5173**.

### One terminal only (finished build)
```
cd trader-web\frontend
npm run build
cd ..
python backend\server.py
```
Then open **http://127.0.0.1:8000**. The Python server shows the built website
too. Run `npm run build` again after you change the React code.

## Settings

| Setting | How | Default |
|---|---|---|
| Where the tools are | environment variable `TRADER_ROOT` | `../indian-day-trader-skill` |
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
| Top bar says **Server offline** | Start `python backend\server.py` (or `start.bat`) |
| Server says *Cannot find the trading tools* | Keep `trader-web` next to `indian-day-trader-skill`, or set `TRADER_ROOT` |
| `fromisoformat` errors in the output | The old Python 3.6 ran it. `python --version` must say 3.8+ |
| `Address already in use` | The server is already running in another window |
| A button stays *Running* for minutes | Normal for "Scan for setups" (~500 stocks). It stops by itself after 10 minutes at most |
| Results show amber "old" chips | Those steps were not run today. Run them again |

*Practice software that reads public data and does arithmetic. Not financial advice.*
