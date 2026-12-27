"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useSekarLocale } from "../../localization";

export interface RichTextEditorProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Content HTML (controlled mode). */
  value?: string;
  /** Initial HTML when uncontrolled. */
  defaultValue?: string;
  /** Callback fired when content changes (receives HTML). */
  onChange?: (html: string) => void;
  /** Placeholder text when content is empty. */
  placeholder?: string;
  /** Disable the editor & toolbar. */
  disabled?: boolean;
  /** Read-only mode (toolbar hidden). */
  readOnly?: boolean;
  /** Minimum content area height (px or CSS length). Default 180. */
  minHeight?: number | string;
  /**
   * Sanitize externally supplied HTML (`value` / `defaultValue`) and dropped
   * content before it enters the editor. Defaults to `true`. Set to `false`
   * only when you fully trust the HTML source.
   */
  sanitize?: boolean;
}

type ToolbarAction =
  | "bold"
  | "italic"
  | "underline"
  | "strikeThrough"
  | "formatH2"
  | "formatH3"
  | "unorderedList"
  | "orderedList"
  | "blockquote"
  | "pre"
  | "link"
  | "undo"
  | "redo"
  | "clear";

interface ToolbarButton {
  action: ToolbarAction;
  /** Glyph displayed on the button. */
  glyph: string;
  /** Message key for the accessible name. */
  labelKey:
    | "bold"
    | "italic"
    | "underline"
    | "strikethrough"
    | "heading2"
    | "heading3"
    | "bulletList"
    | "numberedList"
    | "quote"
    | "codeBlock"
    | "insertLink"
    | "clearFormatting"
    | "undo"
    | "redo";
  /** Extra classes for the glyph (e.g. bold/italic). */
  glyphClassName?: string;
}

const TOOLBAR: ToolbarButton[][] = [
  [
    { action: "bold", glyph: "B", labelKey: "bold", glyphClassName: "font-bold" },
    { action: "italic", glyph: "I", labelKey: "italic", glyphClassName: "italic" },
    { action: "underline", glyph: "U", labelKey: "underline", glyphClassName: "underline" },
    {
      action: "strikeThrough",
      glyph: "S",
      labelKey: "strikethrough",
      glyphClassName: "line-through",
    },
  ],
  [
    { action: "formatH2", glyph: "H2", labelKey: "heading2" },
    { action: "formatH3", glyph: "H3", labelKey: "heading3" },
  ],
  [
    { action: "unorderedList", glyph: "•≡", labelKey: "bulletList" },
    { action: "orderedList", glyph: "1≡", labelKey: "numberedList" },
    { action: "blockquote", glyph: "❝", labelKey: "quote" },
    { action: "pre", glyph: "</>", labelKey: "codeBlock" },
  ],
  [
    { action: "link", glyph: "🔗", labelKey: "insertLink" },
    { action: "clear", glyph: "⌫", labelKey: "clearFormatting" },
    { action: "undo", glyph: "↶", labelKey: "undo" },
    { action: "redo", glyph: "↷", labelKey: "redo" },
  ],
];

const ALLOWED_TAG_ATTRS: Record<string, ReadonlySet<string>> = {
  P: new Set(),
  BR: new Set(),
  STRONG: new Set(),
  B: new Set(),
  EM: new Set(),
  I: new Set(),
  U: new Set(),
  S: new Set(),
  STRIKE: new Set(),
  DEL: new Set(),
  H1: new Set(),
  H2: new Set(),
  H3: new Set(),
  H4: new Set(),
  H5: new Set(),
  H6: new Set(),
  UL: new Set(),
  OL: new Set(),
  LI: new Set(),
  BLOCKQUOTE: new Set(),
  PRE: new Set(),
  CODE: new Set(),
  HR: new Set(),
  A: new Set(["href", "title", "target", "rel"]),
  IMG: new Set(["src", "alt", "title"]),
  TABLE: new Set(),
  THEAD: new Set(),
  TBODY: new Set(),
  TR: new Set(),
  TH: new Set(["colspan", "rowspan"]),
  TD: new Set(["colspan", "rowspan"]),
};

const DANGEROUS_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "IFRAME",
  "OBJECT",
  "EMBED",
  "LINK",
  "META",
  "FORM",
  "INPUT",
  "BUTTON",
  "TEXTAREA",
  "SELECT",
  "SVG",
  "MATH",
  "BASE",
]);

const SAFE_HREF_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);
const SAFE_SRC_PROTOCOLS = new Set(["http:", "https:"]);

