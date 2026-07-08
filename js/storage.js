// storage.js
// Handles saving to localStorage and importing/exporting JSON safely

window.Storage = {
  SAVE_KEY: 'ats_resume_builder_data',
  
  load() {
    try {
      const saved = localStorage.getItem(this.SAVE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.profiles && parsed.activeProfileId) {
          window.State.data = parsed;
          window.State.history = [];
          window.State.historyIndex = -1;
          window.State.pushHistory();
          return true;
        }
      }
    } catch (e) {
      console.error("Failed to load saved state from localStorage", e);
      alert("There was a problem loading your saved resumes. The data might be corrupted. Starting fresh.");
      // Clear corrupted data
      try { localStorage.removeItem(this.SAVE_KEY); } catch(e){}
    }
    return false;
  },
  
  save() {
    try {
      localStorage.setItem(this.SAVE_KEY, JSON.stringify(window.State.data));
    } catch (e) {
      console.error("Failed to save state to localStorage", e);
    }
  },
  
  exportJson() {
    try {
      const dataStr = JSON.stringify(window.State.data, null, 2);
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `resume_builder_export_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      alert("Failed to export JSON file.");
      console.error(e);
    }
  },
  
  importJson(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        if (parsed && parsed.profiles && parsed.activeProfileId) {
          window.State.data = parsed;
          window.State.history = [];
          window.State.historyIndex = -1;
          window.State.pushHistory();
          
          if (window.Main) {
            window.Main.updateProfileDropdown();
            window.Main.rebuildEditor();
            window.Main.render();
          }
          this.save();
        } else {
          alert("Invalid resume JSON format. The file is missing required profile data.");
        }
      } catch (err) {
        alert("Failed to parse JSON file. It may be corrupted.");
        console.error(err);
      }
    };
    
    reader.onerror = () => {
      alert("Error reading file.");
    };
    
    reader.readAsText(file);
  }
};
