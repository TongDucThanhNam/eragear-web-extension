import { ButtonHTMLAttributes, forwardRef } from "react";
import { DesignTokens } from "./design-system";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "accent";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  isLoading?: boolean;
}

const { typography } = DesignTokens;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = "primary",
      size = "md",
      fullWidth = false,
      isLoading = false,
      disabled,
      className = "",
      ...props
    },
    ref,
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center border font-semibold uppercase tracking-[0.08em] transition-all duration-500 ease-luxury cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/35 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

    const variants: Record<ButtonVariant, string> = {
      primary:
        "border-foreground bg-gradient-to-br from-foreground to-[#3a342a] text-background hover:shadow-button hover:-translate-y-0.5",
      secondary:
        "border-foreground/25 bg-background/80 text-foreground hover:border-foreground/45 hover:bg-background hover:-translate-y-0.5",
      ghost:
        "border-transparent bg-transparent text-muted-fg hover:border-foreground/20 hover:bg-muted-bg/40 hover:text-foreground",
      danger:
        "border-red-700/80 bg-red-600/90 text-white hover:-translate-y-0.5 hover:bg-red-700 hover:shadow-button",
      accent:
        "border-accent/50 bg-accent/15 text-accent hover:bg-accent/25 hover:border-accent/70 hover:shadow-[0_4px_12px_rgba(212,175,55,0.2)] hover:-translate-y-0.5",
    };

    const sizes: Record<ButtonSize, string> = {
      sm: `px-3 py-1.5 ${typography.fontSize.sm}`,
      md: `px-4 py-2 ${typography.fontSize.base}`,
      lg: `px-6 py-3 ${typography.fontSize.lg}`,
    };

    const widthClass = fullWidth ? "w-full" : "";
    const loadingState = isLoading ? "opacity-70" : "";

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${widthClass} ${loadingState} ${className}`}
        {...props}
      >
        {isLoading ? "Loading..." : children}
      </button>
    );
  },
);

Button.displayName = "Button";