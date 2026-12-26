/**
 * Convert an arbitrary string into a safe HTML/ARIA id fragment.
 *
 * Non-alphanumeric characters are encoded as `-<base36 code point>-` so values
 * containing spaces or slashes (e.g. tab labels like `"a/b"`) still produce
 * valid, collision-resistant ids for `aria-controls` / `aria-labelledby`.
 */
export function toSafeId(value: string): string {
  return Array.from(value)
    .map((ch) =>
      /[a-zA-Z0-9]/.test(ch) ? ch : `-${(ch.codePointAt(0) ?? 0).toString(36)}-`,
    )
    .join("");
}
