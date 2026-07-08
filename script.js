/* =========================================================
   ATS Resume Builder — script.js
   Vanilla JS, no build step, no frameworks.

   Data flow:
   - `state` holds the entire resume as one JS object (same
     shape as resume.json).
   - Static fields (data-bind="a.b.c") are bound automatically
     via event delegation + get/setPath helpers.
   - Repeatable sections (skills, experience, projects,
     education) are rendered into their containers from state
     and re-rendered whenever an entry is added/removed.
   - renderPreview() rebuilds the right-hand resume document
     from state on every change.
   ========================================================= */

// ---- Default sample data (mirrors resume.json, embedded so
// the app works from file:// without a fetch/CORS issue) ----
const DEFAULT_DATA = {
  sectionTitles: {
    summary: "PROFESSIONAL SUMMARY",
    skills: "TECHNICAL SKILLS",
    experience: "PROFESSIONAL EXPERIENCE",
    projects: "PROJECTS",
    education: "EDUCATION",
    certifications: "CERTIFICATIONS"
  },
  header: {
    name: "Your Name",
    role: "Your Target Role",
    phone: "+1 234 567 8900",
    email: "you@example.com",
    linkedinLabel: "LinkedIn",
    linkedinUrl: "https://linkedin.com/in/yourname",
    githubLabel: "GitHub",
    githubUrl: "https://github.com/yourname",
    location: "City, Country"
  },
  summary: "A brief 3-4 line professional summary highlighting your years of experience, core expertise, key technologies, and the value you bring. Written in third person without pronouns, and packed with the keywords recruiters and ATS systems scan for.",
  skills: [
    { label: "Programming Languages", value: "Language One, Language Two, Language Three" },
    { label: "Frontend & Frameworks", value: "Framework One, Framework Two" },
    { label: "Databases & Platforms", value: "Database One, Tool One, Tool Two" },
    { label: "Libraries", value: "Library One, Library Two, Library Three" },
    { label: "Others", value: "Skill one, skill two, skill three" }
  ],
  experience: [
    {
      title: "Job Title", company: "Company Name", location: "City, Country",
      dateStart: "Mon YYYY", dateEnd: "Mon YYYY",
      bullets: [
        "Achievement-focused bullet point describing what you built or improved.",
        "Quantified result showing impact, e.g. reduced X by Y% or increased Z by N.",
        "Another accomplishment demonstrating scope and ownership."
      ],
      technologies: "Technology One, Technology Two, Technology Three"
    },
    {
      title: "Job Title", company: "Company Name", location: "City, Country",
      dateStart: "Mon YYYY", dateEnd: "Mon YYYY",
      bullets: [
        "Achievement-focused bullet point describing what you built or improved.",
        "Quantified result showing measurable impact on the team or product."
      ],
      technologies: "Technology One, Technology Two"
    }
  ],
  projects: [
    {
      title: "Project Name", dateStart: "Mon YYYY", dateEnd: "Mon YYYY",
      description: "One-line description of what the project does and the problem it solves.",
      bullets: ["Key outcome or metric from the project.", "Technical detail showing depth of the implementation."]
    },
    {
      title: "Project Name", dateStart: "Mon YYYY", dateEnd: "Mon YYYY",
      description: "One-line description of what the project does and the problem it solves.",
      bullets: ["Key outcome or metric from the project."]
    }
  ],
  education: [
    { degree: "Degree Name", date: "Mon YYYY", institution: "Institution Name" }
  ],
  certifications: ["Certification One", "Certification Two", "Certification Three"]
};

let state = deepClone(DEFAULT_DATA);

function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

// ---- path helpers: "header.name" -> state.header.name ----
function getPath(obj, path) {
  return path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
}
function setPath(obj, path, value) {
  const keys = path.split(".");
  const last = keys.pop();
  const target = keys.reduce((o, k) => o[k], obj);
  target[last] = value;
}

