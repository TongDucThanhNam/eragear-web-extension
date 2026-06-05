import { HTMLAttributes, forwardRef } from "react";
import { DesignTokens } from "./design-system";

export type CardVariant = "default" | "elevated" | "outlined";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  hover?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    { children, variant = "default", hover = false, padding = "md", className = "", ...props },
    ref,
  ) => {
    // Base card styles following HeroUI: minimal, no layout shift on hover
    const baseStyles = "border transition-all duration-500 ease-luxury";

    // Semantic variants using design tokens
    const variants: Record<CardVariant, string> = {
      default: "border-foreground/15 bg-background/85 shadow-card",
      elevated: "border-foreground/10 bg-background/90 shadow-hero",
      outlined: "border-foreground/25 bg-transparent",
    };

    const paddingSizes = {
      none: "",
      sm: "p-2",
      md: "p-3",
      lg: "p-4",
    };

    // Minimal hover - only shadow change, no translate to avoid layout shift
    const hoverClass = hover
      ? "hover:border-foreground/30 hover:shadow-card-hover cursor-pointer"
      : "";

    return (
      <div
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${paddingSizes[padding]} ${hoverClass} ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  },
);

Card.displayName = "Card";