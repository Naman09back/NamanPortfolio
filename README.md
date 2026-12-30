# Naman Pathak

My personal portfolio, built with Vite, JavaScript, CSS and Canvas. The pixel computer opens Bug Blaster, a small arcade game with keyboard and touch controls.

The project previews use local sample data. Each preview links to the original GitHub repository.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

## Production build

```sh
npm run build
npm run preview
```

The build writes static files to `dist/` with relative asset paths.

## Browser checks

With Google Chrome installed, run `npx playwright install webkit`. After building, use `node mobile.cjs` to test touch interactions and layouts in Chrome and WebKit.

For the desktop checks, start `npm run dev -- --port 5188` and run `node test.cjs` in another terminal.

## GitHub Pages

Select the `main` branch and `/docs` folder in Settings → Pages. After editing the site, run `npm run build:pages` and commit the updated `docs/` directory with the source changes.

## GitHub activity

The calendar fetches the public contribution history for Naman09back from [GitHub Contributions API](https://github-contributions-api.jogruber.de/) on page load, every 15 minutes while visible, and after reconnecting. GitHub and the feed may cache activity. If a request fails, the calendar labels the last successful local copy or the bundled snapshot with its date. No token is required.
