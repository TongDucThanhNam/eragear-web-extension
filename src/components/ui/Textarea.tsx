import { TextareaHTMLAttributes, forwardRef } from "react";
import { DesignTokens } from "./design-system";

export type TextareaSize = "sm" | "md" | "lg";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  size?: TextareaSize;
  fullWidth?: boolean;
  error?: boolean;
}

const { typography } = DesignTokens;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    { size = "md", fullWidth = false, error = false, className = "", ...props },
    ref,
  ) => {
    const baseStyles =
      "bg-background/78 border outline-none resize-none transition-all duration-500 ease-luxury font-sans text-foreground placeholder:text-muted-fg/60 disabled:opacity-55 disabled:cursor-not-allowed shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]";

    const sizes: Record<TextareaSize, string> = {
      sm: `p-2 ${typography.fontSize.xs}`,
      md: `p-3 ${typography.fontSize.sm} leading-6`,
      lg: `p-4 ${typography.fontSize.base} leading-7`,
    };

    const widthClass = fullWidth ? "w-full" : "";
    const borderClass = error
      ? "border-red-500/70 focus:border-red-600 focus:ring-4 focus:ring-red-500/20"
      : "border-foreground/20 focus:border-accent/70 focus:ring-4 focus:ring-accent/15 focus:bg-background";

    return (
      <textarea
        ref={ref}
        className={`${baseStyles} ${borderClass} ${sizes[size]} ${widthClass} ${className}`}
        {...props}
      />
    );
  },
);

Textarea.displayName = "Textarea";