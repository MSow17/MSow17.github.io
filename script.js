// =========================
// Helpers
// =========================
function setSectionState(section, collapsed) {
  const body = section.querySelector(".section-body");
  const btn = section.querySelector(".collapse-btn");
  if (!body || !btn) return;

  body.classList.toggle("collapsed", collapsed);
  btn.textContent = collapsed ? "Développer" : "Réduire";
  btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
}

function areAllCollapsed(sections) {
  return sections.every(sec => {
    const body = sec.querySelector(".section-body");
    return body?.classList.contains("collapsed");
  });
}

function updateGlobalButton(allBtn, sections) {
  if (!allBtn) return;

  if (areAllCollapsed(sections)) {
    allBtn.textContent = "Tout développer";
    allBtn.setAttribute("aria-pressed", "true");
  } else {
    allBtn.textContent = "Tout réduire";
    allBtn.setAttribute("aria-pressed", "false");
  }
}

// =========================
// Menu mobile
// =========================
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");

if (toggle && links) {
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  links.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

// =========================
// Sections repliables
// =========================
const sections = Array.from(document.querySelectorAll(".collapsible"));
const allBtn = document.querySelector(".all-toggle");

sections.forEach(section => {
  const btn = section.querySelector(".collapse-btn");
  const body = section.querySelector(".section-body");
  if (!btn || !body) return;

  btn.addEventListener("click", () => {
    const collapsed = body.classList.toggle("collapsed");
    btn.textContent = collapsed ? "Développer" : "Réduire";
    btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
    updateGlobalButton(allBtn, sections);
  });
});

// Bouton global
if (allBtn) {
  allBtn.addEventListener("click", () => {
    const shouldExpand = areAllCollapsed(sections);
    sections.forEach(section => setSectionState(section, !shouldExpand));
    updateGlobalButton(allBtn, sections);

    if (links && links.classList.contains("open")) {
      links.classList.remove("open");
      toggle?.setAttribute("aria-expanded", "false");
    }
  });

  updateGlobalButton(allBtn, sections);
}

// =========================
// Menu highlight (scroll + clic) avec anti-flicker
// =========================
const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
const linkById = new Map(
  navLinks
    .map(a => [a.getAttribute("href")?.replace("#", ""), a])
    .filter(([id, a]) => id && a)
);

function setActiveLink(id) {
  navLinks.forEach(a => a.classList.remove("active"));
  const link = linkById.get(id);
  if (link) link.classList.add("active");
}

// Verrou anti-flicker
let lockActiveUntil = 0;
let lockedId = null;

// Activation immédiate au clic
navLinks.forEach(a => {
  a.addEventListener("click", () => {
    const id = a.getAttribute("href")?.replace("#", "");
    if (!id) return;

    setActiveLink(id);
    lockedId = id;
    lockActiveUntil = Date.now() + 800;

    // Ouvre la section si elle est repliée
    const target = document.getElementById(id);
    if (target && target.classList.contains("collapsible")) {
      const body = target.querySelector(".section-body");
      const btn = target.querySelector(".collapse-btn");
      if (body && btn && body.classList.contains("collapsed")) {
        body.classList.remove("collapsed");
        btn.textContent = "Réduire";
        btn.setAttribute("aria-expanded", "true");
        updateGlobalButton(allBtn, sections);
      }
    }
  });
});

// IntersectionObserver (scroll)
const observed = sections.filter(sec => sec.id && linkById.has(sec.id));

const observer = new IntersectionObserver(
  entries => {
    // Anti-flicker pendant le scroll vers l'ancre
    if (Date.now() < lockActiveUntil) {
      if (lockedId) setActiveLink(lockedId);
      return;
    }

    const visible = entries
      .filter(e => e.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (visible?.target?.id) {
      setActiveLink(visible.target.id);
    }
  },
  {
    root: null,
    rootMargin: "-90px 0px -45% 0px",
    threshold: [0.05, 0.15, 0.3, 0.5]
  }
);

observed.forEach(sec => observer.observe(sec));

// Etat actif initial
(function initActive() {
  const hash = location.hash?.replace("#", "");
  if (hash && linkById.has(hash)) {
    setActiveLink(hash);
    return;
  }
  if (observed[0]) setActiveLink(observed[0].id);
})();
