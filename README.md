# Aishwarya Deshmukh: Developer Portfolio

Personal portfolio with a dark theme, a purple accent and a custom AD monogram.

- **Frontend:** HTML, CSS, vanilla JavaScript, GSAP and ScrollTrigger
- **Backend:** Node.js and Express (serves the site and the GitHub activity API)
- **Contact form:** Formspree

## Features
- Animated opening sequence with the AD logo
- Animated hero, scroll reveals and project cards
- Live GitHub activity (contribution graph, profile stats, languages)
- Contact form with validation, loading, success and error states
- Reduced-motion support: animations switch off for users who prefer less motion

## Requirements
Node.js 18 or newer.

## Run locally
```bash
cd backend
npm install
```

Create a file named `backend/.env`:
```
PORT=5001
FRONTEND_ORIGIN=http://127.0.0.1:5500
GITHUB_TOKEN=your_github_token
GITHUB_USERNAME=aishwarya0031
```

Start the server:
```bash
npm start
```

Open **http://localhost:5001**. Express serves the frontend and the API together.

`.env` is ignored by git. Never commit it or share your token.

> Do not use Live Server for the full site. The GitHub graph loads from `/api/github/contributions`, which only exists on the Express server.

## Environment variables

| Variable | Purpose |
|---|---|
| `PORT` | Server port (default `5001`; hosts usually set it) |
| `FRONTEND_ORIGIN` | Allowed origin for cross-origin requests |
| `GITHUB_TOKEN` | Used by the server to read your contribution graph. Without it the graph shows "unavailable". |
| `GITHUB_USERNAME` | GitHub username (default `aishwarya0031`) |

## Contact form
The form sends messages directly to Formspree. The endpoint is the `API` constant in `frontend/js/main.js`:
```
https://formspree.io/f/xjyrrary
```

View messages in the dashboard: https://formspree.io/forms/xjyrrary/submissions

The Express route `POST /api/contact` still exists and saves to `backend/data/messages.json` (git-ignored), but the website does not use it.

## GitHub activity
- Contribution graph: `GET /api/github/contributions` (Express, uses `GITHUB_TOKEN`)
- Profile stats and languages: GitHub public REST API, called from the browser
- If a source fails, that block shows a link to the GitHub profile

## Project structure
```
frontend/
  index.html          page content
  css/                style.css, fx.css, intro.css, v2.css
  js/                 main.js, fx.js, intro.js, v2.js
  assets/             logo.svg, favicon.svg, profile.jpg, Resume.pdf
  assets/projects/    project screenshots
backend/
  server.js           Express server, security headers, API routes
  package.json
```

## Updating content
- **Resume:** replace `frontend/assets/Resume.pdf`
- **Photo:** replace `frontend/assets/profile.jpg`
- **Project screenshots:** replace files in `frontend/assets/projects/` and keep the same filenames: `storybloom.png`, `tradesphere.png`, `voting.png`, `syllabus-notes.png`, `regex.png`, `auth.png`
- **Projects, skills, timeline, Currently exploring:** edit `frontend/index.html`
- **Colors:** edit the variables at the top of `frontend/css/style.css`

## Deploy
Host the whole app on a service that runs Node.js (for example Render or Railway). Hosting only the `frontend` folder will break the GitHub graph.

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables: `GITHUB_TOKEN`, `GITHUB_USERNAME`, `FRONTEND_ORIGIN` (your live URL)

After deploying, send a test message and confirm it appears in the Formspree dashboard.

## Health check
`GET /api/health`
