/**
 * Editor-related types
 */
import React from "react";
import {
  EmailComponent,
  EmailDesign,
  EmailTemplate,
  EmailBuilderVariable,
} from "../../core";
import type { CustomBlock } from "./context";

export interface EmailEditorHandle {
  loadDesign: (design: { components: EmailComponent[] }) => void;
  saveDesign: () => { components: EmailComponent[] };
  exportHtml: () => Promise<{ html: string; mjml: string }>;
  exportMjml: () => string;
  exportJson: () => { components: EmailComponent[] };
}

export interface EmailEditorProps {
  initialDesign?: EmailDesign;
  customBlocks?: CustomBlock[];
  /** User-defined variables (`{ label, value }`) for insertion. */
  variables?: EmailBuilderVariable[];
  isDarkMode?: boolean;
  exportButton?: boolean;
  saveButton?: boolean;
  /** Show the "Powered by Actovision" credit under the side panel (default true). */
  showPoweredBy?: boolean;
  onSave?: (template: EmailTemplate) => void;
  onChange?: (components: EmailComponent[]) => void;
  height?: string;
  style?: React.CSSProperties;
}

export interface ViewportOption {
  id: string;
  name: string;
  width: string;
  description: string;
}

export interface ViewportOptionsMap {
  desktop: ViewportOption[];
  tablet: ViewportOption[];
  mobile: ViewportOption[];
}
