require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;
const allowedOrigin = process.env.FRONTEND_ORIGIN || "http://127.0.0.1:5500";
const dataDir = path.join(__dirname, "data");
const messagesFile = path.join(dataDir, "messages.json");

// Helmet defaults plus the few external hosts the frontend needs (GSAP CDN, Google Fonts, GitHub data).
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      "script-src": ["'self'", "https://cdnjs.cloudflare.com"],
      "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      "font-src": ["'self'", "https://fonts.gstatic.com"],
      "connect-src": [
  "'self'",
  "https://api.github.com",
  "https://github-contributions-api.jogruber.de",
  "https://formspree.io"],
      "img-src": ["'self'", "data:"]
    }
  }
}));
app.use(cors({
  origin(origin, callback) {
    if (!origin || origin === allowedOrigin || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Origin is not allowed by CORS"));
  }
}));
app.use(express.json({ limit: "20kb" }));

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many submissions. Please try again later." }
});

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(messagesFile)) fs.writeFileSync(messagesFile, "[]", "utf8");

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "Aishwarya Portfolio API" });
});

app.post("/api/contact", contactLimiter, (req, res) => {
  const clean = value => typeof value === "string" ? value.trim() : "";
  const name = clean(req.body?.name);
  const email = clean(req.body?.email);
  const subject = clean(req.body?.subject);
  const message = clean(req.body?.message);

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ message: "Please complete all fields." });
  }
  if (name.length > 80 || email.length > 120 || subject.length > 120 || message.length > 2000) {
    return res.status(400).json({ message: "One or more fields exceed the allowed length." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Please provide a valid email address." });
  }

  try {
    const messages = JSON.parse(fs.readFileSync(messagesFile, "utf8"));
    messages.push({ id: Date.now().toString(), name, email, subject, message, receivedAt: new Date().toISOString() });
    fs.writeFileSync(messagesFile, JSON.stringify(messages, null, 2), "utf8");
    return res.status(201).json({ message: "Message received successfully." });
  } catch (error) {
    console.error("Could not save contact message:", error);
    return res.status(500).json({ message: "Could not save your message. Please try again." });
  }
});

// Serve the frontend too, so `npm start` alone gives a working site at http://localhost:5000
app.use(express.static(path.join(__dirname, "..", "frontend")));

app.use((error, _req, res, _next) => {
  if (error.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid request body." });
  if (error.type === "entity.too.large") return res.status(413).json({ message: "Request is too large." });
  if (error.message === "Origin is not allowed by CORS") return res.status(403).json({ message: error.message });
  console.error(error);
  res.status(500).json({ message: "Internal server error." });
});

app.listen(PORT, () => console.log(`Portfolio API running at http://localhost:${PORT}`));
