/**
 * Renderer-related types
 */
import { EmailComponent, ColumnsComponent } from "../../core";

export interface ComponentRendererProps {
  component: EmailComponent;
  isPreviewMode?: boolean;
}

export interface ColumnsRendererProps {
  component: ColumnsComponent;
  isPreviewMode?: boolean;
}
