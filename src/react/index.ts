/**
 * Kaptha Email Editor – React Package
 *
 * Backward-compatible barrel file.  All public symbols that were previously
 * importable from individual root-level files are re-exported here so that
 * consumers can also import from the package root.
 */

// ── Types ────────────────────────────────────────────────────────────────────
export type {
  EmailEditorHandle,
  EmailEditorProps,
  ViewportOption,
  ViewportOptionsMap,
  CustomBlock,
  EmailEditorContextType,
  CanvasDropZoneProps,
  ColumnDropZoneProps,
  DraggableComponentProps,
  DropMessage,
  DropFeedbackContextType,
  SectionTemplate,
  ToolbarButtonProps,
  SectionButtonProps,
  CustomBlockButtonProps,
  ComponentToolbarWrapperProps,
  ComponentRendererProps,
  ColumnsRendererProps,
  ExportModalProps,
  ImageUploadModalProps,
  DesignSystemPanelProps,
  TemplateSelectorProps,
} from "./types";

// ── Editor ──────────────────────────────────────────────────────────────────
export { EmailEditor } from "./editor";

// ── Context ─────────────────────────────────────────────────────────────────
export {
  EmailEditorProvider,
  useEmailEditor,
  generateComponentId,
} from "./context";

// ── Toolbar ─────────────────────────────────────────────────────────────────
export { ComponentToolbar, ItemTypes } from "./toolbar";

// ── Constants ───────────────────────────────────────────────────────────────
export { componentTemplates } from "./constants";

// ── Canvas ──────────────────────────────────────────────────────────────────
export { CanvasDropZone, ColumnDropZone, DraggableComponent } from "./canvas";
export { useDropFeedback, DropFeedbackProvider } from "./canvas";

// ── Renderer ────────────────────────────────────────────────────────────────
export { ComponentRenderer, ColumnsRenderer } from "./renderer";

// ── Property Editor ─────────────────────────────────────────────────────────
export { PropertyEditor } from "./property-editor";

// ── Variables (reusable variable system) ─────────────────────────────────────
export { VariablePicker, useVariables } from "./variables";
export type { VariablePickerProps } from "./variables";
export {
  VARIABLE_START,
  VARIABLE_END,
  formatEmailBuilderVariable,
  replaceEmailBuilderVariable,
} from "../core";
export type { EmailBuilderVariable } from "../core";

// ── Design System ───────────────────────────────────────────────────────────
export { DesignSystemPanel } from "./design-system";

// ── Templates ───────────────────────────────────────────────────────────────
export { TemplateSelector } from "./templates";

// ── Modals ──────────────────────────────────────────────────────────────────
export { ExportModal, ImageUploadModal } from "./modals";
