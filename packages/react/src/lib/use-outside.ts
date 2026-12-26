import * as React from "react";

export interface UseOutsideCloseOptions {
  /**
   * Close when the Escape key is pressed anywhere in the document.
   * Defaults to `true`. Set to `false` when the popover handles Escape itself
   * (e.g. to stop propagation inside a modal and restore focus).
   */
  escape?: boolean;
}

/**
 * Close a popover on outside pointer press or Escape.
 *
 * The `onClose` callback is stored in a ref so inline callbacks do not cause
 * the document listeners to resubscribe on every render.
 *
 * @param open - popover open state
 * @param onClose - callback to close the popover
 * @param options - optional behavior overrides
 * @returns a ref to attach to the popover root element
 */
export function useOutsideClose<T extends HTMLElement = HTMLDivElement>(
  open: boolean,
  onClose: () => void,
  options: UseOutsideCloseOptions = {},
) {
  const ref = React.useRef<T>(null);
  const onCloseRef = React.useRef(onClose);
  const escape = options.escape ?? true;

  React.useEffect(() => {
    onCloseRef.current = onClose;
  });

  React.useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onCloseRef.current();
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) onCloseRef.current();
    };

    document.addEventListener("pointerdown", onPointerDown);
    if (escape) document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      if (escape) document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, escape]);

  return ref;
}
