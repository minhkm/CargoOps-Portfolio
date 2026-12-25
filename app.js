(function () {
  const data = window.CargoOpsPortfolio;
  const documentGrid = document.getElementById("documentGrid");
  const categoryTabs = document.getElementById("categoryTabs");
  const searchInput = document.getElementById("documentSearch");
  const documentDialog = document.getElementById("documentDialog");
  const dialogContent = document.getElementById("dialogContent");
  const timeline = document.getElementById("timeline");
  const menuToggle = document.getElementById("menuToggle");
  const primaryNav = document.getElementById("primaryNav");
  let activeCategory = "All";

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[character]));
  }

  function renderTimeline() {
    timeline.innerHTML = data.stages.map((stage, index) => {
      const relatedDocs = stage.docs
        .map((id) => data.documents.find((document) => document.id === id))
        .filter(Boolean);
      return `<article class="timeline-stage">
        <div class="timeline-marker">${escapeHtml(stage.number)}<span></span></div>
        <div class="timeline-body">
          <div class="timeline-title-row"><span class="timeline-category">${escapeHtml(stage.category)}</span><span class="timeline-step">${String(index + 1).padStart(2, "0")} / ${String(data.stages.length).padStart(2, "0")}</span></div>
          <h3>${escapeHtml(stage.title)}</h3>
          <p class="timeline-purpose">${escapeHtml(stage.purpose)}</p>
          <div class="timeline-detail-grid"><div><span>PURPOSEFUL ACTIVITIES</span><p>${escapeHtml(stage.activities)}</p></div><div><span>EXPECTED OUTPUTS</span><p>${escapeHtml(stage.outputs)}</p></div></div>
          <div class="timeline-docs">${relatedDocs.map((document) => `<button class="inline-doc" data-document-id="${escapeHtml(document.id)}">${escapeHtml(document.title.replace(/^Report \d+(?:\.\d+)? — /, ""))}<span>↗</span></button>`).join("")}</div>
          <div class="timeline-handoff"><span>NEXT →</span> ${escapeHtml(stage.next)} <a href="#${escapeHtml(stage.connects.toLowerCase())}">Explore connection</a></div>
        </div>
      </article>`;
    }).join("");
  }

  function renderCategories() {
    categoryTabs.innerHTML = data.categories.map((category) => {
      const count = category.id === "All"
        ? data.documents.length
        : data.documents.filter((document) => document.category === category.id).length;
      return `<button class="category-tab${category.id === activeCategory ? " active" : ""}" data-category="${escapeHtml(category.id)}" aria-pressed="${category.id === activeCategory}">${escapeHtml(category.label)}<span>${count}</span></button>`;
    }).join("");
  }

  function renderDocuments() {
    const term = searchInput.value.trim().toLowerCase();
    const filtered = data.documents.filter((document) => {
      const matchesCategory = activeCategory === "All" || document.category === activeCategory;
      const searchable = [document.title, document.file, document.purpose, document.description, document.connection, document.stage, document.category].join(" ").toLowerCase();
      return matchesCategory && searchable.includes(term);
    });

    documentGrid.innerHTML = filtered.map((document) => `<article class="document-card">
      <div class="document-card-top"><span class="file-type type-${escapeHtml(document.type.toLowerCase())}">${escapeHtml(document.type)}</span><span class="document-category">${escapeHtml(document.category)}</span></div>
      <button class="document-open" data-document-id="${escapeHtml(document.id)}"><span class="document-title">${escapeHtml(document.title)}</span><span class="open-arrow" aria-hidden="true">↗</span></button>
      <p>${escapeHtml(document.purpose)}</p>
      <div class="document-card-bottom"><span>${escapeHtml(document.stage)}</span></div>
    </article>`).join("");

    document.getElementById("emptyState").hidden = filtered.length !== 0;
    document.getElementById("documentCount").textContent = filtered.length;
  }

  function renderPreview(document) {
    if (document.id === "srs") {
      return `<div class="document-preview">
        <span class="preview-label">SELECTED SRS EXCERPTS · USE CASES + TRACEABILITY</span>
        <div class="document-sample-gallery">
          <figure><img src="/assets/srs-usecase-all-users.png" alt="All-user use case diagram excerpt from the SRS, page 7" /><figcaption>All users · SRS p. 7</figcaption></figure>
          <figure><img src="/assets/srs-usecase-master.png" alt="Master use case diagram excerpt from the SRS, page 9" /><figcaption>Master · SRS p. 9</figcaption></figure>
        </div>
        <div class="traceability-excerpt">
          <span>FEATURE TRACEABILITY · SRS P. 19</span>
          <p><b>FE-06 · Voyage Management</b><br />FT-VOY-01–09</p>
          <p><b>FE-07 · Cargo Management</b><br />FT-CARGO-01–09</p>
        </div>
        <p>These are selected, cropped examples; the full SRS is not hosted here.</p>
      </div>`;
    }
    if (document.id === "screen") {
      return `<figure class="document-image-preview">
        <img src="/assets/sds-vessel-workflow.png" alt="Create and update vessel profile workflow excerpt from the Screen Design Specification, page 14" />
        <figcaption>Screen Design Specification, p. 14 · Create / Update Vessel Profile flow. The crop shows validation, capacity checks, save failure handling, and the successful end state.</figcaption>
      </figure>`;
    }
    if (document.id === "architecture") {
      return `<figure class="document-image-preview">
        <img src="/assets/system-architecture.png" alt="CargoOps system architecture diagram" />
        <figcaption>Repository architecture diagram. Runtime details are summarized separately from the verified source.</figcaption>
      </figure>`;
    }
    if (document.id === "erd") {
      return `<figure class="document-image-preview">
        <img src="/assets/database-diagram.png" alt="Database diagram from slide 36 of the final project presentation" />
        <figcaption>Presentation slide 36. This is a project artifact; refer to the current Sequelize models for implementation details.</figcaption>
      </figure>`;
    }
    if (document.id === "source") {
      return `<div class="document-preview">
        <span class="preview-label">VERIFIED BACKEND STRUCTURE</span>
        <div class="preview-code">routes/*Routes.js → controllers/* → services/* → models/*</div>
        <p>Short structural excerpt based on the checked-in project folders; no credentials or environment values included.</p>
      </div>`;
    }
    if (document.type === "XLSX") {
      return `<div class="document-preview preview-withheld">
        <span class="preview-label">WORKBOOK PREVIEW</span>
        <p>Spreadsheet rows are withheld until the workbook is reviewed for personal and confidential information. This detail view provides a summary without exposing cell data.</p>
      </div>`;
    }
    return `<div class="document-preview preview-withheld">
      <span class="preview-label">DOCUMENT SUMMARY PREVIEW</span>
      <p>${escapeHtml(document.description)}</p>
      <small>Full-page rendering and original-file access are withheld pending sharing-permission and sensitive-content review.</small>
    </div>`;
  }

  function openDocument(id) {
    const document = data.documents.find((entry) => entry.id === id);
    if (!document) return;
    dialogContent.innerHTML = `<span class="section-kicker">DOCUMENT DETAIL · ${escapeHtml(document.type)}</span>
      <h2 id="dialogTitle">${escapeHtml(document.title)}</h2>
      <div class="dialog-meta"><span>${escapeHtml(document.category)}</span><span>${escapeHtml(document.stage)}</span></div>
      ${renderPreview(document)}
      <div class="dialog-section"><span>PURPOSE</span><p>${escapeHtml(document.purpose)}</p></div>
      <div class="dialog-section"><span>SUMMARY</span><p>${escapeHtml(document.description)}</p></div>
      <div class="dialog-section"><span>CONNECTION TO IMPLEMENTATION</span><p>${escapeHtml(document.connection)}</p></div>
      <div class="dialog-file"><span>SOURCE DOCUMENT</span><code>${escapeHtml(document.file)}</code><p>Only selected excerpts are embedded; the full source document is not hosted here.</p></div>`;
    documentDialog.showModal();
  }

  function closeMenu() {
    primaryNav.classList.remove("nav-open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  renderTimeline();
  renderCategories();
  renderDocuments();

  document.addEventListener("click", (event) => {
    const categoryButton = event.target.closest("[data-category]");
    if (categoryButton) {
      activeCategory = categoryButton.dataset.category;
      renderCategories();
      renderDocuments();
      return;
    }

    const documentButton = event.target.closest("[data-document-id]");
    if (documentButton) {
      openDocument(documentButton.dataset.documentId);
      return;
    }

    const filterLink = event.target.closest("[data-filter-link]");
    if (filterLink) {
      activeCategory = filterLink.dataset.filterLink;
      renderCategories();
      renderDocuments();
    }

    if (event.target.closest("#primaryNav a")) closeMenu();
  });

  searchInput.addEventListener("input", renderDocuments);
  menuToggle.addEventListener("click", () => {
    const isOpen = primaryNav.classList.toggle("nav-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      searchInput.focus();
    }
  });
})();
