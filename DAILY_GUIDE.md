# Daily Guide: How to Use the Trader Website Every Day

This guide explains **what to do on the website every trading day**, step by step,
in the right order and at the right time.

> **Practice software, not financial advice.** The website never buys or sells
> anything. It shows you an order slip, and **you** decide whether to type it into
> Zerodha. Your `config.json` has `"paper": true`. Practise for several weeks
> before you use real money. SEBI's studies show most intraday traders lose money.

---

## Contents

1. [How it works (1 minute)](#1-how-it-works-1-minute)
2. [Start the website](#2-start-the-website)
3. [The three screens](#3-the-three-screens)
4. [Your rules (config.json)](#4-your-rules-configjson)
5. [The trading day at a glance](#5-the-trading-day-at-a-glance)
6. [Every step, one by one](#6-every-step-one-by-one)
7. [The one-click "Plan the trade" button](#7-the-one-click-plan-the-trade-button)
8. [Take the trade or skip it?](#8-take-the-trade-or-skip-it)
9. [While the trade is open](#9-while-the-trade-is-open)
10. [After the market: end of day](#10-after-the-market-end-of-day)
11. [Monthly and yearly jobs](#11-monthly-and-yearly-jobs)
12. [Files the steps create](#12-files-the-steps-create)
13. [When something goes wrong](#13-when-something-goes-wrong)
14. [Daily checklist (print this)](#14-daily-checklist-print-this)

---

## 1. How it works (1 minute)

```
You click a button in the browser  (localhost:5173)
        ▼
indian-day-trader-skill\backend\server.py   (the bridge, always running)
        ▼
runs your real script in  indian-day-trader-skill\indian-day-trader-skill\
   e.g.  python trader-scanner/scan.py daily
        ▼
the script saves a file in  trader\   and prints its result
        ▼
the website shows the output and reads the saved file
```

- Your trading scripts **are** the backend. The website only clicks them for you.
- Each step **saves a file** that the **next step reads**. That is why the order matters.
- `entry.json` and `plan.json` hold **one stock at a time**. Work on one trade at a time.

---

## 2. Start the website

### Easy way (every day)
1. Open `Documents\indian-day-trader-skill\trader-web`.
2. Double-click **`start.bat`**.
3. Two windows open:
   - **"Trader API"**: the Python server. Keep it open all day.
   - The website window. Your browser opens **http://localhost:5173**.

### By hand (two PowerShell windows)

**Window 1: the server**
```powershell
cd C:\Users\edwin\Documents\indian-day-trader-skill\indian-day-trader-skill
python backend\server.py
```

**Window 2: the website** (note: inside `frontend`)
```powershell
cd C:\Users\edwin\Documents\indian-day-trader-skill\trader-web\frontend
npm run dev
```

Open **http://localhost:5173**.

> If you see `Could not read package.json`, you ran `npm run dev` in `trader-web`.
> Run it in `trader-web\frontend` instead.

### Stop the website
Press `Ctrl+C` in the website window and close the "Trader API" window.

### Keep the computer awake
During market hours, **don't let the PC sleep**. Set
*Settings → System → Power → Screen and sleep* to "Never" while plugged in.
A sleeping PC stops the alarm checks.

---

## 3. The three screens

### Dashboard
Your "at a glance" page.
- **NSE open / closed** with a live India (IST) clock.
- **Today's progress**: the 7 main steps, ticked when done today.
- **Tiles**: watchlist size, entry, odds, safety result, order, alarms.
- **Current trade** on a **price ladder** (stop, entry, live price, target) with open profit/loss.
- **Your rules** from `config.json`.
- **Alarms**, with a switch to **auto-check every 2 minutes**.
- The top of the **watchlist**.

### Run steps
- **15 buttons** in trading-day order, grouped:
  *Before the market → Find the entry → Plan the trade → Watch the trade → Extra research*.
- The **"Plan the trade" one-click button** (see section 7).
- A **terminal box** showing the script's output, with green and red highlights.
- A **run log** of everything you ran.

### Results
One tab per step, shown as tables and cards: watchlist (sortable and searchable),
entry, exit plan on a price ladder, odds with every past trade, order ticket,
PASS/BLOCK with reasons, alarms and latest prices.

### Two signs to understand

| Sign | Meaning |
|---|---|
| 🔒 **Locked button** | The file it needs doesn't exist yet. Run the step before it first. |
| 🟢 **Green date chip** | This result is from **today**. Good. |
| 🟠 **Amber date chip** | This result is from **an earlier day**. **Run that step again** before using it. |

> ⚠️ A button unlocks if the file exists, **even if it is old**. For example, an
> old `entry.json` from yesterday unlocks "Plan the exit". **Always check that the
> date chip is green** before you trust a result.

---

## 4. Your rules (config.json)

File: `indian-day-trader-skill\trader\config.json`. Your current values:

| Rule | Value | Meaning |
|---|---|---|
| `budget` | ₹25,000 | Your trading money |
| `max_loss_per_trade_inr` | ₹1,000 | Most you may lose on one trade |
| `max_daily_loss_inr` | ₹3,000 | Stop trading for the day after this much loss |
| `max_trades_per_day` | 3 | At most 3 trades a day |
| `max_order_inr` | ₹20,000 | Biggest single order |
| `min_reward_risk` | 2 | Target must be at least 2× the risk (2R) |
| `no_entries_before` | 09:30 | No buying before 9:30 |
| `no_entries_after` | 14:45 | No new trades after 14:45 |
| `flat_by` | 15:10 | Be out of every trade by 15:10 |
| `product` | MIS | Intraday (Zerodha auto-squares off around 15:15–15:25, with a fee) |
| `paper` | true | Practice mode |

Change these with any text editor (for example Notepad). Restarting isn't needed:
the next step you run reads the new values.

> **"R"** means **your risk per share** = entry price − stop price.
> A **2R target** means the target is twice as far above the entry as the stop is below it.

---

## 5. The trading day at a glance

All times are **IST**.

| Time | What to do | Buttons |
|---|---|---|
| **Once a month** | Rebuild the stock list | Build the stock list |
| **8:30 – 9:00** | Pre-market: start the site, check the market, scan, read the news | Is NSE open? → Scan for setups → Check the news |
| **9:15 – 9:30** | **Opening range forms. Do NOT trade.** Just watch. | (nothing) |
| **9:30 – 14:45** | Look for a breakout on the watchlist | Check the whole watchlist → Check one stock and save it |
| **When a stock TRIGGERS** | Plan, check the odds, size, safety, order slip, alarms | **Plan the trade (one click)**, or the 6 buttons one by one |
| **Decide** | Take it or skip it (section 8). If you take it, type the order into Zerodha yourself. | Show the order slip |
| **While in a trade** | Watch the stop, target and time | Check the alarms (or the 2-minute auto-check) |
| **14:45** | **No new entries after this** | |
| **15:10** | **Be out of every trade** | |
| **After 15:30** | Write your journal | (optional) Company results, Big deals today |

---

## 6. Every step, one by one

For each button: **what it does → when → what you type → what it saves → how to read the result → what to do next.**

---

### Group A: Before the market

#### Step 1. Is NSE open?
- **Runs:** `trader-alerts/alerts.py status`
- **When:** first thing, every day.
- **You type:** nothing.
- **Saves:** nothing.
- **Result:**
  - 🟢 *NSE is open*: the market is trading now.
  - 🔵 *NSE is closed*: before 9:15, after 15:30, a weekend or an NSE holiday. The output says which.
- **Next:** if today is a **holiday or weekend, stop here**. No trading today.

---

#### Step 2. Build the stock list (monthly)
- **Runs:** `trader-scanner/scan.py universe --list nifty500`
- **When:** **once a month** (for example the 1st), or if `universe.txt` is missing.
- **You type:** nothing.
- **Saves:** `trader/universe.txt` (the Nifty 500 stocks from NSE).
- **Result:** 🟢 *Done*, or 🔴 *Could not build the list*. Read the output; usually it's the internet or NSE being slow. Try again in a few minutes.
- **Next:** Scan for setups.

---

#### Step 3. Scan for setups
- **Runs:** `trader-scanner/scan.py daily`
- **When:** **8:30 – 9:00 AM**, every day. It uses **yesterday's** closing charts.
- **You type:** nothing.
- **Needs:** `universe.txt` (Step 2).
- **Saves:** `trader/watchlist.json`, your shortlist for today.
- **Takes:** a few minutes (it checks about 500 stocks). The button shows *Running*; that's normal. It stops on its own after 10 minutes at most.
- **What it looks for:** 20-day closing-high breakouts, bull flags, stocks that reclaimed the 20-day average, oversold stocks and oversold bounces.
- **Result:**
  - 🟢 *Setups found*: open **Results → Watchlist** to see the list.
  - 🔵 *No setups found today*: fine. **No setup = no trade.** That is a valid day.
- **Next:** pick 3–5 stocks from the top of the watchlist and check their news.

---

#### Step 4. Check the news
- **Runs:** `trader-news/news.py --tickers SYMBOL --hours 12`
- **When:** pre-market, for the stocks you plan to watch. Also right before you buy.
- **You type:** a stock symbol, for example `RELIANCE.NS` (you can type `RELIANCE`; for NSE, use `.NS`).
- **Saves:** nothing.
- **Result:**
  - 🟠 *New headlines*: **read them.** Results day, big deals, management changes, pledges, or SEBI action can make a stock jump wildly. **If unsure, skip that stock.**
  - 🔵 *Nothing new*: no surprises.
  - 🔴 *Could not fetch the data*: internet or Yahoo/NSE problem. Try again.
- **Next:** wait for 9:30.

---

### Group B: Find the entry (from 9:30)

From **9:15 to 9:30** the "opening range" forms: the **high** and **low** of the
first 15 minutes. The trade idea (Opening Range Breakout, ORB) is to **buy when a
5-minute candle closes above that 9:15–9:30 high**.

#### Step 5. Check the whole watchlist
- **Runs:** `trader-entry/entry.py watchlist`
- **When:** from **9:30**, again every 5–10 minutes until something triggers or until 14:45.
- **You type:** nothing.
- **Needs:** `watchlist.json` (Step 3, **from today**).
- **Saves:** nothing. It only looks.
- **Result** for each stock:
  - **WAITING**: hasn't broken above the opening-range high yet (the output says how far away it is).
  - **TRIGGERED**: a 5-minute candle closed above the high. **This is a candidate.**
  - **EXPIRED**: no trigger by 14:45. Forget it for today.
- **Badge:** 🟢 *Something TRIGGERED* or 🔵 *Nothing triggered yet*.
- **Next:** when a stock shows **TRIGGERED**, copy its symbol and go to Step 6.

---

#### Step 6. Check one stock and save it
- **Runs:** `trader-entry/entry.py check SYMBOL --setup orb --write`
- **When:** right after Step 5 shows a TRIGGERED stock.
- **You type:** the symbol, for example `AUROPHARMA.NS`.
- **Saves:** `trader/entry.json`: the stock, trigger time, entry price, and opening-range high and low. **Every later step reads this.**
- **Result:**
  - 🟢 *TRIGGERED*: saved. Go on to planning.
  - 🔵 *Not triggered (waiting or expired)*: not yet. Go back to Step 5.
- **Tip:** check the news (Step 4) for this stock once more now.
- **Next:** Plan the trade (section 7), or Steps 7–12 one by one.

---

### Group C: Plan the trade

Do these **before you buy**. Each one reads the file from the step before it.

#### Step 7. Plan the exit
- **Runs:** `trader-exit/exit.py plan --stop or-mid --target 2R --write`
- **You choose:**
  - **Stop rule:**
    - `or-mid` (default): stop at the **middle** of the opening range. Tighter, so more shares for the same risk.
    - `or-low`: stop at the opening-range **low**. Wider and safer from noise, but fewer shares.
  - **Target:** `1R`, `1.5R` or `2R` (default). **Your rules require at least 2R** (`min_reward_risk: 2`), so keep **2R** unless you change the rule.
- **Needs:** `entry.json` (Step 6, **today**).
- **Saves:** `trader/plan.json`: entry, stop, target (rounded to legal NSE ticks) and flat-by 15:10.
- **Result:** 🟢 *Plan saved*, or 🔴 *Could not plan*. Read the message (often the entry is old or expired).
- **Next:** Time machine.

---

#### Step 8. Time machine (the odds)
- **Runs:** `trader-timemachine/timemachine.py run --write`
- **What it does:**
  1. Replays the rest of today **10,000 times** using the stock's real movement.
  2. Checks **every past day** when this same setup fired on this stock, and what really happened.
  3. Takes **Indian charges** into account (brokerage, STT, exchange fees, SEBI fee, stamp duty, GST).
- **Needs:** `plan.json`.
- **Saves:** `trader/timemachine.json`.
- **How to read it:** see **Results → Odds**.
  - **Target-first %**: how often the target was hit before the stop.
  - **Break-even %**: how often you **need** to win just to not lose. About **33% for 2R**, 50% for 1R, a bit higher after charges.
  - **The verdict** (one line):

| Verdict | Meaning | What to do |
|---|---|---|
| **Strongly toward the target** | 15+ points above break-even | Good. Continue. |
| **Leans toward the target** | 5–15 points above | OK. Continue carefully. |
| **Close to break-even / coin flip** | within 5 points | **No real edge. Skip it.** |
| **Leans / strongly toward the stop** | below break-even | **Skip it.** |

  - Also look at **net average R** (after charges). It should be **above 0**.
  - A note that **"more than 40% hit neither"** means the price often just drifts until 15:10. Be careful.
- **Next:** How many shares.

> **Remember:** the time machine is your **"is this a good trade?"** check.
> The safety check (Step 10) only answers **"is the size allowed?"**

---

#### Step 9. How many shares
- **Runs:** `trader-budget/size.py --write`
- **What it does:** picks a **whole number of shares** so that if the stop is hit, the loss **plus charges** stays within ₹1,000 (`max_loss_per_trade_inr`), and the order fits the budget and the ₹20,000 cap.
- **Needs:** `plan.json` and `config.json`.
- **Saves:** `trader/orders.json`.
- **Result:** 🟢 *Order sized* (shows shares, rupee cost and max loss), or 🔴 *No order*. Read why; for example, the stop is too wide for your max loss, or even 1 share costs too much.
- **Next:** Safety check.

---

#### Step 10. Safety check
- **Runs:** `trader-risk/check.py`
- **What it checks:** max loss per trade, daily loss limit, trades per day, order size, legal ticks, the 9:30–14:45 entry window, MIS cut-off, blocked stocks, trade-for-trade stocks, and that a stop exists.
- **Needs:** `orders.json`.
- **Saves:** `trader/state/risk.json`.
- **Result:**
  - 🟢 **PASS**: within all your rules.
  - 🔴 **BLOCK: do not trade.** The reasons are listed. **Never override a BLOCK.**
- **Next:** Order slip.

---

#### Step 11. Show the order slip
- **Runs:** `trader-broker/ticket.py show`
- **What it does:** shows **exactly what to type into Zerodha Kite**: stock, BUY, quantity, price, MIS, plus the stop and target.
- **Saves:** nothing. **Nothing is ever placed by the website.**
- **Result:** 🟢 *Ticket READY*, or 🟠 *Ticket not ready* (read why, usually a BLOCK).
- **Next:** decide (section 8). If you trade, set the alarms.

---

### Group D: Watch the trade

#### Step 12. Set the alarms
- **Runs:** `trader-alerts/alerts.py add --from-plan`
- **What it does:** creates **3 alarms** from your plan: price hits the **stop**, price hits the **target**, and the clock reaches **15:10** (flat-by).
- **Needs:** `plan.json`.
- **Saves:** `trader/alerts.json`.
- **Next:** check the alarms while the trade is open.

---

#### Step 13. Check the alarms
- **Runs:** `trader-alerts/alerts.py check`
- **When:** every few minutes while the trade is open. Or switch on **auto-check (every 2 minutes)** on the Dashboard.
- **Saves:** `trader/prices.json` (latest price, shown on the Dashboard price ladder).
- **Result:**
  - 🔴 *An alarm RANG*: **act now.** Read which one:
    - **Stop hit** → sell (if your stop order in Zerodha didn't already).
    - **Target hit** → sell and take the profit.
    - **15:10** → sell whatever is still open.
  - 🔵 *No alarm rang*: keep watching.
- **Note:** an alarm rings **once**. The website only tells you; **you place the sell order in Zerodha.**

---

### Group E: Extra research (any time, optional)

#### Step 14. Company results
- **Runs:** `trader-analyst/facts.py SYMBOL`
- **You type:** a symbol.
- **Shows:** quarterly sales, profit, growth and EPS (Indian fiscal year April–March, in ₹ crore).
- **Use it:** to know if results day is near (prices jump on results) or if the company is growing or shrinking.

#### Step 15. Big deals today
- **Runs:** `trader-insider/insider.py deals`
- **Shows:** today's NSE **bulk and block deals**: big investors buying or selling.
- **Use it:** if a stock on your watchlist has a big seller today, be careful. Best checked after the market (NSE publishes the file in the evening).

---

## 7. The one-click "Plan the trade" button

On **Run steps**, this button runs Steps 7 → 12 in order:

```
Plan the exit → Time machine → How many shares → Safety check → Show the order slip → Set the alarms
```

- It **stops at the first problem** (for example, a BLOCK), so you see exactly what went wrong.
- It has its **own Stop rule and Target dropdowns** next to the button (default `or-mid` and `2R`). Pick them before you click **▶ Run all 6 steps**.
- **It still doesn't buy anything.** After it finishes, **read the time machine verdict yourself** before you decide. The button doesn't skip a trade for poor odds; only *you* do.

Use the one-click button when you're comfortable. Use the buttons one by one while learning, so you can read each output.

---

## 8. Take the trade or skip it?

Take the trade **only if all of these are YES**:

| # | Question | Where to look |
|---|---|---|
| 1 | Is it between **9:30 and 14:45**? | Dashboard clock |
| 2 | Is every result chip **green (today)**? | Results tabs |
| 3 | Did the entry say **TRIGGERED**? | Results → Entry |
| 4 | No scary **news** (results, deals, SEBI, pledges)? | Check the news |
| 5 | Time machine says **"Leans" or "Strongly toward the target"**, and net average R **> 0**? | Results → Odds |
| 6 | Safety check says **PASS**? | Results → Safety |
| 7 | Ticket says **READY**? | Show the order slip |
| 8 | Fewer than **3 trades** today and less than **₹3,000** lost today? | Dashboard / your journal |

**If any answer is NO → skip.** There will be another setup tomorrow.

### If you take it (in Zerodha Kite)
1. Type in **exactly** what the order slip shows: BUY, **MIS**, quantity, price.
2. Right after it fills, place the **stop-loss** order at the stop price (SL or SL-M).
3. Note the **fill price and time** for your journal.
4. Run **Set the alarms** if the one-click button didn't already.

---

## 9. While the trade is open

1. Switch on **auto-check (2 minutes)** on the Dashboard, or click **Check the alarms** every few minutes.
2. Watch the **price ladder**: stop (red), entry, live price, target (green), and open P&L.
3. **Don't move the stop lower.** Don't add more shares.
4. When an alarm rings → **sell in Zerodha** and note the exit price.
5. **At 15:10, be out**, win or lose. Don't wait for Zerodha's auto square-off (15:15–15:25), which costs an extra fee.
6. Want another trade? Go back to **Step 5**. It's one stock at a time: the new `entry.json` and `plan.json` overwrite the old ones. Respect the 3-trades and ₹3,000-loss limits.

---

## 10. After the market: end of day

1. Write a short **journal** in a file like `TRADING_DAY_YYYY-MM-DD.md` (there is an example: `indian-day-trader-skill\TRADING_DAY_2026-11-18.md`):

| | |
|---|---|
| Date | |
| Stock | |
| Shares | |
| Buy price / time | |
| Stop / Target | |
| Time machine said | |
| Result | WIN / LOSS / closed at 15:10 |
| Exit price | |
| Profit / loss (after charges) | |
| Did I follow every rule? | YES / NO (what did I break?) |
| Lesson | |

2. (Optional) Run **Big deals today** and **Company results** for tomorrow's ideas.
3. Close the website: `Ctrl+C` in the website window, and close the "Trader API" window.

The files in `trader\` are overwritten tomorrow. If you want to keep today's,
copy the `trader` folder somewhere (for example `trader_backup\2026-11-26\`).

---

## 11. Monthly and yearly jobs

| How often | Job | How |
|---|---|---|
| **Monthly** | Rebuild the stock list | Button: *Build the stock list (monthly)* |
| **Monthly** | Check the charges | Compare the `charges` block in `config.json` with Zerodha's brokerage calculator |
| **Every December** | Add next year's NSE holidays | Add them to `trader\market_india.json`, for example `{"holidays": {"2027-01-26": "Republic Day"}}` (source: nseindia.com → Resources → Holidays) |
| **When your plan changes** | Update your rules | Edit `trader\config.json` |

---

## 12. Files the steps create

All in `indian-day-trader-skill\indian-day-trader-skill\trader\`.

| File | Made by | Read by | What's inside |
|---|---|---|---|
| `config.json` | You | Budget, Safety | Your rules and charges |
| `universe.txt` | Build the stock list | Scan | Nifty 500 symbols |
| `watchlist.json` | Scan for setups | Check the whole watchlist | Today's shortlist |
| `entry.json` | Check one stock and save it | Plan the exit | Triggered stock, price, time, opening range |
| `plan.json` | Plan the exit | Time machine, Budget, Alarms | Entry, stop, target, flat-by |
| `timemachine.json` | Time machine | Results → Odds | Odds, history, verdict |
| `orders.json` | How many shares | Safety, Order slip | Shares, cost, max loss |
| `state/risk.json` | Safety check | Dashboard | PASS / BLOCK and reasons |
| `alerts.json` | Set the alarms | Check the alarms | The 3 alarms |
| `prices.json` | Check the alarms | Dashboard ladder | Latest price |

The chain:
```
universe.txt → watchlist.json → entry.json → plan.json → timemachine.json
                                                  ├────→ orders.json → risk.json / order slip
                                                  └────→ alerts.json → prices.json
```

---

## 13. When something goes wrong

| Problem | Fix |
|---|---|
| `npm error ... Could not read package.json` | Run `npm run dev` inside **`trader-web\frontend`**, not `trader-web`. |
| Top bar says **Server offline** | Start `python backend\server.py` from the inner `indian-day-trader-skill` folder (or use `start.bat`). |
| *Cannot find the trading tools* | Keep `backend` inside the inner `indian-day-trader-skill` folder, or set `$env:TRADER_ROOT`. |
| `Address already in use` | The server is already running in another window. Use that one. |
| A button is 🔒 locked | The card says *"Do an earlier step first: … is missing"*. Run the step that creates that file. |
| Amber "old" date chips | Those results are from another day. Run those steps again. |
| "Scan for setups" runs a long time | Normal (about 500 stocks). It stops on its own after 10 minutes at most. |
| *Another step is still running* | Only one step runs at a time. Wait for it to finish. |
| *The stock symbol looks wrong* | Use letters, numbers, `&` or `-`, optionally ending in `.NS` or `.BO`. For example `RELIANCE.NS` or `M&M.NS`. |
| *Could not fetch the data* | Internet, Yahoo or NSE problem. Wait a minute and try again. |
| Everything says "closed" or "expired" | It's after 14:45, after 15:30, a weekend or a holiday. Check **Is NSE open?** |
| Alarms didn't ring | Was the PC asleep? Was the auto-check switch on? Is the server window still open? |

---

## 14. Daily checklist (print this)

```
BEFORE 9:15
[ ] Double-click start.bat (server window + website open)
[ ] Is NSE open?            → not a holiday / weekend
[ ] (1st of month) Build the stock list
[ ] Scan for setups         → watchlist ready (green chip)
[ ] Check the news          → for my top 3–5 stocks

9:15 – 9:30
[ ] DO NOTHING. Opening range is forming.

9:30 – 14:45
[ ] Check the whole watchlist every 5–10 min
[ ] TRIGGERED?  → Check one stock and save it
[ ] Check the news again for that stock
[ ] Plan the trade (one click)  or  steps 7–12 one by one
[ ] Time machine: "Leans/Strongly toward the target" and net avg R > 0 ?
[ ] Safety check: PASS ?
[ ] Order slip: READY ?
[ ] All YES → type the order into Zerodha (BUY, MIS) + place the stop-loss
[ ] Any NO  → SKIP

WHILE IN A TRADE
[ ] Auto-check alarms ON (Dashboard)
[ ] Alarm rang → sell in Zerodha
[ ] Never move the stop lower

14:45   [ ] No new trades
15:10   [ ] OUT of every trade

AFTER 15:30
[ ] Write the journal (TRADING_DAY_YYYY-MM-DD.md)
[ ] (optional) Big deals today, Company results
[ ] Close the server and website windows
```

---

*Practice software that reads public data and does arithmetic. Not financial advice.
Most intraday traders lose money. Practise in paper mode for several weeks first.*


npm run dev
python backend\server.py