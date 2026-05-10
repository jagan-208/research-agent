/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      "colors": {
        "surface-container-low": "#1c1b1d",
        "tertiary-container": "#ffa668",
        "tertiary-fixed-dim": "#ffb787",
        "secondary-fixed-dim": "#adc6ff",
        "outline": "#85948b",
        "on-secondary-fixed-variant": "#004395",
        "surface-tint": "#45dfa4",
        "on-primary": "#003825",
        "primary-container": "#34d399",
        "primary-fixed-dim": "#45dfa4",
        "primary": "#5af0b3",
        "surface-container": "#201f22",
        "on-surface-variant": "#bbcac0",
        "surface-container-lowest": "#0e0e10",
        "surface-container-highest": "#353437",
        "background": "#131315",
        "surface-container-high": "#2a2a2c",
        "on-tertiary-fixed-variant": "#723600",
        "primary-fixed": "#68fcbf",
        "outline-variant": "#3c4a42",
        "on-secondary": "#002e6a",
        "surface-dim": "#131315",
        "on-primary-fixed-variant": "#005137",
        "tertiary-fixed": "#ffdcc7",
        "surface-bright": "#39393b",
        "on-tertiary": "#502400",
        "on-secondary-fixed": "#001a42",
        "on-primary-fixed": "#002114",
        "on-tertiary-fixed": "#311300",
        "surface-variant": "#353437",
        "inverse-primary": "#006c4b",
        "inverse-surface": "#e5e1e4",
        "secondary": "#adc6ff",
        "tertiary": "#ffccad",
        "error": "#ffb4ab",
        "on-primary-container": "#00563b",
        "on-error": "#690005",
        "error-container": "#93000a",
        "secondary-container": "#0566d9",
        "on-surface": "#e5e1e4",
        "surface": "#131315",
        "on-error-container": "#ffdad6",
        "on-background": "#e5e1e4",
        "on-tertiary-container": "#783901",
        "inverse-on-surface": "#313032",
        "on-secondary-container": "#e6ecff",
        "secondary-fixed": "#d8e2ff"
      },
      "borderRadius": {
        "DEFAULT": "0.125rem",
        "lg": "0.25rem",
        "xl": "0.5rem",
        "full": "0.75rem"
      },
      "spacing": {
        "md": "16px",
        "container-padding": "12px",
        "lg": "24px",
        "xs": "4px",
        "xl": "40px",
        "sm": "8px",
        "gutter": "1px",
        "unit": "4px"
      },
      "fontFamily": {
        "data-point": ["JetBrains Mono", "monospace"],
        "display-ticker": ["JetBrains Mono", "monospace"],
        "body-mono": ["JetBrains Mono", "monospace"],
        "headline-sm": ["Inter", "sans-serif"],
        "body-main": ["Inter", "sans-serif"],
        "label-caps": ["Inter", "sans-serif"]
      },
      "fontSize": {
        "data-point": ["12px", { "lineHeight": "14px", "fontWeight": "500" }],
        "display-ticker": ["24px", { "lineHeight": "32px", "letterSpacing": "-0.02em", "fontWeight": "700" }],
        "body-mono": ["13px", { "lineHeight": "18px", "letterSpacing": "0", "fontWeight": "400" }],
        "headline-sm": ["18px", { "lineHeight": "24px", "letterSpacing": "-0.01em", "fontWeight": "600" }],
        "body-main": ["14px", { "lineHeight": "20px", "letterSpacing": "0", "fontWeight": "400" }],
        "label-caps": ["11px", { "lineHeight": "16px", "letterSpacing": "0.05em", "fontWeight": "700" }]
      }
    }
  },
  plugins: [],
}
