/*
 * app.js — renders Lyhra Monitor and wires up the controls.
 * You normally won't need to change this file; the two functions you write
 * live in js/data.js (simulateDriftEvent) and here (evaluateKRI, below).
 */

// A fresh copy of the baseline data. structuredClone deep-copies so that
// "Reset to healthy" always restores the original numbers.
function freshState(){ return structuredClone(LyhraData); }
let state = freshState();
const charts = {};

/* ===========================================================================
 * YOUR TASK #1 — KRI evaluation (the traffic-light logic).
 * ---------------------------------------------------------------------------
 * Return the string "green", "amber" or "red" for a value against its
 * thresholds. For every KRI here, direction is "up" (higher = worse), so:
 *     value >= red   -> "red"
 *     value >= amber -> "amber"
 *     otherwise      -> "green"
 * Example: evaluateKRI(12, 10, 20, "up")  ->  "amber"
 *
 * (Bonus, optional: also handle direction "down", where a LOWER value is
 *  worse — not needed for the current KRIs, but good defensive design.)
 * Right now it always returns "green", so every tile looks healthy. Your job
 * is to make it actually evaluate the thresholds.
 * =========================================================================== */
function evaluateKRI(value, amber, red, direction){
  // "down" means a LOWER value is worse, so the comparisons flip
  // (e.g. accuracy: amber at 80, red at 60 -- red is the smaller number).
  if (direction === "down") {
    if (value <= red) {
      return "red";
    }
    if (value <= amber) {
      return "amber";
    }
    return "green";
  }

  // "up" means a HIGHER value is worse (all current KRIs)
  if (value >= red) {
    return "red";
  }
  if (value >= amber) {
    return "amber";
  }
  return "green";
}

// ---- helpers ----
const RANK = { green:0, amber:1, red:2 };
function worst(statuses){
  return statuses.reduce((w,s)=> RANK[s] > RANK[w] ? s : w, "green");
}

// ---- renderers ----
function renderMeta(){
  const m = state.model;
  document.getElementById("modelMeta").innerHTML =
    `<div><b>${m.name}</b>${m.use}</div>` +
    `<div><b>${m.tier}</b>${m.classification}</div>` +
    `<div><b>Last validated</b>${m.lastValidated}</div>`;
}

function renderKris(){
  const statuses = state.kris.map(k => evaluateKRI(k.value, k.amber, k.red, k.direction));
  document.getElementById("kriGrid").innerHTML = state.kris.map((k, i) => {
    const s = statuses[i];
    return `<div class="kri ${s}">
      <span class="badge ${s}">${s}</span>
      <div class="label">${k.label}</div>
      <div class="value">${k.value}${k.unit}</div>
      <div class="thr">amber &ge; ${k.amber}${k.unit} &middot; red &ge; ${k.red}${k.unit}</div>
    </div>`;
  }).join("");
  return statuses;
}

function renderBanner(statuses){
  const s = worst(statuses);
  const label = { green:"Healthy", amber:"Watch", red:"Action required" }[s];
  const b = document.getElementById("statusBanner");
  b.className = `status-banner ${s}`;
  b.innerHTML =
    `<span class="status-dot status-${s}"></span>
     <div><b>Overall model health: ${label}</b>
     <div style="color:var(--muted);font-size:12px">Rolled up from the worst current KRI across accuracy, drift, override and data quality.</div></div>`;
}

function renderAlerts(){
  document.querySelector("#alertsTable tbody").innerHTML = state.alerts.map(a =>
    `<tr>
       <td>${a.time}</td>
       <td>${a.metric}</td>
       <td><span class="sev ${a.severity}">${a.severity}</span></td>
       <td>${a.message}</td>
       <td>${a.status}</td>
     </tr>`).join("");
}

// ---- charts (Chart.js) ----
function buildCharts(){
  Chart.defaults.color = "#8b96a5";
  Chart.defaults.borderColor = "#2a3240";

  charts.acc = new Chart(document.getElementById("accuracyChart"), {
    type:"line",
    data:{ labels: state.months, datasets:[
      { label:"Forecast", data: state.forecast, borderColor:"#388bfd", tension:.3 },
      { label:"Actual",   data: state.actual,   borderColor:"#2ea043", tension:.3, spanGaps:false }
    ]},
    options:{ plugins:{ legend:{ labels:{ boxWidth:12 } } } }
  });

  charts.drift = new Chart(document.getElementById("driftChart"), {
    type:"line",
    data:{ labels: state.weeks, datasets:[
      { label:"PSI",        data: state.psi,                      borderColor:"#d29922", tension:.3 },
      { label:"Amber 0.10", data: state.weeks.map(()=>0.10), borderColor:"#d29922", borderDash:[5,5], pointRadius:0 },
      { label:"Red 0.25",   data: state.weeks.map(()=>0.25), borderColor:"#da3633", borderDash:[5,5], pointRadius:0 }
    ]},
    options:{ scales:{ y:{ suggestedMax:0.35 } }, plugins:{ legend:{ labels:{ boxWidth:12 } } } }
  });

  charts.override = new Chart(document.getElementById("overrideChart"), {
    type:"bar",
    data:{ labels: state.weeks, datasets:[
      { label:"Override %", data: state.override, backgroundColor:"#388bfd" }
    ]},
    options:{ plugins:{ legend:{ display:false } } }
  });
}

function refreshCharts(){
  charts.acc.data.labels = state.months;
  charts.acc.data.datasets[0].data = state.forecast;
  charts.acc.data.datasets[1].data = state.actual;
  charts.acc.update();

  charts.drift.data.labels = state.weeks;
  charts.drift.data.datasets[0].data = state.psi;
  charts.drift.data.datasets[1].data = state.weeks.map(()=>0.10);
  charts.drift.data.datasets[2].data = state.weeks.map(()=>0.25);
  charts.drift.update();

  charts.override.data.labels = state.weeks;
  charts.override.data.datasets[0].data = state.override;
  charts.override.update();
}

function renderAll(){
  renderMeta();
  const statuses = renderKris();
  renderBanner(statuses);
  renderAlerts();
}

// ---- controls ----
document.getElementById("simulateBtn").addEventListener("click", () => {
  state = simulateDriftEvent(state);
  renderAll();
  refreshCharts();
});
document.getElementById("resetBtn").addEventListener("click", () => {
  state = freshState();
  renderAll();
  refreshCharts();
});

// ---- boot ----
buildCharts();
renderAll();
