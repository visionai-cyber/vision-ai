/**
 * Vision::AI — Interactive Geospatial, Zoning (MPZP) & Deep Data Analytics Demo
 * Lets prospects switch between synthetic land parcels, toggle GIS/MPZP analytical layers,
 * and inspect automated regulatory extraction, PUM/GLA feasibility & risk flags.
 */
window.initGeoIntelDemo = function () {
  const PARCELS = {
    urban: {
      id: "142/8",
      zone: "MW/U",
      areaM2: 4850,
      maxHeight: "18.0 m (5 floors)",
      intensity: "1.80",
      pbc: "min. 25%",
      estPum: "~5,420 m² PUM/GLA",
      score: 91,
      scoreTone: "var(--emerald)",
      polygon: "170,95 455,80 485,275 190,295",
      envelope: "215,125 420,115 442,248 228,262",
      greenBuf: "176,265 480,248 485,275 190,295",
      roadLine: "90,322 550,300",
      flags: {
        en: [
          { lvl: "PASS", text: "Active MPZP Resolution #XLII/318 — multi-family + ground-floor retail permitted" },
          { lvl: "PASS", text: "Direct public asphalt road access (class L) · water, sewer & MV power < 25m" },
          { lvl: "WARN", text: "Building setback 6.0m from southern road boundary · underground parking ratio 1.2/unit" }
        ],
        pl: [
          { lvl: "PASS", text: "Obowiązujący MPZP (Uchwała XLII/318) — dopuszczona zabudowa MW + usługi w parterze" },
          { lvl: "PASS", text: "Bezpośredni dostęp do drogi publicznej (kl. L) · pełne media w pasie < 25 m" },
          { lvl: "WARN", text: "Nieprzekraczalna linia zabudowy 6,0 m od południa · wskaźnik parkingowy 1,2 mp/lokal" }
        ]
      }
    },
    logistics: {
      id: "89/3",
      zone: "P/U",
      areaM2: 14200,
      maxHeight: "14.5 m (hall)",
      intensity: "1.20",
      pbc: "min. 20%",
      estPum: "~8,950 m² GLA",
      score: 86,
      scoreTone: "var(--cyan)",
      polygon: "110,85 520,85 500,285 130,285",
      envelope: "155,115 470,115 455,250 170,250",
      greenBuf: "110,85 520,85 516,112 114,112",
      roadLine: "70,318 570,318",
      flags: {
        en: [
          { lvl: "PASS", text: "MPZP Industrial/Warehouse (P/U) · heavy HGV access 2.1 km from expressway junction" },
          { lvl: "WARN", text: "Acoustic green belt 8m required along northern boundary facing residential zone" },
          { lvl: "PASS", text: "Zero flood hazard (ISOK Q1%) · flat terrain slope < 1.1%" }
        ],
        pl: [
          { lvl: "PASS", text: "MPZP Przemysł/Usługi (P/U) · dojazd TIR 2,1 km od węzła drogi ekspresowej" },
          { lvl: "WARN", text: "Wymagany pas zieleni izolacyjnej 8 m od północnej granicy (strefa akustyczna)" },
          { lvl: "PASS", text: "Brak zagrożenia powodziowego (ISOK Q1%) · płaski teren, spadek < 1,1%" }
        ]
      }
    },
    restricted: {
      id: "311/2",
      zone: "MN / ZN",
      areaM2: 6100,
      maxHeight: "9.0 m (2 floors)",
      intensity: "0.40",
      pbc: "min. 60%",
      estPum: "~1,180 m² PUM",
      score: 48,
      scoreTone: "var(--gold)",
      polygon: "160,80 460,95 440,285 150,270",
      envelope: "195,112 330,118 322,238 190,232",
      greenBuf: "338,90 460,95 440,285 330,278",
      roadLine: "85,310 545,326",
      flags: {
        en: [
          { lvl: "BLOCK", text: "38% of parcel overlaps Protected Ecological Corridor (ZN) — non-buildable zone" },
          { lvl: "WARN", text: "High-voltage 110kV overhead line easement crosses eastern corner (15m buffer)" },
          { lvl: "PASS", text: "Western 62% allows low-density single-family (MN) after parcel subdivision" }
        ],
        pl: [
          { lvl: "BLOCK", text: "38% działki w strefie Zieleni Chronionej (ZN) — całkowity zakaz zabudowy w tej części" },
          { lvl: "WARN", text: "Strefa ochronna linii WN 110 kV przecina wschodni narożnik (bufor 15 m)" },
          { lvl: "PASS", text: "Zachodnie 62% działki dopuszcza zabudowę MN — rekomendowany podział geodezyjny" }
        ]
      }
    }
  };

  let activeParcel = "urban";
  const layers = {
    boundary: true,
    envelope: true,
    green: true,
    infra: true
  };

  function render() {
    const p = PARCELS[activeParcel];
    const lang = document.documentElement.lang === "pl" ? "pl" : "en";

    const polyBoundary = document.getElementById("gis-poly-boundary");
    const polyEnv = document.getElementById("gis-poly-envelope");
    const polyGreen = document.getElementById("gis-poly-green");
    const lineRoad = document.getElementById("gis-line-road");
    if (!polyBoundary) return;

    polyBoundary.setAttribute("points", p.polygon);
    polyBoundary.style.opacity = layers.boundary ? "1" : "0";

    polyEnv.setAttribute("points", p.envelope);
    polyEnv.style.opacity = layers.envelope ? "1" : "0";

    polyGreen.setAttribute("points", p.greenBuf);
    polyGreen.style.opacity = layers.green ? "1" : "0";

    const [p1, p2] = p.roadLine.split(" ");
    const [x1, y1] = p1.split(",");
    const [x2, y2] = p2.split(",");
    lineRoad.setAttribute("x1", x1);
    lineRoad.setAttribute("y1", y1);
    lineRoad.setAttribute("x2", x2);
    lineRoad.setAttribute("y2", y2);
    lineRoad.style.opacity = layers.infra ? "1" : "0";

    document.getElementById("gis-hud-id").textContent = `PARCEL #${p.id} · MPZP ${p.zone} · ${p.areaM2.toLocaleString("en-US")} m²`;
    document.getElementById("gis-val-zone").textContent = p.zone;
    document.getElementById("gis-val-height").textContent = p.maxHeight;
    document.getElementById("gis-val-pbc").textContent = `${p.pbc} / INT ${p.intensity}`;
    document.getElementById("gis-val-pum").textContent = p.estPum;

    const scoreEl = document.getElementById("gis-score-val");
    scoreEl.textContent = `${p.score} / 100`;
    scoreEl.style.color = p.scoreTone;

    const flagsEl = document.getElementById("gis-flags");
    flagsEl.innerHTML = p.flags[lang]
      .map((f) => {
        const cls = f.lvl === "PASS" ? "flag-pass" : f.lvl === "BLOCK" ? "flag-block" : "flag-warn";
        return `<div class="gis-flag ${cls}"><span class="flag-tag">${f.lvl}</span><span>${f.text}</span></div>`;
      })
      .join("");
  }

  document.querySelectorAll("[data-parcel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeParcel = btn.dataset.parcel;
      document.querySelectorAll("[data-parcel]").forEach((b) => b.classList.toggle("active", b === btn));
      render();
    });
  });

  document.querySelectorAll("[data-gis-layer]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.gisLayer;
      layers[k] = !layers[k];
      btn.classList.toggle("active", layers[k]);
      render();
    });
  });

  // Expose re-render hook for language switching
  window.rerenderGeoIntel = render;
  render();
};
