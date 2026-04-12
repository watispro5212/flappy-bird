const express = require("express");
const compression = require("compression");
const helmet = require("helmet");
const path = require("path");
const https = require("https");
const http = require("http");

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

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    uptime: process.uptime() | 0,
    memory: Math.round(process.memoryUsage().rss / 1024 / 1024) + " MB",
  });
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