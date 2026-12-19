
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const fs = require("fs");
const path = require("path");

const app = express();

// Render provides PORT automatically.
const PORT = Number(process.env.PORT) || 5001;
const HOST = "0.0.0.0";

const allowedOrigin = process.env.FRONTEND_ORIGIN || "";

const dataDir = path.join(__dirname, "data");
const messagesFile = path.join(dataDir, "messages.json");

// --------------------------------------------------
// SECURITY
// --------------------------------------------------

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "script-src": ["'self'", "https://cdnjs.cloudflare.com"],
        "style-src": [
          "'self'",
          "'unsafe-inline'",
          "https://fonts.googleapis.com"
        ],
        "font-src": [
          "'self'",
          "https://fonts.gstatic.com"
        ],
        "connect-src": [
          "'self'",
          "https://api.github.com",
          "https://github-contributions-api.jogruber.de",
          "https://formspree.io"
        ],
        "img-src": ["'self'", "data:", "https:"]
      }
    }
  })
);

// --------------------------------------------------
// CORS
// --------------------------------------------------

app.use(
  cors({
    origin(origin, callback) {
      // Requests without an Origin header are allowed.
      // This includes health checks and server-to-server calls.
      if (!origin) {
        return callback(null, true);
      }

      // When FRONTEND_ORIGIN is configured, allow that origin.
      if (allowedOrigin && origin === allowedOrigin) {
        return callback(null, true);
      }

      // Allow localhost during development.
      if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin is not allowed by CORS"));
    }
  })
);

app.use(express.json({ limit: "20kb" }));

// --------------------------------------------------
// DATA STORAGE
// --------------------------------------------------

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

if (!fs.existsSync(messagesFile)) {
  fs.writeFileSync(messagesFile, "[]", "utf8");
}

// --------------------------------------------------
// HEALTH CHECK
// --------------------------------------------------

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "Aishwarya Portfolio API",
    timestamp: new Date().toISOString()
  });
});

// --------------------------------------------------
// GITHUB CONTRIBUTIONS API
// Includes eligible private contributions.
// Uses GitHub's authenticated contribution calendar.
// --------------------------------------------------

app.get("/api/github/contributions", async (_req, res) => {
  const token = process.env.GITHUB_TOKEN;
  const username = process.env.GITHUB_USERNAME || "aishwarya0031";

  if (!token) {
    return res.status(500).json({
      message: "GitHub token is not configured."
    });
  }

  const to = new Date();
  const from = new Date(to);
  from.setFullYear(from.getFullYear() - 1);

  const query = `
    query ($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                weekday
                contributionCount
                color
              }
            }
          }
        }
      }
    }
  `;

  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/vnd.github+json"
      },
      body: JSON.stringify({
        query,
        variables: {
          login: username,
          from: from.toISOString(),
          to: to.toISOString()
        }
      })
    });

    const result = await response.json();

    if (
      !response.ok ||
      result.errors ||
      !result.data?.user?.contributionsCollection?.contributionCalendar
    ) {
      console.error(
        "GitHub GraphQL error:",
        result.errors || result.message
      );

      return res.status(502).json({
        message: "Could not retrieve GitHub contributions."
      });
    }

    const calendar =
      result.data.user.contributionsCollection.contributionCalendar;

    const contributions = calendar.weeks.flatMap(week =>
      week.contributionDays.map(day => ({
        date: day.date,
        count: day.contributionCount,
        level: day.contributionCount === 0 ? 0 : 1,
        color: day.color
      }))
    );

    return res.status(200).json({
      username,
      range: {
        from: from.toISOString(),
        to: to.toISOString()
      },
      total: {
        lastYear: calendar.totalContributions
      },
      totalContributions: calendar.totalContributions,
      weeks: calendar.weeks,
      contributions
    });

  } catch (error) {
    console.error(
      "GitHub contribution request failed:",
      error.message
    );

    return res.status(502).json({
      message: "GitHub contribution service is unavailable."
    });
  }
});

// --------------------------------------------------
// CONTACT FORM RATE LIMITER
// --------------------------------------------------

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    message: "Too many submissions. Please try again later."
  }
});

// --------------------------------------------------
// CONTACT FORM API
// --------------------------------------------------

app.post("/api/contact", contactLimiter, (req, res) => {
  const clean = value =>
    typeof value === "string" ? value.trim() : "";

  const name = clean(req.body?.name);
  const email = clean(req.body?.email);
  const subject = clean(req.body?.subject);
  const message = clean(req.body?.message);

  if (!name || !email || !subject || !message) {
    return res.status(400).json({
      message: "Please complete all fields."
    });
  }

  if (
    name.length > 80 ||
    email.length > 120 ||
    subject.length > 120 ||
    message.length > 2000
  ) {
    return res.status(400).json({
      message: "One or more fields exceed the allowed length."
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      message: "Please provide a valid email address."
    });
  }

  try {
    const messages = JSON.parse(
      fs.readFileSync(messagesFile, "utf8")
    );

    messages.push({
      id: Date.now().toString(),
      name,
      email,
      subject,
      message,
      receivedAt: new Date().toISOString()
    });

    fs.writeFileSync(
      messagesFile,
      JSON.stringify(messages, null, 2),
      "utf8"
    );

    return res.status(201).json({
      message: "Message received successfully."
    });

  } catch (error) {
    console.error("Could not save contact message:", error);

    return res.status(500).json({
      message: "Could not save your message. Please try again."
    });
  }
});

// --------------------------------------------------
// SERVE FRONTEND
// --------------------------------------------------

app.use(
  express.static(path.join(__dirname, "..", "frontend"))
);

// --------------------------------------------------
// 404 HANDLER
// --------------------------------------------------

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found."
  });
});

// --------------------------------------------------
// ERROR HANDLER
// --------------------------------------------------

app.use((error, _req, res, _next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Invalid request body."
    });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({
      message: "Request is too large."
    });
  }

  if (error.message === "Origin is not allowed by CORS") {
    return res.status(403).json({
      message: error.message
    });
  }

  console.error("Server error:", error);

  return res.status(500).json({
    message: "Internal server error."
  });
});

// --------------------------------------------------
// START SERVER - RENDER COMPATIBLE
// --------------------------------------------------

app.listen(PORT, HOST, () => {
  console.log("======================================");
  console.log(" Aishwarya Portfolio API");
  console.log("======================================");
  console.log(`Server listening on ${HOST}:${PORT}`);
  console.log(`Health check: /api/health`);
  console.log(`GitHub API: /api/github/contributions`);
  console.log("======================================");
});
