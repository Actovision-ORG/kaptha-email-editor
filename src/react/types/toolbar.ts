/**
 * Toolbar-related types
 */
import React from "react";
import { ComponentType } from "../../core";
import type { CustomBlock } from "./context";

export interface SectionTemplate {
  name: string;
  icon: React.ReactNode;
  config: {
    columnCount: number;
    width1?: number;
    width2?: number;
    width3?: number;
    width4?: number;
  };
}

export interface ToolbarButtonProps {
  componentType: ComponentType;
  icon: React.ReactNode;
  label: string;
}

export interface SectionButtonProps {
  template: SectionTemplate;
}

export interface CustomBlockButtonProps {
  block: CustomBlock;
}

export interface ComponentToolbarWrapperProps {
  onContentVisibilityChange?: (visible: boolean) => void;
  onTemplatesClick?: () => void;
}
