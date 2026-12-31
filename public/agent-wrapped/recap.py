#!/usr/bin/env python3
"""Agent Wrapped: a card of your year with your coding agent, from your own usage data. Python 3.9+, no packages to install.

Reads, on this computer only:
  Claude Code   ~/.claude/projects/**/*.jsonl      token counts and timestamps
  Codex         ~/.codex/sessions/**/*.jsonl       token counts and timestamps
  Wispr Flow    insights-cache.json                words per day (Mac app)
  GitHub        your own `gh` login, if you have one: contributions per day, merged PRs
  --data FILE   any other tool, as counts per day that you or your agent wrote down
It never prints or saves prompts, replies, dictated text, file names or repository names.
It uploads nothing. The card loads two fonts from Google Fonts when it renders.
"""
import argparse, base64, glob, html, json, math, os, re, shutil, subprocess, sys, tempfile
from collections import Counter
from datetime import date, datetime, timedelta
from multiprocessing import Pool
from pathlib import Path

HOME = Path.home()
MIN_ROWS, MAX_ROWS = 2, 5
LOGOS = {  # white marks: viewBox, path. Claude and GitHub from simple-icons (CC0), Wispr Flow from its app
    "Talking": ("34 34 119 119", "M48.1303 41.598C46.1328 41.598 44.2093 42.3748 42.8037 43.7804C41.361 45.1861 40.5842 47.1096 40.5842 49.0701V137.848C40.5842 138.847 40.7692 139.808 41.1391 140.733C41.509 141.658 42.0639 142.472 42.7667 143.174C43.4695 143.877 44.2833 144.432 45.2081 144.802C46.1328 145.172 47.0946 145.357 48.0933 145.357C50.0908 145.357 52.0144 144.58 53.42 143.174C54.8257 141.769 55.6395 139.882 55.6395 137.885V49.0701C55.6395 47.0726 54.8626 45.1861 53.42 43.7804C52.0144 42.3748 50.0908 41.598 48.0933 41.598H48.1303Z M93.4069 58.5766C92.4081 58.5766 91.4464 58.7615 90.5216 59.1314C89.5968 59.5014 88.783 60.0562 88.0802 60.759C87.3774 61.4619 86.8225 62.2757 86.4526 63.2004C86.0827 64.1252 85.8608 65.0869 85.8608 66.0487V120.166C85.8608 122.164 86.6376 124.05 88.0802 125.456C89.4859 126.861 91.4094 127.638 93.4069 127.638C95.4044 127.638 97.3279 126.861 98.7336 125.456C100.139 124.05 100.953 122.164 100.953 120.166V66.0487C100.953 64.0512 100.176 62.1647 98.7336 60.759C97.3279 59.3534 95.4044 58.5766 93.4069 58.5766Z M70.7647 89.1309C68.7672 89.1309 66.8437 89.9077 65.4381 91.3134C64.0324 92.719 63.2186 94.6056 63.2186 96.6031V127.453C63.2186 129.451 63.9954 131.337 65.4381 132.743C66.8437 134.149 68.7672 134.925 70.7647 134.925C72.7622 134.925 74.6858 134.149 76.0914 132.743C77.497 131.337 78.3108 129.451 78.3108 127.453V96.6031C78.3108 94.6056 77.534 92.719 76.0914 91.3134C74.6858 89.9077 72.7622 89.1309 70.7647 89.1309Z M138.686 41.598C137.687 41.598 136.725 41.7829 135.8 42.1528C134.876 42.5227 134.062 43.0776 133.359 43.7804C132.656 44.4832 132.101 45.297 131.731 46.2218C131.361 47.1466 131.14 48.1083 131.14 49.0701V137.848C131.14 139.845 131.916 141.732 133.359 143.137C134.765 144.543 136.688 145.32 138.686 145.32C140.683 145.32 142.607 144.543 144.012 143.137C145.418 141.732 146.232 139.845 146.232 137.848V49.0701C146.232 47.0726 145.455 45.1861 144.012 43.7804C142.607 42.3748 140.683 41.598 138.686 41.598Z M116.043 89.1309C114.046 89.1309 112.122 89.9077 110.717 91.3134C109.311 92.719 108.497 94.6056 108.497 96.6031V127.453C108.497 129.451 109.274 131.337 110.717 132.743C112.122 134.149 114.046 134.925 116.043 134.925C118.041 134.925 119.964 134.149 121.37 132.743C122.776 131.337 123.59 129.451 123.59 127.453V96.6031C123.59 94.6056 122.813 92.719 121.37 91.3134C119.964 89.9077 118.041 89.1309 116.043 89.1309Z"),
    "Claude working": ("0 0 24 24", "m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z"),
    "Code shipping": ("0 0 24 24", "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"),
}
THEMES = {  # one colour per calendar, top to bottom, on black
    "neon": ["#b9a0ff", "#ff8f52", "#c8f53b", "#4fd1ff", "#ff6fae"],
    "ocean": ["#5cc8ff", "#4be3b4", "#8f9dff", "#d6f36b", "#f2f2f2"],
    "sunset": ["#ff6b5e", "#ffb13d", "#ff7ac6", "#ffe08a", "#b794ff"],
    "mono": ["#f2f2f2"] * 5,
}


