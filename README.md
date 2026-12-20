# FORWARD 2027 ✳

**Your year, intentionally.** An offline-first personal growth companion for turning long-term ambitions into daily action.

![FORWARD 2027 desktop dashboard](docs/images/desktop.png)

FORWARD brings your **goals, habits, planner, journal, wellness, finances, focus sessions and progress reviews** into one place. It starts with a guided 2027 roadmap across eight areas of life and lets you customize the plan as you go.

> **Project status:** Iterating on the local-first web app (v0.2.0). Local-first, dependency-free, and actively evolving. See [ROADMAP.md](ROADMAP.md) for what is *planned*, not yet shipped.

## What works today

**Web-first:** Responsive across desktop, tablet, and phone widths. On supported browsers, install the HTTPS-hosted Progressive Web App (PWA) to your home screen. A separate native Android/iOS build is not shipped yet.

| Area | Capabilities |
| --- | --- |
| **Goals & milestones** | Eight growth areas, editable targets, milestone tracking, monthly 2027 roadmap |
| **Habits** | Daily check-ins, scheduled routines, streaks, consistency statistics, 28-day heatmap |
| **Tasks & calendar** | Create and complete tasks, view the month, navigate individual dates |
| **Reflection** | Daily journal, weekly reviews, and a separate searchable, tagged, pinnable Notes workspace |
| **Wellness** | Record sleep, mood, energy, water, and steps |
| **Finances** | Manually log income, expenses, savings allocations; export CSV |
| **Deep work** | Focus timer and completed-session history |
| **Insights** | Progress visualizations based on your own entries |
| **Reminders** | In-browser notifications **while the app is open**; export `.ics` calendar events for external alerts |
| **Personalization** | Dark/light/system themes, four accent palettes, local profile, north-star statement, motion and privacy curtain preferences |
| **Local Companion** | Offline command assistant: summarize saved progress, create notes/tasks/reminders, check habits, log journal/wellness/transactions, find entries, and navigate screens |
| **Data ownership** | Local browser storage; full JSON export and restore |
| **Offline** | Installable PWA on supported browsers when hosted via HTTPS; service-worker cached app shell |

### Local Companion (not yet a cloud AI agent)

Open **Ask FORWARD** (or press `Ctrl/⌘ + K`) and try:

```text
today
show goals
add task Review production architecture tomorrow
add note Startup idea: Research user needs
find deployment
complete task architecture
check habit reading
remind me at 14:00 to take a break
log expense ₹250 for Groceries
log sleep 8 hours
open notes
```

This is a deterministic **local command assistant**, not an LLM. It handles a defined set of actions and will decline commands it cannot reliably interpret. It reads your local data within the app, and writes only through a restricted action API. Richer conversational tool calling, approvals, and cloud sync will require a secure backend; see [Agent architecture](docs/AI_AGENT_DESIGN.md).

### Mobile preview

<img src="docs/images/mobile.png" alt="FORWARD 2027 mobile view" width="340" />

## Quick start

There is **no build step, package manager, API key, or account**.