/** Maximum element nesting and node count accepted by the sanitizer. */
const MAX_SANITIZE_DEPTH = 100;
const MAX_SANITIZE_NODES = 5000;

/**
 * Normalize and validate a URL against an allowlist of protocols.
 *
 * ASCII control characters and whitespace are stripped everywhere first
 * (browsers ignore them when resolving URLs, which is how `java\tscript:`
 * bypasses naive checks). Relative URLs are allowed; any other scheme must be
 * in the allowlist for the given attribute kind.
 *
 * @param raw Raw attribute value.
 * @param kind Whether the URL is used as `href` or `src`.
 * @returns The normalized URL, or `null` when it must be rejected.
 */
function sanitizeUrl(raw: string, kind: "href" | "src"): string | null {
  // Strip ASCII control characters (0x00-0x1F, 0x7F) and surrounding whitespace.
  const cleaned = raw.replace(/[\u0000-\u001f\u007f]+/g, "").trim();
  if (!cleaned) return null;

  const schemeMatch = cleaned.match(/^([a-z][a-z0-9+.-]*):/i);
  if (!schemeMatch) return cleaned; // relative URL (path, fragment, query, ./x, //host)

  const scheme = `${schemeMatch[1]!.toLowerCase()}:`;
  const allowed = kind === "href" ? SAFE_HREF_PROTOCOLS : SAFE_SRC_PROTOCOLS;
  return allowed.has(scheme) ? cleaned : null;
}

/** Escape text for safe inclusion in an HTML string. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Lift all children of `el` into its parent, then remove `el`. */
function unwrapElement(el: Element): void {
  const parent = el.parentNode;
  if (!parent) {
    el.remove();
    return;
  }
  while (el.firstChild) parent.insertBefore(el.firstChild, el);
  el.remove();
}

/**
 * Sanitize HTML so it is safe to render inside the editor.
 *
 * Removes dangerous elements (script/style/iframe/object/embed/form controls),
 * unknown tags (their text content is kept), attributes that are not allowed
 * for the specific tag, and unsafe URL schemes (`javascript:`, `data:`,
 * `vbscript:`, …). Fails closed: when `DOMParser` is unavailable the function
 * returns an empty string instead of raw HTML.
 *
 * This is only a baseline layer; consumers must still sanitize on the server.
 *
 * @param html Raw HTML.
 * @returns Clean HTML that is safe to insert into the editor.
 */
export function sanitizeRichText(html: string): string {
  if (typeof DOMParser === "undefined") return "";
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const root = doc.body.firstElementChild;
  if (!root) return "";

  const budget = { count: 0 };

  const cleanTree = (parent: Node, depth: number): void => {
    if (depth > MAX_SANITIZE_DEPTH) {
      while (parent.firstChild) parent.removeChild(parent.firstChild);
      return;
    }
    for (const child of Array.from(parent.childNodes)) {
      if (child.nodeType === 8) {
        // Comment node.
        child.parentNode?.removeChild(child);
        continue;
      }
      if (child.nodeType !== 1) continue;
      const el = child as Element;
      budget.count += 1;
      if (budget.count > MAX_SANITIZE_NODES) {
        el.remove();
        continue;
      }
      if (DANGEROUS_TAGS.has(el.tagName)) {
        el.remove();
        continue;
      }
      cleanTree(el, depth + 1);

      const allowedAttrs = ALLOWED_TAG_ATTRS[el.tagName];
      if (!allowedAttrs) {
        unwrapElement(el);
        continue;
      }

      for (const attr of Array.from(el.attributes)) {
        const name = attr.name.toLowerCase();
        if (!allowedAttrs.has(name)) {
          el.removeAttribute(attr.name);
          continue;
        }
        if (name === "href") {
          const safe = sanitizeUrl(attr.value, "href");
          if (safe) el.setAttribute("href", safe);
          else el.removeAttribute("href");
        } else if (name === "src") {
          const safe = sanitizeUrl(attr.value, "src");
          if (safe) el.setAttribute("src", safe);
          else el.removeAttribute("src");
        } else if (name === "target") {
          if (attr.value.toLowerCase() !== "_blank") el.removeAttribute("target");
        }
      }

      if (el.tagName === "A") {
        el.setAttribute("rel", "noopener noreferrer");
      }
    }
  };

  cleanTree(root, 0);
  return root.innerHTML;
}

