const API = "/api";

// ---------------------------------------------------------------------
// tiny helpers
// ---------------------------------------------------------------------

const AVATAR_COLORS = ["#b23a32", "#4c7a52", "#7a5c3e", "#3a6b8a", "#8a5aa8", "#c07a1e", "#3a8a7a"];

function colorFor(seed) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function initials(name) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

function avatarHtml(name, size = 46) {
  const c = colorFor(name);
  return `<div class="avatar" style="background:${c};width:${size}px;height:${size}px;font-size:${size * 0.36}px">${initials(name)}</div>`;
}

function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

async function api(path, opts) {
  const res = await fetch(`${API}${path}`, opts);
  if (res.status === 503) {
    const body = await res.json().catch(() => ({}));
    showDbBanner(body.detail);
    throw new Error(body.message || "Database unreachable");
  }
  hideDbBanner();
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Request failed (${res.status})`);
  }
  return res.json();
}

function showDbBanner(detail) {
  const banner = document.getElementById("db-banner");
  banner.classList.remove("hidden");
  if (detail) document.getElementById("db-banner-detail").textContent = detail;
}
function hideDbBanner() {
  document.getElementById("db-banner").classList.add("hidden");
}

function loadingInto(container) {
  container.innerHTML = "";
  container.appendChild(document.getElementById("tpl-loading").content.cloneNode(true));
}

function errorInto(container, err) {
  container.innerHTML = `<div class="error-state">Couldn't load this. ${escapeHtml(err.message)}</div>`;
}

function emptyInto(container, msg) {
  container.innerHTML = `<div class="empty-state">${escapeHtml(msg)}</div>`;
}

// ---------------------------------------------------------------------
// navigation
// ---------------------------------------------------------------------

const views = {
  board: { section: "view-board", init: initBoard },
  people: { section: "view-people", init: initPeople },
  match: { section: "view-match", init: initMatch },
  path: { section: "view-path", init: initPath },
  gaps: { section: "view-gaps", init: initGaps },
};
const initedViews = new Set();

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => switchView(tab.dataset.view));
});

function switchView(name) {
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.view === name));
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.getElementById(views[name].section).classList.add("active");
  closeOverlay("skill-detail-overlay");
  closeOverlay("person-detail-overlay");
  if (!initedViews.has(name)) {
    initedViews.add(name);
    views[name].init();
  }
}

function closeOverlay(id) {
  document.getElementById(id).classList.add("hidden");
}

// ---------------------------------------------------------------------
// BOARD (skills bulletin board)
// ---------------------------------------------------------------------

let allSkillsCache = [];

async function initBoard() {
  const grid = document.getElementById("board-grid");
  loadingInto(grid);
  try {
    const skills = await api("/skills");
    allSkillsCache = skills;
    renderBoard(skills);
  } catch (err) {
    errorInto(grid, err);
  }

  document.getElementById("board-filter").addEventListener("input", (e) => {
    const term = e.target.value.toLowerCase();
    renderBoard(allSkillsCache.filter((s) => s.name.toLowerCase().includes(term) || s.category.toLowerCase().includes(term)));
  });
}

function renderBoard(skills) {
  const grid = document.getElementById("board-grid");
  if (!skills.length) return emptyInto(grid, "No skills match that filter.");
  grid.innerHTML = "";
  skills.forEach((s) => {
    const card = el(`
      <article class="pinned-card" tabindex="0">
        <span class="card-category">${escapeHtml(s.category)}</span>
        <h3>${escapeHtml(s.name)}</h3>
        <div class="card-stats">
          <span class="stat-offer">${s.offerCount} offering</span>
          <span class="stat-want">${s.wantCount} want to learn</span>
        </div>
      </article>
    `);
    card.addEventListener("click", () => openSkillDetail(s.id));
    grid.appendChild(card);
  });
}