def local_day(stamp):
    return datetime.fromisoformat(stamp.replace("Z", "+00:00")).astimezone().date().isoformat()


def read_claude(path):
    """Largest usage record per reply: streaming writes the same reply several times."""
    out = {}
    try:
        with open(path, "rb") as f:
            for line in f:
                if b'"usage"' not in line or b'"assistant"' not in line:
                    continue
                try:
                    d = json.loads(line)
                    m = d["message"]
                    u = m["usage"]
                    if d.get("type") != "assistant" or m.get("model") == "<synthetic>":
                        continue
                    n = sum(u.get(k) or 0 for k in ("input_tokens", "output_tokens", "cache_read_input_tokens", "cache_creation_input_tokens"))
                    key, day = m.get("id") or d["uuid"], local_day(d["timestamp"])
                except (ValueError, KeyError, TypeError):
                    continue
                if n > out.get(key, ("", -1))[1]:
                    out[key] = (day, n)
    except OSError:
        pass
    return out


def claude_tokens():
    files = glob.glob(str(HOME / ".claude/projects/**/*.jsonl"), recursive=True)
    best = {}
    if files:
        with Pool() as pool:
            for part in pool.imap_unordered(read_claude, files, chunksize=4):
                for key, v in part.items():
                    if v[1] > best.get(key, ("", -1))[1]:
                        best[key] = v
    days = Counter()
    for day, n in best.values():
        days[day] += n
    return days


def codex_tokens():
    days = Counter()
    for path in glob.glob(str(HOME / ".codex/sessions/**/*.jsonl"), recursive=True):
        seen = 0
        try:
            with open(path, encoding="utf-8", errors="ignore") as f:
                for line in f:
                    if '"token_count"' not in line:
                        continue
                    try:
                        d = json.loads(line)
                        total = d["payload"]["info"]["total_token_usage"]["total_tokens"]
                        day = local_day(d["timestamp"])
                    except (ValueError, KeyError, TypeError):
                        continue
                    if total > seen:
                        days[day] += total - seen
                        seen = total
        except OSError:
            pass
    return days


def wispr_words(paths):
    """Adds up accounts. Two copies of the same account count once, newest copy wins."""
    accounts = {}
    for path in paths:
        try:
            snap = json.loads(Path(path).read_text(encoding="utf-8"))["snapshot"]
            rows, who, when = snap["heatmap"]["days"], snap.get("ownerUuid") or str(path), snap.get("reconciledAt") or 0
        except (OSError, ValueError, KeyError, TypeError):
            continue
        rank = (when, sum((x.get("desktop_words") or 0) + (x.get("mobile_words") or 0) for x in rows))
        if who not in accounts or rank > accounts[who][0]:
            accounts[who] = (rank, rows)
    days = Counter()
    for _, rows in accounts.values():
        for r in rows:
            days[r["date"]] += (r.get("desktop_words") or 0) + (r.get("mobile_words") or 0)
    return days


def other_tools(paths, year):
    """[{"name": "Meetings", "unit": "meetings", "logo": "calendar.svg", "days": {"2026-01-05": 3}}, ...]"""
    out = []
    for path in paths:
        for item in json.loads(Path(path).read_text(encoding="utf-8")):
            days = Counter()
            for day, n in item["days"].items():
                if isinstance(n, bool) or not isinstance(n, (int, float)) or not math.isfinite(n) or n < 0:
                    sys.exit(f"{item['name']}: {day} needs a number of 0 or more, got {n!r}")
                if date.fromisoformat(day).year == year and date.fromisoformat(day) <= date.today() and n:
                    days[date.fromisoformat(day).isoformat()] += n
            if item.get("logo"):
                f = Path(path).resolve().parent / item["logo"]
                kind = {".svg": "svg+xml", ".png": "png"}.get(f.suffix.lower())
                if not kind or not f.is_file():
                    sys.exit(f"{item['name']}: logo must be an .svg or .png file next to {Path(path).name}")
                LOGOS[str(item["name"])] = f"data:image/{kind};base64,{base64.b64encode(f.read_bytes()).decode()}"
            out.append((str(item["name"]), days, [(short(sum(days.values())), str(item["unit"]))]))
    return out


