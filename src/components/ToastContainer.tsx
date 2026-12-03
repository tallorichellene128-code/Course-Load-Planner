"use client";

import { useLoad } from "./LoadContext";

export function ToastContainer() {
  const { toasts, dismissToast } = useLoad();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="no-print pointer-events-none fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6"
    >
      {toasts.map((toast) => {
        const tone =
          toast.variant === "error"
            ? "border-[#F06E95]/40 bg-surface/95 text-foreground"
            : toast.variant === "warning"
              ? "border-[#FC9390]/45 bg-surface/95 text-foreground"
              : "border-[#6999A1]/40 bg-surface/95 text-foreground";

        const dotColor =
          toast.variant === "error"
            ? "bg-[#F06E95]"
            : toast.variant === "warning"
              ? "bg-[#FC9390]"
              : "bg-[#6999A1]";

        return (
          <div
            key={toast.id}
            role="status"
            className={`animate-toast-in card-surface pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 backdrop-blur-xl ${tone}`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${dotColor}`}
                aria-hidden="true"
              />
              <p className="truncate text-sm font-medium text-foreground">
                {toast.message}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {toast.undo && (
                <button
                  type="button"
                  onClick={() => {
                    toast.undo?.();
                    dismissToast(toast.id);
                  }}
                  className="cursor-pointer rounded-lg bg-indigo-500/15 px-2.5 py-1 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-500/25 dark:text-indigo-300"
                >
                  Undo
                </button>
              )}
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg text-foreground-subtle transition-colors hover:bg-background-subtle hover:text-foreground"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
