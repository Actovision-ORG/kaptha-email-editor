/**
 * Modal and panel types
 */
import { DesignSystem, EmailTemplate } from "../../core";

export interface ExportModalProps {
  onClose: () => void;
  apiEndpoint?: string;
}

export interface ImageUploadModalProps {
  onImageSelect: (imageUrl: string) => void;
  onClose: () => void;
  currentImageUrl?: string;
}

export interface DesignSystemPanelProps {
  designSystem: DesignSystem;
  onUpdate: (designSystem: DesignSystem) => void;
  onClose: () => void;
}

export interface TemplateSelectorProps {
  templates: Record<string, EmailTemplate>;
  onSelect: (template: EmailTemplate) => void;
  onClose: () => void;
}
