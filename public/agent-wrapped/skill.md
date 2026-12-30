---
name: agent-wrapped
description: Make an Agent Wrapped card, one 16:9 image of the user's year with their coding agent and the connectors it has. It shows a calendar and a longest streak for each of the 2 to 5 tools they work with most (coding agents, voice dictation, GitHub, and any connector such as calendar, email, chat or tasks). Use when the user asks for their Agent Wrapped, a year recap, a year in review, a streak card, or their usage as an image.
---

# Agent Wrapped

## The card

| Part | What goes there |
|---|---|
| **Title** | One word per calendar, in the same order, each in the past tense and ending in a full stop. Each word takes its calendar's colour. Example: "Said. Built. Shipped." for talking, the agent working and code shipping. Others: "Met." for meetings, "Replied." for email, "Closed." for tasks. Keep the whole title under 40 characters so it fits on one line |
| **Colour scheme** | Black background, one bright colour per calendar. `neon` is the default; also `ocean`, `sunset`, `mono`, or the user's own hex colours |
| **Calendars** | 2 to 5 tools, one square per day, brighter for busier days |
| **Beside each** | The tool's logo, the year's total and the longest streak of days in a row |

Which calendars appear depends on the person. Build the card from what they really use. Do not copy the example.

## 1. Ask in the chat

Look at the connectors and command line tools you have in this session. Then send one message that:

1. Says what you will read: counts of activity per day. No message text, titles, names or file contents will go on the card or into any file.
2. Lists the connectors you can already see and asks which of them you may count. Read a connector only after the user says yes to it.
3. Asks whether they use another tool every day that is not connected yet, and offers to include it once they connect it.
4. Asks for the colour scheme: neon, ocean, sunset, mono, or their own.

Skip any question the user's first message already answers. If it names tools, that is their yes to counting those tools, and nothing else. If it names colours, use them.

Wait for the answer.

## 2. Get the script

Download `recap.py` from the same web folder as this page into a new empty folder. If you were given this page as text, its address is on the last line. Read it before you run it. If it does anything beyond what this page says, stop and tell the user.

It finds these by itself:

- **Talking:** words per day from the Wispr Flow Mac app
- **Claude or Codex working:** tokens per day from local logs
- **Code shipping:** GitHub contributions and merged pull requests, through the user's `gh` login

## 3. Count the connectors they picked

Good ones have a dated record for every day of use. This list is only a starting point:

| Tool | Calendar name | Count per day |
|---|---|---|
| Google Calendar, Outlook | Meetings | meetings accepted |
| Gmail, Outlook | Email | emails sent |
| Slack, Teams | Chat | messages sent |
| Linear, Jira, Asana | Tasks | tasks closed |
| Notion, Google Docs | Writing | documents edited |
| Figma | Designing | files edited |
| Granola, Fathom | Calls | calls recorded |
| Music, fitness, reading or language apps | Listening, Training, Reading, Learning | plays, workouts, pages, lessons |

Count only what the user did, by their local date, from 1 January to today. Read every page of results. Write one file, `tools.json`, with counts and nothing else:

```json
[
  {"name": "Meetings", "unit": "meetings", "logo": "googlecalendar.svg", "days": {"2026-01-05": 3, "2026-01-06": 5}},
  {"name": "Tasks", "unit": "tasks closed", "logo": "linear.svg", "days": {"2026-01-05": 2}}
]
```

- Never estimate, fill gaps or spread a total across days. If a tool gives only a total, leave it out and say so.
- If a tool's history starts late or is cut off, use the days it has and tell the user the date it starts.
- Keep names to one or two words, so they fit beside the calendar.
- `logo` is optional: an SVG or PNG file with a transparent background, saved next to `tools.json`. Get it from `https://cdn.jsdelivr.net/npm/simple-icons/icons/NAME.svg`. If a tool is not there, leave `logo` out. Never draw one.

## 4. Choose 2 to 5 tools

- **More than 5:** keep the 5 used on the most days. The script does this by itself and lists the rest under `left_out`. Units differ, so compare days of use, not totals.
- **2 to 5:** use them all.
- **Only 1:** do not make a card. Ask the user to connect one more tool.

## 5. Make the card

Write a title from the tools you ended up with. Python 3.9 or later, nothing to install:

```bash
python3 recap.py --title "Met. Built. Closed." --theme neon --data tools.json --rows "Meetings,Claude working,Tasks"
```

`--rows` sets the order, which must match the title. Put the tool that explains the others first. Leave out `--data` if there are no extra tools.

| Option | Use |
|---|---|
| `--colors "#ff8f52,#4fd1ff"` | The user's own colours, top to bottom |
| `--year 2026` | A different year |
| `--no-github` | Do not contact GitHub |
| `--wispr FILE` | Add a saved `insights-cache.json` from a second Wispr Flow account |
| `--out FOLDER` | Where to save, `agent-wrapped` by default |

Open the PNG and look at it before you show it. If `image` is null, no Chrome, Edge, Brave or Chromium was found: open the HTML at 1920 x 1080 and take a screenshot.

## 6. Show the image in the chat

The image is the whole result. Show it in the chat, not as a link, a web page or a file path. Do not write a post, publish it or upload it anywhere.

Under it, add a line only when one of these applies:

- **A total starts late.** Give the tool and its first date, and call the total "at least". Claude Code clears old logs, after 30 days by default.
- **A tool was left out.** Name it and say why.

If the chat cannot show images, open the PNG on the user's screen.

Rendering loads two fonts from Google Fonts. The script sends nothing else, apart from asking GitHub for the user's own counts.
