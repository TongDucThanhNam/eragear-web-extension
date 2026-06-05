import { InputHTMLAttributes, forwardRef } from "react";
import { DesignTokens } from "./design-system";

export type InputSize = "sm" | "md" | "lg";

interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> {
  size?: InputSize;
  fullWidth?: boolean;
  error?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const { typography } = DesignTokens;

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    { size = "md", fullWidth = false, error = false, className = "", leftIcon, rightIcon, ...props },
    ref,
  ) => {
    // Base input styles
    const baseStyles =
      "bg-background/78 border outline-none transition-all duration-500 ease-luxury text-foreground placeholder:text-muted-fg/60 disabled:opacity-55 disabled:cursor-not-allowed";

    const sizes: Record<InputSize, string> = {
      sm: `px-3 py-1.5 ${typography.fontSize.xs}`,
      md: `px-4 py-2 ${typography.fontSize.sm}`,
      lg: `px-5 py-3 ${typography.fontSize.base}`,
    };

    const widthClass = fullWidth ? "w-full" : "";
    const borderClass = error
      ? "border-red-500/70 focus:border-red-600 focus:ring-4 focus:ring-red-500/20"
      : "border-foreground/20 focus:border-accent/70 focus:ring-4 focus:ring-accent/15 focus:bg-background";

    const iconPadding = leftIcon ? "pl-10" : rightIcon ? "pr-10" : "";

    return (
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-fg/50">
            {leftIcon}
          </div>
        )}
        <input
          ref={ref}
          className={`${baseStyles} ${borderClass} ${sizes[size]} ${widthClass} ${iconPadding} ${className}`}
          {...props}
        />
        {rightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-fg/50">
            {rightIcon}
          </div>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";