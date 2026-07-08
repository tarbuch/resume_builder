# ATS Resume Builder

A single-page resume builder that recreates a specific reference resume layout
(centered header, blue uppercase section titles with hairline dividers, bold
left/right entry rows for dates and locations) with **every field editable**
and a **live preview**, built to stay fully ATS-compatible.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure: editor form (left) + live preview (right) |
| `styles.css` | All styling — app chrome + the pixel-matched resume design + print/A4 rules |
| `script.js` | State management, two-way form binding, live re-render, PDF export |
| `resume.json` | Default/sample data in the same shape the app uses internally |

No build step, no dependencies, no frameworks. Just open `index.html` in a
browser.

## How it works

- **State**: the whole resume lives in one JS object (`state`) mirroring
  `resume.json`: `header`, `summary`, `skills[]`, `experience[]`, `projects[]`,
  `education[]`, `certifications[]`, plus editable `sectionTitles`.
- **Form → Preview**: every input/textarea is bound to a path in `state`
  (via `data-bind="header.name"` for static fields, or a small per-entry
  binder for repeatable sections). On every keystroke, `renderPreview()`
  rebuilds the resume document on the right from the current state — nothing
  is hard-coded twice.
- **Repeatable sections**: Technical Skills, Professional Experience,
  Projects, and Education each support **Add** and **Remove** so you can
  match your own resume's length exactly. Bullet points are edited as
  one-per-line text areas and rendered as a real `<ul><li>` list (proper
  semantic text, not an image).
- **Section titles are editable too** — e.g. you can rename "Professional
  Experience" to "Open Source Experience" or "Leadership & Hackathons" and
  add a second experience-style block by duplicating the pattern if needed.

## Exporting

Click **Export as PDF** — this calls the browser's native print dialog
(`window.print()`) with `@page { size: A4; margin: 0 }` and print-specific
CSS that hides the editor and prints only the resume at its exact on-screen
spacing, fonts, and colors. Choose "Save as PDF" as the destination.

This approach (rather than an HTML-to-canvas library) is deliberate: it keeps
the exported text as **real, selectable text** instead of flattening it into
an image, which is what most ATS parsers require.

You can also use **Ctrl/Cmd + P** directly at any time — the print styles are
already wired up.

## ATS compatibility checklist

- ✅ Single column, no tables
- ✅ No icons, images, text boxes, or progress bars inside the resume
- ✅ All text is real, selectable HTML text (verified: exported PDF text
  extracts cleanly)
- ✅ Standard section headings (Professional Summary, Technical Skills,
  Professional Experience, Projects, Education, Certifications)
- ✅ A4 page size with consistent margins

## Customizing further

- **Colors/fonts**: all resume-specific values are CSS variables and rules
  under the `RESUME DOCUMENT` section of `styles.css` (`--resume-blue`,
  `--resume-black`, font stack, font sizes) — change them once, everywhere
  updates.
- **Starting data**: edit `resume.json` and paste its contents into the
  `DEFAULT_DATA` constant at the top of `script.js` if you want a different
  starting point baked into "Reset to sample data".