/** Run a formatting command on the document safely (when available). */
function exec(command: string, value?: string): boolean {
  try {
    if (typeof document === "undefined" || typeof document.execCommand !== "function") {
      return false;
    }
    return document.execCommand(command, false, value);
  } catch {
    return false;
  }
}

/** Check whether a formatting command is active. */
function queryState(command: string): boolean {
  try {
    return typeof document !== "undefined" && !!document.queryCommandState?.(command);
  } catch {
    return false;
  }
}

/** Get the active block name (`h2`, `h3`, `blockquote`, `pre`). */
function queryBlock(): string {
  try {
    return (document.queryCommandValue?.("formatBlock") ?? "").toLowerCase().replace(/[<>]/g, "");
  } catch {
    return "";
  }
}

/**
 * Lightweight rich text editor with no external dependencies.
 *
 * The toolbar provides basic formatting (bold/italic/underline/strike, H2/H3
 * headings, lists, quote, code block, link, clear formatting, undo/redo).
 * Content is an HTML string that can be rendered outside the editor using the
 * `.k-prose` / `.k-editor-content` classes.
 *
 * Security note: externally supplied and dropped HTML is sanitized with
 * {@link sanitizeRichText} by default (`sanitize` prop). Stored HTML should
 * still be sanitized on the server before rendering content from other users.
 */
