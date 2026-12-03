import React from "react";
import { Search } from "lucide-react";
import type { EmailBuilderVariable } from "../../core";
import { useVariables } from "./useVariables";

export interface VariablePickerProps {
  /**
   * Variables to choose from. When omitted, the picker reads the shared
   * editor-wide list via {@link useVariables}. Pass explicitly to reuse the
   * picker outside the editor context or with a filtered subset.
   */
  variables?: EmailBuilderVariable[];
  /**
   * Emitted with the chosen variable object (`{ label, value }`). This is the
   * picker's only output — it holds no insertion/formatting logic, so it stays
   * reusable across the RichTextEditor, plain inputs (Button label, Image alt,
   * Menu label), etc. Consumers format `value` (e.g. via
   * `formatEmailBuilderVariable`) as needed.
   */
  onSelect: (variable: EmailBuilderVariable) => void;
  /** Optional: called when the picker requests to be dismissed (Esc / blur). */
  onClose?: () => void;
  /** Whether to show the filter box. Auto-hides for short lists. */
  searchable?: boolean;
  className?: string;
}

/**
 * Reusable, presentation-only variable picker.
 *
 * Intentionally decoupled from any specific consumer: it receives variables
 * (from props or the shared source) and returns the selected variable object.
 * It never touches the DOM selection, the RichTextEditor, or the component
 * model, and it never renders raw `{{placeholder}}` strings — only labels.
 */
export const VariablePicker: React.FC<VariablePickerProps> = ({
  variables: variablesProp,
  onSelect,
  onClose,
  searchable,
  className,
}) => {
  const contextVariables = useVariables();
  const variables = variablesProp ?? contextVariables;
  const [query, setQuery] = React.useState("");

  const showSearch = searchable ?? variables.length > 6;

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return variables;
    // Match on both the human label and the raw key.
    return variables.filter(
      (v) =>
        v.label.toLowerCase().includes(q) || v.value.toLowerCase().includes(q),
    );
  }, [variables, query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose?.();
    }
  };

  return (
    <div
      className={`eb-varpicker${className ? ` ${className}` : ""}`}
      onKeyDown={handleKeyDown}
    >
      {variables.length === 0 ? (
        <div className="eb-varpicker__empty">
          <span className="eb-varpicker__empty-title">
            No variables available
          </span>
          <span className="eb-varpicker__empty-sub">
            Pass a <code>variables</code> array to the editor to enable them.
          </span>
        </div>
      ) : (
        <>
          {showSearch && (
            <div className="eb-varpicker__search">
              <Search size={13} className="eb-varpicker__search-icon" />
              <input
                type="text"
                className="eb-varpicker__search-input"
                placeholder="Search variables…"
                value={query}
                autoFocus
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          )}
          <div className="eb-varpicker__list" role="listbox">
            {filtered.length === 0 ? (
              <div className="eb-varpicker__empty-sub eb-varpicker__no-match">
                No matches for “{query}”
              </div>
            ) : (
              filtered.map((variable) => (
                <button
                  key={variable.value}
                  type="button"
                  role="option"
                  className="eb-varpicker__item"
                  title={variable.value}
                  // Preserve the caller's focus/selection: prevent the button
                  // from stealing focus, then emit on mousedown.
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onSelect(variable);
                  }}
                >
                  {variable.label}
                </button>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
};
