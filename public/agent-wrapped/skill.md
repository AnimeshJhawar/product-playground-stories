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

A good card is one the user would post without explaining it: every number on it is real, every calendar has enough days filled to read as a year, and the title says what the two to five rows are.

## 0. Check what you have

This needs a coding agent running on the user's own computer, because that is where the activity logs are. If you are in a web or phone chat, or on a cloud machine, say so, ask the user to paste the same line into their coding agent on their computer, and stop.

Before you ask anything, check these quietly and remember what is missing. On Windows, use `py` if `python3` is not found.

| Check | Why | If it is missing |
|---|---|---|
| `python3 --version` is 3.9 or later | Runs the script | Stop and tell the user |
| Chrome, Edge, Brave or Chromium is installed | Turns the card into an image | The script still writes the HTML. Take the screenshot yourself in step 5 |
| `gh auth status` shows a login | Counts code shipped, for the active account only | Leave code shipping out, or ask the user to run `gh auth login` |
| Claude Code only: `echo $CLAUDE_CODE_ENTRYPOINT` (on Windows, `$env:CLAUDE_CODE_ENTRYPOINT`) | `cli` means the terminal, `claude-desktop` means the desktop app. The terminal deletes its logs after 30 days by default | If it is `cli`, read `cleanupPeriodDays` in `~/.claude/settings.json`. Unless it is set to more than 30, give the heads-up in step 1. If the entrypoint is empty, go by where you are running |
| Which connectors and command line tools this session has | They become the extra calendars | Ask in step 1 |

## 1. Ask in the chat

Look at the connectors and command line tools you have in this session. Then send one message that:

1. Says what you will read: counts of activity per day. No message text, titles, names or file contents will go on the card or into any file.
2. Names the sources the script can read on this computer and asks which to count: Claude Code logs, Codex logs, the Wispr Flow Mac app and GitHub.
3. Lists the connectors you can already see and asks which of them you may count. Read a connector only after the user says yes to it.
4. Says a card needs at least 2 tools, if you can see fewer than 2.
5. Asks whether they use another tool every day that is not connected yet, and offers to include it once they connect it.
6. Asks for the colour scheme: neon, ocean, sunset, mono, or their own.

**If you are Claude Code in the terminal**, start that message with this heads-up, in these words or close to them:

> Quick heads-up: Claude Code in the terminal only keeps about 30 days of logs by default, so your Claude calendar may only show the last month. Sorry, I can't bring the older days back. The desktop app keeps its logs, so anything you did there will still show.

Leave it out in the desktop app, in Codex, or if the user has set `cleanupPeriodDays` to more than 30 in `~/.claude/settings.json`. Do not tell the user that switching to the desktop app now will bring old days back. It will not.

Give the heads-up even when there is nothing left to ask.

Skip any question the user's first message already answers. If it names tools, that is their yes to counting those tools, and nothing else. If it names colours, use them.

If you asked anything, wait for the answer. If not, still say what you will read, then carry on.

## 2. Get the script

Download `https://animeshjhawar.netlify.app/agent-wrapped/recap.py` into a new empty folder. Read it before you run it. If it does anything beyond what this page says, stop and tell the user.

It can read these. Pass the ones the user said yes to in `--use`, and it opens no others:

- **Talking** (`wispr`): words per day from the Wispr Flow Mac app
- **Claude working** (`claude`), **Codex working** (`codex`), or **AI working** when both have data: tokens per day from local logs. Tokens include context the agent read again from its cache, so totals are large
- **Code shipping** (`github`): GitHub contributions and merged pull requests, through the user's `gh` login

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

What counts as one, for the common ones:

| Calendar | Count | Do not count |
|---|---|---|
| Meetings | Each meeting the user accepted or organised, once per occurrence of a repeating one | Declined or cancelled meetings, all-day events, holidays, focus blocks with no guests |
| Email | Each email the user sent | Drafts, automatic replies, mail sent by a tool in their name |
| Chat | Each message the user wrote | Bot and app messages, reactions |
| Tasks | Each task the user closed, on the day it was closed | Tasks closed by someone else, tasks cancelled or moved |
| Writing, Designing | One per document or file per day the user edited it | Views, comments by others |
| Calls | Each call recorded that the user was on | Calls shared with them that they did not join |

