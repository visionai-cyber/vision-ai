(function () {
  const cfg = window.STUDIO_CONFIG || {};
  const dicts = window.I18N || {};

  let currentLang = localStorage.getItem("vision_ai_lang") || "pl";
  if (!dicts[currentLang]) currentLang = "pl";

  const state = {
    verticals: new Set(["gis", "bim"]),
    infra: "developer",
    track: "sprint",
    notes: ""
  };

  function getNested(obj, path) {
    return path.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  function applyBrandConfig() {
    const brandName = cfg.brandName || "Vision::AI";
    const brandSuffix = cfg.brandSuffix || "PROPTECH & BIM LAB";
    const bn = document.getElementById("brand-name");
    const bs = document.getElementById("brand-suffix");
    const fb = document.getElementById("footer-brand");
    if (bn) bn.textContent = brandName;
    if (bs) bs.textContent = brandSuffix;
    if (fb) fb.textContent = `${brandName} ${brandSuffix}`;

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
    const el = document.getElementById("pillars-grid");
    if (!el || !t.pillars?.cards) return;
    el.innerHTML = t.pillars.cards
      .map(
        (card) => `
        <article class="pillar-card">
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

  function renderImpact(t) {
    const barsEl = document.getElementById("impact-bars");
    if (barsEl && t.workflow?.bars) {
      barsEl.innerHTML = t.workflow.bars
        .map(
          (b) => `
          <div class="impact-bar-row">
            <div class="impact-bar-label">
              <span>${b.label}</span>
              <span class="impact-bar-delta">${b.delta}</span>
            </div>
            <div class="impact-track-pair">
              <div class="impact-track-line">
                <span class="impact-track-who">${t.workflow.tradLabel}</span>
                <div class="impact-bar-track"><div class="impact-bar-fill trad" style="width:${b.tradPct}%"></div></div>
                <span class="impact-track-val">${b.tradVal}</span>
              </div>
              <div class="impact-track-line">
                <span class="impact-track-who" style="color:var(--gold)">Vision::AI</span>
                <div class="impact-bar-track"><div class="impact-bar-fill vision" style="width:${b.visionPct}%"></div></div>
                <span class="impact-track-val" style="color:var(--text);font-weight:700">${b.visionVal}</span>
              </div>
            </div>
          </div>`
        )
        .join("");
    }

    const kpisEl = document.getElementById("impact-kpis");
    if (kpisEl && t.workflow?.kpis) {
      kpisEl.innerHTML = t.workflow.kpis
        .map(
          (k) => `
          <div class="impact-kpi-card">
            <div class="impact-kpi-val">${k.val}</div>
            <div class="impact-kpi-title">${k.title}</div>
            <p class="impact-kpi-desc">${k.desc}</p>
          </div>`
        )
        .join("");
    }
  }

  function renderPartners(t) {
    const el = document.getElementById("partners-grid");
    if (!el || !t.partners?.cards) return;
    el.innerHTML = t.partners.cards
      .map(
        (p) => `
        <article class="partner-card ${p.featured ? "featured-wl" : ""}">
          <div class="pillar-tag">${p.tag}</div>
          <h3>${p.title}</h3>
          <p>${p.desc}</p>
          <div class="partner-outcome">${p.outcome}</div>
        </article>`
      )
      .join("");
  }

  function renderDiscovery(t) {
    const d = t.discovery;
    if (!d) return;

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
      `[${cfg.brandName || "Vision::AI"} — ${isPl ? "BRIEF B2B" : "B2B BRIEF"}]`,
      `${isPl ? "Zakres" : "Scope"}: ${selectedVerts.join(" + ")}`,
      `${isPl ? "Podmiot" : "Partner"}: ${infraLbl}`,
      `${isPl ? "Model" : "Model"}: ${trackLbl}`
    ];
    if (state.notes.trim()) {
      lines.push(`${isPl ? "Projekt / Cel" : "Project / Goal"}: ${state.notes.trim()}`);
    }

    const text = lines.join("\n");
    document.getElementById("brief-preview").textContent = text;

    const emailBtn = document.getElementById("email-brief-btn");
    const subject = encodeURIComponent(`Vision::AI B2B — ${trackLbl}`);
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
    if (locEl) {
      locEl.textContent =
        cfg.location && cfg.location[lang]
          ? cfg.location[lang]
          : lang === "pl"
          ? "Polska / UE · Współpraca B2B"
          : "Poland / EU · B2B Partnerships";
    }

    renderPillars(t);
    renderImpact(t);
    renderPartners(t);
    renderDiscovery(t);

    if (typeof window.onStudioLangChange === "function") {
      window.onStudioLangChange(lang);
    }
  }

  function initEvents() {
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
    });

    const notesEl = document.getElementById("brief-notes");
    if (notesEl) {
      notesEl.addEventListener("input", (e) => {
        state.notes = e.target.value;
        updateBriefPreview(dicts[currentLang]);
      });
    }

    const copyBtn = document.getElementById("copy-brief-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const text = document.getElementById("brief-preview").textContent;
        const t = dicts[currentLang];
        try {
          await navigator.clipboard.writeText(text);
          copyBtn.textContent = t.discovery.copiedBtn;
          setTimeout(() => {
            copyBtn.textContent = dicts[currentLang].discovery.copyBtn;
          }, 2000);
        } catch {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
          copyBtn.textContent = t.discovery.copiedBtn;
          setTimeout(() => {
            copyBtn.textContent = dicts[currentLang].discovery.copyBtn;
          }, 2000);
        }
      });
    }
  }

  applyBrandConfig();
  initEvents();
  applyLanguage(currentLang);
})();
