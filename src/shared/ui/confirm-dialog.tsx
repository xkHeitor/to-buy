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
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onClose();
      }}
      onClose={() => {
        if (open && !pending) onClose();
      }}
      className="fixed inset-x-0 bottom-0 top-auto m-0 w-full max-w-none rounded-b-none rounded-t-3xl border border-border bg-white p-0 pb-[env(safe-area-inset-bottom)] text-foreground shadow-2xl backdrop:bg-slate-950/45 backdrop:backdrop-blur-sm sm:inset-0 sm:m-auto sm:w-[calc(100%-2rem)] sm:max-w-md sm:rounded-3xl"
    >
      <div className="p-5 pb-6 sm:p-6">
        <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-red-50 text-2xl" aria-hidden="true">
          {destructive ? "🗑️" : "✨"}
        </div>
        <h2 id="confirm-dialog-title" className="text-xl font-extrabold">{title}</h2>
        <p id="confirm-dialog-description" className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
        {confirmationPhrase && (
          <label className="mt-4 block text-sm font-bold">
            {confirmationHint}
            <input
              autoFocus
              value={typedConfirmation}
              onChange={(event) => setTypedConfirmation(event.target.value)}
              disabled={pending}
              autoComplete="off"
              className="mt-2 min-h-12 w-full rounded-xl border border-border bg-background px-3 font-normal outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30"
            />
          </label>
        )}
        {children && <div className="mt-4">{children}</div>}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            className="min-h-12 w-full rounded-full border border-border px-5 font-bold transition hover:bg-muted disabled:opacity-50 sm:w-auto"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={pending || !canConfirm}
            onClick={onConfirm}
            className={`min-h-12 w-full rounded-full px-5 font-extrabold text-white transition disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto ${destructive ? "bg-red-600 hover:bg-red-700" : "bg-foreground hover:bg-foreground/90"}`}
          >
            {pending ? "Aguarde..." : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