// escape user text before injecting into preview HTML
function esc(str) {
  return (str ?? "").toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// turn a bare URL into a safe href (falls back to "#")
function safeHref(url) {
  const u = (url || "").trim();
  if (!u) return "#";
  if (/^https?:\/\//i.test(u)) return u;
  return "https://" + u;
}

/* =========================================================
   STATIC FIELD BINDING (data-bind="...")
   ========================================================= */

function initStaticBindings() {
  document.querySelectorAll("[data-bind]").forEach(el => {
    const path = el.getAttribute("data-bind");
    el.value = getPath(state, path) ?? "";
    el.addEventListener("input", () => {
      setPath(state, path, el.value);
      renderPreview();
    });
  });

  const certField = document.getElementById("certificationsField");
  certField.value = state.certifications.join("\n");
  certField.addEventListener("input", () => {
    state.certifications = certField.value.split("\n").map(s => s.trim()).filter(Boolean);
    renderPreview();
  });
}

/* =========================================================
   REPEATABLE SECTIONS — SKILLS
   ========================================================= */

function renderSkillsForm() {
  const container = document.getElementById("skillsList");
  container.innerHTML = "";
  state.skills.forEach((skill, i) => {
    const row = document.createElement("div");
    row.className = "entry-card skill-row";
    row.innerHTML = `
      <label>Label
        <input type="text" value="${escAttr(skill.label)}" data-skill-field="label" placeholder="e.g. Programming Languages">
      </label>
      <label>Value
        <input type="text" value="${escAttr(skill.value)}" data-skill-field="value" placeholder="e.g. Python, Java, C++">
      </label>
      <button type="button" class="btn-remove" title="Remove line">✕</button>
    `;
    const [labelInput, valueInput] = row.querySelectorAll("input");
    labelInput.addEventListener("input", () => { state.skills[i].label = labelInput.value; renderPreview(); });
    valueInput.addEventListener("input", () => { state.skills[i].value = valueInput.value; renderPreview(); });
    row.querySelector(".btn-remove").addEventListener("click", () => {
      state.skills.splice(i, 1);
      renderSkillsForm();
      renderPreview();
    });
    container.appendChild(row);
  });
}

/* =========================================================
   REPEATABLE SECTIONS — EXPERIENCE
   ========================================================= */

function renderExperienceForm() {
  const container = document.getElementById("experienceList");
  container.innerHTML = "";
  state.experience.forEach((job, i) => {
    const card = document.createElement("div");
    card.className = "entry-card";
    card.innerHTML = `
      <div class="entry-card-header">
        <span>Experience ${i + 1}</span>
        <button type="button" class="btn-remove">✕ Remove</button>
      </div>
      <div class="field-row">
        <label>Job title
          <input type="text" data-f="title" value="${escAttr(job.title)}">
        </label>
        <label>Company
          <input type="text" data-f="company" value="${escAttr(job.company)}">
        </label>
      </div>
      <div class="field-row">
        <label>Location
          <input type="text" data-f="location" value="${escAttr(job.location)}">
        </label>
      </div>
      <div class="field-row">
        <label>Start date
          <input type="text" data-f="dateStart" value="${escAttr(job.dateStart)}">
        </label>
        <label>End date
          <input type="text" data-f="dateEnd" value="${escAttr(job.dateEnd)}">
        </label>
      </div>
      <label>Bullet points (one per line)
        <textarea rows="4" data-f="bullets">${esc(job.bullets.join("\n"))}</textarea>
      </label>
      <label>Technologies used
        <input type="text" data-f="technologies" value="${escAttr(job.technologies)}">
      </label>
    `;
    bindEntryCard(card, job, i, "experience", ["bullets"]);
    container.appendChild(card);
  });
}

/* =========================================================
   REPEATABLE SECTIONS — PROJECTS
   ========================================================= */

function renderProjectsForm() {
  const container = document.getElementById("projectsList");
  container.innerHTML = "";
  state.projects.forEach((proj, i) => {
    const card = document.createElement("div");
    card.className = "entry-card";
    card.innerHTML = `
      <div class="entry-card-header">
        <span>Project ${i + 1}</span>
        <button type="button" class="btn-remove">✕ Remove</button>
      </div>
      <label>Project name
        <input type="text" data-f="title" value="${escAttr(proj.title)}">
      </label>
      <div class="field-row">
        <label>Start date
          <input type="text" data-f="dateStart" value="${escAttr(proj.dateStart)}">
        </label>
        <label>End date
          <input type="text" data-f="dateEnd" value="${escAttr(proj.dateEnd)}">
        </label>
      </div>
      <label>Description
        <textarea rows="2" data-f="description">${esc(proj.description)}</textarea>
      </label>
      <label>Bullet points (one per line)
        <textarea rows="3" data-f="bullets">${esc(proj.bullets.join("\n"))}</textarea>
      </label>
    `;
    bindEntryCard(card, proj, i, "projects", ["bullets"]);
    container.appendChild(card);
  });
}

/* =========================================================
   REPEATABLE SECTIONS — EDUCATION
   ========================================================= */

function renderEducationForm() {
  const container = document.getElementById("educationList");
  container.innerHTML = "";
  state.education.forEach((edu, i) => {
    const card = document.createElement("div");
    card.className = "entry-card";
    card.innerHTML = `
      <div class="entry-card-header">
        <span>Education ${i + 1}</span>
        <button type="button" class="btn-remove">✕ Remove</button>
      </div>
      <label>Degree
        <input type="text" data-f="degree" value="${escAttr(edu.degree)}">
      </label>
      <div class="field-row">
        <label>Date
          <input type="text" data-f="date" value="${escAttr(edu.date)}">
        </label>
        <label>Institution
          <input type="text" data-f="institution" value="${escAttr(edu.institution)}">
        </label>
      </div>
    `;
    bindEntryCard(card, edu, i, "education", []);
    container.appendChild(card);
  });
}

// Shared binder for entry-card inputs/textareas + its remove button.
// `arrayFields` lists which data-f names should be split into arrays by line.
function bindEntryCard(card, item, index, stateKey, arrayFields) {
  card.querySelectorAll("[data-f]").forEach(el => {
    const field = el.getAttribute("data-f");
    el.addEventListener("input", () => {
      if (arrayFields.includes(field)) {
        item[field] = el.value.split("\n").map(s => s.trim()).filter(Boolean);
      } else {
        item[field] = el.value;
      }
      renderPreview();
    });
  });
  card.querySelector(".btn-remove").addEventListener("click", () => {
    state[stateKey].splice(index, 1);
    renderAllRepeatables();
    renderPreview();
  });
}

function escAttr(str) {
  return esc(str).replace(/"/g, "&quot;");
}

function renderAllRepeatables() {
  renderSkillsForm();
  renderExperienceForm();
  renderProjectsForm();
  renderEducationForm();
}

/* =========================================================
   "ADD" BUTTONS
   ========================================================= */

document.addEventListener("click", (e) => {
  const addBtn = e.target.closest("[data-add]");
  if (!addBtn) return;
  const type = addBtn.getAttribute("data-add");

  if (type === "skills") {
    state.skills.push({ label: "New Category", value: "" });
    renderSkillsForm();
  } else if (type === "experience") {
    state.experience.push({
      title: "Job Title", company: "Company Name", location: "City, Country",
      dateStart: "Mon YYYY", dateEnd: "Present", bullets: ["Describe an achievement here."], technologies: ""
    });
    renderExperienceForm();
  } else if (type === "projects") {
    state.projects.push({
      title: "Project Name", dateStart: "Mon YYYY", dateEnd: "Mon YYYY",
      description: "", bullets: ["Describe an outcome here."]
    });
    renderProjectsForm();
  } else if (type === "education") {
    state.education.push({ degree: "Degree Name", date: "Mon YYYY", institution: "Institution Name" });
    renderEducationForm();
  }
  renderPreview();
});

/* =========================================================
   LIVE RESUME PREVIEW
   ========================================================= */

function renderPreview() {
  const s = state;
  const page = document.getElementById("resumePage");

  const contactParts = [];
  if (s.header.phone) contactParts.push(esc(s.header.phone));
  if (s.header.email) contactParts.push(esc(s.header.email));
  if (s.header.linkedinUrl) {
    contactParts.push(`<a href="${safeHref(s.header.linkedinUrl)}" target="_blank" rel="noopener">${esc(s.header.linkedinLabel || "LinkedIn")}</a>`);
  }
  if (s.header.githubUrl) {
    contactParts.push(`<a href="${safeHref(s.header.githubUrl)}" target="_blank" rel="noopener">${esc(s.header.githubLabel || "GitHub")}</a>`);
  }
  if (s.header.location) contactParts.push(esc(s.header.location));
  const contactLine = contactParts.join('<span class="sep">|</span>');

  const skillsHtml = s.skills.map(sk =>
    `<p class="r-skills-line"><b>${esc(sk.label)}:</b> ${esc(sk.value)}</p>`
  ).join("");

  const experienceHtml = s.experience.map(job => `
    <div class="r-entry">
      <div class="r-entry-row">
        <span class="r-entry-title">${esc(job.title)}</span>
        <span class="r-entry-date">${esc(job.dateStart)} - ${esc(job.dateEnd)}</span>
      </div>
      <div class="r-entry-row">
        <span class="r-entry-org">${esc(job.company)}</span>
        <span class="r-entry-loc">${esc(job.location)}</span>
      </div>
      ${job.bullets && job.bullets.length ? `<ul class="r-bullets">${job.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
      ${job.technologies ? `<p class="r-tech"><b>Technologies Used:</b> ${esc(job.technologies)}</p>` : ""}
    </div>
  `).join("");

  const projectsHtml = s.projects.map(proj => `
    <div class="r-entry">
      <div class="r-entry-row">
        <span class="r-entry-title">${esc(proj.title)}</span>
        <span class="r-entry-date">${esc(proj.dateStart)} - ${esc(proj.dateEnd)}</span>
      </div>
      ${proj.description ? `<p class="r-entry-desc">${esc(proj.description)}</p>` : ""}
      ${proj.bullets && proj.bullets.length ? `<ul class="r-bullets">${proj.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
    </div>
  `).join("");

  const educationHtml = s.education.map(edu =>
    `<p class="r-edu-line"><b>${esc(edu.degree)} | ${esc(edu.date)}</b> | ${esc(edu.institution)}</p>`
  ).join("");

  const certLine = s.certifications.join(" | ");

  page.innerHTML = `
    <div class="r-header">
      <p class="r-name">${esc(s.header.name).toUpperCase()}</p>
      <p class="r-role">${esc(s.header.role)}</p>
      <p class="r-contact">${contactLine}</p>
    </div>
    <hr class="r-header-rule">

    <div class="r-section">
      <h2 class="r-section-title">${esc(s.sectionTitles.summary)}</h2>
      <hr class="r-section-rule">
      <p class="r-summary">${esc(s.summary)}</p>
    </div>

    <div class="r-section">
      <h2 class="r-section-title">${esc(s.sectionTitles.skills)}</h2>
      <hr class="r-section-rule">
      ${skillsHtml}
    </div>

    <div class="r-section">
      <h2 class="r-section-title">${esc(s.sectionTitles.experience)}</h2>
      <hr class="r-section-rule">
      ${experienceHtml}
    </div>

    <div class="r-section">
      <h2 class="r-section-title">${esc(s.sectionTitles.projects)}</h2>
      <hr class="r-section-rule">
      ${projectsHtml}
    </div>

    <div class="r-section">
      <h2 class="r-section-title">${esc(s.sectionTitles.education)}</h2>
      <hr class="r-section-rule">
      ${educationHtml}
    </div>

    <div class="r-section">
      <h2 class="r-section-title">${esc(s.sectionTitles.certifications)}</h2>
      <hr class="r-section-rule">
      <p class="r-cert-line">${esc(certLine)}</p>
    </div>
  `;
}

/* =========================================================
   TOP BUTTONS
   ========================================================= */

document.getElementById("exportPdfBtn").addEventListener("click", () => {
  // Browser print-to-PDF keeps real, selectable text (ATS-safe),
  // unlike canvas/image-based exporters.
  window.print();
});

document.getElementById("resetBtn").addEventListener("click", () => {
  if (!confirm("Reset all fields to the sample data? This cannot be undone.")) return;
  state = deepClone(DEFAULT_DATA);
  boot();
});

/* =========================================================
   BOOT
   ========================================================= */

function boot() {
  initStaticBindings();
  renderAllRepeatables();
  renderPreview();
}

boot();
