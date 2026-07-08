// main.js
// Main entry point, glues UI, State, Storage, and PDF modules together

window.Main = {
  init() {
    window.Storage.load();
    if (!window.State.history.length) {
      window.State.init();
    }
    
    window.UI.init('editorSections');
    this.updateProfileDropdown();
    this.bindEvents();
    
    this.rebuildEditor();
    this.render();
    
    // Check overflow periodically (for window resizing or manual scaling)
    setInterval(this.checkOverflow.bind(this), 1000);
  },
  
  rebuildEditor() {
    window.UI.buildEditor();
    window.UI.renderGalleryCards(); // updates active template highlight
  },
  
  render() {
    const profile = window.State.getProfile();
    const pageWrapper = document.getElementById('resumePageWrapper');

    try {
      const templateDef = window.Templates[profile.template];
      if (templateDef) {
        // Each template self-contains its CSS class (resume-t1 / resume-t2).
        // Just render the HTML — no CSS-variable injection needed.
        pageWrapper.innerHTML = templateDef.render(profile);
      } else {
        pageWrapper.innerHTML = '<p style="padding:20px;color:#d93025;">Template not found: ' + profile.template + '</p>';
      }
    } catch (err) {
      console.error('Template render error:', err);
      pageWrapper.innerHTML = '<p style="padding:20px;color:#d93025;">⚠️ Render error. Check the console.</p>';
    }

    // Delay overflow check slightly to allow DOM paint
    setTimeout(this.checkOverflow.bind(this), 50);
  },
  
  updateProfileDropdown() {
    const sel = document.getElementById('profileSelector');
    if (!sel) return;
    sel.innerHTML = '';
    Object.keys(window.State.data.profiles).forEach(id => {
      const p = window.State.data.profiles[id];
      const opt = document.createElement('option');
      opt.value = id;
      opt.innerText = window.Utils.esc(p.name);
      if (id === window.State.data.activeProfileId) opt.selected = true;
      sel.appendChild(opt);
    });
  },
  
  bindEvents() {
    document.getElementById('profileSelector').addEventListener('change', (e) => {
      window.State.switchProfile(e.target.value);
    });
    
    document.getElementById('newProfileBtn').addEventListener('click', () => {
      const name = prompt("Enter new profile name:");
      if (name) {
        window.State.addProfile(name.trim());
      }
    });

    document.getElementById('renameProfileBtn').addEventListener('click', () => {
      const profile = window.State.getProfile();
      if (profile.id === 'default') {
        alert("Cannot rename the default profile.");
        return;
      }
      const newName = prompt("Rename profile to:", profile.name);
      if (newName && newName.trim()) {
        profile.name = newName.trim();
        window.State.pushHistory();
        this.updateProfileDropdown();
      }
    });

    document.getElementById('deleteProfileBtn').addEventListener('click', () => {
      const activeId = window.State.data.activeProfileId;
      if (activeId === 'default') {
        alert("Cannot delete the default profile.");
        return;
      }
      if (confirm("Are you sure you want to delete this profile?")) {
        delete window.State.data.profiles[activeId];
        window.State.data.activeProfileId = 'default';
        window.State.pushHistory();
        this.updateProfileDropdown();
        this.rebuildEditor();
        this.render();
      }
    });
    
    document.getElementById('undoBtn').addEventListener('click', () => window.State.undo());
    document.getElementById('redoBtn').addEventListener('click', () => window.State.redo());
    
    document.getElementById('resetBtn').addEventListener('click', () => {
      if (confirm("Reset current profile to defaults? This cannot be undone.")) {
        // Find default template structure from an empty state to reset cleanly
        window.State.reset();
      }
    });
    
    document.getElementById('exportJsonBtn').addEventListener('click', () => window.Storage.exportJson());
    document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importJsonInput').click());
    
    document.getElementById('importJsonInput').addEventListener('change', (e) => {
      if (e.target.files.length) {
        window.Storage.importJson(e.target.files[0]);
      }
    });
    
    document.getElementById('exportPrintBtn').addEventListener('click', (e) => {
      e.preventDefault();
      window.PdfExport.print();
    });
    
    document.getElementById('exportHqBtn').addEventListener('click', (e) => {
      e.preventDefault();
      window.PdfExport.exportHighQuality();
    });
    
    document.getElementById('toggleAllBtn').addEventListener('click', () => {
      const details = document.querySelectorAll('#editorSections details');
      const allClosed = Array.from(details).every(d => !d.open);
      details.forEach(d => d.open = allClosed);
    });
    
    document.getElementById('autoFitBtn').addEventListener('click', () => this.autoFit());
  },
  
  checkOverflow() {
    const page = document.getElementById('resumeContentNode');
    if (!page) return;
    
    // Check if the scrollHeight (actual content) is larger than clientHeight (A4 bounds)
    const isOverflowing = page.scrollHeight > page.clientHeight;
    const warning = document.getElementById('overflowWarning');
    
    if (warning) warning.style.display = isOverflowing ? 'flex' : 'none';
    if (isOverflowing) {
      page.style.borderBottom = '2px dashed #d93025';
    } else {
      page.style.borderBottom = 'none';
    }
  },
  
  autoFit() {
    let scale = parseFloat(document.documentElement.style.getPropertyValue('--theme-font-scale')) || 1.0;
    const page = document.getElementById('resumeContentNode');
    
    if (!page) return;
    
    let attempts = 0;
    while (page.scrollHeight > page.clientHeight && scale > 0.7 && attempts < 20) {
      scale -= 0.015; // smooth reduction
      document.documentElement.style.setProperty('--theme-font-scale', scale.toString());
      attempts++;
    }
    
    this.checkOverflow();
  }
};

window.addEventListener('DOMContentLoaded', () => {
  window.Main.init();
});
