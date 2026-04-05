import { useEffect, useRef } from 'react';
import styles from './ConfirmDialog.module.css';

interface ConfirmDialogProps {
  /** Controls whether the dialog is rendered and visible. */
  open: boolean;
  /** Heading shown at the top of the dialog. */
  title: string;
  /** Descriptive message body explaining what will happen. */
  message: string;
  /** Called when the user clicks Confirm or presses Enter. */
  onConfirm: () => void;
  /** Called when the user clicks Cancel, clicks the backdrop, or presses Escape. */
  onCancel: () => void;
  /**
   * Visual variant for the confirm button.
   * - "danger": uses --color-error (destructive actions)
   * - "default": uses --color-accent (safe confirmations)
   */
  variant?: 'danger' | 'default';
  /** Label for the confirm button. Defaults to "Confirm". */
  confirmLabel?: string;
}

/**
 * ConfirmDialog — a modal confirmation prompt with a focus trap.
 *
 * Behaviour:
 * - Backdrop click triggers onCancel
 * - Escape key triggers onCancel
 * - Tab cycles focus between the Cancel and Confirm buttons only
 * - Danger variant styles the confirm button with --color-error
 */
export function ConfirmDialog({
  open,
  title,
  message,
  onConfirm,
  onCancel,
  variant = 'default',
  confirmLabel = 'Confirm',
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  // Focus the cancel button when the dialog opens for safe-first UX
  useEffect(() => {
    if (open) {
      cancelRef.current?.focus();
    }
  }, [open]);

  // Close on Escape and trap Tab within the two buttons
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onCancel();
        return;
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        // Cycle between cancel and confirm only
        if (document.activeElement === cancelRef.current) {
          confirmRef.current?.focus();
        } else {
          cancelRef.current?.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const confirmBtnClass = `${styles.confirmBtn}${variant === 'danger' ? ` ${styles.confirmBtnDanger}` : ''}`;

  return (
    <div
      className={styles.backdrop}
      role="presentation"
      onClick={onCancel}
    >
      {/* Stop click from bubbling through the dialog card to the backdrop */}
      <div
        className={styles.dialog}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-dialog-title" className={styles.title}>
          {title}
        </h2>
        <p id="confirm-dialog-message" className={styles.message}>
          {message}
        </p>
        <div className={styles.actions}>
          <button
            ref={cancelRef}
            type="button"
            className={styles.cancelBtn}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            ref={confirmRef}
            type="button"
            className={confirmBtnClass}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