const RichTextEditorImpl = /* @__PURE__ */ React.forwardRef<HTMLDivElement, RichTextEditorProps>(
  (
    {
      value: controlled,
      defaultValue = "",
      onChange,
      placeholder,
      disabled = false,
      readOnly = false,
      minHeight = 180,
      sanitize = true,
      className,
      id,
      "aria-label": ariaLabel,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      "aria-required": ariaRequired,
      "aria-labelledby": ariaLabelledBy,
      ...props
    },
    ref,
  ) => {
    const { messages } = useSekarLocale();
    const rte = messages.richTextEditor;
    const resolvedAriaLabel = ariaLabel ?? rte.label;
    const editorRef = React.useRef<HTMLDivElement | null>(null);
    const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
    const html = controlled ?? uncontrolled;
    const [active, setActive] = React.useState<Record<string, boolean>>({});
    const [block, setBlock] = React.useState("");
    const [linkOpen, setLinkOpen] = React.useState(false);
    const [linkUrl, setLinkUrl] = React.useState("https://");
    const [linkError, setLinkError] = React.useState<string | null>(null);
    const savedRangeRef = React.useRef<Range | null>(null);
    const linkInputRef = React.useRef<HTMLInputElement | null>(null);
    const editable = !disabled && !readOnly;

    const setEditorRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        editorRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    // Sync external HTML into the DOM only when different (prevents caret jumps).
    // Externally supplied content is sanitized unless the consumer opts out.
    React.useEffect(() => {
      const el = editorRef.current;
      if (!el) return;
      if (el.innerHTML === html) return;
      const next = sanitize ? sanitizeRichText(html) : html;
      if (el.innerHTML !== next) el.innerHTML = next;
    }, [html, sanitize]);

    const syncFromEditor = React.useCallback(() => {
      const el = editorRef.current;
      if (!el) return;
      const next = el.innerHTML;
      if (controlled === undefined) setUncontrolled(next);
      onChange?.(next);
    }, [controlled, onChange]);

    const refreshState = React.useCallback(() => {
      if (typeof document === "undefined") return;
      const el = editorRef.current;
      if (!el) return;
      const selection = document.getSelection();
      const anchor = selection?.anchorNode;
      const inside = !!anchor && (anchor === el || el.contains(anchor));
      if (!inside) return;
      setActive({
        bold: queryState("bold"),
        italic: queryState("italic"),
        underline: queryState("underline"),
        strikeThrough: queryState("strikeThrough"),
        unorderedList: queryState("insertUnorderedList"),
        orderedList: queryState("insertOrderedList"),
      });
      setBlock(queryBlock());
    }, []);

    React.useEffect(() => {
      if (!editable || typeof document === "undefined") return;
      document.addEventListener("selectionchange", refreshState);
      return () => document.removeEventListener("selectionchange", refreshState);
    }, [editable, refreshState]);

    const focusEditor = () => {
      editorRef.current?.focus();
    };

    const runAction = (action: ToolbarAction) => {
      if (!editable) return;
      focusEditor();
      switch (action) {
        case "bold":
        case "italic":
        case "underline":
        case "strikeThrough":
        case "unorderedList":
        case "orderedList":
        case "undo":
        case "redo":
          exec(action);
          break;
        case "formatH2":
          exec("formatBlock", block === "h2" ? "<p>" : "<h2>");
          break;
        case "formatH3":
          exec("formatBlock", block === "h3" ? "<p>" : "<h3>");
          break;
        case "blockquote":
          exec("formatBlock", block === "blockquote" ? "<p>" : "<blockquote>");
          break;
        case "pre":
          exec("formatBlock", block === "pre" ? "<p>" : "<pre>");
          break;
        case "link": {
          if (typeof document !== "undefined") {
            const selection = document.getSelection();
            if (selection && selection.rangeCount > 0) {
              savedRangeRef.current = selection.getRangeAt(0).cloneRange();
            }
          }
          setLinkUrl("https://");
          setLinkError(null);
          setLinkOpen(true);
          break;
        }
        case "clear":
          exec("removeFormat");
          exec("unlink");
          exec("formatBlock", "<p>");
          break;
      }
      refreshState();
      syncFromEditor();
    };

    const handleInput = () => {
      syncFromEditor();
      refreshState();
    };

    const insertSanitizedFragment = (htmlData: string, textData: string) => {
      if (htmlData) {
        exec("insertHTML", sanitizeRichText(htmlData));
      } else if (textData) {
        exec("insertText", textData);
      }
      refreshState();
      syncFromEditor();
    };

    // Focus the inline link URL field when it opens.
    React.useEffect(() => {
      if (!linkOpen) return;
      linkInputRef.current?.focus();
      linkInputRef.current?.select();
    }, [linkOpen]);

    const closeLinkPanel = () => {
      setLinkOpen(false);
      setLinkError(null);
      focusEditor();
    };

    const applyLink = () => {
      const href = sanitizeUrl(linkUrl, "href");
      if (!href) {
        setLinkError(rte.invalidUrl);
        return;
      }
      if (typeof document !== "undefined") {
        const selection = document.getSelection();
        const saved = savedRangeRef.current;
        focusEditor();
        if (selection && saved && editorRef.current?.contains(saved.commonAncestorContainer)) {
          selection.removeAllRanges();
          selection.addRange(saved);
        }
        if (saved && !saved.collapsed) {
          exec("createLink", href);
        } else {
          // Build the anchor as escaped text; never interpolate raw input.
          exec(
            "insertHTML",
            `<a href="${escapeHtml(href)}" rel="noopener noreferrer">${escapeHtml(
              linkUrl.trim(),
            )}</a>`,
          );
        }
      }
      setLinkOpen(false);
      setLinkError(null);
      savedRangeRef.current = null;
      refreshState();
      syncFromEditor();
    };

    const handlePaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
      if (!editable) return;
      event.preventDefault();
      insertSanitizedFragment(
        event.clipboardData.getData("text/html"),
        event.clipboardData.getData("text/plain"),
      );
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
      if (!editable) return;
      event.preventDefault();
      insertSanitizedFragment(
        event.dataTransfer.getData("text/html"),
        event.dataTransfer.getData("text/plain"),
      );
    };

    const handleToolbarKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      const buttons = Array.from(
        event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not([disabled])"),
      );
      if (buttons.length === 0) return;
      const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
      let next = current;
      if (event.key === "ArrowLeft") next = (current - 1 + buttons.length) % buttons.length;
      if (event.key === "ArrowRight") next = (current + 1) % buttons.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = buttons.length - 1;
      event.preventDefault();
      buttons[next]?.focus();
    };

    const isEmpty = html.replace(/<br\s*\/?>/gi, "").replace(/<[^>]*>/g, "").trim() === "";
    const editorStyle: React.CSSProperties = {
      minHeight: typeof minHeight === "number" ? `${minHeight}px` : minHeight,
    };

    return (
      <div
        data-slot="rich-text-editor"
        className={cn(
          "k-panel-alt overflow-hidden rounded-md border-2 border-border transition-[box-shadow,border-color] duration-150 focus-within:border-accent-strong focus-within:shadow-pop-lg",
          disabled && "pointer-events-none opacity-50",
          className,
        )}
        {...props}
      >
        {!readOnly ? (
          <div
            role="toolbar"
            aria-label={rte.toolbar}
            onKeyDown={handleToolbarKeyDown}
            className="flex flex-wrap items-center gap-1 border-b-2 border-border bg-surface p-1.5"
          >
            {TOOLBAR.map((group, groupIndex) => (
              <React.Fragment key={groupIndex}>
                {groupIndex > 0 ? (
                  <span aria-hidden className="mx-0.5 h-6 w-px bg-border" />
                ) : null}
                {group.map((button, index) => {
                  const label = rte[button.labelKey];
                  const pressed =
                    active[button.action] === true ||
                    (button.action === "formatH2" && block === "h2") ||
                    (button.action === "formatH3" && block === "h3") ||
                    (button.action === "blockquote" && block === "blockquote") ||
                    (button.action === "pre" && block === "pre");
                  return (
                    <button
                      key={button.action}
                      type="button"
                      title={label}
                      aria-label={label}
                      aria-pressed={pressed}
                      disabled={disabled}
                      tabIndex={groupIndex === 0 && index === 0 ? 0 : -1}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => runAction(button.action)}
                      className={cn(
                        "inline-flex h-8 min-w-8 items-center justify-center rounded-md border-2 px-1.5 font-display text-xs font-semibold leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                        pressed
                          ? "border-border-strong bg-accent text-[color:var(--k-color-accent-text)] shadow-pop-sm"
                          : "border-transparent text-content-muted hover:border-border-strong hover:bg-surface-alt hover:text-content",
                      )}
                    >
                      <span className={button.glyphClassName}>{button.glyph}</span>
                    </button>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        ) : null}

        {linkOpen && !readOnly ? (
          <div
            data-slot="rich-text-link-panel"
            className="flex flex-wrap items-center gap-2 border-b-2 border-border bg-surface p-1.5"
          >
            <label htmlFor={`${id ?? "rte"}-link-url`} className="sr-only">
              {rte.linkUrl}
            </label>
            <input
              ref={linkInputRef}
              id={`${id ?? "rte"}-link-url`}
              type="url"
              value={linkUrl}
              onChange={(event) => {
                setLinkUrl(event.target.value);
                if (linkError) setLinkError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  applyLink();
                } else if (event.key === "Escape") {
                  event.preventDefault();
                  event.stopPropagation();
                  closeLinkPanel();
                }
              }}
              aria-invalid={linkError ? true : undefined}
              aria-describedby={linkError ? `${id ?? "rte"}-link-error` : undefined}
              className="k-panel-alt h-8 min-w-48 flex-1 rounded-md px-2 font-display text-xs text-content outline-none focus-visible:border-accent-strong"
            />
            <button
              type="button"
              onClick={applyLink}
              className="inline-flex h-8 items-center justify-center rounded-md border-2 border-border-strong bg-accent px-2.5 font-display text-xs font-semibold text-[color:var(--k-color-accent-text)] shadow-pop-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            >
              {rte.apply}
            </button>
            <button
              type="button"
              onClick={closeLinkPanel}
              className="inline-flex h-8 items-center justify-center rounded-md border-2 border-transparent px-2.5 font-display text-xs font-semibold text-content-muted hover:border-border-strong hover:bg-surface-alt hover:text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
            >
              {rte.cancel}
            </button>
            {linkError ? (
              <span
                id={`${id ?? "rte"}-link-error`}
                role="alert"
                className="w-full text-xs font-semibold text-danger-text"
              >
                {linkError}
              </span>
            ) : null}
          </div>
        ) : null}

        <div className="relative">
          {isEmpty && placeholder && editable ? (
            <span
              aria-hidden
              className="pointer-events-none absolute left-3 top-2 font-display text-sm text-content-muted"
            >
              {placeholder}
            </span>
          ) : null}
          <div
            ref={setEditorRef}
            id={id}
            role="textbox"
            aria-multiline="true"
            aria-label={resolvedAriaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            aria-invalid={ariaInvalid}
            aria-required={ariaRequired}
            aria-readonly={readOnly || undefined}
            aria-disabled={disabled || undefined}
            tabIndex={disabled ? -1 : 0}
            contentEditable={editable}
            suppressContentEditableWarning
            onInput={handleInput}
            onBlur={syncFromEditor}
            onKeyUp={refreshState}
            onMouseUp={refreshState}
            onPaste={handlePaste}
            onDrop={handleDrop}
            onDragOver={(event) => {
              if (editable) event.preventDefault();
            }}
            className="k-editor-content k-editor-input w-full px-3 py-2 text-sm leading-relaxed text-content focus:outline-none"
            style={editorStyle}
          />
        </div>
      </div>
    );
  },
);
export const RichTextEditor = /* @__PURE__ */ Object.assign(RichTextEditorImpl, { displayName: "RichTextEditor" });

