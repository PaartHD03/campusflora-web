async function loadTrees() {
  const response = await fetch("trees.json");
  return await response.json();
}

function renderCatalog(trees) {
  const grid = document.getElementById("tree-grid");
  if (!trees.length) {
    grid.innerHTML = `<p style="color:#64748b;grid-column:1/-1;text-align:center;">No trees matched your search.</p>`;
    return;
  }

  grid.innerHTML = trees
    .map(
      (tree) => `
      <a class="card" href="?id=${encodeURIComponent(tree.id)}">
        <img src="${tree.image}" alt="${tree.common_name}" loading="lazy" />
        <div class="card-body">
          <h3>${tree.common_name}</h3>
          <p class="scientific">${tree.scientific_name}</p>
          <span class="badge">📍 ${tree.location}</span>
        </div>
      </a>
    `
    )
    .join("");
}

function renderDetail(tree) {
  const catalogView = document.getElementById("catalog-view");
  const detailView = document.getElementById("detail-view");
  const backBtn = document.getElementById("back-btn");

  catalogView.classList.add("hidden");
  detailView.classList.remove("hidden");
  backBtn.classList.remove("hidden");

  document.title = `${tree.common_name} | CampusFlora AI`;

  const shareUrl = `${window.location.origin}${window.location.pathname}?id=${encodeURIComponent(tree.id)}`;
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=0a192f&data=${encodeURIComponent(shareUrl)}`;

  detailView.innerHTML = `
    <article class="detail-card">
      <img class="detail-img" src="${tree.image}" alt="${tree.common_name}" />
      <div class="detail-content">
        <span class="badge">📍 ${tree.location}</span>
        <h2 style="margin-top:10px;">${tree.common_name}</h2>
        <p class="scientific" style="font-size:1.05rem;">${tree.scientific_name}</p>
        <p class="local-name">Local Name: ${tree.local_name}</p>

        <div class="stats-grid">
          <div class="stat-box">
            <div class="stat-label">Family</div>
            <div class="stat-value">${tree.family}</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Native Region</div>
            <div class="stat-value">${tree.native_region}</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Typical Height</div>
            <div class="stat-value">${tree.height_approx}</div>
          </div>
        </div>

        <div class="section-block">
          <h3>Key Identifying Features</h3>
          <ul>
            ${tree.features.map((f) => `<li>${f}</li>`).join("")}
          </ul>
        </div>

        <div class="section-block">
          <h3>Ecological Benefits</h3>
          <p>${tree.ecological_benefits}</p>
        </div>

        <div class="section-block">
          <h3>Uses & Care Notes</h3>
          <p>${tree.uses_and_care}</p>
        </div>

        <div class="qr-preview">
          <img src="${qrSrc}" alt="QR Code for ${tree.common_name}" />
          <div>
            <h3>Tag This Tree</h3>
            <p style="color:#64748b;font-size:0.9rem;max-width:340px;">
              Right-click or save this QR code to print and place near the tree. Scanning it opens this exact profile directly.
            </p>
          </div>
        </div>
      </div>
    </article>
  `;
}

async function init() {
  const trees = await loadTrees();
  const params = new URLSearchParams(window.location.search);
  const treeId = params.get("id");

  if (treeId) {
    const match = trees.find((t) => t.id === treeId);
    if (match) {
      renderDetail(match);
      return;
    }
  }

  renderCatalog(trees);

  const searchInput = document.getElementById("search-input");
  searchInput.addEventListener("input", (e) => {
    const q = e.target.value.toLowerCase().trim();
    const filtered = trees.filter(
      (t) =>
        t.common_name.toLowerCase().includes(q) ||
        t.scientific_name.toLowerCase().includes(q) ||
        t.local_name.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q)
    );
    renderCatalog(filtered);
  });
}

init();
