# UI Design System: TenderStream Portal

## 🎨 Design Foundations

### Strategy
The updated UI emphasizes a clean, enterprise-grade **Light Theme**. Government portals require high readability, trust, and minimal cognitive load. By stripping away heavy gradients, glassmorphism, and dark backgrounds, we focus entirely on the data.

### Color System
- **Backgrounds:** `var(--bg-main) #f8fafc` (Soft slate) and `var(--bg-card) #ffffff` (Crisp white).
- **Primary Elements:** `#0f172a` (Slate-900) replaces the old blues to ensure a stark, highly legible contrast for typography and primary buttons.
- **Secondary Elements:** `#64748b` (Slate-500) and `#cbd5e1` for borders and disabled states.
- **Semantic Colors:**
  - Success (Qualified): `#10b981` (Emerald)
  - Warning (Risk): `#f59e0b` (Amber)
  - Error (Disqualified): `#ef4444` (Red)

### Typography System
- **Primary Font:** *Inter*, system-ui, sans-serif (Optimized for digital interfaces)
- **Secondary Font:** *JetBrains Mono* (Used specifically for clause numbers, IDs, and financial figures to ensure tabular alignment)
- **Contrast Ratio:** Text-to-background contrast now exceeds **WCAG AA 4.5:1** across all components.

## 🧱 Component Architecture

### Buttons
- `btn-primary`: Solid slate (`#0f172a`) with white text and a subtle hover lift. No drop shadows.
- `btn-secondary`: Light slate background (`#f1f5f9`) with dark text and a 1px border.

### Cards & Layout
- Replaced the heavy `backdrop-filter: blur(16px)` and deep blue gradients with solid white cards (`#ffffff`) having a subtle 1px border and a soft shadow (`shadow-md`). 
- **Stepper Navigation:** Now relies on clear border-bottom indicators and solid background fills rather than neon glows.

### Tables
- Headers use a soft gray (`#f1f5f9`) to separate them from the pure white data cells.
- Rows feature subtle hover states (`#f8fafc`) without aggressive color shifting.

## ♿ Accessibility & UX Enhancements

- **Uncomplicated Forms:** Input fields and dropdowns now have solid borders that are clearly distinguishable from the page background.
- **Data Grounding:** The "Extracted Evidence Snippet" sections now utilize a soft gray blockquote styling rather than high-contrast italics, making long reading sessions less straining for human evaluators.
- **Cartel Topology Graph:** Converted to a light theme SVG, replacing neon lines with dark, solid stroke indicators for better daylight visibility.
