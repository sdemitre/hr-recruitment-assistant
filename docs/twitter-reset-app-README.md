<!--
Delivery copy for https://github.com/sdemitre/twitter-reset-app
Cursor cannot push to that repository (GitHub App is only installed on
hr-recruitment-assistant). Paste everything below this comment over
README.md in sdemitre/twitter-reset-app on branch cursor/readme-ecfe,
or install the Cursor GitHub App on twitter-reset-app and re-run the agent.
-->

# Twitter Clone — Algorithmic Reset

A Twitter/X-style Next.js demo that shows how a personalized “For You” feed forms from your interactions — and how a **Hard Reset** can wipe that interest graph and return ranking to a neutral state.

**Live demo:** [https://twitter-reset-app.vercel.app/](https://twitter-reset-app.vercel.app/)  
**Repository:** [sdemitre/twitter-reset-app](https://github.com/sdemitre/twitter-reset-app)

## What it demonstrates

Social feeds often rank content from a profile of topics you’ve engaged with. This app makes that loop visible:

1. You view and like posts about certain topics (tech, travel, food, etc.).
2. An **interest graph** updates in real time (debug panel, bottom-right).
3. The **For You** feed reorders toward topics you engage with most.
4. **Hard Reset** clears the graph so the feed is mixed / exploratory again.

## Features

- **Algorithmic feed** — Posts are scored and sorted from your topic interest weights
- **Interest scoring** — Views and likes accumulate per-topic scores that drive ranking
- **Hard Reset** — Confirmation modal, then wipe interests and reload a neutral feed
- **Refresh Feed** — Re-fetch the ranked feed without clearing your profile
- **Algorithm debug panel** — Live interest scores in the bottom-right corner
- **Rich mock posts** — Text, images, video, and news-card content (~20 seeded posts)
- **Twitter-like UI** — Sidebar nav, trending panel, and “Who to follow”

## Algorithmic feed & interest scoring

Core logic lives in `src/lib/store.ts`.

### Building the interest graph

Each post has a `topic` (e.g. `tech`, `travel`, `food`, `health`). Interactions update `currentUser.interests[topic]`:

| Action | Weight | How it is recorded |
|--------|--------|--------------------|
| **View** | `+1` | IntersectionObserver: ~1 second visible at ≥70% of the card |
| **Like** | `+5` | Heart button on the post (one like per post in the UI) |

Likes outweigh views so deliberate engagement steers the feed faster than passive scrolling.

### Ranking the feed (`getFeed()`)

- **No interests yet** → return a **shuffled** copy of the mock posts (neutral / exploratory).
- **With interests** → sort posts by  
  `score = interests[topic] + randomNoise(0..2)`  
  descending. Light noise keeps the order from feeling fully deterministic.

Use **Refresh Feed** in the sidebar after liking content to pull a newly ranked list from `GET /api/feed`.

### Topics in the seed data

`tech`, `food`, `space`, `animals`, `finance`, `lifestyle`, `entertainment`, `politics`, `health`, `travel`

## Hard Reset

**Hard Reset** is the product’s main control for “start over” on the algorithm:

1. Click **HARD RESET** in the left sidebar.
2. Confirm in the modal (“Yes, Reset Everything”).
3. The client calls `POST /api/reset`, which runs `resetSystem()`:
   - Clears `currentUser.interests` to `{}`
   - Clears recorded interaction history
4. The browser does a full navigation to `/` so client state and the feed reload as neutral.

Until you interact again, `getFeed()` returns a shuffled mix. The debug panel shows “No data recorded / Algorithm is neutral.”

This is intentionally destructive for the demo profile — it does not delete the mock posts themselves, only your learned preferences.

## Setup

### Requirements

- Node.js 18+
- npm (or yarn / pnpm / bun)

### Install & run

```bash
git clone https://github.com/sdemitre/twitter-reset-app.git
cd twitter-reset-app
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production server |
| `npm run lint` | Run ESLint |

No environment variables are required for the local demo. State is held in memory on the Next.js server (with a `global` singleton so Hot Reload in development does not wipe the interest graph).

## API routes

| Method | Path | Body | Description |
|--------|------|------|-------------|
| `GET` | `/api/feed` | — | Ranked (or shuffled) feed for the current user |
| `GET` | `/api/user` | — | Current user profile and interest graph |
| `POST` | `/api/interact` | `{ "postId": string, "type": "like" \| "view" }` | Record an interaction and return the updated profile |
| `POST` | `/api/reset` | — | Clear interests and interaction history (Hard Reset) |

Example interact call:

```bash
curl -X POST http://localhost:3000/api/interact \
  -H 'Content-Type: application/json' \
  -d '{"postId":"1","type":"like"}'
```

Example reset:

```bash
curl -X POST http://localhost:3000/api/reset
```

## Project structure

```text
twitter-reset-app/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── feed/route.ts      # Ranked / shuffled feed
│   │   │   ├── interact/route.ts  # Record likes / views
│   │   │   ├── reset/route.ts     # Hard Reset
│   │   │   └── user/route.ts      # Interest graph
│   │   ├── layout.tsx             # Shell, sidebar, trending
│   │   ├── page.tsx               # For You feed + debug view
│   │   └── globals.css
│   ├── components/
│   │   ├── Feed.tsx               # Fetches /api/feed, listens for refresh
│   │   ├── PostCard.tsx           # Views, likes, media rendering
│   │   ├── Sidebar.tsx
│   │   ├── RefreshButton.tsx
│   │   ├── ResetButton.tsx        # Hard Reset + confirmation modal
│   │   └── DebugView.tsx          # Live interest graph UI
│   └── lib/
│       └── store.ts               # Mock posts, scoring, ranking, reset
└── public/
```

## Tech stack

- [Next.js](https://nextjs.org/) 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- In-memory store via API routes (no database)

## Notes

- State lives in memory on the server (not a database). On serverless hosts such as Vercel, resets and interest updates apply to the current instance and may not persist across cold starts or multiple instances.
- This is a product / algorithm demo, not a production social network.

## License

No license has been specified for this repository yet.
