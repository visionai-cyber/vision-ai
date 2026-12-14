/**
 * Vision::AI — Interactive Proprietary Investment Engine Animation
 * Investor-friendly 5-stage visual loop with live KPI telemetry & PL/EN support.
 */
(function () {
  const STEP_DURATION_MS = 4600;
  let currentStep = 0;
  let isPlaying = true;
  let timerId = null;
  let currentLang = localStorage.getItem("vision_ai_lang") || "pl";

  const STAGE_DATA = {
    pl: {
      pause: "❚❚ Pauza",
      play: "▶ Odtwórz",
      steps: [
        {
          tag: "ETAP 01 / 05 · POBÓR GIS & NMT",
          kpis: [
            { lbl: "POWIERZCHNIA DZIAŁKI", val: "5 400 m²", tone: "" },
            { lbl: "SPADEK TERENU (NMT)", val: "5,0 m", tone: "" },
            { lbl: "STATUS SILNIKA", val: "POBRANO Z GIS", tone: "cyan" }
          ]
        },
        {
          tag: "ETAP 02 / 05 · SKAN PRAWNY MPZP + WT 2026",
          kpis: [
            { lbl: "STREFA MPZP", val: "MW.4 · H ≤ 16 m", tone: "" },
            { lbl: "MAKS. CHŁONNOŚĆ PU", val: "5 505 m²", tone: "accent" },
            { lbl: "RYZYKA KOLIZJI", val: "ZABEZPIECZONE", tone: "emerald" }
          ]
        },
        {
          tag: "ETAP 03 / 05 · GENERACJA 3–4 WARIANTÓW 3D BIM",
          kpis: [
            { lbl: "WARIANTY PZT", val: "4 równolegle", tone: "" },
            { lbl: "PROGRAM LOKALI", val: "76 lok. + usługi", tone: "cyan" },
            { lbl: "CZAS MODELOWANIA", val: "48–72 h", tone: "accent" }
          ]
        },
        {
          tag: "ETAP 04 / 05 · PĘTLA VALUE ENGINEERING",
          kpis: [
            { lbl: "OSZCZĘDNOŚĆ CAPEX", val: "-6,36 mln zł", tone: "emerald" },
            { lbl: "WZROST EBIT VS BAZA", val: "+12,48 mln zł", tone: "accent" },
            { lbl: "MARŻA OPERACYJNA", val: "21,2%", tone: "emerald" }
          ]
        },
        {
          tag: "ETAP 05 / 05 · WERDYKT BANKABLE (GO / NO-GO)",
          kpis: [
            { lbl: "PRZYCHÓD NETTO (GDV)", val: "80,23 mln zł", tone: "" },
            { lbl: "IRR NETTO (MOD. A)", val: "31,2% r/r", tone: "emerald" },
            { lbl: "REKOMENDACJA", val: "GO · BANKABLE", tone: "emerald" }
          ]
        }
      ]
    },
    en: {
      pause: "❚❚ Pause",
      play: "▶ Play",
      steps: [
        {
          tag: "STAGE 01 / 05 · GIS & 3D TERRAIN INGEST",
          kpis: [
            { lbl: "PARCEL AREA", val: "5,400 m²", tone: "" },
            { lbl: "TERRAIN SLOPE (DEM)", val: "5.0 m", tone: "" },
            { lbl: "ENGINE STATUS", val: "GIS SYNCED", tone: "cyan" }
          ]
        },
        {
          tag: "STAGE 02 / 05 · LEGAL & ZONING SCAN",
          kpis: [
            { lbl: "ZONING CODE", val: "MW.4 · H ≤ 16 m", tone: "" },
            { lbl: "MAX GLA CAPACITY", val: "5,505 m²", tone: "accent" },
            { lbl: "COMPLIANCE CHECK", val: "100% VERIFIED", tone: "emerald" }
          ]
        },
        {
          tag: "STAGE 03 / 05 · 3–4 PARALLEL 3D BIM OPTIONS",
          kpis: [
            { lbl: "SITE PLAN OPTIONS", val: "4 in parallel", tone: "" },
            { lbl: "UNIT MIX", val: "76 units + retail", tone: "cyan" },
            { lbl: "TURNAROUND", val: "48–72 h", tone: "accent" }
          ]
        },
        {
          tag: "STAGE 04 / 05 · VALUE ENGINEERING LOOP",
          kpis: [
            { lbl: "CAPEX SAVINGS", val: "-6.36M PLN", tone: "emerald" },
            { lbl: "EBIT UPLIFT VS BASE", val: "+12.48M PLN", tone: "accent" },
            { lbl: "OPERATING MARGIN", val: "21.2%", tone: "emerald" }
          ]
        },
        {
          tag: "STAGE 05 / 05 · BANKABLE VERDICT (GO / NO-GO)",
          kpis: [
            { lbl: "NET REVENUE (GDV)", val: "80.23M PLN", tone: "" },
            { lbl: "NET IRR (MODEL A)", val: "31.2% p.a.", tone: "emerald" },
            { lbl: "RECOMMENDATION", val: "GO · BANKABLE", tone: "emerald" }
          ]
        }
      ]
    }
  };

  function getEls() {
    return {
      shell: document.getElementById("engine-shell"),
      stepTag: document.getElementById("engine-step-tag"),
      toggleBtn: document.getElementById("engine-toggle-btn"),
      prevBtn: document.getElementById("engine-prev-btn"),
      nextBtn: document.getElementById("engine-next-btn"),
      kpiWrap: document.getElementById("engine-live-kpis"),
      stepBtns: Array.from(document.querySelectorAll("[data-engine-step]"))
    };
  }

  function renderStep(stepIdx) {
    const els = getEls();
    if (!els.shell) return;

    currentStep = ((stepIdx % 5) + 5) % 5;
    els.shell.setAttribute("data-step", String(currentStep));
    els.shell.classList.toggle("is-paused", !isPlaying);

    const dict = STAGE_DATA[currentLang] || STAGE_DATA.pl;
    const stepInfo = dict.steps[currentStep];

    if (els.stepTag) els.stepTag.textContent = stepInfo.tag;
    if (els.toggleBtn) els.toggleBtn.textContent = isPlaying ? dict.pause : dict.play;

    if (els.kpiWrap) {
      els.kpiWrap.innerHTML = stepInfo.kpis
        .map(
          (k) => `
        <div class="engine-kpi ${k.tone || ""}">
          <span class="engine-kpi-lbl">${k.lbl}</span>
          <strong class="engine-kpi-val">${k.val}</strong>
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
        const idx = Number(btn.dataset.engineStep) || 0;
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

    renderStep(0);
    scheduleNext();
  }

  window.updateEngineLang = function (lang) {
    currentLang = STAGE_DATA[lang] ? lang : "pl";
    renderStep(currentStep);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
