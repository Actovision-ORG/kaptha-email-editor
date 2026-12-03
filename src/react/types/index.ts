/**
 * Kaptha Email Editor – Type definitions
 *
 * All interfaces and type aliases for the React email builder package.
 */

// Context types
export type {
  CustomBlock,
  EmailEditorContextType,
  EmailEditorProviderProps,
} from "./context";

// Editor types
export type {
  EmailEditorHandle,
  EmailEditorProps,
  ViewportOption,
  ViewportOptionsMap,
} from "./editor";

// Canvas types
export type {
  CanvasDropZoneProps,
  ColumnDropZoneProps,
  DraggableComponentProps,
  DropMessage,
  DropFeedbackContextType,
} from "./canvas";

// Toolbar types
export type {
  SectionTemplate,
  ToolbarButtonProps,
  SectionButtonProps,
  CustomBlockButtonProps,
  ComponentToolbarWrapperProps,
} from "./toolbar";

// Renderer types
export type { ComponentRendererProps, ColumnsRendererProps } from "./renderer";

// Modal & panel types
export type {
  ExportModalProps,
  ImageUploadModalProps,
  DesignSystemPanelProps,
  TemplateSelectorProps,
} from "./modals";
