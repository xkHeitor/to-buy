"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  pending?: boolean;
  confirmationPhrase?: string;
  confirmationHint?: string;
  onConfirm: () => void;
  onClose: () => void;
  children?: ReactNode;
};

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  destructive = false,
  pending = false,
  confirmationPhrase,
  confirmationHint = "Digite o nome para confirmar.",
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [typedConfirmation, setTypedConfirmation] = useState("");
  const canConfirm = !confirmationPhrase || typedConfirmation.trim() === confirmationPhrase;

  useEffect(() => {
    if (open) setTypedConfirmation("");
  }, [open, confirmationPhrase]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-description"
      aria-busy={pending}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onClose();
      }}
      onClose={() => {
        if (open && !pending) onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current && !pending) onClose();
      }}
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[min(88dvh,48rem)] w-full max-w-none overflow-y-auto rounded-b-none rounded-t-[2rem] border border-border bg-white p-0 pb-[max(env(safe-area-inset-bottom),1rem)] text-foreground shadow-2xl backdrop:bg-slate-950/55 backdrop:backdrop-blur-sm sm:inset-0 sm:m-auto sm:w-[calc(100%-2rem)] sm:max-w-lg sm:rounded-[2rem] sm:pb-0"
    >
      <div className="p-5 sm:p-7">
        <div className="mb-5 flex items-start gap-4">
          <div
            className={`grid size-12 shrink-0 place-items-center rounded-2xl text-2xl ${destructive ? "bg-red-50 text-red-600" : "bg-pastel-lavender"}`}
            aria-hidden="true"
          >
            {destructive ? "🗑️" : "✨"}
          </div>
          <div className="min-w-0 flex-1 pt-0.5">
            <h2 id="confirm-dialog-title" className="text-lg font-extrabold leading-snug sm:text-xl">
              {title}
            </h2>
            <p id="confirm-dialog-description" className="mt-2 text-sm leading-6 text-muted-foreground">
              {description}
            </p>
          </div>
        </div>

        {confirmationPhrase && (
          <label className="mt-5 block text-sm font-bold">
            {confirmationHint}
            <input
              autoFocus
              value={typedConfirmation}
              onChange={(event) => setTypedConfirmation(event.target.value)}
              disabled={pending}
              autoComplete="off"
              spellCheck={false}
              className="mt-2 min-h-12 w-full rounded-2xl border border-border bg-background px-4 font-normal outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/20 disabled:opacity-60"
            />
            <span className="mt-1.5 block text-xs font-normal text-muted-foreground">
              {canConfirm ? "Confirmação pronta." : "O texto precisa ser exatamente igual."}
            </span>
          </label>
        )}

        {children && <div className="mt-4">{children}</div>}

        <div className="mt-7 grid grid-cols-1 gap-2 sm:flex sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            className="min-h-12 w-full rounded-2xl border border-border bg-white px-5 text-sm font-bold transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 sm:order-1 sm:w-auto"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={pending || !canConfirm}
            onClick={onConfirm}
            className={`min-h-12 w-full rounded-2xl px-5 text-sm font-extrabold text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-45 sm:order-2 sm:w-auto ${destructive ? "bg-red-600 hover:bg-red-700" : "bg-foreground hover:bg-foreground/90"}`}
          >
            {pending ? "Processando..." : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
