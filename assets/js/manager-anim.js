/**
 * Vision::AI — Interactive MANAGER: AI v3.0 Architecture & Workflow Animation
 * 4-step animated walkthrough with live privacy mode toggle (ONLINE / NDA OFFLINE),
 * animated SVG data flow, live audit-log telemetry, and PL/EN support.
 */
(function () {
  const STEP_DURATION_MS = 5200;
  let currentStep = 0;
  let isPlaying = true;
  let isNdaOffline = false;
  let timerId = null;
  let currentLang = localStorage.getItem("vision_ai_lang") || "pl";

  const MANAGER_DATA = {
    pl: {
      pause: "❚❚ Pauza",
      play: "▶ Odtwórz",
      onlineLabel: "ONLINE · Bazy Live",
      offlineLabel: "🔒 NDA OFFLINE",
      ndaBannerOnline: "Połączenie Live: GUGiK · GUS BDL · dane.gov · RCN",
      ndaBannerOffline: "Twarda blokada sieci · Lokalne pliki PDF/RCN · Anonimizacja „Osiedle X”",
      steps: [
        {
          tag: "KROK 01 / 04 · DRZEWO PROJEKTU (SSOT) & 5 ETAPÓW",
          logOnline: [
            "[SSOT] Nowy projekt · TERYT 126102_9.0028.126/11 (MW.4)",
            "[ETAP 01→05] Uruchamiam 5 skilli: GIS → Bazy → 3D BIM → VE → Pakiet B2B",
            "[TRUST] Oznaczam metryki: VERIFIED (GUGiK/RCN) · CALCULATED (PUM/IRR)"
          ],
          logOffline: [
            "[NDA OFFLINE] Blokada sieci aktywna · Zapis wyłącznie lokalny",
            "[ETAP 01→05] Przetwarzam lokalne pliki MPZP PDF + bazę RCN CSV",
            "[TRUST] Metryki w drzewie SSOT oznaczone bez halucynacji"
          ],
          metrics: [
            { lbl: "ŹRÓDŁO PRAWDY", val: "5-Etapowe SSOT", tone: "cyan" },
            { lbl: "STATUSY DANYCH", val: "Zero Halucynacji", tone: "emerald" },
            { lbl: "TRANSPORT SKILLI", val: "AUTO (Python/HTTP)", tone: "" }
          ]
        },
        {
          tag: "KROK 02 / 04 · PAUSE & RESUME + UPLOAD MPZP / WZ",
          logOnline: [
            "[PAUSE] Brak uchwały MPZP dla działki — wstrzymuję potok w 1 kolejce",
            "[UPLOAD] Wgrano 2 pliki PDF MPZP → deterministyczny parser wyciąga limity",
            "[RESUME] Kolejka pusta → auto-wznowienie i odświeżenie audytu"
          ],
          logOffline: [
            "[NDA OFFLINE] Wgrano lokalne uchwały MPZP PDF + wypis RCN",
            "[PARSER] Ekstrakcja H max, PBC, intensywności i linii zabudowy offline",
            "[RESUME] Wznowiono potok 5 etapów bez wysyłania danych na zewnątrz"
          ],
          metrics: [
            { lbl: "KOLEJKA PYTAŃ", val: "Pause & Resume", tone: "accent" },
            { lbl: "PARSER DOKUMENTÓW", val: "Multi-PDF MPZP/WZ", tone: "cyan" },
            { lbl: "PRYWATNOŚĆ", val: "ONLINE ↔ NDA", tone: "emerald" }
          ]
        },
        {
          tag: "KROK 03 / 04 · CROSS-SKILL AUDIT (SKILL ANALITYCZNY)",
          logOnline: [
            "[AUDIT] Sprawdzam spójność w poprzek 5 gałęzi (ISOK, KIEG, droga, Słońce 3D)",
            "[CONFLICT] Wykryto drogi garaż -2 vs spadek terenu 5,0 m (szansa VE!)",
            "[SCORE] Data Trust: 94% · Readiness: 96% · Werdykt: GO / CONDITIONAL_GO"
          ],
          logOffline: [
            "[AUDIT · NDA] Cross-Skill Audit na lokalnym drzewie SSOT",
            "[CONFLICT] Wykryto kolizję kosztową (garaż -2) + weryfikacja art. 10a u.o.g.r.l.",
            "[SCORE] Data Trust: 92% · Readiness: 95% · Werdykt gotowy do decyzji"
          ],
          metrics: [
            { lbl: "DATA TRUST SCORE", val: "94 / 100", tone: "emerald" },
            { lbl: "AUDYT KOLIZJI", val: "ISOK · KIEG · WT", tone: "cyan" },
            { lbl: "WERDYKT", val: "GO / COND. GO", tone: "accent" }
          ]
        },
        {
          tag: "KROK 04 / 04 · PĘTLA ZWROTNA & PAKIET B2B / TEASER A4",
          logOnline: [
            "[FEEDBACK LOOP] Marża poniżej progu → dyrektywa VE: usuń garaż -2, garaż -1 w skarpie",
            "[BLIND QA] 6-stopniowy Blind Artifact Auditor: 6/6 bramek PASS",
            "[OUTPUT] Wygenerowano 2-str. Teaser A4 + Raport HTML (Model A/B, CF Q1–Q10)"
          ],
          logOffline: [
            "[FEEDBACK LOOP] Automatyczna iteracja VE → wzrost EBIT o +12,48 mln zł",
            "[WHITE-LABEL] Aktywna anonimizacja „Osiedle X” pod klienta B2B / NDA",
            "[OUTPUT] Gotowy 2-str. Teaser A4 + Raport HTML + 3D Viewer lokalnie"
          ],
          metrics: [
            { lbl: "PĘTLA ZWROTNA", val: "Auto-Korekta VE", tone: "accent" },
            { lbl: "KONTROLA JAKOŚCI", val: "Blind QA 6/6", tone: "emerald" },
            { lbl: "PRODUKT KOŃCOWY", val: "Teaser A4 + HTML", tone: "cyan" }
          ]
        }
      ]
    },
    en: {
      pause: "❚❚ Pause",
      play: "▶ Play",
      onlineLabel: "ONLINE · Live DBs",
      offlineLabel: "🔒 NDA OFFLINE",
      ndaBannerOnline: "Live Sync: Geoportal GIS · GUS BDL · dane.gov · RCN Prices",
      ndaBannerOffline: "Hard Network Lock · Local PDF/RCN Files · “Estate X” Anonymization",
      steps: [
        {
          tag: "STEP 01 / 04 · PROJECT TREE (SSOT) & 5 STAGES",
          logOnline: [
            "[SSOT] New project · Parcel ID 126102_9.0028.126/11 (MW.4)",
            "[STAGE 01→05] Running 5 skills: GIS → Market DBs → 3D BIM → VE → B2B Pack",
            "[TRUST] Tagging every metric: VERIFIED (GIS/RCN) · CALCULATED (GLA/IRR)"
          ],
          logOffline: [
            "[NDA OFFLINE] Hard network lock active · 100% local workspace",
            "[STAGE 01→05] Processing local zoning PDFs + RCN transaction CSV",
            "[TRUST] SSOT project tree verified with zero hallucinations"
          ],
          metrics: [
            { lbl: "SINGLE SOURCE", val: "5-Stage SSOT", tone: "cyan" },
            { lbl: "DATA INTEGRITY", val: "Zero Hallucinations", tone: "emerald" },
            { lbl: "SKILL RUNTIME", val: "AUTO (Python/HTTP)", tone: "" }
          ]
        },
        {
          tag: "STEP 02 / 04 · PAUSE & RESUME + MULTI-PDF UPLOAD",
          logOnline: [
            "[PAUSE] Missing zoning bylaw PDF — pausing pipeline in 1 unified queue",
            "[UPLOAD] 2 zoning PDFs uploaded → deterministic parser extracts limits",
            "[RESUME] Queue cleared → auto-resuming pipeline & refreshing audit"
          ],
          logOffline: [
            "[NDA OFFLINE] Local zoning PDFs + RCN dataset uploaded locally",
            "[PARSER] Extracting H max, green ratio, FAR & setbacks offline",
            "[RESUME] Resumed 5-stage pipeline with zero external API calls"
          ],
          metrics: [
            { lbl: "QUESTION QUEUE", val: "Pause & Resume", tone: "accent" },
            { lbl: "DOC PARSER", val: "Multi-PDF Zoning", tone: "cyan" },
            { lbl: "PRIVACY MODE", val: "ONLINE ↔ NDA", tone: "emerald" }
          ]
        },
        {
          tag: "STEP 03 / 04 · CROSS-SKILL AUDIT (ANALYTICAL SKILL)",
          logOnline: [
            "[AUDIT] Cross-checking all 5 branches (flood ISOK, land class, road, 3D Sun)",
            "[CONFLICT] Cost trap detected: -2 basement vs 5.0 m slope (VE opportunity!)",
            "[SCORE] Data Trust: 94% · Readiness: 96% · Verdict: GO / CONDITIONAL_GO"
          ],
          logOffline: [
            "[AUDIT · NDA] Running Cross-Skill Audit on local SSOT tree",
            "[CONFLICT] Flagged -2 basement CAPEX trap + urban land-class check",
            "[SCORE] Data Trust: 92% · Readiness: 95% · Ready for committee review"
          ],
          metrics: [
            { lbl: "DATA TRUST SCORE", val: "94 / 100", tone: "emerald" },
            { lbl: "COLLISION AUDIT", val: "Flood · Road · Code", tone: "cyan" },
            { lbl: "VERDICT", val: "GO / COND. GO", tone: "accent" }
          ]
        },
        {
          tag: "STEP 04 / 04 · FEEDBACK LOOP & B2B TEASER A4",
          logOnline: [
            "[FEEDBACK LOOP] Margin below threshold → VE directive: drop -2, use -1 slope garage",
            "[BLIND QA] 6-stage Blind Artifact Auditor: 6/6 gates PASS",
            "[OUTPUT] Generated 2-page A4 Teaser + HTML Report (Model A/B, CF Q1–Q10)"
          ],
          logOffline: [
            "[FEEDBACK LOOP] Automated VE re-run → +12.48M PLN EBIT uplift",
            "[WHITE-LABEL] “Estate X” NDA anonymization active for B2B delivery",
            "[OUTPUT] Ready 2-page A4 Teaser + HTML Report + 3D Viewer locally"
          ],
          metrics: [
            { lbl: "FEEDBACK LOOP", val: "Auto VE Re-Run", tone: "accent" },
            { lbl: "QUALITY GATE", val: "Blind QA 6/6", tone: "emerald" },
            { lbl: "DELIVERABLE", val: "A4 Teaser + HTML", tone: "cyan" }
          ]
        }
      ]
    }
  };

  function getEls() {
    return {
      shell: document.getElementById("manager-shell"),
      stepTag: document.getElementById("mgr-step-tag"),
      toggleBtn: document.getElementById("mgr-toggle-btn"),
      prevBtn: document.getElementById("mgr-prev-btn"),
      nextBtn: document.getElementById("mgr-next-btn"),
      ndaBtn: document.getElementById("mgr-nda-btn"),
      ndaBanner: document.getElementById("mgr-nda-banner"),
      logBox: document.getElementById("mgr-live-log"),
      metricsWrap: document.getElementById("mgr-live-metrics"),
      stepBtns: Array.from(document.querySelectorAll("[data-mgr-step]"))
    };
  }

  function renderStep(stepIdx) {
    const els = getEls();
    if (!els.shell) return;

    currentStep = ((stepIdx % 4) + 4) % 4;
    els.shell.setAttribute("data-mgr-step", String(currentStep));
    els.shell.classList.toggle("is-paused", !isPlaying);
    els.shell.classList.toggle("is-nda-offline", isNdaOffline);

    const dict = MANAGER_DATA[currentLang] || MANAGER_DATA.pl;
    const stepInfo = dict.steps[currentStep];

    if (els.stepTag) els.stepTag.textContent = stepInfo.tag;
    if (els.toggleBtn) els.toggleBtn.textContent = isPlaying ? dict.pause : dict.play;
    if (els.ndaBtn) {
      els.ndaBtn.textContent = isNdaOffline ? dict.offlineLabel : dict.onlineLabel;
      els.ndaBtn.classList.toggle("nda-active", isNdaOffline);
      els.ndaBtn.setAttribute("aria-pressed", String(isNdaOffline));
    }
    if (els.ndaBanner) {
      els.ndaBanner.textContent = isNdaOffline ? dict.ndaBannerOffline : dict.ndaBannerOnline;
    }

    if (els.logBox) {
      const lines = isNdaOffline ? stepInfo.logOffline : stepInfo.logOnline;
      els.logBox.innerHTML = lines
        .map(
          (line, i) =>
            `<div class="mgr-log-line" style="animation-delay:${i * 120}ms">${line}</div>`
        )
        .join("");
    }

    if (els.metricsWrap) {
      els.metricsWrap.innerHTML = stepInfo.metrics
        .map(
          (m) => `
          <div class="engine-kpi ${m.tone || ""}">
            <span class="engine-kpi-lbl">${m.lbl}</span>
            <strong class="engine-kpi-val">${m.val}</strong>
          </div>`
        )
        .join("");
    }

    els.stepBtns.forEach((btn, idx) => {
      const isActive = idx === currentStep;
      btn.classList.toggle("active", isActive);
      btn.classList.toggle("done", idx < currentStep);
      btn.setAttribute("aria-selected", String(isActive));

      const bar = btn.querySelector(".engine-step-progress span");
      if (bar) {
        bar.style.animation = "none";
        if (isActive && isPlaying) {
          void bar.offsetWidth;
          bar.style.animation = `engProgressFill ${STEP_DURATION_MS}ms linear forwards`;
        } else if (idx < currentStep) {
          bar.style.width = "100%";
        } else {
          bar.style.width = "0%";
        }
      }
    });
  }

  function scheduleNext() {
    clearTimeout(timerId);
    if (!isPlaying) return;
    timerId = setTimeout(() => {
      renderStep(currentStep + 1);
      scheduleNext();
    }, STEP_DURATION_MS);
  }

  function init() {
    const els = getEls();
    if (!els.shell) return;

    els.stepBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.mgrStep) || 0;
        renderStep(idx);
        scheduleNext();
      });
    });

    if (els.prevBtn) {
      els.prevBtn.addEventListener("click", () => {
        renderStep(currentStep - 1);
        scheduleNext();
      });
    }

    if (els.nextBtn) {
      els.nextBtn.addEventListener("click", () => {
        renderStep(currentStep + 1);
        scheduleNext();
      });
    }

    if (els.toggleBtn) {
      els.toggleBtn.addEventListener("click", () => {
        isPlaying = !isPlaying;
        renderStep(currentStep);
        scheduleNext();
      });
    }

    if (els.ndaBtn) {
      els.ndaBtn.addEventListener("click", () => {
        isNdaOffline = !isNdaOffline;
        renderStep(currentStep);
      });
    }

    renderStep(0);
    scheduleNext();
  }

  window.updateManagerAnimLang = function (lang) {
    currentLang = MANAGER_DATA[lang] ? lang : "pl";
    renderStep(currentStep);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
