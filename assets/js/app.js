(function () {
  const cfg = window.STUDIO_CONFIG || {};
  const dicts = window.I18N || {};

  let currentLang = localStorage.getItem("vision_ai_lang") || "pl";
  if (!dicts[currentLang]) currentLang = "pl";

  const state = {
    verticals: new Set(["gis", "bim"]),
    infra: "developer",
    track: "sprint",
    notes: "",
    analysisPages: {},
    lightbox: { open: false, caseIdx: 0, pageIdx: 0 }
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

  function renderAnalyses(t) {
    const el = document.getElementById("analyses-grid");
    if (!el || !t.analyses?.cases) return;

    el.innerHTML = t.analyses.cases
      .map((c, idx) => {
        const activePage = state.analysisPages[c.id] || 0;
        const page = c.pages[activePage] || c.pages[0];
        return `
        <article class="analysis-card" data-case-idx="${idx}">
          <div class="analysis-top">
            <div class="analysis-top-row">
              <span class="chip ${c.badgeClass || "chip-gold"}">${c.badge}</span>
            </div>
            <h3>${c.title}</h3>
            <p>${c.desc}</p>
          </div>

          <div class="analysis-kpis">
            ${c.kpis
              .map(
                (k) => `
              <div class="analysis-kpi ${k.tone || ""}">
                <span class="analysis-kpi-val">${k.val}</span>
                <span class="analysis-kpi-lbl">${k.lbl}</span>
              </div>`
              )
              .join("")}
          </div>

          <div class="analysis-toolbar">
            <div class="sheet-tabs" role="tablist" aria-label="${c.title}">
              ${c.pages
                .map(
                  (p, pIdx) => `
                <button type="button" role="tab" aria-selected="${pIdx === activePage}" class="sheet-tab-btn ${pIdx === activePage ? "active" : ""}" data-case-id="${c.id}" data-case-idx="${idx}" data-page-idx="${pIdx}">
                  ${p.label}
                </button>`
                )
                .join("")}
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-open-lightbox="${idx}">
              ${t.analyses.zoomBtn}
            </button>
          </div>

          <div class="analysis-sheet-stage" data-open-lightbox="${idx}" title="${t.analyses.zoomHint}">
            <div class="analysis-sheet-frame">
              <img src="${page.src}" alt="${page.alt}" loading="lazy" />
              <span class="sheet-zoom-hint">${t.analyses.zoomHint}</span>
            </div>
          </div>

          <div class="analysis-footer">
            <div class="analysis-tags">
              ${c.tags.map((tag) => `<span class="chip">${tag}</span>`).join("")}
            </div>
            <a href="#discovery" class="btn btn-primary btn-sm">${t.analyses.ctaBtn}</a>
          </div>
        </article>`;
      })
      .join("");

    el.querySelectorAll(".sheet-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.dataset.caseId;
        const pIdx = Number(btn.dataset.pageIdx) || 0;
        state.analysisPages[cid] = pIdx;
        renderAnalyses(dicts[currentLang]);
      });
    });

    el.querySelectorAll("[data-open-lightbox]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const cIdx = Number(trigger.dataset.openLightbox) || 0;
        const c = dicts[currentLang].analyses.cases[cIdx];
        const pIdx = state.analysisPages[c.id] || 0;
        openLightbox(cIdx, pIdx);
      });
    });
  }

  function updateLightboxView() {
    const t = dicts[currentLang];
    const modal = document.getElementById("sheet-lightbox");
    if (!modal || !t.analyses?.cases) return;

    const c = t.analyses.cases[state.lightbox.caseIdx] || t.analyses.cases[0];
    const p = c.pages[state.lightbox.pageIdx] || c.pages[0];

    document.getElementById("lightbox-badge").textContent = c.badge;
    document.getElementById("lightbox-title").textContent = c.title;

    const img = document.getElementById("lightbox-img");
    img.src = p.src;
    img.alt = p.alt;

    const tabsEl = document.getElementById("lightbox-page-tabs");
    tabsEl.innerHTML = c.pages
      .map(
        (pg, idx) => `
        <button type="button" class="sheet-tab-btn ${idx === state.lightbox.pageIdx ? "active" : ""}" data-lb-page="${idx}">
          ${pg.label}
        </button>`
      )
      .join("");

    tabsEl.querySelectorAll("[data-lb-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lightbox.pageIdx = Number(btn.dataset.lbPage) || 0;
        state.analysisPages[c.id] = state.lightbox.pageIdx;
        updateLightboxView();
        renderAnalyses(dicts[currentLang]);
      });
    });
  }

  function openLightbox(caseIdx, pageIdx) {
    const modal = document.getElementById("sheet-lightbox");
    if (!modal) return;
    state.lightbox = { open: true, caseIdx, pageIdx };
    updateLightboxView();
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    const modal = document.getElementById("sheet-lightbox");
    if (!modal) return;
    state.lightbox.open = false;
    modal.hidden = true;
    document.body.style.overflow = "";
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

  function renderFaq(t) {
    const el = document.getElementById("faq-grid");
    if (!el || !t.faq?.items) return;
    el.innerHTML = t.faq.items
      .map(
        (item, idx) => `
      <details class="faq-item"${idx === 0 ? " open" : ""}>
        <summary>${item.q}</summary>
        <p>${item.a}</p>
      </details>`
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

    renderAnalyses(t);
    renderPillars(t);
    renderImpact(t);
    renderPartners(t);
    renderFaq(t);
    renderDiscovery(t);
    if (state.lightbox.open) updateLightboxView();

    if (typeof window.onStudioLangChange === "function") {
      window.onStudioLangChange(lang);
    }
    if (typeof window.updateEngineLang === "function") {
      window.updateEngineLang(lang);
    }
    if (typeof window.updateManagerAnimLang === "function") {
      window.updateManagerAnimLang(lang);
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

    const lbBackdrop = document.getElementById("sheet-lightbox");
    const lbClose = document.getElementById("lightbox-close");
    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbBackdrop) {
      lbBackdrop.addEventListener("click", (e) => {
        if (e.target === lbBackdrop) closeLightbox();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (!state.lightbox.open) return;
      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const c = dicts[currentLang]?.analyses?.cases?.[state.lightbox.caseIdx];
        if (!c || c.pages.length < 2) return;
        const delta = e.key === "ArrowRight" ? 1 : -1;
        state.lightbox.pageIdx = (state.lightbox.pageIdx + delta + c.pages.length) % c.pages.length;
        state.analysisPages[c.id] = state.lightbox.pageIdx;
        updateLightboxView();
        renderAnalyses(dicts[currentLang]);
      }
    });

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
