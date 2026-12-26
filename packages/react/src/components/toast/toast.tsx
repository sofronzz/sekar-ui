"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useSekarLocale } from "../../localization";

export interface ToastOptions {
  title: string;
  description?: string;
  variant?: "default" | "success" | "danger";
  /** Display duration (ms). Defaults to 4000. Use `0` to keep it until dismissed. */
  duration?: number;
}

/** Localizable strings for the toast stack. */
export interface ToastMessages {
  /** Accessible name of the toast region. Default: "Notifications". */
  notifications?: string;
  /** Accessible label of the dismiss button. Default: "Dismiss notification". */
  dismiss?: string;
}

interface ToastItem extends ToastOptions {
  id: number;
}

interface ToastContextValue {
  /** Show a toast. */
  toast: (options: ToastOptions) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

export interface ToastProviderProps {
  children: React.ReactNode;
  /** Maximum toasts kept on screen at once. Default: 5. */
  maxToasts?: number;
  /** Localizable strings. */
  messages?: ToastMessages;
}

/**
 * Provider for the toast system. Wrap the app once.
 *
 * Toasts auto-dismiss after `duration` ms (default 4000) and pause while the
 * pointer or keyboard focus is inside them. Pass `duration: 0` to keep a toast
 * visible until the user dismisses it.
 */
export function ToastProvider({
  children,
  maxToasts = 5,
  messages,
}: ToastProviderProps) {
  const [items, setItems] = React.useState<ToastItem[]>([]);
  const idRef = React.useRef(0);
  const { messages: localeMessages } = useSekarLocale();

  const toast = React.useCallback(
    (options: ToastOptions) => {
      const id = ++idRef.current;
      setItems((prev) => {
        const next = [...prev, { ...options, id }];
        return next.length > maxToasts ? next.slice(next.length - maxToasts) : next;
      });
    },
    [maxToasts],
  );

  const dismiss = React.useCallback((id: number) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const value = React.useMemo<ToastContextValue>(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toaster
        items={items}
        onDismiss={dismiss}
        messages={{
          notifications: messages?.notifications ?? localeMessages.toast.notifications,
          dismiss: messages?.dismiss ?? localeMessages.toast.dismiss,
        }}
      />
    </ToastContext.Provider>
  );
}

/** Hook for showing toasts. Must be used within <ToastProvider>. */
export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within <ToastProvider>");
  return ctx;
}

const variantBar: Record<NonNullable<ToastOptions["variant"]>, string> = {
  default: "bg-accent-strong",
  success: "bg-success",
  danger: "bg-danger",
};

/** Toast list container (used internally by ToastProvider). */
function Toaster({
  items,
  onDismiss,
  messages,
}: {
  items: ToastItem[];
  onDismiss: (id: number) => void;
  messages: Required<ToastMessages>;
}) {
  return (
    <div
      data-slot="toaster"
      role="region"
      aria-label={messages.notifications}
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed bottom-5 right-5 z-[var(--k-z-toast)] flex w-full max-w-sm flex-col gap-2"
    >
      {items.map((item) => (
        <ToastRow
          key={item.id}
          item={item}
          onDismiss={onDismiss}
          dismissLabel={messages.dismiss}
        />
      ))}
    </div>
  );
}

function ToastRow({
  item,
  onDismiss,
  dismissLabel,
}: {
  item: ToastItem;
  onDismiss: (id: number) => void;
  dismissLabel: string;
}) {
  const [paused, setPaused] = React.useState(false);
  const duration = item.duration ?? 4000;

  React.useEffect(() => {
    if (paused || duration <= 0) return;
    const timer = window.setTimeout(() => onDismiss(item.id), duration);
    return () => window.clearTimeout(timer);
  }, [paused, duration, item.id, onDismiss]);

  const isDanger = item.variant === "danger";

  return (
    <div
      role={isDanger ? "alert" : undefined}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
      className="k-panel pointer-events-auto flex items-start gap-3 rounded-md border-l-4 p-4 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-reduce:animate-none"
    >
      <span className={cn("mt-1 h-2 w-2 shrink-0 rounded-full", variantBar[item.variant ?? "default"])} />
      <div className="flex-1">
        <p className="font-display text-sm font-bold text-content">{item.title}</p>
        {item.description ? (
          <p className="mt-0.5 text-sm text-content-muted">{item.description}</p>
        ) : null}
      </div>
      <button
        type="button"
        aria-label={dismissLabel}
        onClick={() => onDismiss(item.id)}
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-sm text-content-muted transition hover:text-content focus-visible:outline-none focus-visible:shadow-pop-sm"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
