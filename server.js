const express = require("express");
const compression = require("compression");
const helmet = require("helmet");
const path = require("path");
const https = require("https");
const http = require("http");
const fs = require("fs").promises;

const app = express();
const PORT = process.env.PORT || 3000;
const RENDER_URL = process.env.RENDER_EXTERNAL_URL; // auto-set by Render
const SELF_PING_INTERVAL = 10 * 60 * 1000; // 10 minutes

// ── Security ──────────────────────────────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:"],
      },
    },
  })
);

// ── Compression ───────────────────────────────────────────────────────
app.use(compression({ level: 6, threshold: 1024 }));

// ── JSON parsing ──────────────────────────────────────────────────────
app.use(express.json());

// ── Static files with aggressive caching ──────────────────────────────
app.use(
  express.static(path.join(__dirname, "public"), {
    maxAge: "7d",
    etag: true,
    lastModified: true,
    immutable: false,
  })
);

// ── Routes ────────────────────────────────────────────────────────────
app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/login", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});

app.get("/signup", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "signup.html"));
});

app.get("/leaderboard", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "leaderboard.html"));
});

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    uptime: process.uptime() | 0,
    memory: Math.round(process.memoryUsage().rss / 1024 / 1024) + " MB",
  });
});

// ── API Routes ────────────────────────────────────────────────────────
app.post("/api/signup", async (req, res) => {
  const { username, password, email } = req.body;
  if (!username || !password || !email) {
    return res.status(400).json({ message: "All fields required" });
  }
  let users = [];
  try {
    users = JSON.parse(await fs.readFile(path.join(__dirname, "users.json"), "utf8"));
  } catch {}
  if (users.find((u) => u.username === username)) {
    return res.status(400).json({ message: "Username taken" });
  }
  users.push({ username, password, email });
  await fs.writeFile(path.join(__dirname, "users.json"), JSON.stringify(users));
  res.json({ message: "User created" });
});

app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;
  let users = [];
  try {
    users = JSON.parse(await fs.readFile(path.join(__dirname, "users.json"), "utf8"));
  } catch {}
  const user = users.find((u) => u.username === username && u.password === password);
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }
  res.json({ user: { username: user.username, email: user.email } });
});

app.get("/api/scores", async (req, res) => {
  let scores = [];
  try {
    scores = JSON.parse(await fs.readFile(path.join(__dirname, "scores.json"), "utf8"));
  } catch {}
  scores.sort((a, b) => b.score - a.score);
  res.json(scores.slice(0, 10));
});

app.post("/api/scores", async (req, res) => {
  const { username, score } = req.body;
  if (!username || score == null) {
    return res.status(400).json({ message: "Username and score required" });
  }
  let scores = [];
  try {
    scores = JSON.parse(await fs.readFile(path.join(__dirname, "scores.json"), "utf8"));
  } catch (e) {
    scores = [];
  }
  scores.push({ username, score, timestamp: new Date().toISOString() });
  try {
    await fs.writeFile(path.join(__dirname, "scores.json"), JSON.stringify(scores, null, 2));
    res.json({ message: "Score submitted successfully" });
  } catch (e) {
    console.error("Error writing scores file:", e);
    res.status(500).json({ message: "Error saving score" });
  }
});

// ── 404 fallback ──────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).redirect("/"));

// ── Start server ──────────────────────────────────────────────────────
const server = app.listen(PORT, () => {
  console.log(`🐦 Flappy Bird live on port ${PORT}`);
  startSelfPing();
});

// ── Self-ping keep-alive ──────────────────────────────────────────────
// Pings its own /health endpoint every 10 min so Render doesn't spin down.
// Works alongside external monitors (UptimeRobot) as a safety net.
let pingTimer = null;

function startSelfPing() {
  if (!RENDER_URL) {
    console.log("⏸  No RENDER_EXTERNAL_URL — self-ping disabled (local dev)");
    return;
  }

  console.log(`🏓 Self-ping enabled → ${RENDER_URL}/health every 10 min`);

  pingTimer = setInterval(() => {
    const url = `${RENDER_URL}/health`;
    const client = url.startsWith("https") ? https : http;

    client
      .get(url, (res) => {
        res.resume(); // drain response
        console.log(`🏓 Self-ping OK (${res.statusCode})`);
      })
      .on("error", (err) => {
        console.error(`🏓 Self-ping failed: ${err.message}`);
      });
  }, SELF_PING_INTERVAL);
}

// ── Graceful shutdown ─────────────────────────────────────────────────
function shutdown(signal) {
  console.log(`\n${signal} received — shutting down gracefully`);
  clearInterval(pingTimer);
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));