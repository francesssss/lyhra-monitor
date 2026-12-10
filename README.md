# Lyhra Monitor

This is my model-monitoring dashboard for an AI financial-forecasting agent. It is the light working
companion to a governance framework I wrote on how to deploy such an agent safely in a
bank — design, model-risk controls. I wanted to build something that makes my theory tangible and will continue to work on building out a proper model and agent for this. 
I just wanted to begin with something easier.

> ⚠️ **Fictional & illustrative.** "Lyhra" is a made-up system and all data here is
> synthetic. This is a portfolio piece demonstrating how I would monitor an AI
> forecasting model — not a real system or real data.

## What it shows

- **Overall model health** — a traffic-light status rolled up from the worst current KRI.
- **KRI tiles** — forecast error (MAPE), input drift (PSI), human override rate, and
  data-quality failures, each evaluated against amber/red thresholds.
- **Charts** — forecast vs actual, drift (PSI) over time with threshold lines, and the
  override-rate trend.
- **Alerts** — recent threshold breaches.
- **Simulate drift event** — pushes the model into a failing state so you can watch the
  monitoring catch it live, then **Reset to healthy** to restore it.

## Why these metrics


This dashboard monitors an *AI* agent — and AI systems fail in ways ordinary
software doesn't. They hallucinate, they drift as the world moves away from their
training conditions, and they stay confidently wrong. Responsible-AI and
model-risk thinking (NIST AI RMF, PRA SS1/23, SR 11-7) all reach the same
conclusion: you can't validate an AI model once and walk away — you have to
monitor it continuously. These four metrics make that monitoring concrete:
accuracy and drift show whether the model still works, data quality guards what
goes into it, and the human override rate shows whether people still trust its
output — each tied to a threshold that triggers action. Turning "is this AI still
trustworthy?" into live, threshold-based signals is the core discipline of
governing AI in production, and this project is a small, working demonstration
of it.## Run it

No build step and nothing to install. Either open `index.html` directly in a browser,
or serve the folder (recommended, so paths resolve cleanly):

```bash
python3 -m http.server
# then open http://localhost:8000
```


## Tech

Plain HTML, CSS and JavaScript with [Chart.js](https://www.chartjs.org/) loaded from a
CDN. No frameworks, no dependencies to install.

## Structure

| File | Purpose |
|------|---------|
| `index.html` | Page layout |
| `css/styles.css` | Styling (dark "ops" theme) |
| `js/data.js` | Synthetic monitoring data + the drift-event simulator |
| `js/app.js` | Rendering, charts and interactivity |

## License

MIT — see [LICENSE](LICENSE).
