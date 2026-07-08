// drag-drop.js
// Handles dragging and dropping sections in the editor to reorder them

window.DragDrop = {
  draggedElement: null,

  init(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Attach event listeners to container (delegation)
    container.addEventListener('dragstart', this.handleDragStart.bind(this));
    container.addEventListener('dragover', this.handleDragOver.bind(this));
    container.addEventListener('dragenter', this.handleDragEnter.bind(this));
    container.addEventListener('dragleave', this.handleDragLeave.bind(this));
    container.addEventListener('drop', this.handleDrop.bind(this));
    container.addEventListener('dragend', this.handleDragEnd.bind(this));
  },

  handleDragStart(e) {
    const target = e.target.closest('.form-group');
    if (!target) return;
    
    // Only drag if using the drag handle
    if (!e.target.classList.contains('drag-handle')) {
      e.preventDefault();
      return;
    }

    this.draggedElement = target;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', target.innerHTML);
    
    setTimeout(() => {
      target.style.opacity = '0.4';
    }, 0);
  },

  handleDragOver(e) {
    if (e.preventDefault) {
      e.preventDefault(); // Necessary. Allows us to drop.
    }
    e.dataTransfer.dropEffect = 'move';
    return false;
  },

  handleDragEnter(e) {
    const target = e.target.closest('.form-group');
    if (target && target !== this.draggedElement) {
      target.classList.add('drag-over');
    }
  },

  handleDragLeave(e) {
    const target = e.target.closest('.form-group');
    if (target) {
      target.classList.remove('drag-over');
    }
  },

  handleDrop(e) {
    if (e.stopPropagation) {
      e.stopPropagation();
    }
    
    const target = e.target.closest('.form-group');
    if (this.draggedElement && target && this.draggedElement !== target) {
      // Reorder in DOM
      const container = target.parentNode;
      const allGroups = Array.from(container.querySelectorAll('.form-group'));
      const draggedIdx = allGroups.indexOf(this.draggedElement);
      const targetIdx = allGroups.indexOf(target);
      
      if (draggedIdx < targetIdx) {
        target.after(this.draggedElement);
      } else {
        target.before(this.draggedElement);
      }
      
      this.updateStateOrder(container);
    }
    
    return false;
  },

  handleDragEnd(e) {
    const target = e.target.closest('.form-group');
    if (target) {
      target.style.opacity = '1';
    }
    document.querySelectorAll('.form-group').forEach(el => {
      el.classList.remove('drag-over');
    });
    this.draggedElement = null;
  },

  updateStateOrder(container) {
    const orderedIds = Array.from(container.querySelectorAll('.form-group'))
      .map(el => el.getAttribute('data-section-id'))
      .filter(Boolean);
      
    window.State.setValue('sectionOrder', orderedIds);
  }
};
