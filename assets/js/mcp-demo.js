/**
 * Vision::AI — Autonomous Multi-Agent & MCP Execution Simulator
 * Interactive step-by-step trace showcasing MCP tool invocations, schema validation & deterministic guardrails.
 */
window.initMcpSimulator = function () {
  const SCENARIOS = {
    erp: {
      steps: [
        { agent: "INGEST_AGENT", tool: "mcp://ocr.parse_document", ms: 240, badge: "PARSED", detail: "Extracted INV-2026-0841 · Vendor: Northwind Logistics · Total: 990.77 EUR (conf: 0.994)" },
        { agent: "ERP_BRIDGE", tool: "mcp://erp_sql.match_po", ms: 185, badge: "MATCHED", detail: "Matched PO-4491 in PostgreSQL ERP · Delta vs contract: 0.00 EUR" },
        { agent: "GUARDRAIL", tool: "policy://deterministic.verify", ms: 42, badge: "PASS", detail: "Schema valid · VAT PL5213984120 active in VIES · Subtotal + 23% VAT == 990.77 EUR" },
        { agent: "LEDGER_AGENT", tool: "mcp://accounting.stage_entry", ms: 310, badge: "COMMITTED", detail: "Posted draft entry #JE-99412 · Zero hallucinations · Full audit trail archived" }
      ]
    },
    intel: {
      steps: [
        { agent: "CRAWLER_AGENT", tool: "mcp://playwright.scan_feeds", ms: 620, badge: "FETCHED", detail: "Scanned 6 B2B tender & marketplace feeds · 142 raw entries collected" },
        { agent: "DEDUP_ENGINE", tool: "mcp://sqlite.deduplicate", ms: 55, badge: "INDEXED", detail: "Removed 118 seen items · 24 net-new opportunities passed to scoring" },
        { agent: "SCORER_AGENT", tool: "mcp://llm.score_weighted", ms: 410, badge: "RANKED", detail: "Top match Score 94/100: Headless ComfyUI Pipeline ($6,500 est.) · 0 red flags" },
        { agent: "OUTREACH_MCP", tool: "mcp://crm.create_brief", ms: 190, badge: "DISPATCHED", detail: "Drafted custom technical proposal & pushed priority alert to executive Slack" }
      ]
    },
    qa: {
      steps: [
        { agent: "STUDIO_API", tool: "mcp://comfyui.queue_dag", ms: 840, badge: "RENDERED", detail: "Dispatched Flux.2 + ControlNet batch (24 SKU variants) to serverless GPU worker" },
        { agent: "VLM_JUDGE", tool: "mcp://florence2.eval_label", ms: 290, badge: "CHECKED", detail: "OCR & geometry diff verified 23/24 renders · 1 minor label warp flagged on #17" },
        { agent: "AUTO_HEAL", tool: "mcp://comfyui.rerender_node", ms: 460, badge: "HEALED", detail: "Invalidated only frame #17 (disk-first cache) · Re-rendered with lock strength 0.96 -> PASS" },
        { agent: "CDN_AGENT", tool: "mcp://edge.publish_pack", ms: 165, badge: "LIVE", detail: "Upscaled 4x (300 DPI) · Published 9:16, 1:1 & 16:9 campaign pack to client CDN" }
      ]
    },
    mpzp: {
      steps: [
        { agent: "GIS_AGENT", tool: "mcp://geoportal.fetch_parcel", ms: 310, badge: "MAPPED", detail: "Retrieved parcel #142/8 geometry (4,850 m²) · Checked ISOK flood maps & road access" },
        { agent: "ZONING_LLM", tool: "mcp://mpzp_pdf.extract_rules", ms: 540, badge: "PARSED", detail: "Parsed MPZP Resolution #XLII/318 (zone MW/U): max height 18m, INT 1.80, PBC min. 25%" },
        { agent: "GUARDRAIL", tool: "policy://zoning.verify_limits", ms: 78, badge: "PASS", detail: "Verified 6m setback envelope & 1.2 parking ratio · Zero heritage or ecological blockers" },
        { agent: "FEASIBILITY", tool: "mcp://analytics.calc_pum", ms: 145, badge: "SCORED", detail: "Computed est. 5,420 m² PUM/GLA · Generated investment feasibility score: 91/100" }
      ]
    }
  };

  let activeScenario = "erp";
  let running = false;
  let timers = [];

  const logEl = document.getElementById("mcp-log");
  const statusEl = document.getElementById("mcp-m-status");
  const toolsEl = document.getElementById("mcp-m-tools");
  const guardsEl = document.getElementById("mcp-m-guards");
  const latEl = document.getElementById("mcp-m-lat");
  const runBtn = document.getElementById("mcp-run-btn");

  if (!logEl || !runBtn) return;

  function clearTimers() {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
  }

  function renderInitial() {
    clearTimers();
    running = false;
    const sc = SCENARIOS[activeScenario];
    statusEl.textContent = "VERIFIED";
    statusEl.style.color = "var(--emerald)";
    toolsEl.textContent = `${sc.steps.length} / ${sc.steps.length}`;
    guardsEl.textContent = "100% PASS";
    latEl.textContent = `${sc.steps.reduce((a, b) => a + b.ms, 0)} ms`;

    logEl.innerHTML = sc.steps
      .map(
        (s, i) => `
      <div class="mcp-row done">
        <span class="mcp-step">0${i + 1}</span>
        <span class="mcp-agent">${s.agent}</span>
        <code class="mcp-tool">${s.tool}</code>
        <span class="mcp-badge">${s.badge}</span>
        <span class="mcp-ms">${s.ms}ms</span>
        <div class="mcp-detail">${s.detail}</div>
      </div>`
      )
      .join("");
  }

  function runSimulation() {
    if (running) return;
    clearTimers();
    running = true;
    const sc = SCENARIOS[activeScenario];
    const lang = document.documentElement.lang === "pl" ? "pl" : "en";
    const t = window.I18N[lang].agents;

    runBtn.textContent = t.runningBtn;
    statusEl.textContent = "RUNNING";
    statusEl.style.color = "var(--gold)";
    toolsEl.textContent = `0 / ${sc.steps.length}`;
    guardsEl.textContent = "CHECKING...";
    latEl.textContent = "0 ms";
    logEl.innerHTML = "";

    let elapsed = 0;
    let totalMs = 0;

    sc.steps.forEach((s, idx) => {
      elapsed += 480;
      const timer = setTimeout(() => {
        totalMs += s.ms;
        toolsEl.textContent = `${idx + 1} / ${sc.steps.length}`;
        latEl.textContent = `${totalMs} ms`;
        if (idx >= 2) guardsEl.textContent = "100% PASS";

        const row = document.createElement("div");
        row.className = "mcp-row done fade-in";
        row.innerHTML = `
          <span class="mcp-step">0${idx + 1}</span>
          <span class="mcp-agent">${s.agent}</span>
          <code class="mcp-tool">${s.tool}</code>
          <span class="mcp-badge">${s.badge}</span>
          <span class="mcp-ms">${s.ms}ms</span>
          <div class="mcp-detail">${s.detail}</div>`;
        logEl.appendChild(row);

        if (idx === sc.steps.length - 1) {
          running = false;
          statusEl.textContent = "VERIFIED";
          statusEl.style.color = "var(--emerald)";
          runBtn.textContent = window.I18N[document.documentElement.lang === "pl" ? "pl" : "en"].agents.runBtn;
        }
      }, elapsed);
      timers.push(timer);
    });
  }

  document.querySelectorAll("[data-mcp-sc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeScenario = btn.dataset.mcpSc;
      document.querySelectorAll("[data-mcp-sc]").forEach((b) => b.classList.toggle("active", b === btn));
      runSimulation();
    });
  });

  runBtn.addEventListener("click", runSimulation);
  renderInitial();
};
