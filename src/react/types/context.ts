/**
 * Context-related types
 */
import { ReactNode } from "react";
import {
  EmailComponent,
  EmailTemplate,
  EmailDesign,
  MergeTag,
  DesignSystem,
  EmailBuilderVariable,
} from "../../core";

export interface CustomBlock {
  id: string;
  name: string;
  category?: string;
  thumbnail?: string;
  components: EmailComponent[];
}

export interface EmailEditorContextType {
  components: EmailComponent[];
  setComponents: (components: EmailComponent[]) => void;
  addComponent: (component: EmailComponent, index?: number) => void;
  removeComponent: (id: string) => void;
  updateComponent: (id: string, updates: Partial<EmailComponent>) => void;
  cloneComponent: (id: string) => void;
  moveComponent: (dragIndex: number, hoverIndex: number) => void;
  selectedComponent: string | null;
  setSelectedComponent: (id: string | null) => void;
  mergeTags: MergeTag[];
  addMergeTags: (tags: MergeTag[]) => void;
  template: EmailTemplate;
  setTemplate: (template: EmailTemplate) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  designSystem: DesignSystem;
  setDesignSystem: (designSystem: DesignSystem) => void;
  customBlocks: CustomBlock[];
  insertCustomBlock: (blockId: string, index?: number) => void;
  /**
   * User-defined variables (`{ label, value }`) made available editor-wide.
   * The picker shows `label`; insertion wraps `value` into `{{value}}`.
   * Empty when not provided.
   */
  variables: EmailBuilderVariable[];
}

export interface EmailEditorProviderProps {
  children: ReactNode;
  initialDesign?: EmailDesign;
  customBlocks?: CustomBlock[];
  /** User-defined variables (`{ label, value }`) made available editor-wide. */
  variables?: EmailBuilderVariable[];
}
