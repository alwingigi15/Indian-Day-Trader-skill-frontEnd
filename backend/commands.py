"""Every button on the website, and the exact command it runs.

Only commands in this list can ever run: the website cannot run anything else.
Arguments are always passed as a list (never one shell string), and anything
the user types is checked first, so nothing extra can be sneaked in."""

import re

SYMBOL = re.compile(r"^[A-Z0-9&-]{1,20}(\.NS|\.BO)?$")   # RELIANCE, RELIANCE.NS, M&M.NS ...

# Things the user can type or choose on a button card
INPUTS = {
    "symbol": {"label": "Stock symbol", "placeholder": "RELIANCE.NS"},
    "stop": {"label": "Stop rule", "choices": ["or-mid", "or-low"], "default": "or-mid"},
    "target": {"label": "Target", "choices": ["1R", "1.5R", "2R"], "default": "2R"},
}

DONE = {"text": "Done", "tone": "good"}


def codes(ok=None, other=None, **extra):
    """What each exit code means for one step. tone: good / bad / warn / info."""
    out = {"0": ok or DONE, "1": other or {"text": "Finished with a message: read the output", "tone": "warn"}}
    out.update(extra)
    return out


ERROR2 = {"2": {"text": "Could not fetch the data: read the output", "tone": "bad"}}

# group   = which section of the screen it appears in
# needs   = file keys (see FILES in server.py) that must exist first
# creates = the file this step saves
STEPS = [
    {"id": "status", "group": "Before the market", "title": "Is NSE open?",
     "explain": "Shows if the NSE is open right now, in India time.",
     "script": "trader-alerts/alerts.py", "args": ["status"], "inputs": [], "needs": [], "creates": None,
     "codes": codes({"text": "NSE is open", "tone": "good"}, {"text": "NSE is closed", "tone": "info"})},
    {"id": "universe", "group": "Before the market", "title": "Build the stock list (monthly)",
     "explain": "Downloads the Nifty 500 list from NSE. Only needed once a month.",
     "script": "trader-scanner/scan.py", "args": ["universe", "--list", "nifty500"],
     "inputs": [], "needs": [], "creates": "trader/universe.txt",
     "codes": codes(other={"text": "Could not build the list: read the output", "tone": "bad"})},
    {"id": "scan", "group": "Before the market", "title": "Scan for setups",
     "explain": "Checks yesterday's charts of every stock and makes a shortlist to watch. Takes a few minutes.",
     "script": "trader-scanner/scan.py", "args": ["daily"],
     "inputs": [], "needs": ["universe"], "creates": "trader/watchlist.json",
     "codes": codes({"text": "Setups found", "tone": "good"}, {"text": "No setups found today", "tone": "info"})},
    {"id": "news", "group": "Before the market", "title": "Check the news",
     "explain": "Headlines and NSE announcements from the last 12 hours for one stock.",
     "script": "trader-news/news.py", "args": ["--tickers", "{symbol}", "--hours", "12"],
     "inputs": ["symbol"], "needs": [], "creates": None,
     "codes": codes({"text": "New headlines", "tone": "warn"}, {"text": "Nothing new", "tone": "info"}, **ERROR2)},

    {"id": "entry_all", "group": "Find the entry", "title": "Check the whole watchlist",
     "explain": "Checks every watchlist stock at once: WAITING, TRIGGERED or EXPIRED.",
     "script": "trader-entry/entry.py", "args": ["watchlist"],
     "inputs": [], "needs": ["watchlist"], "creates": None,
     "codes": codes({"text": "Something TRIGGERED", "tone": "good"}, {"text": "Nothing triggered yet", "tone": "info"})},
    {"id": "entry", "group": "Find the entry", "title": "Check one stock and save it",
     "explain": "Checks one stock for a close above its 9:15 to 9:30 high and saves the result for the next steps.",
     "script": "trader-entry/entry.py", "args": ["check", "{symbol}", "--setup", "orb", "--write"],
     "inputs": ["symbol"], "needs": [], "creates": "trader/entry.json",
     "codes": codes({"text": "TRIGGERED", "tone": "good"}, {"text": "Not triggered (waiting or expired)", "tone": "info"})},

    {"id": "exit", "group": "Plan the trade", "title": "Plan the exit",
     "explain": "Sets the stop (cut the loss) and the target (take the profit) before you buy.",
     "script": "trader-exit/exit.py", "args": ["plan", "--stop", "{stop}", "--target", "{target}", "--write"],
     "inputs": ["stop", "target"], "needs": ["entry"], "creates": "trader/plan.json",
     "codes": codes({"text": "Plan saved", "tone": "good"}, {"text": "Could not plan: read the message", "tone": "bad"})},
    {"id": "timemachine", "group": "Plan the trade", "title": "Time machine (the odds)",
     "explain": "Replays the rest of the day 10,000 times and checks past days: is this trade worth it?",
     "script": "trader-timemachine/timemachine.py", "args": ["run", "--write"],
     "inputs": [], "needs": ["plan"], "creates": "trader/timemachine.json",
     "codes": codes({"text": "Odds ready", "tone": "good"}, {"text": "Could not replay: read the message", "tone": "bad"})},
    {"id": "budget", "group": "Plan the trade", "title": "How many shares",
     "explain": "Picks the number of shares so a loss at the stop stays inside your limit.",
     "script": "trader-budget/size.py", "args": ["--write"],
     "inputs": [], "needs": ["plan", "config"], "creates": "trader/orders.json",
     "codes": codes({"text": "Order sized", "tone": "good"}, {"text": "No order: read why", "tone": "bad"})},
    {"id": "risk", "group": "Plan the trade", "title": "Safety check",
     "explain": "Checks the order against all your rules. PASS = allowed, BLOCK = do not trade.",
     "script": "trader-risk/check.py", "args": [],
     "inputs": [], "needs": ["orders"], "creates": "trader/state/risk.json",
     "codes": codes({"text": "PASS", "tone": "good"}, {"text": "BLOCK: do not trade", "tone": "bad"})},
    {"id": "ticket", "group": "Plan the trade", "title": "Show the order slip",
     "explain": "Shows the exact order to type into Zerodha. Nothing is placed: you decide.",
     "script": "trader-broker/ticket.py", "args": ["show"],
     "inputs": [], "needs": ["orders"], "creates": None,
     "codes": codes({"text": "Ticket READY", "tone": "good"}, {"text": "Ticket not ready: read why", "tone": "warn"})},

    {"id": "alerts_add", "group": "Watch the trade", "title": "Set the alarms",
     "explain": "Sets three alarms from your plan: the stop, the target and the 15:10 exit time.",
     "script": "trader-alerts/alerts.py", "args": ["add", "--from-plan"],
     "inputs": [], "needs": ["plan"], "creates": "trader/alerts.json",
     "codes": codes({"text": "Alarms set", "tone": "good"}, {"text": "Could not set alarms", "tone": "bad"})},
    {"id": "alerts_check", "group": "Watch the trade", "title": "Check the alarms",
     "explain": "Has the price hit the stop or the target, or is it time to exit?",
     "script": "trader-alerts/alerts.py", "args": ["check"],
     "inputs": [], "needs": ["alerts"], "creates": "trader/prices.json",
     "codes": codes({"text": "An alarm RANG", "tone": "bad"}, {"text": "No alarm rang", "tone": "info"})},

    {"id": "analyst", "group": "Extra research", "title": "Company results",
     "explain": "Quarterly sales, profit and growth for one company.",
     "script": "trader-analyst/facts.py", "args": ["{symbol}"],
     "inputs": ["symbol"], "needs": [], "creates": None,
     "codes": codes(other={"text": "Some results missing", "tone": "warn"}, **ERROR2)},
    {"id": "insider", "group": "Extra research", "title": "Big deals today",
     "explain": "Today's NSE bulk and block deals: big investors buying or selling.",
     "script": "trader-insider/insider.py", "args": ["deals"],
     "inputs": [], "needs": [], "creates": None,
     "codes": codes(other={"text": "No deals found", "tone": "info"}, **ERROR2)},
]

