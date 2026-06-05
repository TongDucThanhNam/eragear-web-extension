import { ReactNode } from "react";
import { Card } from "./Card";
import { Button } from "./Button";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  showClose?: boolean;
}

// Constrained max-widths following HeroUI principle
const sizes = {
  sm: "w-[360px]",
  md: "w-[420px]",
  lg: "w-[520px]",
  xl: "w-[640px]",
};

export const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = "md",
  showClose = true,
}: ModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed z-[9998] inset-0 bg-foreground/40 backdrop-blur-sm flex items-center justify-center animate-fade-in">
      <div className={`max-h-[85vh] overflow-hidden flex flex-col ${sizes[size]} animate-luxury-enter`}>
        <Card variant="elevated" padding="none" className="flex flex-col h-full">
          {/* Header - compact padding, clear hierarchy */}
          <div className="flex items-center justify-between border-b border-foreground/10 bg-muted-bg/50 px-5 py-3">
            <h2 className="font-serif text-xl font-semibold text-foreground">
              {title}
            </h2>
            {showClose && (
              <button
                type="button"
                onClick={onClose}
                className="text-muted-fg/50 hover:text-foreground transition-colors duration-300 p-1 hover:bg-foreground/5"
                title="Close"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Content - generous padding for readability */}
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {children}
          </div>

          {/* Footer - secondary action on left, primary on right */}
          {footer && (
            <div className="border-t border-foreground/10 bg-muted-bg/50 px-5 py-3 flex justify-end gap-2">
              {footer}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

// Confirm Modal variant for destructive actions
interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning" | "default";
}

export const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "default",
}: ConfirmModalProps) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button
            variant={variant === "danger" ? "danger" : "primary"}
            size="sm"
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm text-muted-fg leading-relaxed">{message}</p>
    </Modal>
  );
};