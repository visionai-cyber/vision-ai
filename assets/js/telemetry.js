/**
 * Vision::AI — Invisible Private Telemetry & Traffic Monitor
 * Completely invisible to visitors. Tracks session-deduplicated page views, MPZP demo interactions,
 * PDF report clicks (Górna, Górka Narodowa, Sample), and contact/brief clicks.
 *
 * View stats privately:
 *   1) Open https://visionai-cyber.github.io/vision-ai/?stats=vision
 *   2) Or press Ctrl+Shift+L anywhere on the page
 *   3) Or run local check_traffic.py (read-only /get, zero inflation)
 */
(function () {
  const NS = "visionai_cyber_v1_94f2a";
  const API = "https://abacus.jasoncameron.dev";
  const IGNORE_KEY = "vision_ai_ignore_self_traffic";
  const METRICS = [
    { key: "page_views", label: "Wejścia na stronę (sesje)" },
    { key: "mpzp_demo", label: "Sekcja / Demo MPZP & GIS" },
    { key: "pdf_gorna", label: "Kliknięcia PDF: Osiedle Górna" },
    { key: "pdf_gorka", label: "Kliknięcia PDF: Górka Narodowa" },
    { key: "pdf_sample", label: "Kliknięcia: Raport GUGiK HTML" },
    { key: "cta_contact", label: "Kontakt / Brief Discovery / Email" }
  ];

  const params = new URLSearchParams(window.location.search);
  const isOwnerMode = params.get("stats") === "vision";
  const isLocal = location.protocol === "file:" || location.hostname === "127.0.0.1" || location.hostname === "localhost";

  if (isOwnerMode) {
    // Auto-mark this browser as owner so checking stats never inflates counts
    localStorage.setItem(IGNORE_KEY, "1");
  }

  function shouldTrack() {
    if (isLocal || isOwnerMode) return false;
    if (localStorage.getItem(IGNORE_KEY) === "1") return false;
    return true;
  }

  function hitOncePerSession(key) {
    if (!shouldTrack()) return;
    const sKey = `vai_hit_${key}`;
    if (sessionStorage.getItem(sKey)) return;
    sessionStorage.setItem(sKey, "1");
    fetch(`${API}/hit/${NS}/${key}`, { mode: "cors", keepalive: true }).catch(() => {});
  }

  function hitEvent(key) {
    if (!shouldTrack()) return;
    fetch(`${API}/hit/${NS}/${key}`, { mode: "cors", keepalive: true }).catch(() => {});
  }

  // 1. Track page view & direct #data-intel landing
  hitOncePerSession("page_views");
  if (location.hash === "#data-intel") {
    hitOncePerSession("mpzp_demo");
  }

  // 2. Delegate click tracking for PDFs, MPZP controls, and Contact CTAs
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (a) {
      const href = a.getAttribute("href") || "";
      if (href.includes("Gorna") || href.includes("62_Ary")) {
        hitEvent("pdf_gorna");
      } else if (href.includes("Gorka_Narodowa") || href.includes("Gotyk")) {
        hitEvent("pdf_gorka");
      } else if (href.includes("sample-mpzp-report")) {
        hitEvent("pdf_sample");
      } else if (href.startsWith("mailto:")) {
        hitEvent("cta_contact");
      }
    }

    if (e.target.closest("[data-parcel], [data-gis-layer]")) {
      hitOncePerSession("mpzp_demo");
    }

    if (e.target.closest("#copy-brief-btn")) {
      hitEvent("cta_contact");
    }
  });

  // 3. Private Owner Modal (completely absent from DOM unless triggered via ?stats=vision or Ctrl+Shift+L)
  async function fetchCount(key) {
    try {
      const r = await fetch(`${API}/get/${NS}/${key}`, { mode: "cors" });
      if (!r.ok) return 0;
      const d = await r.json();
      return typeof d.value === "number" ? d.value : 0;
    } catch {
      return 0;
    }
  }

  async function openPrivateStatsModal() {
    let overlay = document.getElementById("vai-private-stats-modal");
    if (overlay) overlay.remove();

    overlay = document.createElement("div");
    overlay.id = "vai-private-stats-modal";
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:9999;background:rgba(4,6,11,0.82);backdrop-filter:blur(8px);display:grid;place-items:center;padding:20px;";

    const ignored = localStorage.getItem(IGNORE_KEY) === "1";
    overlay.innerHTML = `
      <div style="width:min(520px,100%);background:#0e131e;border:1px solid rgba(56,189,248,0.38);border-radius:18px;padding:24px;box-shadow:0 28px 70px rgba(0,0,0,0.65);font-family:'Plus Jakarta Sans',sans-serif;color:#f3f6fc;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <div>
            <div style="font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:0.12em;color:#e5b869;">VISION::AI · PRIVATE TELEMETRY</div>
            <h3 style="margin:4px 0 0;font-size:18px;">Statystyki Ruchu (tylko dla nas)</h3>
          </div>
          <button id="vai-stats-close" style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.14);color:#cbd5e1;border-radius:8px;padding:6px 11px;cursor:pointer;font-weight:700;">✕</button>
        </div>
        <div id="vai-stats-rows" style="display:grid;gap:8px;margin-bottom:16px;font-family:'JetBrains Mono',monospace;font-size:13px;">
          <div style="color:#94a3b8;">Pobieram liczniki na żywo...</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.08);font-size:12px;color:#94a3b8;">
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
            <input type="checkbox" id="vai-ignore-cb" ${ignored ? "checked" : ""} />
            Ignoruj moje wejścia na tym urządzeniu
          </label>
          <button id="vai-stats-refresh" style="background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.4);color:#38bdf8;border-radius:8px;padding:5px 10px;cursor:pointer;font-weight:700;font-size:12px;">Odśwież</button>
        </div>
      </div>`;

    document.body.appendChild(overlay);
    overlay.querySelector("#vai-stats-close").onclick = () => overlay.remove();
    overlay.addEventListener("click", (ev) => {
      if (ev.target === overlay) overlay.remove();
    });

    overlay.querySelector("#vai-ignore-cb").addEventListener("change", (ev) => {
      if (ev.target.checked) localStorage.setItem(IGNORE_KEY, "1");
      else localStorage.removeItem(IGNORE_KEY);
    });

    async function load() {
      const rowsEl = overlay.querySelector("#vai-stats-rows");
      const vals = await Promise.all(METRICS.map((m) => fetchCount(m.key)));
      rowsEl.innerHTML = METRICS.map(
        (m, i) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:#080b12;border:1px solid rgba(255,255,255,0.08);">
          <span style="color:#cbd5e1;font-family:'Plus Jakarta Sans',sans-serif;font-size:13px;">${m.label}</span>
          <strong style="color:${vals[i] > 0 ? "#34d399" : "#64748b"};font-size:15px;">${vals[i]}</strong>
        </div>`
      ).join("");
    }

    overlay.querySelector("#vai-stats-refresh").onclick = load;
    await load();
  }

  // Secret keyboard shortcut: Ctrl + Shift + L
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === "L" || e.key === "l")) {
      e.preventDefault();
      openPrivateStatsModal();
    }
  });

  if (isOwnerMode) {
    window.addEventListener("DOMContentLoaded", openPrivateStatsModal);
  }
})();