STEP_BY_ID = {s["id"]: s for s in STEPS}

# "Plan the trade in one click": these run one after another and stop at the first problem.
PIPELINE = ["exit", "timemachine", "budget", "risk", "ticket", "alerts_add"]


def clean(name, value):
    """Check what the user typed. Anything odd is refused, never passed on."""
    rule = INPUTS[name]
    v = str(value or "").strip() or rule.get("default", "")
    if name == "symbol":
        v = v.upper()
        if not SYMBOL.match(v):
            raise ValueError("The stock symbol looks wrong. Use something like RELIANCE or RELIANCE.NS")
        return v
    if v not in rule["choices"]:
        raise ValueError("%s must be one of: %s" % (rule["label"], ", ".join(rule["choices"])))
    return v


def build_command(step_id, params):
    """The tool and its arguments, as a list (never one string, so nothing can be sneaked in)."""
    step = STEP_BY_ID[step_id]
    values = {name: clean(name, params.get(name)) for name in step["inputs"]}
    return [step["script"]] + [a.format(**values) for a in step["args"]]


def public_steps():
    """What the website is told about each button."""
    out = []
    for s in STEPS:
        out.append({
            "id": s["id"], "group": s["group"], "title": s["title"], "explain": s["explain"],
            "needs": s["needs"], "creates": s["creates"], "codes": s["codes"],
            "inputs": [dict(INPUTS[n], name=n) for n in s["inputs"]],
            "command": "python " + " ".join([s["script"]] + s["args"]),
        })
    return {"steps": out, "pipeline": PIPELINE}
