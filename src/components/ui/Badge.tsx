import { HTMLAttributes, forwardRef } from "react";
import { DesignTokens } from "./design-system";

export type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "error"
  | "accent"
  | "outline";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: "sm" | "md";
}

const { typography } = DesignTokens;

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      children,
      variant = "default",
      size = "md",
      className = "",
      style = {},
      ...props
    },
    ref,
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center border font-semibold uppercase tracking-[0.08em]";

    const variants: Record<BadgeVariant, string> = {
      default: "border-foreground/20 bg-muted-bg/70 text-foreground",
      success: "border-green-300/50 bg-green-100/70 text-green-800",
      warning: "border-yellow-300/50 bg-yellow-100/70 text-yellow-800",
      error: "border-red-300/50 bg-red-100/70 text-red-800",
      accent: "border-accent/60 bg-accent/15 text-accent",
      outline: "border-foreground/30 bg-transparent text-foreground",
    };

    const sizes: Record<string, string> = {
      sm: `px-2 py-0.5 ${typography.fontSize.xs}`,
      md: `px-2.5 py-1 ${typography.fontSize.sm}`,
    };

    return (
      <span
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
        style={style}
        {...props}
      >
        {children}
      </span>
    );
  },
);

Badge.displayName = "Badge";