def streak(days):
    """Longest run of days in a row with any activity."""
    best = run = 0
    last = None
    for d in sorted(date.fromisoformat(x) for x in days):
        run = run + 1 if last and d - last == timedelta(1) else 1
        best, last = max(best, run), d
    return best


def gh(*args):
    try:
        r = subprocess.run(["gh", "api", *args], capture_output=True, text=True, timeout=60)
        return json.loads(r.stdout) if r.returncode == 0 else None
    except (OSError, ValueError, subprocess.TimeoutExpired):
        return None


def github(year):
    q = """query($a:DateTime!,$b:DateTime!){viewer{login contributionsCollection(from:$a,to:$b){
      contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}"""
    d = gh("graphql", "-f", f"query={q}", "-f", f"a={year}-01-01T00:00:00Z", "-f", f"b={year}-12-31T23:59:59Z")
    try:
        me = d["data"]["viewer"]
        cal = me["contributionsCollection"]["contributionCalendar"]
    except (KeyError, TypeError):
        return Counter(), 0
    days = Counter({x["date"]: x["contributionCount"] for w in cal["weeks"] for x in w["contributionDays"]})
    prs = gh("-X", "GET", "search/issues", "-f", f"q=is:pr is:merged author:{me['login']} merged:{year}-01-01..{year}-12-31", "-f", "per_page=1")
    return days, (prs or {}).get("total_count", 0)


def short(n):
    return f"{n/1e9:.1f}B" if n >= 1e9 else f"{n/1e6:.1f}M" if n >= 1e6 else f"{round(n):,}"


def shades(colour):
    """Empty, then four steps from dark to full colour on the black background."""
    rgb = [int(colour[i:i + 2], 16) for i in (1, 3, 5)]
    return ["#1b1b1b"] + ["#" + "".join(f"{round(20 + (c - 20) * k):02x}" for c in rgb) for k in (0.28, 0.5, 0.75, 1)]


def mark(name):
    logo = LOGOS.get(name)
    if not logo:
        return ""
    if isinstance(logo, str):
        return f'<img src="{logo}" alt="">'
    return f'<svg class="m" viewBox="{logo[0]}"><path fill="#fff" d="{logo[1]}"/></svg>'


def headline(title, rows):
    """One word or sentence per calendar: each takes the colour of its calendar."""
    parts = re.split(r"(?<=[.!?])\s+", title.strip())
    if len(rows) < 2 or len(parts) != len(rows):
        return html.escape(title)
    return " ".join(f'<span style="color:{r[1]}">{html.escape(s)}</span>' for s, r in zip(parts, rows))


