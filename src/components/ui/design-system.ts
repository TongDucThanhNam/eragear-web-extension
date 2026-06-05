/**
 * Eragear Design System
 * Centralized design tokens and patterns for consistent UI
 */

// ============================================
// SEMANTIC COLOR TOKENS
// ============================================

export const SemanticColors = {
  // Primary / Accent - Gold for luxury feel
  primary: "#D4AF37",
  "primary-foreground": "#FFFFFF",
  "primary-hover": "#B8962E",
  "primary/10": "rgba(212, 175, 55, 0.1)",
  "primary/15": "rgba(212, 175, 55, 0.15)",
  "primary/20": "rgba(212, 175, 55, 0.2)",
  "primary/40": "rgba(212, 175, 55, 0.4)",
  "primary/60": "rgba(212, 175, 55, 0.6)",

  // Secondary (mapped to muted-bg for Tailwind compatibility)
  secondary: "#EBE5DE",
  "secondary-foreground": "#1A1A1A",
  "secondary/50": "rgba(235, 229, 222, 0.5)",
  "secondary/70": "rgba(235, 229, 222, 0.7)",
  "secondary/80": "rgba(235, 229, 222, 0.8)",

  // Foreground - Rich Charcoal
  foreground: "#1A1A1A",
  "foreground/10": "rgba(26, 26, 26, 0.1)",
  "foreground/15": "rgba(26, 26, 26, 0.15)",
  "foreground/20": "rgba(26, 26, 26, 0.2)",
  "foreground/25": "rgba(26, 26, 26, 0.25)",
  "foreground/30": "rgba(26, 26, 26, 0.3)",
  "foreground/35": "rgba(26, 26, 26, 0.35)",
  "foreground/50": "rgba(26, 26, 26, 0.5)",
  "foreground/60": "rgba(26, 26, 26, 0.6)",
  "foreground/70": "rgba(26, 26, 26, 0.7)",

  // Background - Warm Alabaster
  background: "#F9F8F6",
  "background/70": "rgba(249, 248, 246, 0.7)",
  "background/75": "rgba(249, 248, 246, 0.75)",
  "background/78": "rgba(249, 248, 246, 0.78)",
  "background/80": "rgba(249, 248, 246, 0.8)",
  "background/82": "rgba(249, 248, 246, 0.82)",
  "background/85": "rgba(249, 248, 246, 0.85)",
  "background/88": "rgba(249, 248, 246, 0.88)",
  "background/90": "rgba(249, 248, 246, 0.9)",

  // Muted - Warm Grey (mapped to muted-fg for Tailwind)
  muted: "#6C6838",
  "muted/35": "rgba(108, 104, 56, 0.35)",
  "muted/45": "rgba(108, 104, 56, 0.45)",
  "muted/50": "rgba(108, 104, 56, 0.5)",
  "muted/60": "rgba(108, 104, 56, 0.6)",
  "muted/65": "rgba(108, 104, 56, 0.65)",
  "muted/70": "rgba(108, 104, 56, 0.7)",

  // Semantic - Success
  success: "#4A7C59",
  "success/20": "rgba(74, 124, 89, 0.2)",
  "success/50": "rgba(74, 124, 89, 0.5)",
  "success/70": "rgba(74, 124, 89, 0.7)",

  // Semantic - Warning
  warning: "#C9A227",
  "warning/20": "rgba(201, 162, 39, 0.2)",
  "warning/50": "rgba(201, 162, 39, 0.5)",

  // Semantic - Danger
  danger: "#B54A4A",
  "danger/20": "rgba(181, 74, 74, 0.2)",
  "danger/50": "rgba(181, 74, 74, 0.5)",
  "danger/70": "rgba(181, 74, 74, 0.7)",

  // Surface variants for depth
  surface: "#F9F8F6",
  "surface-secondary": "#EBE5DE",
  "surface-tertiary": "#E5DFD5",
} as const;

// ============================================
// DESIGN TOKENS
// ============================================

