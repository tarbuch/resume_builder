// templates/template2.js
// Jake Ryan Template — exact match to reference image 2
// Layout: centered name (non-bold), small-caps section titles, B&W, Education FIRST

window.Templates = window.Templates || {};

window.Templates.template2 = {
  metadata: {
    id: 'template2',
    name: 'Jake Ryan (ATS)',
    description: 'The classic ATS-optimised academic resume. Black & white, Times New Roman. Universally accepted.',
    preview: 'assets/preview-t2.png',
    atsScore: '99%',
    category: 'Academic'
  },

  config: {
    fonts: { primary: '"Times New Roman", Times, Georgia, serif' },
    colors: { primary: '#000000', text: '#000000', rule: '#000000' },
    spacing: { margins: '12.7mm', sectionGap: '8pt', entryGap: '5pt', lineHeight: '1.18' },
    typography: { baseSize: '11pt', nameSize: '24pt', sectionTitleSize: '12pt' }
  },

  render(profile) {
    const e = window.Utils.esc;
    const v = window.Validator;
    const h = profile.header;

    // ---- Header ----
    // Jake Ryan: raw urls without labels, pipe-separated, no colors
    const contactParts = [];
    if (h.phone) contactParts.push(`<a href="tel:${e(h.phone).replace(/\s/g,'')}">${e(h.phone)}</a>`);
    if (h.email) contactParts.push(`<a href="mailto:${e(h.email)}">${e(h.email)}</a>`);
    if (h.linkedinUrl) {
      const display = e(h.linkedinUrl).replace(/^https?:\/\/(www\.)?/, '');
      contactParts.push(`<a href="${v.safeHref(h.linkedinUrl)}" target="_blank" rel="noopener">${display}</a>`);
    }
    if (h.githubUrl) {
      const display = e(h.githubUrl).replace(/^https?:\/\/(www\.)?/, '');
      contactParts.push(`<a href="${v.safeHref(h.githubUrl)}" target="_blank" rel="noopener">${display}</a>`);
    }
    if (h.portfolioUrl) {
      const display = e(h.portfolioUrl).replace(/^https?:\/\/(www\.)?/, '');
      contactParts.push(`<a href="${v.safeHref(h.portfolioUrl)}" target="_blank" rel="noopener">${display}</a>`);
    }

    const header = `
      <div class="t2-header">
        <h1 class="t2-name">${e(h.name)}</h1>
        <p class="t2-contact">${contactParts.join('<span class="t2-sep">|</span>')}</p>
      </div>`;

    // ---- Section helper ----
    const section = (id, contentHtml) => {
      if (!profile.sectionVisibility[id] || !contentHtml.trim()) return '';
      return `
        <div class="t2-section">
          <h2 class="t2-section-title">${e(profile.sectionTitles[id])}</h2>
          <hr class="t2-rule">
          ${contentHtml}
        </div>`;
    };

    // ---- Content per section ----
    const renderers = {
      summary: () => profile.summary
        ? `<p class="t2-text">${e(profile.summary)}</p>` : '',

      // Education: Institution (bold) + Location right | Degree (italic) + Date (italic) right
      education: () => profile.education.map(edu => `
        <div class="t2-edu-entry">
          <div class="t2-row">
            <span class="t2-bold">${e(edu.institution)}</span>
            <span class="t2-right">${e(edu.location)}</span>
          </div>
          <div class="t2-row">
            <span class="t2-italic">${e(edu.degree)}${edu.gpa ? `, GPA: ${e(edu.gpa)}` : ''}</span>
            <span class="t2-right-italic">${e(edu.dateStart)} - ${e(edu.dateEnd)}</span>
          </div>
          ${edu.bullets && edu.bullets.length
            ? `<ul class="t2-bullets">${edu.bullets.map(b => `<li>${e(b)}</li>`).join('')}</ul>` : ''}
        </div>`).join(''),

      // Experience: bold title + date | italic company + italic location | bullets
      experience: () => profile.experience.map(job => `
        <div class="t2-exp-entry">
          <div class="t2-row">
            <span class="t2-bold">${e(job.title)}</span>
            <span class="t2-right">${e(job.dateStart)} - ${e(job.dateEnd)}</span>
          </div>
          <div class="t2-row">
            <span class="t2-italic">${e(job.company)}</span>
            <span class="t2-right-italic">${e(job.location)}</span>
          </div>
          ${job.bullets && job.bullets.length
            ? `<ul class="t2-bullets">${job.bullets.map(b => `<li>${e(b)}</li>`).join('')}</ul>` : ''}
        </div>`).join(''),

      // Projects: bold name | italic tech — date on right | bullets
      projects: () => profile.projects.map(proj => `
        <div class="t2-proj-entry">
          <div class="t2-row">
            <div>
              <span class="t2-bold">
                ${proj.url
                  ? `<a href="${v.safeHref(proj.url)}" target="_blank" style="color:#000;text-decoration:none;">${e(proj.title)}</a>`
                  : e(proj.title)}
              </span>
              ${proj.technologies
                ? `<span style="font-style:italic;font-weight:normal;"> | ${e(proj.technologies)}</span>` : ''}
            </div>
            <span class="t2-right">${e(proj.dateStart)} - ${e(proj.dateEnd)}</span>
          </div>
          ${proj.bullets && proj.bullets.length
            ? `<ul class="t2-bullets">${proj.bullets.map(b => `<li>${e(b)}</li>`).join('')}</ul>` : ''}
        </div>`).join(''),

      // Skills: bold label + plain text
      skills: () => profile.skills.map(sk =>
        `<p class="t2-skills-line"><b>${e(sk.label)}:</b> ${e(sk.value)}</p>`
      ).join(''),

      certifications: () => profile.certifications && profile.certifications.length
        ? `<p class="t2-text">${e(profile.certifications.join(', '))}</p>` : '',

      achievements: () => profile.achievements && profile.achievements.length
        ? `<ul class="t2-bullets">${profile.achievements.map(a => `<li>${e(a)}</li>`).join('')}</ul>` : '',

      leadership: () => profile.leadership.map(ld => `
        <div class="t2-exp-entry">
          <div class="t2-row">
            <span class="t2-bold">${e(ld.title)}</span>
            <span class="t2-right">${e(ld.dateStart)} - ${e(ld.dateEnd)}</span>
          </div>
          <div class="t2-row"><span class="t2-italic">${e(ld.organization)}</span></div>
          ${ld.bullets && ld.bullets.length
            ? `<ul class="t2-bullets">${ld.bullets.map(b => `<li>${e(b)}</li>`).join('')}</ul>` : ''}
        </div>`).join(''),

      hackathons: () => profile.hackathons.map(hk => `
        <div class="t2-exp-entry">
          <div class="t2-row">
            <span class="t2-bold">${e(hk.title)}${hk.placement ? ` — ${e(hk.placement)}` : ''}</span>
            <span class="t2-right">${e(hk.date)}</span>
          </div>
          ${hk.location ? `<div class="t2-row"><span class="t2-italic">${e(hk.location)}</span></div>` : ''}
          ${hk.bullets && hk.bullets.length
            ? `<ul class="t2-bullets">${hk.bullets.map(b => `<li>${e(b)}</li>`).join('')}</ul>` : ''}
        </div>`).join(''),

      openSource: () => profile.openSource.map(os => `
        <div class="t2-proj-entry">
          <div class="t2-row">
            <div>
              <span class="t2-bold">${os.url
                ? `<a href="${v.safeHref(os.url)}" target="_blank" style="color:#000;text-decoration:none;">${e(os.project)}</a>`
                : e(os.project)}</span>
              ${os.role ? `<span class="t2-italic"> | ${e(os.role)}</span>` : ''}
            </div>
          </div>
          ${os.bullets && os.bullets.length
            ? `<ul class="t2-bullets">${os.bullets.map(b => `<li>${e(b)}</li>`).join('')}</ul>` : ''}
        </div>`).join(''),

      languages: () => profile.languages && profile.languages.length
        ? `<p class="t2-text">${profile.languages.map(l => `<b>${e(l.language)}:</b> ${e(l.proficiency)}`).join(', ')}</p>` : ''
    };

    // ---- Assemble in profile's section order ----
    const parts = [header];
    profile.sectionOrder.forEach(id => {
      if (!profile.sectionVisibility[id]) return;
      const renderer = renderers[id];
      if (renderer) parts.push(section(id, renderer()));
    });

    return `<div class="resume-page resume-t2" id="resumeContentNode">${parts.join('')}</div>`;
  }
};
