import { PRESETS, simulate, buildReport } from "./engine.js";

const form = document.querySelector("#controls");
const presetButtons = document.querySelector("#presetButtons");
const presetDescription = document.querySelector("#presetDescription");
let activePreset = "mayaComposition";
let latestResult = null;

const nodes = [
  ["Entry", "Event / audience"],
  ["Identity", "Namespace + merge"],
  ["Wait", "3 days"],
  ["Condition", "Profile freshness"],
  ["Consent gate", "Live permission"],
  ["Fatigue", "Cap at send"],
  ["Custom action", "Retry + idempotency"],
  ["Content", "Ugly-data fallback"],
  ["Observability", "Proof + reconciliation"],
  ["Exit", "Outcome"],
];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;",
  })[char]);
}

function readConfig() {
  const data = new FormData(form);
  const config = {};
  for (const element of form.elements) {
    if (!element.name) continue;
    if (element.type === "checkbox") config[element.name] = element.checked;
    else if (element.type === "number") config[element.name] = Number(data.get(element.name));
    else config[element.name] = data.get(element.name);
  }
  return config;
}

function writeConfig(config) {
  for (const element of form.elements) {
    if (!element.name || !(element.name in config)) continue;
    if (element.type === "checkbox") element.checked = Boolean(config[element.name]);
    else element.value = config[element.name];
  }
}

function nodeStatus(name, result) {
  const relevant = result.findings.filter((item) => item.node === name);
  if (relevant.some((item) => item.severity === "critical" || item.severity === "high")) return "error";
  if (relevant.length) return "warn";
  return "ok";
}

function render() {
  const result = simulate(readConfig());
  latestResult = result;
  document.querySelector("#score").textContent = result.readinessScore;
  document.querySelector("#verdict").textContent = result.verdict;
  document.querySelector("#scoreBar").style.width = `${result.readinessScore}%`;

  document.querySelector("#journey").innerHTML = nodes.map(([name, detail]) => `
    <article class="node ${nodeStatus(name, result)}">
      <b>${escapeHtml(name)}</b><span>${escapeHtml(detail)}</span>
    </article>`).join("");

  const metrics = [
    ["Customer sends", result.metrics.sends],
    ["Duplicate impacts", result.metrics.duplicateImpacts],
    ["Suppressed", result.metrics.suppressed],
    ["Downstream attempts", result.metrics.downstreamAttempts],
    ["Unknown outcomes", result.metrics.unknownOutcomes],
    ["Endpoint utilization", `${Math.round(result.metrics.utilization * 100)}%`],
  ];
  document.querySelector("#metrics").innerHTML = metrics.map(([label, value]) => `
    <article class="metric"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`).join("");

  document.querySelector("#findings").innerHTML = result.findings.length
    ? result.findings.map((item) => `
      <article class="finding ${item.severity}">
        <h3><span class="badge">${escapeHtml(item.severity)}</span>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.detail)}</p>
        <p><strong>Fix:</strong> ${escapeHtml(item.recommendation)}</p>
      </article>`).join("")
    : `<p class="empty">No material findings in this synthetic scenario. Keep the evidence record with the journey version.</p>`;

  document.querySelector("#timeline").innerHTML = result.timeline.map((item) => `
    <li class="${escapeHtml(item.status)}">
      <time>${escapeHtml(item.time)}</time>
      <span class="where">${escapeHtml(item.node)}</span>
      <div><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.detail)}</p></div>
    </li>`).join("");

  document.querySelector("#evidence").innerHTML = result.evidence.map((row) => `
    <tr>
      <td><strong>${escapeHtml(row.method)}</strong></td>
      <td>${escapeHtml(row.proves)}</td>
      <td>${escapeHtml(row.misses)}</td>
      <td class="status ${escapeHtml(row.status)}">${escapeHtml(row.status)}</td>
    </tr>`).join("");
}

for (const [key, preset] of Object.entries(PRESETS)) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = preset.label;
  button.dataset.preset = key;
  button.addEventListener("click", () => {
    activePreset = key;
    presetDescription.textContent = preset.description;
    writeConfig(preset.config);
    document.querySelectorAll("[data-preset]").forEach((item) => item.classList.toggle("active", item === button));
    render();
  });
  presetButtons.append(button);
}

form.addEventListener("input", () => {
  activePreset = "custom";
  presetDescription.textContent = "Custom scenario — change one condition at a time and watch the composition change.";
  document.querySelectorAll("[data-preset]").forEach((item) => item.classList.remove("active"));
  render();
});

document.querySelector("#copyReport").addEventListener("click", async () => {
  const label = PRESETS[activePreset]?.label || "Custom scenario";
  const report = buildReport(latestResult, label);
  try {
    await navigator.clipboard.writeText(report);
    document.querySelector("#copyStatus").textContent = "Evidence report copied.";
  } catch {
    document.querySelector("#copyStatus").textContent = "Clipboard unavailable in this browser; use Download JSON.";
  }
});

document.querySelector("#downloadJson").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(latestResult, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "ajo-failure-simulator-result.json";
  link.click();
  URL.revokeObjectURL(url);
});

writeConfig(PRESETS[activePreset].config);
presetDescription.textContent = PRESETS[activePreset].description;
document.querySelector(`[data-preset="${activePreset}"]`)?.classList.add("active");
render();
