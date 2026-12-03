/**
 * Variable system — reusable, editor-wide personalization tokens.
 *
 * - `useVariables()` reads the shared variables from context (single source).
 * - `VariablePicker` is a presentation-only chooser that emits a selected
 *   variable string, reusable by any text-based field.
 */
export { useVariables } from "./useVariables";
export { VariablePicker } from "./VariablePicker";
export type { VariablePickerProps } from "./VariablePicker";
