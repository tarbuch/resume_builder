// templates/template1.js
// Professional Blue Template — exact match to reference image 1
// Layout: centered header, blue section titles, blue bold entries, disc bullets

window.Templates = window.Templates || {};

window.Templates.template1 = {
  metadata: {
    id: 'template1',
    name: 'Professional Blue',
    description: 'Classic professional layout with blue accents. Ideal for tech and corporate roles.',
    preview: 'assets/preview-t1.png',
    atsScore: '96%',
    category: 'Professional'
  },

  config: {
    fonts: { primary: '"Calibri", "Carlito", Arial, Helvetica, sans-serif' },
    colors: { primary: '#2F5496', text: '#000000', rule: '#000000' },
    spacing: { margins: '14mm 18mm', sectionGap: '8pt', entryGap: '8pt', lineHeight: '1.25' },
    typography: { baseSize: '10.5pt', nameSize: '18pt', sectionTitleSize: '11pt' }
  },

  render(profile) {
    const e = window.Utils.esc;
    const v = window.Validator;
    const h = profile.header;

    // ---- Header ----
    const contactParts = [];
    if (h.phone) contactParts.push(`<a href="tel:${e(h.phone).replace(/\s/g,'')}">${e(h.phone)}</a>`);
    if (h.email) contactParts.push(`<a href="mailto:${e(h.email)}">${e(h.email)}</a>`);
    if (h.linkedinUrl) contactParts.push(`<a href="${v.safeHref(h.linkedinUrl)}" target="_blank" rel="noopener">${e(h.linkedinLabel || 'LinkedIn')}</a>`);
    if (h.githubUrl) contactParts.push(`<a href="${v.safeHref(h.githubUrl)}" target="_blank" rel="noopener">${e(h.githubLabel || 'GitHub')}</a>`);
    if (h.portfolioUrl) contactParts.push(`<a href="${v.safeHref(h.portfolioUrl)}" target="_blank" rel="noopener">${e(h.portfolioLabel || 'Portfolio')}</a>`);
    if (h.location) contactParts.push(`<span>${e(h.location)}</span>`);

    const header = `
      <div class="t1-header">
        <h1 class="t1-name">${e(h.name)}</h1>
        ${h.role ? `<p class="t1-role">${e(h.role)}</p>` : ''}
        <p class="t1-contact">${contactParts.join('<span class="t1-sep">|</span>')}</p>
      </div>`;

    // ---- Section helper ----
    const section = (id, contentHtml) => {
      if (!profile.sectionVisibility[id] || !contentHtml.trim()) return '';
      return `
        <div class="t1-section">
          <h2 class="t1-section-title">${e(profile.sectionTitles[id])}</h2>
          <hr class="t1-rule">
          ${contentHtml}
        </div>`;
    };

    // ---- Content per section ----
    const renderers = {
      summary: () => profile.summary
        ? `<p class="t1-text">${e(profile.summary)}</p>` : '',

      skills: () => profile.skills.map(sk =>
        `<p class="t1-skills-line"><b>${e(sk.label)}:</b> ${e(sk.value)}</p>`
      ).join(''),

      experience: () => profile.experience.map(job => `
        <div class="t1-entry">
          <div class="t1-row">
            <span class="t1-title">${e(job.title)}</span>
            <span class="t1-date">${e(job.dateStart)} - ${e(job.dateEnd)}</span>
          </div>
          <div class="t1-row">
            <span class="t1-company">${e(job.company)}</span>
            <span class="t1-loc">${e(job.location)}</span>
          </div>
          ${job.bullets && job.bullets.length
            ? `<ul class="t1-bullets">${job.bullets.map(b => `<li>${e(b)}</li>`).join('')}</ul>` : ''}
          ${job.technologies
            ? `<p class="t1-tech"><b>Technologies Used:</b> <em>${e(job.technologies)}</em></p>` : ''}
        </div>`).join(''),

      projects: () => profile.projects.map(proj => `
        <div class="t1-entry">
          <div class="t1-row">
            <span class="t1-title">${proj.url
              ? `<a href="${v.safeHref(proj.url)}" target="_blank" style="color:#2F5496;text-decoration:none;">${e(proj.title)}</a>`
              : e(proj.title)}</span>
            <span class="t1-date">${e(proj.dateStart)} - ${e(proj.dateEnd)}</span>
          </div>
          ${proj.description ? `<p class="t1-desc">${e(proj.description)}</p>` : ''}
          ${proj.bullets && proj.bullets.length
            ? `<ul class="t1-bullets">${proj.bullets.map(b => `<li>${e(b)}</li>`).join('')}</ul>` : ''}
        </div>`).join(''),

      education: () => profile.education.map(edu => {
        // Single-line format: "Bachelor of Technology | Jun 2022 | GL Bajaj Institute..."
        let line = `<b>${e(edu.degree)} | ${e(edu.dateEnd)}</b>`;
        if (edu.gpa) line += ` | GPA: ${e(edu.gpa)}`;
        line += ` | ${e(edu.institution)}`;
        if (edu.location) line += `, ${e(edu.location)}`;
        let out = `<p class="t1-edu-line">${line}</p>`;
        if (edu.bullets && edu.bullets.length)
          out += `<ul class="t1-bullets">${edu.bullets.map(b => `<li>${e(b)}</li>`).join('')}</ul>`;
        return out;
      }).join(''),

      certifications: () => profile.certifications && profile.certifications.length
        ? `<p class="t1-certs">${e(profile.certifications.join(' | '))}</p>` : '',

      achievements: () => profile.achievements && profile.achievements.length
        ? `<ul class="t1-bullets">${profile.achievements.map(a => `<li>${e(a)}</li>`).join('')}</ul>` : '',

      leadership: () => profile.leadership.map(ld => `
        <div class="t1-entry">
          <div class="t1-row">
            <span class="t1-title">${e(ld.title)}</span>
            <span class="t1-date">${e(ld.dateStart)} - ${e(ld.dateEnd)}</span>
          </div>
          <div class="t1-row"><span class="t1-company">${e(ld.organization)}</span></div>
          ${ld.bullets && ld.bullets.length
            ? `<ul class="t1-bullets">${ld.bullets.map(b => `<li>${e(b)}</li>`).join('')}</ul>` : ''}
        </div>`).join(''),

      hackathons: () => profile.hackathons.map(hk => `
        <div class="t1-entry">
          <div class="t1-row">
            <span class="t1-title">${e(hk.title)}${hk.placement ? ` — ${e(hk.placement)}` : ''}</span>
            <span class="t1-date">${e(hk.date)}</span>
          </div>
          ${hk.location ? `<div class="t1-row"><span class="t1-company">${e(hk.location)}</span></div>` : ''}
          ${hk.bullets && hk.bullets.length
            ? `<ul class="t1-bullets">${hk.bullets.map(b => `<li>${e(b)}</li>`).join('')}</ul>` : ''}
        </div>`).join(''),

      openSource: () => profile.openSource.map(os => `
        <div class="t1-entry">
          <div class="t1-row">
            <span class="t1-title">${os.url
              ? `<a href="${v.safeHref(os.url)}" target="_blank" style="color:#2F5496;text-decoration:none;">${e(os.project)}</a>`
              : e(os.project)}</span>
            <span class="t1-date">${e(os.role)}</span>
          </div>
          ${os.bullets && os.bullets.length
            ? `<ul class="t1-bullets">${os.bullets.map(b => `<li>${e(b)}</li>`).join('')}</ul>` : ''}
        </div>`).join(''),

      languages: () => profile.languages && profile.languages.length
        ? `<p class="t1-text">${profile.languages.map(l => `<b>${e(l.language)}:</b> ${e(l.proficiency)}`).join(' | ')}</p>` : ''
    };

    // ---- Assemble ----
    const parts = [header];
    profile.sectionOrder.forEach(id => {
      if (!profile.sectionVisibility[id]) return;
      const renderer = renderers[id];
      if (renderer) parts.push(section(id, renderer()));
    });

    return `<div class="resume-page resume-t1" id="resumeContentNode">${parts.join('')}</div>`;
  }
};
