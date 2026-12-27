import { stageNames, securityNextStage, securitySummary, securityStageStates, stageSymbol } from "./skillsbar-demo-fixtures";
const command = "./bin/ask sdk start Skills/agent-ops/improve-agent-native --json --robot";
const scenarios = {
  security: { next: securityNextStage, summary: securitySummary, states: securityStageStates },
  identity: { next: 0, summary: "1 needs review · 8 awaiting proof", states: ["Review required", "Held", "Held", "Held", "Unproven", "Unproven", "Unproven", "Unproven", "Unproven"] },
  installed: { next: 0, summary: "Installed copy found · 9 stages unproven", states: Array<string>(9).fill("Unproven") },
};
let scenario: keyof typeof scenarios = "security";
let selected = securityNextStage;
const buttons = [...document.querySelectorAll<HTMLButtonElement>(".stage")];
const text = (id: string, value: string) => { const element = document.getElementById(id); if (element) element.textContent = value; };
const renderStages = () => {
  const data = scenarios[scenario];
  buttons.forEach((button, index) => {
    const state = data.states[index];
    button.setAttribute("aria-pressed", String(index === selected));
    button.setAttribute("aria-label", `Gate ${index + 1}: ${stageNames[index]}, ${state}${index === data.next ? ", next required" : ""}`);
    button.dataset.next = String(index === data.next);
    button.dataset.status = state;
    const symbol = button.querySelector(".stage-symbol");
    const label = button.querySelector(".stage-state");
    if (symbol) symbol.textContent = stageSymbol(state);
    if (label) label.textContent = state;
  });
};

const renderStatus = () => {
  const data = scenarios[scenario];
  document.querySelectorAll<HTMLButtonElement>(".scenario[aria-pressed]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.scenario === scenario)));
  text("origin", scenario === "installed" ? "Installed" : "Local");
  text("header-status", scenario === "installed" ? "Unproven" : "Needs attention");
  text("pipeline-summary", data.summary);
  text("gate-index", `Gate ${String(selected + 1).padStart(2, "0")} / 09`);
  text("next-required", selected === data.next ? "Next required" : `Next required: ${stageNames[data.next]}`);
  text("action-title", stageNames[selected]);
  text("detail-status", scenario === "security" && selected === securityNextStage ? "Review required · 1 critical · 2 high (synthetic)" : data.states[selected]);
};

const renderDetails = () => {
  const data = scenarios[scenario];
  text("action-detail", scenario === "installed" ? "Finding files does not establish checked source, registry version or completed lifecycle evidence. This installed copy has no checked-source link." : scenario === "identity" ? "The canonical package digest is missing. Later evidence cannot count until the source package is identified." : selected < securityNextStage ? "The example receipt matches the current package digest." : selected === securityNextStage ? "Full security receipt missing or malformed. Inspect findings before continuing." : "This stage awaits its own current package evidence. Security remains the next required check.");
  const detail = document.getElementById("detail-status");
  if (detail) {
    detail.dataset.status = data.states[selected];
    detail.dataset.next = String(selected === data.next);
  }
};

const renderCommands = () => {
  const canCopy = scenario === "identity" && selected === 0;
  const actions = document.getElementById("command-actions");
  const unavailable = document.getElementById("command-unavailable");
  if (actions) actions.hidden = !canCopy;
  if (unavailable) unavailable.hidden = canCopy;
  text("command-unavailable", scenario === "security" ? "Visual reference · no executable command" : "No command available for this stage");
};

const render = () => {
  const data = scenarios[scenario];
  renderStages();
  renderStatus();
  renderDetails();
  renderCommands();
  text("registry-state", scenario === "identity" ? "Example baseline" : scenario === "installed" ? "Not Linked" : "Unavailable");
  text("registry-description", scenario === "identity" ? "Synthetic historical example: score 66, 1.28× lift. Observation time unavailable. This is not a live registry result." : scenario === "installed" ? "No registry identity is assumed for an installed copy." : "No cached registry evidence in this fixture.");
  text("scenario-status", `${data.summary}. Inspecting ${stageNames[selected]}. Next required: ${stageNames[data.next]}.`);
};
const select = (index: number) => { selected = index; const disclosure = document.getElementById("command-disclosure"); if (disclosure instanceof HTMLDetailsElement) disclosure.open = false; text("copy-status", ""); render(); };
buttons.forEach((button, index) => {
  button.addEventListener("click", () => select(index));
  button.addEventListener("keydown", event => {
    const offsets: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }; const offset = offsets[event.key];
    if (event.key !== "Home" && event.key !== "End" && offset === undefined) return;
    event.preventDefault(); const next = event.key === "Home" ? 0 : event.key === "End" ? 8 : Math.max(0, Math.min(8, index + offset)); select(next); buttons[next].focus();
  });
});
document.querySelectorAll<HTMLButtonElement>(".scenario").forEach(button => button.addEventListener("click", () => { const key = button.dataset.scenario; if (key !== "security" && key !== "identity" && key !== "installed") return; scenario = key; select(scenarios[scenario].next); }));
document.querySelector("button#copy-command")?.addEventListener("click", async () => { try { await navigator.clipboard.writeText(command); text("copy-status", "Command copied. Nothing has been run."); } catch { const disclosure = document.getElementById("command-disclosure"); if (disclosure instanceof HTMLDetailsElement) disclosure.open = true; text("copy-status", "Clipboard unavailable. Select the command text and copy it manually."); } });
document.getElementById("refresh-demo")?.addEventListener("click", () => { render(); text("copy-status", "Example refreshed. Selection and evidence are unchanged."); });
render();