async function openSkillDetail(id) {
  const overlay = document.getElementById("skill-detail-overlay");
  const panel = document.getElementById("skill-detail-panel");
  overlay.classList.remove("hidden");
  loadingInto(panel);
  try {
    const [detail, related] = await Promise.all([
      api(`/skills/${encodeURIComponent(id)}`),
      api(`/skills/${encodeURIComponent(id)}/related`),
    ]);
    panel.innerHTML = `
      <button class="close-btn" aria-label="Close">✕</button>
      <span class="card-category">${escapeHtml(detail.category)}</span>
      <h3>${escapeHtml(detail.name)}</h3>

      <div class="detail-section">
        <h4>Offering this (${detail.offers.length})</h4>
        ${detail.offers.length ? `<ul class="list-clean">${detail.offers.map((o) => `
          <li>
            <span class="li-title">${escapeHtml(o.name)}</span> — <em>${escapeHtml(o.level)}</em>
            <span class="li-meta">${escapeHtml(o.description || "")}${o.neighborhood ? " · " + escapeHtml(o.neighborhood) : ""}</span>
          </li>`).join("")}</ul>` : `<div class="empty-state">Nobody's offering this yet.</div>`}
      </div>

      <div class="detail-section">
        <h4>Wanting to learn (${detail.wants.length})</h4>
        ${detail.wants.length ? `<ul class="list-clean">${detail.wants.map((w) => `
          <li><span class="li-title">${escapeHtml(w.name)}</span> <span class="li-meta">priority: ${escapeHtml(w.priority)}</span></li>`).join("")}</ul>` : `<div class="empty-state">No one's asked for this yet.</div>`}
      </div>

      ${related.length ? `
      <div class="detail-section">
        <h4>People who offer this also often offer</h4>
        <div>${related.map((r) => `<span class="tag">${escapeHtml(r.name)} · ${r.sharedOfferers}</span>`).join(" ")}</div>
      </div>` : ""}
    `;
    panel.querySelector(".close-btn").addEventListener("click", () => overlay.classList.add("hidden"));
  } catch (err) {
    errorInto(panel, err);
  }
}

document.getElementById("skill-detail-overlay").addEventListener("click", (e) => {
  if (e.target.id === "skill-detail-overlay") e.target.classList.add("hidden");
});
document.getElementById("person-detail-overlay").addEventListener("click", (e) => {
  if (e.target.id === "person-detail-overlay") e.target.classList.add("hidden");
});

// ---------------------------------------------------------------------
// PEOPLE
// ---------------------------------------------------------------------

let allPeopleCache = [];

async function initPeople() {
  const grid = document.getElementById("people-grid");
  loadingInto(grid);
  try {
    const people = await api("/people");
    allPeopleCache = people;
    document.getElementById("people-count").textContent = people.length;
    renderPeople(people);
  } catch (err) {
    errorInto(grid, err);
  }

  document.getElementById("people-filter").addEventListener("input", (e) => {
    const term = e.target.value.toLowerCase();
    renderPeople(allPeopleCache.filter((p) => p.name.toLowerCase().includes(term) || (p.neighborhood || "").toLowerCase().includes(term)));
  });
}

function renderPeople(people) {
  const grid = document.getElementById("people-grid");
  if (!people.length) return emptyInto(grid, "No neighbors match that filter.");
  grid.innerHTML = "";
  people.forEach((p) => {
    const card = el(`
      <article class="pinned-card" tabindex="0">
        ${avatarHtml(p.name)}
        <h3>${escapeHtml(p.name)}</h3>
        <p class="card-bio">${escapeHtml(p.neighborhood)}</p>
        <div class="card-tags">
          ${p.offers.slice(0, 3).map((o) => `<span class="tag">${escapeHtml(o)}</span>`).join("")}
          ${p.wants.slice(0, 2).map((w) => `<span class="tag want">wants: ${escapeHtml(w)}</span>`).join("")}
        </div>
      </article>
    `);
    card.addEventListener("click", () => openPersonDetail(p.id));
    grid.appendChild(card);
  });
}

async function openPersonDetail(id) {
  const overlay = document.getElementById("person-detail-overlay");
  const panel = document.getElementById("person-detail-panel");
  overlay.classList.remove("hidden");
  loadingInto(panel);
  try {
    const p = await api(`/people/${encodeURIComponent(id)}`);
    panel.innerHTML = `
      <button class="close-btn" aria-label="Close">✕</button>
      <div class="detail-header">
        ${avatarHtml(p.name, 58)}
        <div>
          <h3>${escapeHtml(p.name)}</h3>
          <p class="detail-sub">${escapeHtml(p.neighborhood)} · on the board since ${escapeHtml((p.joinedAt || "").slice(0, 4))}</p>
        </div>
      </div>
      <p class="card-bio">${escapeHtml(p.bio)}</p>

      <div class="detail-section">
        <h4>Offers (${p.offers.length})</h4>
        <ul class="list-clean">${p.offers.map((o) => `
          <li><span class="li-title">${escapeHtml(o.skill)}</span> — <em>${escapeHtml(o.level)}</em>
          <span class="li-meta">${escapeHtml(o.description || "")}</span></li>`).join("")}</ul>
      </div>

      <div class="detail-section">
        <h4>Wants (${p.wants.length})</h4>
        <ul class="list-clean">${p.wants.map((w) => `
          <li><span class="li-title">${escapeHtml(w.skill)}</span> <span class="li-meta">priority: ${escapeHtml(w.priority)} — ${escapeHtml(w.description || "")}</span></li>`).join("")}</ul>
      </div>

      <div class="detail-section">
        <h4>Trusts (${p.trusts.length})</h4>
        <div>${p.trusts.map((t) => personChip(t)).join("") || `<span class="li-meta">No one yet.</span>`}</div>
      </div>

      <div class="detail-section">
        <h4>Trusted by (${p.trustedBy.length})</h4>
        <div>${p.trustedBy.map((t) => personChip(t)).join("") || `<span class="li-meta">No one yet.</span>`}</div>
      </div>

      ${p.completedSwaps.length ? `
      <div class="detail-section">
        <h4>Completed swaps</h4>
        <ul class="list-clean">${p.completedSwaps.map((s) => `
          <li><span class="li-title">${escapeHtml(s.skill)}</span> with ${escapeHtml(s.name)} <span class="li-meta">rated ${"★".repeat(s.rating)}</span></li>`).join("")}</ul>
      </div>` : ""}
    `;
    panel.querySelector(".close-btn").addEventListener("click", () => overlay.classList.add("hidden"));
    panel.querySelectorAll(".person-chip").forEach((chip) => {
      chip.addEventListener("click", () => openPersonDetail(chip.dataset.id));
    });
  } catch (err) {
    errorInto(panel, err);
  }
}

function personChip(p) {
  const c = colorFor(p.name);
  return `<span class="person-chip" data-id="${escapeHtml(p.id)}">
    <span class="mini-avatar" style="background:${c}">${initials(p.name)}</span>
    ${escapeHtml(p.name)}${p.strength ? ` <span class="li-meta">(${Math.round(p.strength * 100)}%)</span>` : ""}
  </span>`;
}

// ---------------------------------------------------------------------
// MATCH (core: trust-network traversal)
// ---------------------------------------------------------------------

async function initMatch() {
  const personSel = document.getElementById("match-person");
  const skillSel = document.getElementById("match-skill");
  try {
    const [people, skills] = await Promise.all([api("/people"), api("/skills")]);
    fillSelect(personSel, people, "id", "name");
    fillSelect(skillSel, skills, "id", "name");
  } catch (err) {
    errorInto(document.getElementById("match-results"), err);
  }

  document.getElementById("match-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const results = document.getElementById("match-results");
    loadingInto(results);
    try {
      const matches = await api(`/matches?personId=${encodeURIComponent(personSel.value)}&skillId=${encodeURIComponent(skillSel.value)}`);
      renderMatches(matches, people_name(personSel));
    } catch (err) {
      errorInto(results, err);
    }
  });
}

function people_name(select) {
  return select.options[select.selectedIndex].textContent;
}

function fillSelect(select, items, valueKey, labelKey) {
  select.innerHTML = items.map((i) => `<option value="${escapeHtml(i[valueKey])}">${escapeHtml(i[labelKey])}</option>`).join("");
}

function renderMatches(matches, myName) {
  const container = document.getElementById("match-results");
  if (!matches.length) {
    return emptyInto(container, "No one in your trust network (up to 3 hops out) offers this yet — try Trace an Introduction, or widen your circle first.");
  }
  container.innerHTML = `<div class="string-board">${matches.map((m) => stringRow(myName, m)).join("")}</div>`;
}

function stringRow(myName, m) {
  const hopsLabel = m.hops === 0 ? "trusts directly" : `${m.hops} hop${m.hops > 1 ? "s" : ""} out`;
  return `
    <div class="string-row">
      <div class="string-origin">${avatarHtml(myName, 34)}<div class="match-meta">${escapeHtml(myName)}</div></div>
      <div class="string-svg-wrap">${stringSvg()}<div style="text-align:center"><span class="hop-badge">${hopsLabel}</span> <span class="trust-score">trust ${m.trustScore}</span></div></div>
      <div class="string-target" onclick="openPersonDetail('${escapeHtml(m.id)}')">
        ${avatarHtml(m.name, 40)}
        <div class="match-name">${escapeHtml(m.name)}</div>
        <div class="match-meta">${escapeHtml(m.neighborhood || "")} · ${escapeHtml(m.level)}</div>
        <div class="match-desc">${escapeHtml(m.description || "")}</div>
      </div>
    </div>
  `;
}

function stringSvg() {
  return `<svg viewBox="0 0 100 20" preserveAspectRatio="none" style="width:100%;height:20px;display:block">
    <line x1="0" y1="10" x2="100" y2="10" stroke="#7a5c3e" stroke-width="1.5" stroke-dasharray="1 4" stroke-linecap="round"/>
  </svg>`;
}

// ---------------------------------------------------------------------
// PATH (shortest introduction chain)
// ---------------------------------------------------------------------

async function initPath() {
  const fromSel = document.getElementById("path-from");
  const toSel = document.getElementById("path-to");
  try {
    const people = await api("/people");
    fillSelect(fromSel, people, "id", "name");
    fillSelect(toSel, people, "id", "name");
    toSel.selectedIndex = Math.min(1, people.length - 1);
  } catch (err) {
    errorInto(document.getElementById("path-results"), err);
  }

  document.getElementById("path-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const results = document.getElementById("path-results");
    if (fromSel.value === toSel.value) {
      return emptyInto(results, "Pick two different neighbors.");
    }
    loadingInto(results);
    try {
      const path = await api(`/matches/path?fromId=${encodeURIComponent(fromSel.value)}&toId=${encodeURIComponent(toSel.value)}`);
      renderPath(path);
    } catch (err) {
      errorInto(results, err);
    }
  });
}

function renderPath(path) {
  const container = document.getElementById("path-results");
  if (!path.found) {
    return emptyInto(container, "No trust chain connects them yet — someone would need to make an introduction from scratch.");
  }
  container.innerHTML = `
    <div class="string-board">
      <div class="string-row" style="grid-template-columns: 1fr;">
        <div>
          <p class="match-meta" style="margin-bottom:14px">${path.hops} hop${path.hops === 1 ? "" : "s"} of trust connects them:</p>
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:10px">
            ${path.chain.map((p, i) => `
              ${i > 0 ? `<svg width="40" height="14"><line x1="0" y1="7" x2="40" y2="7" stroke="#7a5c3e" stroke-width="1.5" stroke-dasharray="1 4"/></svg>` : ""}
              <span class="person-chip" onclick="openPersonDetail('${escapeHtml(p.id)}')">
                <span class="mini-avatar" style="background:${colorFor(p.name)}">${initials(p.name)}</span>
                ${escapeHtml(p.name)}
              </span>
            `).join("")}
          </div>
        </div>
      </div>
    </div>
  `;
}

// ---------------------------------------------------------------------
// NEIGHBORHOOD GAPS
// ---------------------------------------------------------------------

async function initGaps() {
  const hoodSel = document.getElementById("gaps-hood");
  try {
    const hoods = await api("/neighborhoods");
    hoodSel.innerHTML = hoods.map((h) => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)} (${h.residentCount} neighbors)</option>`).join("");
  } catch (err) {
    errorInto(document.getElementById("gaps-results"), err);
  }

  document.getElementById("gaps-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const results = document.getElementById("gaps-results");
    loadingInto(results);
    try {
      const gaps = await api(`/neighborhoods/${encodeURIComponent(hoodSel.value)}/gaps`);
      renderGaps(gaps);
    } catch (err) {
      errorInto(results, err);
    }
  });
}

function renderGaps(gaps) {
  const container = document.getElementById("gaps-results");
  if (!gaps.length) {
    return emptyInto(container, "No gaps here — everything wanted locally is already offered locally. Nicely covered.");
  }
  container.innerHTML = `<ul class="gap-list">${gaps.map((g) => `
    <li>
      <span class="gap-name">${escapeHtml(g.name)}</span> <span class="card-category">${escapeHtml(g.category)}</span>
      <div class="gap-meta">Wanted by ${g.wantedByCount} neighbor${g.wantedByCount === 1 ? "" : "s"}: ${g.examples.map(escapeHtml).join(", ")}</div>
    </li>
  `).join("")}</ul>`;
}

// ---------------------------------------------------------------------
// boot
// ---------------------------------------------------------------------

(async function boot() {
  try {
    await api("/health");
  } catch (_) {
    // banner already shown by api()
  }
  switchView("board");
})();
