# AI Quiz Challenge

An AI-powered quiz game built with Angular. Test your knowledge across multiple categories with questions generated in real-time by an AI backend.

## Features

- **AI-Generated Questions** — Each question is crafted on the fly by an AI model, so no two games are the same.
- **6 Categories** — Technology, Science, General Knowledge, History, Geography, and Sports.
- **3 Difficulty Levels** — Easy (10 pts), Medium (20 pts), and Hard (30 pts) per question, plus a time bonus.
- **10-Question Rounds** — 30-second timer per question with live stats for points, streak, and accuracy.
- **Instant Feedback** — See correct/incorrect results with explanations after each answer.
- **Score & Grade** — Final results screen with percentage, letter grade, best streak, and total points.
- **Fallback Questions** — Offline-ready with a built-in question bank if the AI backend is unavailable.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Angular 20 |
| Language | TypeScript 5.9 |
| Styling | SCSS with glassmorphism design |
| Fonts | Inter (Google Fonts) |
| HTTP | Angular HttpClient |
| AI Backend | Vercel-hosted API |
| Deployment | GitHub Pages |

## Getting Started

### Prerequisites

- Node.js 20+
- npm 9+

### Install & Run

```bash
npm install
ng serve
```

Open [http://localhost:4200](http://localhost:4200) in your browser.

### Build for Production

```bash
ng build
```

Output goes to `dist/ai-quiz-game/`.

## Project Structure

```
src/
├── index.html              # Entry HTML with favicon & fonts
├── styles.scss             # Global styles
├── main.ts                 # Bootstrap
└── app/
    ├── app.ts              # Root component (header, bg effects, footer)
    ├── app.html
    ├── app.scss
    ├── app.config.ts       # Providers (router, http, animations)
    ├── app.routes.ts       # Single-route config
    ├── models.ts           # Shared interfaces
    ├── components/
    │   └── quiz-form/      # Main quiz game component
    │       ├── quiz-form.ts
    │       ├── quiz-form.html
    │       └── quiz-form.scss
    └── services/
        └── quiz.ts         # Quiz API service
```

## How It Works

1. Pick a **category** and **difficulty** on the setup screen.
2. The app sends a prompt to the AI backend, which returns a unique quiz question.
3. Answer within 30 seconds — faster answers earn a time bonus.
4. After 10 questions, view your results with detailed stats.

## Deployment

The app auto-deploys to GitHub Pages via the workflow in `.github/workflows/deploy.yml` on pushes to `main`.

## License

MIT