export const DesignTokens = {
  // Colors
  colors: {
    ...SemanticColors,
  },

  // Typography
  typography: {
    fontFamily: {
      serif: '"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Palatino, serif',
      sans: '"Avenir Next", "Aptos", "Segoe UI Variable", "Segoe UI", "Noto Sans", "Helvetica Neue", sans-serif',
    },
    fontSize: {
      xs: "10px",
      sm: "11px",
      base: "13px",
      lg: "14px",
      xl: "16px",
      "2xl": "20px",
      "3xl": "24px",
      "4xl": "32px",
    },
    fontWeight: {
      normal: "400",
      medium: "500",
      semibold: "600",
      bold: "700",
    },
    lineHeight: {
      tight: "1.2",
      normal: "1.5",
      relaxed: "1.75",
    },
    letterSpacing: {
      tight: "-0.02em",
      normal: "0",
      wide: "0.05em",
      wider: "0.1em",
      widest: "0.2em",
    },
  },

  // Spacing - 4px/8px grid system
  spacing: {
    unit: "4px",
    xs: "4px",   // 1 unit
    sm: "8px",   // 2 units
    md: "12px",  // 3 units
    lg: "16px",  // 4 units
    xl: "24px",  // 6 units
    "2xl": "32px", // 8 units
    "3xl": "40px", // 10 units
  },

  // Border Radius - Luxury/Editorial: No rounded corners
  borderRadius: {
    none: "0px",
    DEFAULT: "0px",
  },

  // Shadows - subtle depth
  shadows: {
    sm: "0 2px 8px rgba(0,0,0,0.02)",
    md: "0 4px 16px rgba(0,0,0,0.04)",
    lg: "0 8px 24px rgba(0,0,0,0.06)",
    xl: "0 8px 32px rgba(0,0,0,0.12)",
    button: "0 4px 16px rgba(0,0,0,0.15)",
    card: "0 2px 8px rgba(0,0,0,0.02)",
    "card-hover": "0 8px 24px rgba(0,0,0,0.06)",
    hero: "0 8px 32px rgba(0,0,0,0.12)",
  },

  // Transitions
  transitions: {
    duration: {
      fast: "200ms",
      DEFAULT: "500ms",
      slow: "1500ms",
      slower: "2000ms",
    },
    easing: {
      luxury: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
      smooth: "cubic-bezier(0.4, 0, 0.2, 1)",
    },
  },
} as const;

// ============================================
// COMPONENT PATTERNS
// ============================================

export const ComponentPatterns = {
  // Base button styles
  button: {
    base: "inline-flex items-center justify-center border font-semibold uppercase tracking-[0.08em] transition-all duration-500 ease-luxury cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/35 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    loading: "opacity-70",
    fullWidth: "w-full",
  },

  // Base input styles
  input: {
    base: "bg-background/78 border outline-none transition-all duration-500 ease-luxury text-foreground placeholder:text-muted-fg/60 disabled:opacity-55 disabled:cursor-not-allowed shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]",
    focus: "focus:border-accent/70 focus:ring-4 focus:ring-accent/15 focus:bg-background",
    error: "border-red-500 focus:border-red-600 focus:ring-4 focus:ring-red-500/20",
  },

  // Base card styles
  card: {
    base: "border transition-all duration-500 ease-luxury",
    default: "border-foreground/15 bg-background/85 shadow-card",
    elevated: "border-foreground/10 bg-background/90 shadow-hero",
    outlined: "border-foreground/25 bg-transparent",
  },

  // Badge variants
  badge: {
    base: "inline-flex items-center justify-center border font-semibold uppercase tracking-[0.08em]",
    variants: {
      default: "border-foreground/20 bg-muted-bg/70 text-foreground",
      success: "border-green-300/50 bg-green-100/70 text-green-800",
      warning: "border-yellow-300/50 bg-yellow-100/70 text-yellow-800",
      error: "border-red-300/50 bg-red-100/70 text-red-800",
      accent: "border-accent/60 bg-accent/15 text-accent",
    },
  },

  // Hover effects
  hover: {
    lift: "hover:-translate-y-0.5",
    glow: "hover:shadow-[0_4px_12px_rgba(212,175,55,0.15)]",
    scale: "hover:scale-[1.02]",
  },
} as const;

// ============================================
// ANIMATION CLASSES
// ============================================

export const AnimationClasses = {
  // Entrance animations
  enter: "animate-slide-in",
  "enter-fade": "animate-luxury-enter",
  "enter-rise": "animate-luxury-enter",

  // Floating effect
  float: "animate-luxury-float",

  // Pulse effects
  pulse: "animate-pulse-glow",
  "premium-pulse": "animate-premium-pulse",

  // Status animations
  statusPop: "animate-status-pop",

  // Loading shimmer
  shimmer: "animate-skeleton-shimmer",

  // Button press
  press: "animate-button-press",

  // Navigation slide
  navSlide: "animate-nav-slide",
} as const;

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Generate inline style for background gradient
 */
export function gradientBackground(color: string, opacity: number = 0.1): string {
  return `linear-gradient(160deg, ${color}${Math.round(opacity * 255).toString(16).padStart(2, '0')} 0%, rgba(255,255,255,0.88) 100%)`;
}

/**
 * Generate shimmer gradient
 */
export function shimmerGradient(): string {
  return "linear-gradient(90deg, rgba(26, 26, 26, 0.05) 0%, rgba(200, 164, 68, 0.12) 50%, rgba(26, 26, 26, 0.05) 100%)";
}

/**
 * Create provider color style
 */
export function providerColorStyle(color: string): React.CSSProperties {
  return {
    borderColor: `${color}88`,
    backgroundColor: `${color}1C`,
    color: color,
  };
}