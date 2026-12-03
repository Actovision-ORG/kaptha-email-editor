import React from "react";

interface ColorFieldProps {
  label: string;
  /** Current stored value. Falsy (undefined/"") means "no override set". */
  value?: string;
  /** Swatch shown in the color input when no value is set yet (display only). */
  swatch?: string;
  onChange: (value: string) => void;
}

/**
 * Labeled color picker with a "Clear" action for optional background-color
 * (and similar) fields. Clearing sets the value to "" — callers should treat
 * that as "unset" so downstream rendering/export falls back to the
 * component's own default rather than a hardcoded white/transparent.
 */
export const ColorField: React.FC<ColorFieldProps> = ({
  label,
  value,
  swatch = "#ffffff",
  onChange,
}) => (
  <div className="eb-field">
    <label className="eb-label">{label}</label>
    <div className="eb-color-row">
      <input
        type="color"
        className="eb-input eb-input--color"
        value={value || swatch}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          type="button"
          className="eb-btn-remove"
          onClick={() => onChange("")}
        >
          Clear
        </button>
      )}
    </div>
  </div>
);
