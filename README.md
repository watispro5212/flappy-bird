# 🐦 Flappy Bird

A polished Flappy Bird clone built with HTML5 Canvas — zero external assets, runs anywhere.

## Features

- **Synthesized sound effects** — flap, score, hit, death, medals via Web Audio API (no audio files)
- **Medal system** — Bronze (10+), Silver (20+), Gold (30+), Platinum (40+)
- **Progressive difficulty** — gap shrinks and speed increases every 8 points
- **Parallax scrolling** — clouds, two mountain layers, textured ground
- **Screen shake & flash** on death
- **Floating +1 popups** and particle bursts on scoring
- **Persistent high score** saved to localStorage
- **Fully responsive** — scales to any screen, works on mobile and desktop
- **Self-ping keep-alive** — server pings itself every 10 min to prevent Render sleep

## Project Structure

```
flappy-bird/
├── public/
│   └── index.html      ← the entire game (single file, no deps)
├── server.js            ← Express server with compression, security, self-ping
├── package.json
├── render.yaml          ← Render deploy blueprint
├── .gitignore
└── README.md
```

## Local Development

```bash
npm install
npm run dev
# → http://localhost:3000
```

## Deploy to Render (Free Tier)

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/flappy-bird.git
git push -u origin main
```

### Step 2 — Create Web Service on Render

1. Go to [render.com](https://render.com) and sign in with GitHub
2. Click **New → Web Service**
3. Connect your `flappy-bird` repository
4. Render auto-detects settings from `render.yaml`. Verify:
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Plan:** Free
5. Click **Deploy**

Your game goes live at `https://flappy-bird-xxxx.onrender.com`

### Step 3 — Keep It Alive 24/7

The server already includes a **built-in self-ping** that hits `/health` every 10 minutes using the `RENDER_EXTERNAL_URL` environment variable (auto-set by Render). This alone should prevent most spin-downs.

For extra reliability, add a free external monitor as a backup:

**UptimeRobot (recommended):**
1. Sign up free at [uptimerobot.com](https://uptimerobot.com)
2. Add a new HTTP(s) monitor
3. Set URL to `https://your-app.onrender.com/health`
4. Set interval to **5 minutes**
5. Save — done

## Controls

| Input              | Action |
|--------------------|--------|
| `Space` / `↑` / `W` | Flap   |
| Click / Tap screen  | Flap   |

## Tech Stack

- **Game:** Vanilla HTML5 Canvas + Web Audio API (zero dependencies)
- **Server:** Express + Helmet (security headers) + Compression (gzip)
- **Deploy:** Render free tier with self-ping keep-alive

## License

MIT