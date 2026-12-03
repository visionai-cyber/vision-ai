(function () {
  const cfg = window.STUDIO_CONFIG || {};
  const dicts = window.I18N || {};

  let currentLang = localStorage.getItem("vision_ai_lang") || "en";
  if (!dicts[currentLang]) currentLang = "en";

  const state = {
    verticals: new Set(["mcp", "synthetic"]),
    infra: "hybrid",
    track: "sprint",
    notes: ""
  };

  function getNested(obj, path) {
    return path.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  function applyBrandConfig() {
    const brandName = cfg.brandName || "Vision::AI";
    const brandSuffix = cfg.brandSuffix || "FRONTIER LAB";
    document.getElementById("brand-name").textContent = brandName;
    document.getElementById("brand-suffix").textContent = brandSuffix;
    document.getElementById("footer-brand").textContent = `${brandName} ${brandSuffix}`;

    const pill = document.getElementById("availability-pill");
    if (pill && cfg.availability === false) pill.style.display = "none";

    const emailLink = document.getElementById("link-email");
    if (emailLink && cfg.email) {
      emailLink.href = `mailto:${cfg.email}`;
      emailLink.textContent = cfg.email;
    }

    const socialMap = {
      "link-contra": cfg.socials?.contra,
      "link-useme": cfg.socials?.useme,
      "link-github": cfg.socials?.github,
      "link-telegram": cfg.socials?.telegram
    };
    Object.entries(socialMap).forEach(([id, url]) => {
      const el = document.getElementById(id);
      if (el && url) el.href = url;
    });
  }

  function renderPillars(t) {
    document.getElementById("pillars-grid").innerHTML = t.pillars.cards
      .map(
        (card, idx) => `
        <article class="pillar-card ${idx === 4 ? "featured-wide" : ""}">
          <div class="pillar-tag">${card.tag}</div>
          <h3>${card.title}</h3>
          <p>${card.desc}</p>
          <ul class="bullet-list">
            ${card.bullets.map((b) => `<li>${b}</li>`).join("")}
          </ul>
        </article>`
      )
      .join("");
  }

  function renderAnalyticsDomains(t) {
    const el = document.getElementById("analytics-domains-grid");
    if (!el || !t.dataIntel?.domains) return;
    el.innerHTML = t.dataIntel.domains
      .map(
        (d) => `
        <div class="flow-node">
          <div class="flow-node-head">${d.tag}</div>
          <h4>${d.title}</h4>
          <p>${d.desc}</p>
        </div>`
      )
      .join("");
  }

  function renderSpatialSpecs(t) {
    document.getElementById("spatial-specs-list").innerHTML = t.spatial.specList
      .map((item) => `<li>${item}</li>`)
      .join("");
  }

  function renderDag(t) {
    document.getElementById("dag-flow").innerHTML = t.synthetic.dagNodes
      .map(
        (n) => `
        <div class="flow-node">
          <div class="flow-node-head">${n.head}</div>
          <h4>${n.title}</h4>
          <p>${n.desc}</p>
        </div>`
      )
      .join("");
  }

  function renderSovereignTable(t) {
    document.getElementById("sovereign-tbody").innerHTML = t.privateAi.rows
      .map(
        (r) => `
        <tr>
          <td><strong>${r.k}</strong></td>
          <td style="color:var(--text-muted)">${r.pub}</td>
          <td style="color:var(--emerald);font-weight:600">${r.priv}</td>
        </tr>`
      )
      .join("");
  }

  function renderCases(t) {
    const grid = document.getElementById("cases-grid");
    if (!grid || !t.cases?.items) return;
    grid.innerHTML = t.cases.items
      .map(
        (c) => `
        <article class="case-card ${c.featured ? "case-featured" : ""}">
          <div class="pillar-tag">${c.tag}</div>
          <h3>${c.title}</h3>
          <p>${c.desc}</p>
          <div class="case-metrics">
            ${c.metrics.map((m) => `<span class="metric-pill">${m}</span>`).join("")}
          </div>
          ${
            c.pdfs && c.pdfs.length
              ? `<div class="case-pdfs">
                  ${c.pdfs
                    .map(
                      (p) =>
                        `<a href="${p.url}" target="_blank" rel="noopener" class="btn ${p.primary ? "btn-primary" : "btn-secondary"} btn-sm">${p.label}</a>`
                    )
                    .join("")}
                </div>`
              : ""
          }
          <div class="case-footer">
            <div class="demo-meta" style="margin-top:0">
              ${c.stack.map((s) => `<span class="chip">${s}</span>`).join("")}
            </div>
          </div>
        </article>`
      )
      .join("");
  }

  function renderEngagements(t) {
    const trackIds = ["sprint", "deploy", "partner"];
    const grid = document.getElementById("engagements-grid");
    grid.innerHTML = t.engagements.models
      .map(
        (m, idx) => `
        <article class="price-card ${idx === 0 ? "featured" : ""}">
          ${idx === 0 ? `<span class="popular-badge">${t.engagements.recommended}</span>` : ""}
          <div class="price-tag">${m.tag}</div>
          <h3>${m.title}</h3>
          <div class="price-sub">${m.subtitle}</div>
          <p class="price-desc">${m.desc}</p>
          <ul class="bullet-list">
            ${m.bullets.map((b) => `<li>${b}</li>`).join("")}
          </ul>
          <a href="#discovery" class="btn ${idx === 0 ? "btn-primary" : "btn-secondary"}" data-select-track="${trackIds[idx]}">${m.cta}</a>
        </article>`
      )
      .join("");

    grid.querySelectorAll("[data-select-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.track = btn.dataset.selectTrack;
        renderDiscovery(dicts[currentLang]);
      });
    });
  }

  function renderDiscovery(t) {
    const d = t.discovery;

    const vEl = document.getElementById("vertical-chips");
    vEl.innerHTML = d.verticals
      .map(
        (v) =>
          `<button type="button" class="service-chip ${state.verticals.has(v.id) ? "selected" : ""}" data-vert="${v.id}">${v.label}</button>`
      )
      .join("");

    vEl.querySelectorAll("[data-vert]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.vert;
        if (state.verticals.has(id) && state.verticals.size > 1) {
          state.verticals.delete(id);
        } else {
          state.verticals.add(id);
        }
        renderDiscovery(dicts[currentLang]);
      });
    });

    const iEl = document.getElementById("infra-row");
    iEl.innerHTML = d.infras
      .map(
        (inf) =>
          `<button type="button" class="pill-btn ${state.infra === inf.id ? "active" : ""}" data-infra="${inf.id}">${inf.label}</button>`
      )
      .join("");

    iEl.querySelectorAll("[data-infra]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.infra = btn.dataset.infra;
        renderDiscovery(dicts[currentLang]);
      });
    });

    const trEl = document.getElementById("track-row");
    trEl.innerHTML = d.tracks
      .map(
        (tr) =>
          `<button type="button" class="pill-btn ${state.track === tr.id ? "active" : ""}" data-track="${tr.id}">${tr.label}</button>`
      )
      .join("");

    trEl.querySelectorAll("[data-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.track = btn.dataset.track;
        renderDiscovery(dicts[currentLang]);
      });
    });

    document.getElementById("brief-notes").placeholder = d.notesPlaceholder;
    updateBriefPreview(t);
  }

  function updateBriefPreview(t) {
    const d = t.discovery;
    const selectedVerts = d.verticals.filter((v) => state.verticals.has(v.id)).map((v) => v.label);
    const infraLbl = (d.infras.find((i) => i.id === state.infra) || d.infras[0]).label;
    const trackLbl = (d.tracks.find((tr) => tr.id === state.track) || d.tracks[0]).label;

    const isPl = currentLang === "pl";
    const lines = [
      `[${cfg.brandName || "Vision::AI"} — ${isPl ? "BRIEF ARCHITEKTONICZNY" : "TECHNICAL DISCOVERY BRIEF"}]`,
      `${isPl ? "Obszary R&D" : "Frontier Scope"}: ${selectedVerts.join(" + ")}`,
      `${isPl ? "Infrastruktura" : "Target Infra"}: ${infraLbl}`,
      `${isPl ? "Model współpracy" : "Engagement"}: ${trackLbl}`
    ];
    if (state.notes.trim()) {
      lines.push(`${isPl ? "Kontekst / Cel" : "Objective"}: ${state.notes.trim()}`);
    }

    const text = lines.join("\n");
    document.getElementById("brief-preview").textContent = text;

    const emailBtn = document.getElementById("email-brief-btn");
    const subject = encodeURIComponent(`Vision::AI Discovery — ${trackLbl}`);
    emailBtn.href = `mailto:${cfg.email || "vision.ai.architecture@gmail.com"}?subject=${subject}&body=${encodeURIComponent(text)}`;
  }

  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem("vision_ai_lang", lang);
    document.documentElement.lang = lang;

    const t = dicts[lang];
    document.title = t.metaTitle;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = getNested(t, el.dataset.i18n);
      if (typeof val === "string") el.textContent = val;
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });

    const locEl = document.getElementById("footer-location");
    if (locEl && cfg.location) locEl.textContent = cfg.location[lang] || cfg.location.en;

    renderPillars(t);
    renderSpatialSpecs(t);
    renderDag(t);
    renderAnalyticsDomains(t);
    renderSovereignTable(t);
    renderCases(t);
    renderEngagements(t);
    renderDiscovery(t);
    if (typeof window.rerenderGeoIntel === "function") window.rerenderGeoIntel();
  }

  function initSliders() {
    document.querySelectorAll("[data-slider]").forEach((slider) => {
      const range = slider.querySelector(".ba-range");
      const update = (val) => slider.style.setProperty("--pos", `${val}%`);
      update(range.value);
      range.addEventListener("input", (e) => {
        slider.classList.add("interacted");
        update(e.target.value);
      });
    });
  }

  function initCvInspector() {
    const stage = document.getElementById("cv-stage");
    document.querySelectorAll("[data-cv-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.cvMode;
        stage.classList.remove("mode-clean", "mode-bbox", "mode-json");
        stage.classList.add(`mode-${mode}`);
        document.querySelectorAll("[data-cv-mode]").forEach((b) => b.classList.toggle("active", b === btn));
      });
    });
  }

  function initDiscoveryActions() {
    document.getElementById("brief-notes").addEventListener("input", (e) => {
      state.notes = e.target.value;
      updateBriefPreview(dicts[currentLang]);
    });

    const copyBtn = document.getElementById("copy-brief-btn");
    copyBtn.addEventListener("click", async () => {
      const text = document.getElementById("brief-preview").textContent;
      try {
        await navigator.clipboard.writeText(text);
        const orig = dicts[currentLang].discovery.copyBtn;
        copyBtn.textContent = dicts[currentLang].discovery.copiedBtn;
        setTimeout(() => {
          copyBtn.textContent = orig;
        }, 1800);
      } catch {
        window.prompt("Copy brief:", text);
      }
    });
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
  });

  applyBrandConfig();
  initSliders();
  initCvInspector();
  initDiscoveryActions();
  applyLanguage(currentLang);

  if (typeof window.initSpatialViewport === "function") window.initSpatialViewport();
  if (typeof window.initMcpSimulator === "function") window.initMcpSimulator();
  if (typeof window.initGeoIntelDemo === "function") window.initGeoIntelDemo();
})();
