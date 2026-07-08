// ui.js
// Handles building the editor UI dynamically based on the registry and state

window.UI = {
  init(containerId) {
    this.container = document.getElementById(containerId);
    this.buildGallery();
  },
  
  buildGallery() {
    const gallery = document.getElementById('templateGallery');
    const toggle = document.getElementById('galleryToggle');
    const icon = document.getElementById('galleryIcon');
    if (!gallery || !toggle) return;
    
    // Toggle gallery
    toggle.onclick = () => {
      const isVisible = gallery.style.display !== 'none';
      gallery.style.display = isVisible ? 'none' : 'grid';
      icon.innerText = isVisible ? '▼' : '▲';
    };
    
    // Render cards
    this.renderGalleryCards();
  },

  renderGalleryCards() {
    const gallery = document.getElementById('templateGallery');
    gallery.innerHTML = '';
    const profile = window.State.getProfile();
    const currentTemplate = profile.template;

    Object.keys(window.Templates).forEach(templateId => {
      const def = window.Templates[templateId];
      if (!def || !def.metadata) return;

      const card = document.createElement('button');
      card.className = `template-card ${currentTemplate === templateId ? 'active' : ''}`;
      card.setAttribute('type', 'button');
      card.setAttribute('aria-label', `Select ${def.metadata.name} Template`);
      
      card.innerHTML = `
        <img class="template-thumb" src="${def.metadata.preview}" alt="${def.metadata.name} preview" />
        <h3 class="template-name">${window.Utils.esc(def.metadata.name)}</h3>
        <span class="template-ats">ATS Score: ${def.metadata.atsScore}</span>
      `;
      
      card.onclick = () => {
        window.State.setValue('template', templateId);
        this.renderGalleryCards(); // update active state
      };
      
      gallery.appendChild(card);
    });
  },
  
  buildEditor() {
    if (!this.container) return;
    this.container.innerHTML = '';
    
    // Header is a static special section
    this.buildHeaderSection();
    
    // Dynamic sections based on order
    const profile = window.State.getProfile();
    profile.sectionOrder.forEach(sectionId => {
      const def = window.Registry.sections[sectionId];
      if (def) {
        this.buildSection(def, profile);
      }
    });
    
    // Re-attach drag-drop
    if (window.DragDrop) window.DragDrop.init(this.container.id);
  },
  
  buildHeaderSection() {
    const profile = window.State.getProfile();
    const details = document.createElement('details');
    details.className = 'form-group';
    details.open = true;
    const esc = window.Utils.escAttr;
    
    details.innerHTML = `
      <summary class="form-group-header">
        <span style="flex:1;">Personal Details</span>
      </summary>
      <div class="form-fields">
        <label>Full Name <input type="text" data-bind="header.name" value="${esc(profile.header.name)}"></label>
        <label>Role / Title <input type="text" data-bind="header.role" value="${esc(profile.header.role)}"></label>
        <label>Phone 
          <input type="tel" data-bind="header.phone" value="${esc(profile.header.phone)}" data-valtype="tel">
          <div class="error-text"></div>
        </label>
        <label>Email 
          <input type="email" data-bind="header.email" value="${esc(profile.header.email)}" data-valtype="email">
          <div class="error-text"></div>
        </label>
        <div class="field-row">
          <label>LinkedIn Label <input type="text" data-bind="header.linkedinLabel" value="${esc(profile.header.linkedinLabel || 'LinkedIn')}"></label>
          <label>LinkedIn URL 
            <input type="url" data-bind="header.linkedinUrl" value="${esc(profile.header.linkedinUrl)}" data-valtype="url">
            <div class="error-text"></div>
          </label>
        </div>
        <div class="field-row">
          <label>GitHub Label <input type="text" data-bind="header.githubLabel" value="${esc(profile.header.githubLabel || 'GitHub')}"></label>
          <label>GitHub URL 
            <input type="url" data-bind="header.githubUrl" value="${esc(profile.header.githubUrl)}" data-valtype="url">
            <div class="error-text"></div>
          </label>
        </div>
        <div class="field-row">
          <label>Portfolio Label <input type="text" data-bind="header.portfolioLabel" value="${esc(profile.header.portfolioLabel || 'Portfolio')}"></label>
          <label>Portfolio URL 
            <input type="url" data-bind="header.portfolioUrl" value="${esc(profile.header.portfolioUrl)}" data-valtype="url">
            <div class="error-text"></div>
          </label>
        </div>
        <label>Location <input type="text" data-bind="header.location" value="${esc(profile.header.location)}"></label>
      </div>
    `;
    this.bindInputs(details);
    this.container.appendChild(details);
  },
  
  buildSection(def, profile) {
    const details = document.createElement('details');
    details.className = 'form-group';
    details.setAttribute('data-section-id', def.id);
    details.draggable = true;
    details.open = false;
    
    const isVisible = profile.sectionVisibility[def.id];
    const visibilityIcon = isVisible ? '👁️' : '👁️‍🗨️';
    const visibilityClass = isVisible ? '' : 'hidden';
    const esc = window.Utils.escAttr;
    
    const summary = document.createElement('summary');
    summary.className = 'form-group-header';
    summary.innerHTML = `
      <span class="drag-handle" title="Drag to reorder" aria-label="Drag Handle">⋮⋮</span>
      <span style="flex:1;">${window.Utils.esc(def.title)}</span>
      <div class="section-controls">
        <button type="button" class="btn btn-icon toggle-visible ${visibilityClass}" data-toggle-id="${def.id}" title="${isVisible ? 'Hide Section' : 'Show Section'}" aria-label="Toggle Visibility" style="background:transparent; border:none; box-shadow:none;">${visibilityIcon}</button>
      </div>
    `;
    details.appendChild(summary);
    
    const fieldsContainer = document.createElement('div');
    fieldsContainer.className = 'form-fields';
    
    // Section Title Override
    const titleLabel = document.createElement('label');
    titleLabel.innerHTML = `Section Title <input type="text" data-bind="sectionTitles.${def.id}" value="${esc(profile.sectionTitles[def.id])}">`;
    fieldsContainer.appendChild(titleLabel);
    
    if (def.type === 'single') {
      def.fields.forEach(field => {
        const val = profile[def.id];
        let displayVal = val;
        if (field.isArray && Array.isArray(val)) displayVal = val.join('\n');
        
        const label = document.createElement('label');
        label.innerText = field.label + ' ';
        
        if (field.type === 'textarea') {
          const ta = document.createElement('textarea');
          ta.rows = field.rows || 3;
          ta.setAttribute('data-bind', def.id);
          ta.value = displayVal;
          label.appendChild(ta);
        } else {
          const inp = document.createElement('input');
          inp.type = field.type;
          inp.setAttribute('data-bind', def.id);
          inp.value = displayVal;
          label.appendChild(inp);
        }
        fieldsContainer.appendChild(label);
      });
    } else if (def.type === 'repeatable') {
      const listContainer = document.createElement('div');
      listContainer.className = 'repeatable-list';
      listContainer.id = `list-${def.id}`;
      
      const items = profile[def.id] || [];
      items.forEach((item, index) => {
        listContainer.appendChild(this.buildRepeatableItem(def, item, index));
      });
      fieldsContainer.appendChild(listContainer);
      
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'btn btn-add';
      addBtn.innerText = '+ Add ' + def.title;
      addBtn.onclick = () => {
        const newItem = JSON.parse(JSON.stringify(def.itemTemplate));
        newItem.id = 'item-' + Date.now();
        const arr = window.State.getValue(def.id) || [];
        arr.push(newItem);
        window.State.setValue(def.id, arr);
        this.buildEditor();
      };
      fieldsContainer.appendChild(addBtn);
    }
    
    details.appendChild(fieldsContainer);
    this.bindInputs(details);
    
    // Handle toggle visibility click
    const toggle = details.querySelector('.toggle-visible');
    toggle.onclick = (e) => {
      e.preventDefault(); 
      const id = toggle.getAttribute('data-toggle-id');
      const current = window.State.getValue(`sectionVisibility.${id}`);
      window.State.setValue(`sectionVisibility.${id}`, !current);
      this.buildEditor();
    };
    
    this.container.appendChild(details);
  },
  
  buildRepeatableItem(def, item, index) {
    const card = document.createElement('div');
    card.className = 'entry-card';
    
    const header = document.createElement('div');
    header.className = 'entry-card-header';
    header.innerHTML = `<span>Entry ${index + 1}</span> <button type="button" class="btn-remove" aria-label="Remove Entry">✕ Remove</button>`;
    
    header.querySelector('.btn-remove').onclick = () => {
      const arr = window.State.getValue(def.id);
      arr.splice(index, 1);
      window.State.setValue(def.id, arr);
      this.buildEditor();
    };
    card.appendChild(header);
    
    def.fields.forEach(field => {
      const val = item[field.key];
      let displayVal = val;
      if (field.isArray && Array.isArray(val)) displayVal = val.join('\n');
      
      const label = document.createElement('label');
      label.innerText = field.label + ' ';
      
      const bindPath = `${def.id}[${index}].${field.key}`;
      
      if (field.type === 'textarea') {
        const ta = document.createElement('textarea');
        ta.rows = field.rows || 3;
        ta.setAttribute('data-bind', bindPath);
        ta.value = displayVal || '';
        label.appendChild(ta);
      } else {
        const inp = document.createElement('input');
        inp.type = field.type;
        inp.setAttribute('data-bind', bindPath);
        if (field.type === 'url') inp.setAttribute('data-valtype', 'url');
        inp.value = displayVal || '';
        label.appendChild(inp);
        
        if (field.type === 'url' || field.type === 'email' || field.type === 'tel') {
          const errDiv = document.createElement('div');
          errDiv.className = 'error-text';
          label.appendChild(errDiv);
        }
      }
      card.appendChild(label);
    });
    
    return card;
  },
  
  bindInputs(container) {
    // Debounce the state commit by 300ms to avoid re-rendering layout on every keystroke
    const debouncedSave = window.Utils.debounce((path, value) => {
      window.State.setValue(path, value, false);
    }, 300);

    container.querySelectorAll('[data-bind]').forEach(el => {
      el.addEventListener('input', (e) => {
        const path = el.getAttribute('data-bind');
        let value = el.value;
        
        // Handle array textareas
        if (el.tagName.toLowerCase() === 'textarea' &&
           (path.includes('bullets') || path === 'certifications' || path === 'achievements')) {
          value = value.split('\n').map(s => s.trim()).filter(Boolean);
        }

        // Live Validation
        const valType = el.getAttribute('data-valtype');
        if (valType) {
          const errorMsg = window.Validator.validateField(valType, el.value);
          const errDiv = el.parentElement.querySelector('.error-text');
          if (errDiv) {
            errDiv.innerText = errorMsg;
            if (errorMsg) el.classList.add('field-error');
            else el.classList.remove('field-error');
          }
        }
        
        debouncedSave(path, value);
      });
      
      el.addEventListener('change', (e) => {
        window.State.pushHistory(); // Commit to undo stack explicitly on blur/change
      });
    });
  }
};