1. Clone [this repository](https://github.com/AkashBommidi27/Forward-2027) or download it.
2. From its root directory, run:

   ```bash
   python -m http.server 8000
   ```

3. Open **http://localhost:8000** in your browser.
4. Go to **Settings & data**, adjust your focus, and start logging your progress.

You can also open `index.html` directly, but `file://` storage behavior varies across browsers, and service workers require a supported HTTP(S) origin. For reliable local development, use the local web server.

### Install on desktop or phone

Deploy the repository to a static **HTTPS** host (such as GitHub Pages, Cloudflare Pages, or Netlify), open the site in a supported browser, and choose **Install app** / **Add to Home Screen** when offered.

For **GitHub Pages**, open the repository's **Settings → Pages**, select **Deploy from a branch**, choose **main / (root)**, and save. After deployment, open the published URL in your browser. Availability and exact install steps depend on your browser and device.

> **Important:** Browser storage is tied to the site's origin. Data stored at `localhost`, a downloaded HTML file, and the published GitHub Pages URL is **not shared**. Use **Settings → Export backup** and **Restore backup** when switching origins or devices.

## How to use it through 2027

- **Daily:** Check off habits, manage the few tasks that matter, and optionally log wellness or finances.
- **Weekly:** Complete a reflection, review your consistency, and choose next week's focus.
- **Monthly:** Review milestones, update goals, and remove goals that no longer matter.
- **Quarterly:** Look back at the larger picture and revise the plan instead of blindly following it.
- **Regularly:** Export a JSON backup and store it somewhere you control.

## Architecture

This release uses **vanilla HTML, CSS, and JavaScript**. No backend or third-party SDKs are required.

```text
forward-2027/
├── index.html                 # App shell
├── app.css                    # Base design system and responsive styles
├── enhancements.css           # Responsive, accents, notes and companion surfaces
├── companion.js               # Notes UI and local command assistant
├── app.js                     # State, storage, screens, and interactions
├── sw.js                      # Service worker for offline app shell
├── manifest.webmanifest       # PWA metadata
├── icon.svg, icon-*.png       # PWA and touch icons
├── docs/
│   ├── images/               # Desktop/mobile screenshots
│   └── ARCHITECTURE.md        # Technical notes and data model
├── docs/AI_AGENT_DESIGN.md    # Secure future agent architecture
├── docs/MOBILE_STRATEGY.md    # PWA to mobile roadmap
├── docs/DECISIONS.md           # Architecture decision log
├── tests/                     # Dependency-free Node static smoke tests
├── .github/                   # Issue/PR templates and checks
├── README.md
├── ROADMAP.md
├── CHANGELOG.md
├── CONTRIBUTING.md
├── AGENTS.md                   # Context and guardrails for coding agents
├── SECURITY.md                 # Security and private reporting guidance
```

For implementation details and limitations, read [Architecture](docs/ARCHITECTURE.md) and the [decision log](docs/DECISIONS.md).

## Privacy, persistence & known limitations

- **Local-only data:** Entries are stored using browser `localStorage` on the current origin/device. There is **no cloud sync, account system, or remote database**. Clearing browser/site data can delete your progress.
- **Backups:** JSON export/restore is the supported way to move or recover data. Backups can contain deeply personal information—store them securely and do not commit them to Git.
- **Notifications:** Browser alerts are best effort while the page is open. They are **not** reliable background push notifications. For alerts when the app is closed, export your reminders as `.ics` and import them into a calendar service with its own notification settings.
- **Assistant:** The app includes a local command assistant with defined read/write actions, **not** an LLM. It does not contact an AI provider; a permission-aware AI agent is a future possibility.
- **Accounts:** Profile, appearance and privacy settings are local preferences, **not** a login system.
- **Privacy curtain:** A cosmetic on-screen blur, **not** encryption or protection against someone who can inspect the browser.
- **Security:** A restrictive Content Security Policy blocks outbound API connections and third-party scripts in this static release. Browser localStorage is not encrypted at rest. For sensitive records, prefer trusted devices and frequent backups.
- **Wellness and finance:** Logs are self-reported, not connected to clinical providers or bank accounts. This app does not provide medical or financial advice.
- **Date scope:** The seeded roadmap is specifically for **2027**. Multi-year support is on the roadmap.

The current code contains **no analytics, tracking SDKs, external JavaScript, or web-font requests**. Hosting the files on a third-party service may still involve that host's own infrastructure and logs.

## Testing and version control

Run the baseline, dependency-free static checks with Node.js:

```bash
npm run check
```

These checks validate syntax and static application contracts; browser end-to-end tests are planned. See [Git workflow](docs/GIT_WORKFLOW.md) for feature branches, pull requests, data-safety checks and releases. The first publication steps are in [PUBLISH.md](PUBLISH.md).

## Roadmap and collaboration

The next priorities are comprehensive browser tests, safer data migrations, secure authentication and sync, reliable background notifications, and then an optional LLM agent with scoped tool access. See [ROADMAP.md](ROADMAP.md) for release-oriented milestones.

- For proposed changes or bugs, open a GitHub issue using the included templates.
- Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.
- If you work with ChatGPT, Claude Code, Cursor, or other coding agents, start with [AGENTS.md](AGENTS.md).
- Record meaningful user-facing changes in [CHANGELOG.md](CHANGELOG.md).
- Review [SECURITY.md](SECURITY.md) before sharing any vulnerability reports or app data.

## Why this exists

Because meaningful personal growth is not one resolution or a perfect streak. It's a system of deliberate actions, honest reviews, and small improvements sustained over time.

**Build your next chapter. One intentional day at a time.**

---

**License:** No license has been selected yet. All rights are reserved by default; choose and add a `LICENSE` file before inviting external reuse or distribution.