def card(year, title, rows, link):
    """rows: (name, colour, {day: amount}, [(number, label), ...])"""
    first, end = date(year, 1, 1), min(date.today(), date(year, 12, 31))
    offset = (first.weekday() + 1) % 7
    small = len(rows) > 3
    one = len(title) <= 40
    size = min(88, 1740 / (0.6 * max(len(title), 1))) if one else 66
    start = 300 if one else 336
    left, right, gap, between, space = 455, 1830, 4 if small else 5, 30 if small else 50, 985 - start
    cols = ((date(year, 12, 31) - first).days + offset) // 7 + 1
    pitch = (right - left + gap) / cols
    ph = min(44, (space - between * (len(rows) - 1) + gap * len(rows)) / len(rows) / 7)
    tall = 7 * ph - gap
    top = start + (space - tall * len(rows) - between * (len(rows) - 1)) / 2
    svg = "".join(f'<text class="s" x="{left + (((date(year,m,1)-first).days + offset + 6)//7)*pitch:.1f}" y="{top-18:.1f}">{date(year,m,1):%b}</text>' for m in range(1, 13))
    side = ""
    for n, (name, colour, days, numbers) in enumerate(rows):
        y0, ramp = top + n * (tall + between), shades(colour)
        amounts = sorted(days.values())
        cuts = [amounts[len(amounts) * q // 4] for q in (1, 2, 3)]
        d = first
        while d <= end:
            v, i = days.get(d.isoformat(), 0), (d - first).days + offset
            fill = ramp[1 + sum(v >= c for c in cuts)] if v else ramp[0]
            svg += f'<rect x="{left + i//7*pitch:.1f}" y="{y0 + i%7*ph:.1f}" width="{pitch-gap:.1f}" height="{ph-gap:.1f}" rx="{4 if small else 5}" fill="{fill}"/>'
            d += timedelta(1)
        run = streak(days)
        cells = "".join(f"<div><b>{html.escape(v)}</b><p>{html.escape(l)}</p></div>" for v, l in numbers)
        side += f'<section style="top:{y0:.1f}px;height:{tall:.1f}px"><h2 style="color:{colour}">{mark(name)}{html.escape(name)}</h2><div class="n">{cells}</div><p class="k">Longest streak: {run} {"day" if run == 1 else "days"}</p></section>'
    foot = f'<p class="foot">Make yours: <b>{html.escape(link)}</b></p>' if link else ""
    return f"""<!doctype html><html lang="en"><meta charset="utf-8"><title>{html.escape(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@400;500;600&family=Schibsted+Grotesk:wght@400;500;600&display=block" rel="stylesheet">
<style>*{{margin:0;box-sizing:border-box}}body{{width:1920px;height:1080px;overflow:hidden;background:#0a0a0a;color:#fff;font:400 22px/1.2 "Schibsted Grotesk",system-ui,sans-serif;position:relative}}
h1,h2,b{{font-family:Unbounded,"Schibsted Grotesk",sans-serif;font-weight:500;letter-spacing:-.045em}}
h1{{position:absolute;left:87px;top:112px;width:1745px;font-size:{size:.1f}px;line-height:1.1;{'white-space:nowrap' if one else 'text-wrap:balance'}}}
.year{{position:absolute;left:90px;top:62px;font:500 30px/1 Unbounded,"Schibsted Grotesk",sans-serif;letter-spacing:-.04em;color:#a8a8a8}}
.grid{{position:absolute;inset:0}}.s{{font:500 21px "Schibsted Grotesk",system-ui,sans-serif;fill:#a8a8a8}}
section{{position:absolute;left:90px;width:350px;display:flex;flex-direction:column;justify-content:center;gap:15px}}
h2{{font-size:28px;line-height:1;display:flex;align-items:center;gap:13px;white-space:nowrap}}.m,h2 img{{width:32px;height:32px;flex:none}}h2 img{{object-fit:contain;filter:brightness(0) invert(1)}}.n{{display:flex;gap:34px}}.n b{{display:block;font-size:50px;line-height:1}}.n p{{margin-top:9px;color:#c4c4c4}}.k{{color:#8f8f8f}}
.small section{{gap:9px}}.small h2{{font-size:21px;gap:10px}}.small .m,.small h2 img{{width:23px;height:23px}}.small .n{{gap:22px}}.small .n div{{display:flex;align-items:baseline;gap:9px}}.small .n b{{font-size:30px}}.small .n p{{margin:0;font-size:18px}}.small .k{{font-size:17px}}
.foot,.key{{position:absolute;bottom:46px;color:#a8a8a8}}.foot{{left:90px}}.foot b{{font:600 22px "Schibsted Grotesk",sans-serif;letter-spacing:0;color:#fff}}.key{{right:90px}}.alone{{right:auto;left:90px}}</style>
<h1>{headline(title, rows)}</h1><div class="year">Agent Wrapped {year}</div><svg class="grid" width="1920" height="1080">{svg}</svg><main class="{'small' if small else ''}">{side}</main>{foot}<p class="key{"" if link else " alone"}">One square per day. Brighter means more.</p></html>"""


def screenshot(src, dst):
    names = ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "brave-browser", "chrome", "msedge"]
    apps = [f"/Applications/{a}.app/Contents/MacOS/{a}" for a in ("Google Chrome", "Microsoft Edge", "Brave Browser", "Chromium")]
    wins = [os.path.join(os.environ.get(v, ""), p) for v in ("PROGRAMFILES", "PROGRAMFILES(X86)") for p in (r"Google\Chrome\Application\chrome.exe", r"Microsoft\Edge\Application\msedge.exe")]
    exe = next((p for p in [*map(shutil.which, names), *apps, *wins] if p and os.path.exists(p)), None)
    if not exe:
        return False
    prof = tempfile.mkdtemp()
    try:
        subprocess.run([exe, "--headless=new", f"--user-data-dir={prof}", "--hide-scrollbars", "--force-device-scale-factor=2", "--window-size=1920,1080",
                        "--virtual-time-budget=8000", f"--screenshot={dst}", src.as_uri()], capture_output=True, timeout=90)
    except subprocess.TimeoutExpired:
        pass
    shutil.rmtree(prof, ignore_errors=True)
    return dst.exists()


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--title", default="My year, one square per day")
    a.set_defaults(year=2026)  # This card is for 2026, whenever it is run.
    a.add_argument("--use", default="claude,codex,wispr,github", help="which built-in sources to read, for example claude,github")
    a.add_argument("--out", default="agent-wrapped")
    a.add_argument("--wispr", action="append", default=[], help="extra Wispr Flow insights-cache.json, for a second account")
    a.add_argument("--data", action="append", default=[], help="JSON file of counts per day for any other tool")
    a.add_argument("--rows", help='which calendars to show and in what order, for example "Talking,Meetings,Code shipping"')
    a.add_argument("--theme", choices=THEMES, default="neon")
    a.add_argument("--colors", help='your own colours, top to bottom, for example "#ff8f52,#4fd1ff"')
    a.add_argument("--no-github", action="store_true")
    a.add_argument("--link", default="", help="optional web address to print at the bottom")
    o = a.parse_args()
    keep = lambda c: Counter({d: n for d, n in c.items() if d.startswith(str(o.year)) and n})
    use = {u.strip().lower() for u in o.use.split(",") if u.strip()}
    if use - {"claude", "codex", "wispr", "github", "none"}:
        sys.exit("--use takes claude, codex, wispr and github, separated by commas, or none")
    # A source that is not in --use is never opened.
    claude = keep(claude_tokens()) if "claude" in use else Counter()
    codex = keep(codex_tokens()) if "codex" in use else Counter()
    base = HOME / "Library/Application Support/Wispr Flow/insights-cache.json"
    words = keep(wispr_words([base, *o.wispr])) if "wispr" in use else Counter()
    commits, prs = github(o.year) if "github" in use and not o.no_github else (Counter(), 0)
    commits, ai = keep(commits), claude + codex
    who = "Claude" if claude and not codex else "Codex" if codex and not claude else "AI"
    if "github" in use and not o.no_github and not commits:
        print("GitHub gave no contributions. If the user has some, check `gh auth status`.", file=sys.stderr)
    # Coding agents can clear old logs, so say where the count starts instead of showing unexplained empty months.
    start = date.fromisoformat(min(ai)) if ai else None
    unit = f"tokens since {start.day} {start:%b}" if start and start > date(o.year, 1, 31) else "tokens"
    code = [(short(sum(commits.values())), "contributions")] + ([(short(prs), "PRs merged")] if prs else [])
    found = [r for r in [
        ("Talking", words, [(short(sum(words.values())), "words spoken")]),
        (f"{who} working", ai, [(short(sum(ai.values())), unit)]),
        ("Code shipping", commits, code), *other_tools(o.data, o.year)] if r[1]]
    names = [r[0] for r in found]
    if o.rows:
        want = [w.strip().lower() for w in o.rows.split(",")]
        missing = [w for w in want if w not in [n.lower() for n in names]]
        if missing:
            sys.exit(f"No data for: {', '.join(missing)}. Found: {', '.join(names) or 'nothing'}")
        found = [next(r for r in found if r[0].lower() == w) for w in want]
    if not found:
        sys.exit("No usage found for 2026 in Claude Code, Codex, Wispr Flow, GitHub or your data files.")
    if len(found) < MIN_ROWS:
        sys.exit(f"Only found {found[0][0]}. A card needs at least {MIN_ROWS} tools: connect one more and add it with --data.")
    left_out = []
    if len(found) > MAX_ROWS:
        if o.rows:
            sys.exit(f"--rows takes at most {MAX_ROWS} calendars, got {len(found)}")
        # Units differ (words, tokens, meetings), so most used means active on the most days.
        top = sorted(found, key=lambda r: -len(r[1]))[:MAX_ROWS]
        left_out = [r[0] for r in found if r not in top]
        found = [r for r in found if r in top]
    colours = [c.strip() for c in o.colors.split(",")] if o.colors else THEMES[o.theme]
    if not all(re.fullmatch(r"#[0-9a-fA-F]{6}", c) for c in colours):
        sys.exit("--colors needs six-digit hex colours, for example #ff8f52,#4fd1ff")
    rows = [(n, colours[i % len(colours)], d, v) for i, (n, d, v) in enumerate(found)]
    page = card(o.year, o.title, rows, o.link)
    out = Path(o.out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    src, png = out / f"agent-wrapped-{o.year}.html", out / f"agent-wrapped-{o.year}.png"
    src.write_text(page, encoding="utf-8")
    png.unlink(missing_ok=True)
    ok = screenshot(src, png)
    print(json.dumps({"image": str(png) if ok else None, "html": str(src), "sources": {n: {"total": sum(d.values()), "active_days": len(d), "longest_streak": streak(d), "first": min(d), "last": max(d)} for n, _, d, _ in rows}, "merged_prs": prs, "left_out": left_out}, indent=2))


if __name__ == "__main__":
    main()
