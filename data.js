/*
 * data.js — synthetic monitoring data for Lyhra Monitor
 * ---------------------------------------------------------------------------
 * Everything here is fictional. "Lyhra" is a made-up financial-forecasting
 * agent and none of these numbers are real. The data tells a simple story:
 * a model that is currently HEALTHY, which the "Simulate drift event" button
 * can push into a FAILING state so the dashboard can be seen to catch it.
 * ---------------------------------------------------------------------------
 */
const LyhraData = {
  model: {
    name: "Lyhra",
    use: "Financial-forecasting agent (FP&A / treasury)",
    tier: "Tier 1 — material",
    classification: "Advisory — no autonomous execution",
    lastValidated: "2026-10-15"
  },

  // Monthly forecast vs actual revenue (£m). The last two months have no
  // actuals yet (null) — you cannot score a forecast before the period closes.
  months:   ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
  forecast: [40.2, 41.0, 42.5, 43.1, 44.0, 45.2, 46.0, 46.8, 47.5, 48.1, 48.9, 49.5],
  actual:   [39.8, 41.4, 42.0, 43.6, 43.5, 45.9, 45.4, 47.3, 47.0, 48.7, null, null],

  // Weekly input-drift PSI (Population Stability Index).
  weeks: ["W1","W2","W3","W4","W5","W6","W7","W8","W9","W10","W11","W12"],
  psi:   [0.03,0.04,0.03,0.05,0.04,0.06,0.05,0.06,0.07,0.06,0.07,0.07],

  // Weekly human override rate (%) — how often reviewers change Lyhra's output.
  override: [6,7,6,8,7,9,8,7,9,8,8,8],

  // Current KRI values + thresholds. These mirror Section 7 of the governance
  // doc. direction "up" means a HIGHER value is worse (true for all of these).
  kris: [
    { id:"mape",     label:"Forecast error (MAPE)", value:6.2,  unit:"%", amber:10,   red:20,   direction:"up" },
    { id:"psi",      label:"Input drift (PSI)",     value:0.07, unit:"",  amber:0.10, red:0.25, direction:"up" },
    { id:"override", label:"Human override rate",   value:8,    unit:"%", amber:15,   red:25,   direction:"up" },
    { id:"dq",       label:"Data-quality failures", value:0,    unit:"",  amber:1,    red:3,    direction:"up" }
  ],

  alerts: [
    { time:"2026-11-28 09:12", metric:"Input drift (PSI)", severity:"amber",
      message:"PSI rose to 0.09 on the market-data feed", status:"Reviewed" },
    { time:"2026-11-15 14:03", metric:"Data quality", severity:"info",
      message:"Late GL feed, auto-recovered", status:"Closed" }
  ]
};

/* ===========================================================================
 * YOUR TASK #2 — the drift-event simulator.
 * ---------------------------------------------------------------------------
 * When the user clicks "Simulate drift event", app.js calls this with the
 * current `state` (a deep copy of LyhraData). Make the model look like it is
 * going bad, then return the modified state. Suggested behaviour:
 *   - Push the KRI values over their RED thresholds, e.g.
 *       mape -> ~22,  psi -> ~0.30,  override -> ~28,  dq -> ~2
 *     (loop over state.kris and set each .value by its id)
 *   - Bend the recent `actual` points away from `forecast`
 *     (e.g. knock a few £m off the last real actuals around index 7–9)
 *   - Ramp the tail of state.psi and state.override upward
 *   - Add a RED alert to the FRONT of state.alerts describing what happened,
 *     e.g. { time:"...", metric:"Input drift (PSI)", severity:"red",
 *            message:"PSI breached 0.25 — model suspended pending revalidation",
 *            status:"Open" }
 *   - return state;
 * Keep it simple; it only has to be convincing, not realistic physics.
 * =========================================================================== */
function simulateDriftEvent(state){
  // Job 1: push every KRI over its red line (the list order is mape, psi, override, dq)
  state.kris[0].value = 22;    // MAPE (red at 20)
  state.kris[1].value = 0.30;  // PSI (red at 0.25)
  state.kris[2].value = 28;    // override rate (red at 25)
  state.kris[3].value = 4;     // data-quality failures (red at 3)

  // Job 2: make recent actuals fall well short of the forecast
  state.actual[7] = 42.1;
  state.actual[8] = 40.5;
  state.actual[9] = 39.0;

  // Job 3: ramp up the last three weeks of PSI and override rate
  state.psi[9]  = 0.12;
  state.psi[10] = 0.21;
  state.psi[11] = 0.30;
  state.override[9]  = 14;
  state.override[10] = 21;
  state.override[11] = 28;

  // Job 4: add a red alert at the front of the list
  state.alerts.unshift({
    time: "2026-12-09 14:30",
    metric: "Input drift (PSI)",
    severity: "red",
    message: "PSI breached 0.25 — model suspended pending revalidation",
    status: "Open"
  });

  return state;
}
