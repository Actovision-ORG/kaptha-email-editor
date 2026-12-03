import React from "react";
import {
  Bold,
  Italic,
  Underline,
  Link as LinkIcon,
  Unlink,
  Braces,
} from "lucide-react";
import {
  sanitizeRichText,
  formatEmailBuilderVariable,
  type EmailBuilderVariable,
} from "../../core";
import { VariablePicker } from "../variables";

interface RichTextEditorProps {
  /** Current HTML value stored in the component model. */
  value: string;
  /** Called with the (sanitized where appropriate) HTML on every edit. */
  onChange: (html: string) => void;
}

/**
 * Lightweight rich-text editor for the Text element.
 *
 * Uses a native `contentEditable` surface plus `document.execCommand` for the
 * limited formatting set (bold, italic, underline, create/edit/remove link).
 * No third-party editor library is used. The generated HTML is stored
 * directly in the element model (`props.text`) and sanitized to the
 * email-safe tag set.
 *
 * The surface is intentionally uncontrolled: we set `innerHTML` imperatively so
 * React never re-writes the DOM mid-edit (which would collapse the caret).
 */
export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
}) => {
  const editorRef = React.useRef<HTMLDivElement>(null);
  const linkInputRef = React.useRef<HTMLInputElement>(null);

  // Selection preserved across the moment focus shifts to the URL input, so
  // Confirm applies the link to the text the user actually had selected.
  const savedRangeRef = React.useRef<Range | null>(null);
  // Set when the link editor is editing an existing <a> (vs. creating a new
  // one on the saved selection).
  const editingAnchorRef = React.useRef<HTMLAnchorElement | null>(null);
  // The anchor the user explicitly cancelled out of, so re-entering the same
  // link (caret still inside it) doesn't immediately reopen the editor.
  const dismissedAnchorRef = React.useRef<HTMLAnchorElement | null>(null);

  const [linkPanelOpen, setLinkPanelOpen] = React.useState(false);
  const [linkUrlDraft, setLinkUrlDraft] = React.useState("");

  // Variable picker: separate saved range so it never interferes with the
  // link flow's range.
  const [varPanelOpen, setVarPanelOpen] = React.useState(false);
  const varSavedRangeRef = React.useRef<Range | null>(null);

  // Sync external value into the editor without clobbering the caret while the
  // user is typing (only write when the editor is not focused and differs).
  React.useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const isFocused = document.activeElement === el;
    if (!isFocused && el.innerHTML !== (value || "")) {
      el.innerHTML = value || "";
    }
  }, [value]);

  React.useEffect(() => {
    if (linkPanelOpen) {
      linkInputRef.current?.focus();
      linkInputRef.current?.select();
    }
  }, [linkPanelOpen]);

  const emitChange = () => {
    const el = editorRef.current;
    if (el) onChange(el.innerHTML);
  };

  // Ensure every anchor is email-safe: open in a new tab without leaking the
  // opener reference.
  const applyLinkAttributes = () => {
    const el = editorRef.current;
    if (!el) return;
    el.querySelectorAll("a").forEach((a) => {
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener noreferrer");
    });
  };

  const findAnchorAncestor = (node: Node | null): HTMLAnchorElement | null => {
    const el = editorRef.current;
    let n: Node | null = node;
    while (n && n !== el) {
      if (
        n.nodeType === Node.ELEMENT_NODE &&
        (n as HTMLElement).tagName === "A"
      ) {
        return n as HTMLAnchorElement;
      }
      n = n.parentNode;
    }
    return null;
  };

  // execCommand is deprecated but remains supported across all major browsers
  // and is the lightest way to implement inline formatting without a library.
  const runCommand = (command: string, arg?: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, arg);
    emitChange();
  };

  const handleFormat =
    (command: string) => (e: React.MouseEvent<HTMLButtonElement>) => {
      // Prevent the button from stealing focus so the current selection in the
      // editable region is preserved when the command runs.
      e.preventDefault();
      runCommand(command);
    };

  const handleUnlink = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    runCommand("unlink");
    // The anchor being edited (if any) no longer exists; drop the stale ref.
    if (linkPanelOpen) closeLinkPanel();
  };

  // --- Variable insertion ---

  const handleVariableButtonMouseDown = (
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    // Preserve selection: don't let the button steal focus.
    e.preventDefault();
    if (varPanelOpen) {
      setVarPanelOpen(false);
      varSavedRangeRef.current = null;
      return;
    }
    const el = editorRef.current;
    if (!el) return;
    if (document.activeElement !== el) el.focus();
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      varSavedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
    // Keep the two panels mutually exclusive.
    setLinkPanelOpen(false);
    setVarPanelOpen(true);
  };

  const insertVariable = (variable: EmailBuilderVariable) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    // Restore the caret/selection captured when the picker opened, so the
    // variable lands where the user was (replacing any selected text).
    const sel = window.getSelection();
    if (sel && varSavedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(varSavedRangeRef.current);
    }
    // Insert the placeholder as PLAIN TEXT — no wrapping element. The builder
    // owns the delimiter format via formatEmailBuilderVariable. Surrounding
    // rich formatting (e.g. an enclosing <strong>) is preserved by the browser.
    runCommand("insertText", formatEmailBuilderVariable(variable.value));
    setVarPanelOpen(false);
    varSavedRangeRef.current = null;
  };

  // --- Enter key: insert a <br> line break instead of the browser's default
  // new block element (<div>/<p>), which our sanitizer strips, silently
  // collapsing every line onto one. ---
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      // document.execCommand("insertLineBreak");
      // emitChange();
      runCommand("insertHTML", "<br>");
    }
  };

  // --- Inline link editor (replaces window.prompt) ---

  const openLinkPanel = (
    prefillUrl: string,
    anchorEl: HTMLAnchorElement | null,
  ) => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
    editingAnchorRef.current = anchorEl;
    setLinkUrlDraft(prefillUrl);
    setLinkPanelOpen(true);
  };

  const closeLinkPanel = () => {
    setLinkPanelOpen(false);
    editingAnchorRef.current = null;
    savedRangeRef.current = null;
  };

  const handleLinkButtonMouseDown = (
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    // Preserve selection: don't let the button steal focus.
    e.preventDefault();
    const el = editorRef.current;
    if (!el) return;
    if (document.activeElement !== el) el.focus();
    const sel = window.getSelection();
    const anchor = sel ? findAnchorAncestor(sel.anchorNode) : null;
    openLinkPanel(anchor?.getAttribute("href") || "", anchor);
  };

  // Auto-detect: if the caret/selection moves into an existing link, open the
  // editor pre-filled with its URL so users can edit it without recreating it.
  const checkSelectionForLink = () => {
    const el = editorRef.current;
    if (!el || document.activeElement !== el) return;
    if (varPanelOpen) return; // don't hijack focus while picking a variable
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const anchor = findAnchorAncestor(sel.anchorNode);

    if (anchor) {
      if (anchor === dismissedAnchorRef.current) return; // user just cancelled this one
      if (editingAnchorRef.current !== anchor || !linkPanelOpen) {
        openLinkPanel(anchor.getAttribute("href") || "", anchor);
      }
    } else {
      dismissedAnchorRef.current = null; // caret left the link; re-arm auto-detect
      if (linkPanelOpen && editingAnchorRef.current) {
        closeLinkPanel();
      }
    }
  };

  const confirmLink = () => {
    const url = linkUrlDraft.trim();
    if (!url) {
      closeLinkPanel();
      return;
    }
    const el = editorRef.current;
    if (!el) return;

    if (editingAnchorRef.current) {
      // Update the existing link in place.
      editingAnchorRef.current.setAttribute("href", url);
      editingAnchorRef.current.setAttribute("target", "_blank");
      editingAnchorRef.current.setAttribute("rel", "noopener noreferrer");
    } else {
      // Restore the originally selected text, then create the link there.
      el.focus();
      const sel = window.getSelection();
      if (sel && savedRangeRef.current) {
        sel.removeAllRanges();
        sel.addRange(savedRangeRef.current);
      }
      runCommand("createLink", url);
      applyLinkAttributes();
    }
    emitChange();
    closeLinkPanel();
  };

  const cancelLink = () => {
    if (editingAnchorRef.current) {
      dismissedAnchorRef.current = editingAnchorRef.current;
    }
    // Restore focus/selection without modifying any content.
    const el = editorRef.current;
    if (el && savedRangeRef.current) {
      el.focus();
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(savedRangeRef.current);
      }
    }
    closeLinkPanel();
  };

  const handleLinkInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      confirmLink();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancelLink();
    }
  };

  const escapeText = (text: string) =>
    text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const html = e.clipboardData.getData("text/html");
    const text = e.clipboardData.getData("text/plain");
    // Sanitize pasted HTML to the allowed tag set; fall back to escaped plain
    // text with line breaks preserved.
    const clean = html
      ? sanitizeRichText(html)
      : escapeText(text).replace(/\r?\n/g, "<br>");
    runCommand("insertHTML", clean);
    emitChange();
  };

  // On blur, normalize the stored HTML to the sanitized, email-safe form.
  const handleBlur = () => {
    const el = editorRef.current;
    if (!el) return;
    const clean = sanitizeRichText(el.innerHTML);
    if (clean !== el.innerHTML) el.innerHTML = clean;
    onChange(clean);
  };

  return (
    <div className="eb-rte">
      <div className="eb-rte__toolbar">
        <button
          type="button"
          className="eb-rte__btn"
          title="Bold"
          aria-label="Bold"
          onMouseDown={handleFormat("bold")}
        >
          <Bold size={14} />
        </button>
        <button
          type="button"
          className="eb-rte__btn"
          title="Italic"
          aria-label="Italic"
          onMouseDown={handleFormat("italic")}
        >
          <Italic size={14} />
        </button>
        <button
          type="button"
          className="eb-rte__btn"
          title="Underline"
          aria-label="Underline"
          onMouseDown={handleFormat("underline")}
        >
          <Underline size={14} />
        </button>
        <span className="eb-rte__sep" />
        <button
          type="button"
          className="eb-rte__btn"
          title="Insert / edit link"
          aria-label="Insert or edit link"
          onMouseDown={handleLinkButtonMouseDown}
        >
          <LinkIcon size={14} />
        </button>
        <button
          type="button"
          className="eb-rte__btn"
          title="Remove link"
          aria-label="Remove link"
          onMouseDown={handleUnlink}
        >
          <Unlink size={14} />
        </button>
        <span className="eb-rte__sep" />
        <button
          type="button"
          className={`eb-rte__btn${varPanelOpen ? " eb-rte__btn--on" : ""}`}
          title="Insert variable"
          aria-label="Insert variable"
          onMouseDown={handleVariableButtonMouseDown}
        >
          <Braces size={14} />
        </button>
      </div>
      <div
        ref={editorRef}
        className="eb-rte__content eb-input"
        contentEditable
        role="textbox"
        aria-multiline="true"
        data-placeholder="Enter your text here"
        onInput={emitChange}
        onBlur={handleBlur}
        onPaste={handlePaste}
        onKeyDown={handleKeyDown}
        onMouseUp={checkSelectionForLink}
        onKeyUp={checkSelectionForLink}
        suppressContentEditableWarning
      />
      {linkPanelOpen && (
        <div className="eb-rte__linkbar">
          <input
            ref={linkInputRef}
            type="text"
            className="eb-input eb-rte__linkbar-input"
            value={linkUrlDraft}
            placeholder="https://example.com"
            onChange={(e) => setLinkUrlDraft(e.target.value)}
            // onKeyDown={handleLinkInputKeyDown}
          />
          <button
            type="button"
            className="eb-rte__btn eb-rte__btn--confirm"
            title="Confirm link"
            aria-label="Confirm link"
            onClick={confirmLink}
          >
            ✓
          </button>
          <button
            type="button"
            className="eb-rte__btn eb-rte__btn--cancel"
            title="Cancel"
            aria-label="Cancel"
            onClick={cancelLink}
          >
            ✕
          </button>
        </div>
      )}
      {varPanelOpen && (
        <VariablePicker
          onSelect={insertVariable}
          onClose={() => {
            setVarPanelOpen(false);
            varSavedRangeRef.current = null;
          }}
        />
      )}
    </div>
  );
};
