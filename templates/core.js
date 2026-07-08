// templates/core.js
// Core Template Engine: Provides reusable components and dynamic CSS injection

window.TemplateEngine = {
  injectConfig(config) {
    const root = document.documentElement;
    // Inject Fonts
    if (config.fonts) {
      if (config.fonts.primary) root.style.setProperty('--theme-font-primary', config.fonts.primary);
    }
    // Inject Colors
    if (config.colors) {
      if (config.colors.primary) root.style.setProperty('--theme-color-primary', config.colors.primary);
      if (config.colors.text) root.style.setProperty('--theme-color-text', config.colors.text);
      if (config.colors.rule) root.style.setProperty('--theme-color-rule', config.colors.rule);
    }
    // Inject Spacing
    if (config.spacing) {
      if (config.spacing.margins) root.style.setProperty('--theme-margins', config.spacing.margins);
      if (config.spacing.sectionGap) root.style.setProperty('--theme-section-gap', config.spacing.sectionGap);
      if (config.spacing.entryGap) root.style.setProperty('--theme-entry-gap', config.spacing.entryGap);
      if (config.spacing.lineHeight) root.style.setProperty('--theme-line-height', config.spacing.lineHeight);
    }
    // Typography
    if (config.typography) {
      if (config.typography.baseSize) root.style.setProperty('--theme-base-size', config.typography.baseSize);
      if (config.typography.nameSize) root.style.setProperty('--theme-name-size', config.typography.nameSize);
      if (config.typography.sectionTitleSize) root.style.setProperty('--theme-section-title-size', config.typography.sectionTitleSize);
      if (config.typography.sectionTitleTransform) root.style.setProperty('--theme-section-title-transform', config.typography.sectionTitleTransform);
      if (config.typography.sectionTitleVariant) root.style.setProperty('--theme-section-title-variant', config.typography.sectionTitleVariant);
    }
  },

  renderSection(profile, id, contentHtml) {
    if (!profile.sectionVisibility[id] || !contentHtml.trim()) return "";
    const esc = window.Utils.esc;
    return `
      <div class="resume-section">
        <h2 class="resume-section-title">${esc(profile.sectionTitles[id])}</h2>
        <hr class="resume-section-rule">
        ${contentHtml}
      </div>
    `;
  },

  // Components (Can be overridden by templates if needed, but defaults are flexible)
  Components: {
    header(profile) {
      const esc = window.Utils.esc;
      const h = profile.header;
      const parts = [];
      if (h.phone) parts.push(`<a href="tel:${esc(h.phone).replace(/\s/g, '')}">${esc(h.phone)}</a>`);
      if (h.email) parts.push(`<a href="mailto:${esc(h.email)}">${esc(h.email)}</a>`);
      
      const v = window.Validator;
      
      if (h.linkedinUrl) {
        let displayUrl = esc(h.linkedinUrl).replace(/^https?:\/\/(www\.)?/, '');
        parts.push(`<a href="${v.safeHref(h.linkedinUrl)}" target="_blank" rel="noopener">${h.linkedinLabel ? esc(h.linkedinLabel) : displayUrl}</a>`);
      }
      if (h.githubUrl) {
        let displayUrl = esc(h.githubUrl).replace(/^https?:\/\/(www\.)?/, '');
        parts.push(`<a href="${v.safeHref(h.githubUrl)}" target="_blank" rel="noopener">${h.githubLabel ? esc(h.githubLabel) : displayUrl}</a>`);
      }
      if (h.portfolioUrl) {
        let displayUrl = esc(h.portfolioUrl).replace(/^https?:\/\/(www\.)?/, '');
        parts.push(`<a href="${v.safeHref(h.portfolioUrl)}" target="_blank" rel="noopener">${h.portfolioLabel ? esc(h.portfolioLabel) : displayUrl}</a>`);
      }
      if (h.location) parts.push(`<span>${esc(h.location)}</span>`);
      
      const contactHtml = parts.join('<span class="resume-sep">|</span>');

      return `
        <div class="resume-header">
          <h1 class="resume-name">${esc(h.name)}</h1>
          ${h.role ? `<p class="resume-role">${esc(h.role)}</p>` : ''}
          <p class="resume-contact">${contactHtml}</p>
        </div>
      `;
    },

    summary(profile) {
      if (!profile.summary) return "";
      return `<p class="resume-text">${window.Utils.esc(profile.summary)}</p>`;
    },

    skills(profile, renderInline = false) {
      const esc = window.Utils.esc;
      if (renderInline) {
        return profile.skills.map(sk => `<p class="resume-skills-line"><b>${esc(sk.label)}:</b> ${esc(sk.value)}</p>`).join("");
      }
      return profile.skills.map(sk => `<p class="resume-skills-line"><b>${esc(sk.label)}:</b> ${esc(sk.value)}</p>`).join("");
    },

    experience(profile) {
      const esc = window.Utils.esc;
      return profile.experience.map(job => `
        <div class="resume-entry">
          <div class="resume-entry-row">
            <span class="resume-entry-title">${esc(job.title)}</span>
            <span class="resume-entry-right">${esc(job.dateStart)} - ${esc(job.dateEnd)}</span>
          </div>
          <div class="resume-entry-row">
            <span class="resume-entry-subtitle">${esc(job.company)}</span>
            <span class="resume-entry-right-sub">${esc(job.location)}</span>
          </div>
          ${job.bullets && job.bullets.length ? `<ul class="resume-bullets">${job.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
          ${job.technologies ? `<p class="resume-tech"><b>Technologies Used:</b> ${esc(job.technologies)}</p>` : ""}
        </div>
      `).join("");
    },

    projects(profile) {
      const esc = window.Utils.esc;
      const v = window.Validator;
      return profile.projects.map(proj => `
        <div class="resume-entry">
          <div class="resume-entry-row">
            <span class="resume-entry-title">
              ${proj.url ? `<a href="${v.safeHref(proj.url)}" target="_blank" style="color: inherit; text-decoration: none;">${esc(proj.title)}</a>` : esc(proj.title)}
            </span>
            <span class="resume-entry-right">${esc(proj.dateStart)} - ${esc(proj.dateEnd)}</span>
          </div>
          ${proj.description ? `<p class="resume-entry-desc">${esc(proj.description)}</p>` : ""}
          ${proj.bullets && proj.bullets.length ? `<ul class="resume-bullets">${proj.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
          ${proj.technologies ? `<p class="resume-tech"><b>Technologies:</b> ${esc(proj.technologies)}</p>` : ""}
        </div>
      `).join("");
    },

    education(profile, templateId) {
      const esc = window.Utils.esc;
      if (templateId === 'template1') {
        return profile.education.map(edu => {
          let line1 = `<b>${esc(edu.degree)} | ${esc(edu.dateStart)} - ${esc(edu.dateEnd)}</b>`;
          if (edu.gpa) line1 += ` | GPA: ${esc(edu.gpa)}`;
          let line2 = ` | ${esc(edu.institution)}`;
          if (edu.location) line2 += `, ${esc(edu.location)}`;
          let res = `<p class="resume-edu-line">${line1}${line2}</p>`;
          if (edu.bullets && edu.bullets.length) {
             res += `<ul class="resume-bullets" style="margin-top:0;">${edu.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>`;
          }
          return res;
        }).join("");
      } else {
        // Jake Ryan standard layout
        return profile.education.map(edu => `
          <div class="resume-entry">
            <div class="resume-entry-row">
              <span class="resume-entry-title">${esc(edu.institution)}</span>
              <span class="resume-entry-right">${esc(edu.location)}</span>
            </div>
            <div class="resume-entry-row">
              <span class="resume-entry-subtitle">${esc(edu.degree)}${edu.gpa ? `, GPA: ${esc(edu.gpa)}` : ''}</span>
              <span class="resume-entry-right-sub">${esc(edu.dateStart)} - ${esc(edu.dateEnd)}</span>
            </div>
            ${edu.bullets && edu.bullets.length ? `<ul class="resume-bullets">${edu.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
          </div>
        `).join("");
      }
    },

    certifications(profile) {
      const esc = window.Utils.esc;
      if (profile.certifications && profile.certifications.length) {
        return `<p class="resume-text">${esc(profile.certifications.join(" | "))}</p>`;
      }
      return "";
    },
    
    // Other generic lists
    listGeneric(profile, field, hasPlacement=false) {
      const esc = window.Utils.esc;
      const items = profile[field];
      if (!items) return "";
      return items.map(item => `
        <div class="resume-entry">
          <div class="resume-entry-row">
            <span class="resume-entry-title">${esc(item.title || item.project)}${hasPlacement && item.placement ? ` - ${esc(item.placement)}` : ''}</span>
            <span class="resume-entry-right">${esc(item.dateStart || item.date || item.role)} ${item.dateEnd ? `- ${esc(item.dateEnd)}` : ''}</span>
          </div>
          ${item.organization || item.location ? `<div class="resume-entry-row"><span class="resume-entry-subtitle">${esc(item.organization || item.location)}</span></div>` : ""}
          ${item.bullets && item.bullets.length ? `<ul class="resume-bullets">${item.bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
        </div>
      `).join("");
    }
  }
};
