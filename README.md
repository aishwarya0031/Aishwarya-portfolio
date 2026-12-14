# Aishwarya Deshmukh: Developer Portfolio

Dark, purple-accented portfolio with a custom AD monogram. Frontend: HTML, CSS and vanilla JavaScript with GSAP. Backend: Node.js and Express.

## Run it (one command)
Requires Node.js 18+.
```bash
cd backend
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm start
```
Open **http://localhost:5000**. Express serves the frontend and the API together, so the contact form works with no extra setup.

### Alternative: VS Code Live Server
Run the backend as above, then open `frontend/index.html` with Live Server (`http://127.0.0.1:5500` or `http://localhost:5500`). The form posts to `http://localhost:5000`. For another origin, set `FRONTEND_ORIGIN` in `backend/.env`, or set `window.PORTFOLIO_API_URL` before `js/main.js` loads.

## Structure
```
frontend/
  index.html          all sections and content
  css/style.css       design tokens (top of file) and styles
  js/main.js          loader, nav, GSAP animation, GitHub data, contact form
  assets/             logo.svg (lockup), favicon.svg, optional profile.jpg / resume.pdf
  assets/projects/    optional project screenshots
backend/
  server.js           Express API, security middleware, static hosting
  data/messages.json  saved contact messages
```

## Things to add
- `frontend/assets/profile.jpg`: shown in the hero arch. Without it the AD monogram is shown.
- `frontend/assets/resume.pdf`: used by the Resume and Download buttons.
- Project screenshots in `frontend/assets/projects/`, named `storybloom.png`, `tradesphere.png`, `voting.png`, `syllabus-notes.png`, `regex.png`, `auth.png`. Cards show a neutral placeholder until a file exists.
- Live demo links: add an `<a>` next to the GitHub link on a card only when a demo exists.

## Editing content
- **Currently exploring:** edit the `<ul class="explore">` list in `index.html` (marked with an EDIT HERE comment).
- **Colours:** change the variables at the top of `css/style.css`.

## GitHub activity
Loaded in the browser at page load: the contribution graph from `github-contributions-api.jogruber.de` (a third-party service), and profile counts and languages from the GitHub REST API. Language percentages are by number of repositories (primary language). If a service is down or rate-limited, that block shows a link to your GitHub profile instead. Results are cached for an hour per browser session.

## Contact form
`POST /api/contact` validates every field, rate-limits to 10 requests per 15 minutes per IP, and saves messages to `backend/data/messages.json`. **It does not send email.** Read messages in that file. For production, use a database or an email provider, set `FRONTEND_ORIGIN` to your exact domain, and serve over HTTPS.

## Fixes to the original backend
- The localhost CORS pattern had doubled backslashes and never matched, so `http://localhost:5500` was rejected.
- The email pattern excluded the letter "s", so addresses such as `sam@example.com` failed validation.
- Malformed JSON now returns 400 instead of 500.

## Accessibility and motion
Semantic landmarks, skip link, visible focus, labelled form fields with inline errors, and keyboard-operable menu (Esc closes it). With `prefers-reduced-motion`, the loader, GSAP animation, cursor glow and magnetic buttons are all disabled. The cursor glow and magnetic buttons only run on devices with a mouse.
