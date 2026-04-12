# Flappy Bird

A retro-styled Flappy Bird game deployed on Render's free tier.

## Deploy Instructions

### 1. Push to GitHub

```bash
# Create a new repo on github.com, then:
cd flappy-bird
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/flappy-bird.git
git push -u origin main
```

### 2. Deploy on Render

1. Go to [render.com](https://render.com) and sign in with GitHub
2. Click **New → Web Service**
3. Connect your `flappy-bird` repository
4. Render will auto-detect settings from `render.yaml`, but verify:
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Plan:** Free
5. Click **Deploy**

Your game will be live at `https://flappy-bird-XXXX.onrender.com`

### 3. Keep It Alive (Free Tier Spins Down After 15 Min)

Render's free tier sleeps after 15 minutes of no traffic. Use one of these **free** services to ping your site every 5–14 minutes:

**Option A — UptimeRobot (recommended):**
1. Sign up at [uptimerobot.com](https://uptimerobot.com) (free)
2. Add a new monitor:
   - **Monitor Type:** HTTP(s)
   - **URL:** `https://your-app.onrender.com/health`
   - **Monitoring Interval:** 5 minutes
3. Done — it will ping your app and keep it awake

**Option B — cron-job.org:**
1. Sign up at [cron-job.org](https://cron-job.org) (free)
2. Create a cron job:
   - **URL:** `https://your-app.onrender.com/health`
   - **Schedule:** Every 5 minutes
3. Save and enable

## Controls

- **Desktop:** Spacebar or click
- **Mobile:** Tap the screen