// pdf-export.js — ATS Resume Builder
// ============================================================
// ISOLATED PDF RENDERING PIPELINE — Built from scratch.
// Does NOT use html2pdf(). Does NOT capture the live preview.
// Does NOT touch the application layout.
//
// Pipeline:
//   1. Clone the resume element.
//   2. Mount the clone in a completely isolated A4 container at (0,0).
//   3. Strip all responsive / transform styles from the clone.
//   4. Capture ONLY the clone with html2canvas.
//   5. Place the resulting image into jsPDF.
//   6. Tear down the temporary container.
// ============================================================

window.PdfExport = {

  // ── Browser Print (ATS-safe, hyperlinks work) ─────────────
  print() {
    window.print();
  },

  // ── High Quality PDF ──────────────────────────────────────
  async exportHighQuality() {

    // Dependency check — html2pdf.bundle exposes both globals
    if (typeof html2canvas === 'undefined') {
      alert('html2canvas not loaded. Please refresh the page and try again.');
      return;
    }
    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert('jsPDF not loaded. Please refresh the page and try again.');
      return;
    }

    const source = document.getElementById('resumeContentNode');
    if (!source) {
      alert('No resume content found. Wait for the preview to render and try again.');
      return;
    }

    // ── Phase 0: Reset auto-fit scale so export is at 100% ──
    const root      = document.documentElement;
    const prevScale = root.style.getPropertyValue('--theme-font-scale');
    root.style.setProperty('--theme-font-scale', '1');

    // Wait for the browser to repaint at 100% scale
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

    // ── Phase 1: Deep-clone the resume element ───────────────
    const clone = source.cloneNode(true);

    // Remove every inline style the live element may carry so
    // the clone is governed ONLY by the stylesheet (resume-t1 / resume-t2).
    clone.removeAttribute('style');

    // Stamp the minimum necessary inline reset so the clone is
    // self-contained and free of any responsive adjustments.
    clone.style.cssText = `
      position:   static   !important;
      transform:  none     !important;
      zoom:       1        !important;
      scale:      1        !important;
      margin:     0        !important;
      box-shadow: none     !important;
      width:      210mm    !important;
      max-width:  none     !important;
      flex:       none     !important;
    `;

    // ── Phase 2: Isolated A4 container at the page origin ───
    // position:fixed + left:0 + top:0  →  guaranteed (0,0) in
    // viewport coordinates, so html2canvas never sees an x-offset.
    // z-index:999999  →  on top of the UI so html2canvas can
    //   see the element properly (removed immediately after capture).
    // opacity:0.01 → invisible to the user but not hidden from
    //   the renderer (visibility:hidden or opacity:0 can suppress
    //   rendering in some html2canvas builds).
    const container = document.createElement('div');
    container.setAttribute('aria-hidden', 'true');
    container.style.cssText = `
      position:        fixed;
      left:            0;
      top:             0;
      width:           210mm;
      height:          auto;
      background:      #ffffff;
      overflow:        visible;
      z-index:         999999;
      opacity:         0.01;
      pointer-events:  none;
      transform:       none;
      margin:          0;
      padding:         0;
    `;

    container.appendChild(clone);
    document.body.appendChild(container);

    // One full layout pass before measuring / capturing
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

    let pdf;

    try {
      // ── Phase 3: Measure the clone at (0,0) ─────────────
      // offsetWidth / scrollHeight are unaffected by CSS transforms
      // and measure the element's natural rendered box.
      const cloneW = clone.offsetWidth;   // px  — should be ≈794 (210mm@96dpi)
      const cloneH = clone.scrollHeight;  // px  — actual content height

      // ── Phase 3b: Collect hyperlink positions ─────────────
      // The clone is at fixed (0,0), so getBoundingClientRect()
      // on its children gives coordinates relative to the page
      // origin — which maps 1:1 to PDF coordinates after scaling.
      //
      // Conversion: CSS pixels → PDF mm
      //   pxToMm(n) = n * (210 / cloneW)
      //
      // We collect rects NOW while the clone is in the DOM and
      // fully laid out; we apply them to the PDF after addImage.
      const pxToMm = (px) => px * (210 / cloneW);

      const linkAnnotations = [];
      clone.querySelectorAll('a[href]').forEach(anchor => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;

        const rect = anchor.getBoundingClientRect();
        // Skip zero-size or off-screen elements
        if (rect.width < 1 || rect.height < 1) return;

        // Coordinates relative to clone top-left (clone is at 0,0)
        const containerTop  = container.getBoundingClientRect().top;
        const containerLeft = container.getBoundingClientRect().left;
        linkAnnotations.push({
          url: href,
          x:   pxToMm(rect.left  - containerLeft),
          y:   pxToMm(rect.top   - containerTop),
          w:   pxToMm(rect.width),
          h:   pxToMm(rect.height),
        });
      });

      // ── Phase 4: Capture ONLY the clone ─────────────────
      // Use higher scale on standard-DPR screens for 300 DPI equivalent;
      // cap at 2 on high-DPR (retina) displays to avoid oversized canvases.
      const captureScale = window.devicePixelRatio > 2 ? 2 : 3;

      const canvas = await html2canvas(clone, {
        scale:           captureScale,
        useCORS:         true,
        backgroundColor: '#ffffff',
        logging:         false,
        scrollX:         0,
        scrollY:         0,
        imageTimeout:    0,
        removeContainer: true,
        // Explicit capture region — the clone's own pixel box
        x:               0,
        y:               0,
        width:           cloneW,
        height:          cloneH,
        // Full document width so no reflow occurs during render
        windowWidth:     document.documentElement.scrollWidth,
        windowHeight:    document.documentElement.scrollHeight,
      });

      // ── Phase 4b: Enable high-quality image smoothing ───
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
      }

      // ── Phase 5: Build the PDF ───────────────────────────
      const { jsPDF } = window.jspdf;

      // A4 constants (mm)
      const A4_W = 210;
      const A4_H = 297;

      // Preserve exact canvas aspect ratio when mapping to A4 width
      const imgW_mm = A4_W;
      const imgH_mm = (canvas.height / canvas.width) * A4_W;

      // Clamp near-A4 content to one page; use custom height only if
      // content genuinely overflows by more than 2 mm.
      const pageH_mm = imgH_mm <= A4_H + 2 ? A4_H : Math.ceil(imgH_mm);

      pdf = new jsPDF({
        unit:        'mm',
        format:      pageH_mm <= A4_H ? 'a4' : [A4_W, pageH_mm],
        orientation: 'portrait',
        compress:    true,
      });

      // PNG export — lossless, no JPEG compression artefacts.
      const imgData = canvas.toDataURL('image/png');

      // 'FAST' compression mode keeps quality high while still producing
      // a valid compressed PDF stream.
      pdf.addImage(imgData, 'PNG', 0, 0, imgW_mm, imgH_mm, undefined, 'FAST');

      // ── Phase 5b: Overlay invisible hyperlink annotations ──
      // pdf.link(x, y, w, h, {url}) places a clickable rectangle
      // over the already-rendered image. No visible change.
      const A4_W_SAFE = 210 - 0.1;   // tiny inset so links don't overflow page
      const pageH_safe = pageH_mm - 0.1;

      linkAnnotations.forEach(({ url, x, y, w, h }) => {
        // Clamp to page bounds
        const lx = Math.max(0, x);
        const ly = Math.max(0, y);
        const lw = Math.min(w, A4_W_SAFE - lx);
        const lh = Math.min(h, pageH_safe - ly);

        if (lw <= 0 || lh <= 0) return;   // off-page — skip

        pdf.link(lx, ly, lw, lh, { url });
      });

      // Save
      const date = new Date().toISOString().split('T')[0];
      pdf.save(`resume_${date}.pdf`);


    } catch (err) {
      console.error('[PdfExport] exportHighQuality failed:', err);
      alert('PDF export failed. See the browser console for details.');
    } finally {
      // ── Phase 6: Always remove the temporary container ───
      if (container.parentNode) {
        container.parentNode.removeChild(container);
      }

      // Restore font scale
      if (prevScale) {
        root.style.setProperty('--theme-font-scale', prevScale);
      } else {
        root.style.removeProperty('--theme-font-scale');
      }
    }
  }

};