Count only what the user did, by their local date, from 1 January 2026 to 31 December 2026, or to today if 2026 is not over. The card is always for 2026, even if you run it in 2027. Read every page of results: a first page of 50 or 100 is not the year. If the same item can come back twice (a meeting on two calendars, a message in two searches), count it once.

Before you write the file, look at your own counts. A day ten times busier than any other, a month with nothing in it, or a total that ends on a round number such as 100 or 500 usually means a page limit or a double count. Find out which before you go on.

Write one file, `tools.json`, with counts and nothing else:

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

Write a title from the tools you ended up with: one past-tense word per calendar, in the order of the rows.

| Calendar | Words that work |
|---|---|
| Talking | Said. Spoke. Dictated. |
| Claude, Codex or AI working | Built. Made. Prompted. |
| Code shipping | Shipped. Merged. |
| Meetings | Met. |
| Email | Replied. Sent. |
| Chat | Messaged. |
| Tasks | Closed. Finished. |
| Writing, Designing | Wrote. Drew. |
| Calls | Called. |

Python 3.9 or later, nothing to install:

```bash
python3 recap.py --use claude --title "Met. Built. Closed." --theme neon --data tools.json --rows "Meetings,Claude working,Tasks"
```

`--rows` sets the order, which must match the title. Put the tool that explains the others first. Leave out `--data` if there are no extra tools.

| Option | Use |
|---|---|
| `--colors "#ff8f52,#4fd1ff"` | The user's own colours, top to bottom |
| `--use claude,github` | Which of `claude`, `codex`, `wispr` and `github` to read. Use `none` for connectors only |
| `--no-github` | Do not contact GitHub |
| `--wispr FILE` | Add a saved `insights-cache.json` from a second Wispr Flow account |
| `--out FOLDER` | Where to save, `agent-wrapped` by default |

The script prints a summary. `image` is the PNG, `html` is the page it was made from, `sources` has each calendar's total, days with activity, longest streak and first and last day, and `left_out` lists calendars dropped for space.

If `image` is null, no Chrome, Edge, Brave or Chromium was found: open the HTML at 1920 x 1080 and take a screenshot.

### Check the card before anyone sees it

Open the PNG and look at it. Then go down this list. If anything fails, change what you gave the script and run it again. Never edit the image.

1. **The title** is on one line, has one word per calendar in the same order, and each word is in its calendar's colour.
2. **Every calendar reads as a year.** In `sources`, a calendar with fewer than about 20 days of activity looks empty on the card. Tell the user before you show the card, and offer to swap it for a tool they use more.
3. **The numbers are the same** on the card and in `sources`, and each one is believable for one person in one year.
4. **Every logo is drawn.** A missing logo means the file was not next to `tools.json`.
5. **Nothing is cut off** at the edges, and no name runs into its calendar.
6. **The size is 3840 x 2160**, which is 1920 x 1080 at double sharpness. That is large enough to post anywhere.
7. **The order tells a story**: the tool that explains the others is on top.

### When the script stops

| It says | What to do |
|---|---|
| `No usage found for 2026` | Nothing local was found. Count connectors in step 3 and pass them with `--data` |
| `Only found ...` | One tool is not a card. Ask the user to connect one more |
| `No data for: ...` | A name in `--rows` does not match. Use the names it lists after `Found:`. If code shipping is missing, check `gh auth status` |
| `--rows takes at most 5 calendars` | Drop to five. Keep the ones used on the most days |
| `... needs a number of 0 or more` | A value in `tools.json` is not a count. Fix that day |
| `logo must be an .svg or .png file` | Save the logo next to `tools.json`, or leave `logo` out |

## 6. Show the image in the chat

The image is the whole result. Show it in the chat, not as a link, a web page or a file path. Say where the PNG is saved, so the user can post it. Do not publish it or upload it anywhere yourself.

If the user asks for words to post with it, write two or three plain lines using only numbers from `sources`. No adjectives the numbers do not earn, and nothing about their employer or clients.

Under it, add a line only when one of these applies:

- **A total starts late.** Give the tool and its first date, and call the total "at least". Claude Code clears old terminal logs, after 30 days by default, so a short Claude calendar is normal. The card itself then says "tokens since" that date. The missing days cannot be recovered. This can also happen in the desktop app, if the user did most of their work in the terminal.
- **A tool was left out.** Name it and say why.

If the chat cannot show images, open the PNG on the user's screen.

Rendering loads two fonts from Google Fonts. The script sends nothing else, apart from asking GitHub for the user's own counts.
