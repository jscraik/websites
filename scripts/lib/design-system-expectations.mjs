export const requiredTokens = {
  "--bds-color-brainwav-bg": "#0b0f17",
  "--bds-color-brainwav-surface": "#141a23",
  "--bds-color-brainwav-surface-elevated": "#1b2230",
  "--bds-color-brainwav-text": "#f8f8f6",
  "--bds-color-brainwav-text-secondary": "#c5cad3",
  "--bds-color-brainwav-muted": "#8b93a4",
  "--bds-color-blue": "#2da8ff",
  "--bds-color-blue-ink": "#005f99",
  "--bds-color-orange": "#ff7a00",
  "--bds-color-orange-ink": "#8f3a00",
  "--bds-color-success-ink": "#0d6638",
  "--bds-color-warning-ink": "#6f5200",
  "--bds-color-error-ink": "#aa2727",
  "--bds-space-000": "0px",
  "--bds-space-050": "4px",
  "--bds-space-100": "8px",
  "--bds-space-150": "12px",
  "--bds-space-200": "16px",
  "--bds-space-300": "24px",
  "--bds-space-400": "32px",
  "--bds-space-600": "48px",
  "--bds-space-800": "64px",
  "--bds-space-1200": "96px",
  "--bds-space-1600": "128px",
  "--bds-radius-card": "18px",
  "--bds-radius-button": "14px",
  "--bds-radius-image": "20px",
  "--bds-radius-pill": "999px",
  "--bds-shadow-soft": "0 10px 40px rgba(0, 0, 0, 0.25)",
  "--bds-motion-fast": "150ms",
  "--bds-motion-normal": "250ms",
  "--bds-motion-slow": "400ms",
  "--bds-ease-out": "cubic-bezier(0.22, 0.61, 0.36, 1)",
  "--bds-icon-size-xs": "16px",
  "--bds-icon-size-sm": "20px",
  "--bds-icon-size-md": "24px",
  "--bds-icon-size-lg": "32px",
  "--bds-icon-size-xl": "48px",
  "--bds-icon-stroke-small": "1.5",
  "--bds-icon-stroke-default": "1.75",
  "--bds-icon-stroke-large": "2",
  "--bds-icon-linecap": "round",
  "--bds-icon-linejoin": "round"
};

export const requiredCoverFields = [
  "product_name",
  "product_mark",
  "hook",
  "proof_object",
  "proof_source_identity",
  "caption",
  "provenance",
  "status",
  "endorsement",
  "design_system_version",
  "design_system_source_commit"
];

export const requiredProvenanceLabels = [
  "LIVE PRODUCT CAPTURE",
  "IMPLEMENTATION EXCERPT",
  "SYSTEM DIAGRAM",
  "CONCEPT MOCKUP · NOT RUNTIME EVIDENCE"
];

export const legacyColorAliases = [
  "--jsc-charcoal",
  "--jsc-sage",
  "--jsc-ink-blue",
  "--jsc-warm-off-white",
  "--jsc-white"
];

export const expectedFontFamilies = {
  display: 'Newsreader, "Iowan Old Style", Georgia, serif',
  sans: 'Geist, Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  mono: '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
};

export const expectedSpacing = {
  "000": "0px",
  "050": "4px",
  "100": "8px",
  "150": "12px",
  "200": "16px",
  "300": "24px",
  "400": "32px",
  "600": "48px",
  "800": "64px",
  "1200": "96px",
  "1600": "128px"
};

export const expectedIconSizes = { xs: "16px", sm: "20px", md: "24px", lg: "32px", xl: "48px" };

export const requiredColorRoles = {
  "editorial.canvas": "portfolio_bg",
  "editorial.surface": "portfolio_surface",
  "editorial.text": "portfolio_ink",
  "technical.canvas": "brainwav_bg",
  "technical.surface": "brainwav_surface",
  "technical.text": "brainwav_text",
  "accent.evidence_on_dark": "blue",
  "accent.evidence_on_light": "blue_ink",
  "accent.inspection_on_dark": "orange",
  "accent.inspection_on_light": "orange_ink"
};

export const requiredGlobalSnippets = [
  "--color-brand-blue: var(--bds-color-blue);",
  "--color-brand-orange: var(--bds-color-orange);",
  "--space-1: var(--bds-space-1);",
  "--radius-card: var(--bds-radius-card);",
  "--radius-button: var(--bds-radius-button);",
  "--radius-image: var(--bds-radius-image);",
  "--icon-stroke: var(--bds-icon-stroke);",
  "/* Design system enforcement layer.",
  "stroke-width: var(--icon-stroke);",
  "border-radius: var(--radius-card);",
  "border-radius: var(--radius-button);",
  "border-radius: var(--radius-image);",
  "font-family: var(--body-serif);",
  "font-family: var(--body-sans);",
  "font-family: var(--body-mono);"
];

export const forbiddenGlobalSnippets = [
  "Blog reference pass",
  "Blog page final cascade guard",
  "Blog screenshot repair",
  "Blog page reference pass",
  "Static Jose parity audit layer",
  "--color-brand-blue: #2f80ff",
  "--color-brand-orange: #ff7a1a",
  "--color-surface-dark: #263129",
  "--color-surface-dark-2: #172219"
];

export const requiredBlogSnippets = [
  "font-family: var(--body-serif);",
  "font-family: var(--body-sans);",
  "font-family: var(--body-mono);",
  "width: min(1100px, calc(100% - var(--space-6)));",
  "border-radius: var(--radius-pill);",
  "border-radius: var(--radius-image);"
];
