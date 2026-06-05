/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/entrypoints/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Luxury / Editorial Palette
        background: "#F9F8F6", // Warm Alabaster
        foreground: "#1A1A1A", // Rich Charcoal
        "muted-bg": "#EBE5DE", // Pale Taupe
        "muted-fg": "#6C6838", // Warm Grey
        accent: "#D4AF37", // Metallic Gold
        "accent-fg": "#FFFFFF", // Pure White

        // Legacy aliases (for compatibility during migration)
        surface: "#F9F8F6",
        border: "rgba(26, 26, 26, 0.15)",
        input: "#1A1A1A",

        // Deprecated - use new palette
        "paper-cream": "#FFF7EA",
        "paper-white": "#FFFAF3",
        "dot-tint": "#D7C2A8",
        "ink-primary": "#1A1A1A",
        "ink-secondary": "#6C6838",
        "accent-rose": "#D4AF37",
        "accent-blue": "#6C6838",

        primary: "#D4AF37",
        "primary-hover": "#B8962E",
        "text-main": "#1A1A1A",
        "text-muted": "#6C6838",

        success: "#6C6838",
      },
      fontFamily: {
        // Luxury Editorial: Serif for headings, Sans for body
        serif: [
          '"Iowan Old Style"',
          '"Palatino Linotype"',
          '"Book Antiqua"',
          "Palatino",
          "serif",
        ],
        sans: [
          '"Avenir Next"',
          '"Aptos"',
          '"Segoe UI Variable"',
          '"Segoe UI"',
          '"Noto Sans"',
          '"Helvetica Neue"',
          "sans-serif",
        ],

        // Legacy (deprecated)
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
        pacifico: ["Pacifico", "cursive"],
        mali: ["Mali", "cursive"],
        patrick: ["Patrick Hand", "cursive"],
      },
      borderRadius: {
        // Luxury/Editorial: No rounded corners
        DEFAULT: "0px",
        none: "0px",
      },
      boxShadow: {
        // Subtle layered depth
        card: "0 2px 8px rgba(0,0,0,0.02)",
        "card-hover": "0 8px 24px rgba(0,0,0,0.06)",
        hero: "0 8px 32px rgba(0,0,0,0.12)",
        button: "0 4px 16px rgba(0,0,0,0.15)",
      },
      transitionDuration: {
        // Luxury: Slow, deliberate animations
        DEFAULT: "500ms",
        slow: "1500ms",
        slower: "2000ms",
      },
      transitionTimingFunction: {
        // Cinematic easing
        luxury: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
      },
      letterSpacing: {
        luxury: "0.25em",
      },
    },
  },
  plugins: [],
};
