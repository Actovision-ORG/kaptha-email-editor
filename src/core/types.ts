/**
 * Email Builder Core Types
 */

// Component Types
export type ComponentType =
  | "text"
  | "button"
  | "image"
  | "divider"
  | "spacer"
  | "social"
  | "columns"
  | "section"
  | "video"
  | "html"
  | "accordion"
  | "carousel"
  | "menu"
  | "conditional";

export interface EmailComponent {
  id: string;
  type: ComponentType;
  props: Record<string, any>;
  children?: EmailComponent[];
}

export interface TextComponent extends EmailComponent {
  type: "text";
  props: {
    text: string;
    fontSize?: string;
    fontWeight?: string;
    fontFamily?: string;
    lineHeight?: string;
    color?: string;
    backgroundColor?: string;
    align?: "left" | "center" | "right";
    padding?: string;
    paddingTop?: string;
    paddingRight?: string;
    paddingBottom?: string;
    paddingLeft?: string;
  };
}

export interface ButtonComponent extends EmailComponent {
  type: "button";
  props: {
    text: string;
    href: string;
    backgroundColor?: string;
    color?: string;
    borderRadius?: string;
    padding?: string;
    align?: "left" | "center" | "right";
  };
}

export interface ImageComponent extends EmailComponent {
  type: "image";
  props: {
    src: string;
    alt?: string;
    width?: string;
    height?: string;
    href?: string;
    isLinkEnabled?: boolean;
    linkTarget?: "_self" | "_blank";
    align?: "left" | "center" | "right";
  };
}

export interface DividerComponent extends EmailComponent {
  type: "divider";
  props: {
    borderColor?: string;
    borderWidth?: string;
    borderStyle?: string;
    padding?: string;
  };
}

export interface SpacerComponent extends EmailComponent {
  type: "spacer";
  props: {
    height?: string;
  };
}

export interface SocialComponent extends EmailComponent {
  type: "social";
  props: {
    mode?: "horizontal" | "vertical";
    iconSize?: string;
    icons?: Array<{
      platform: string;
      url: string;
    }>;
    /** @deprecated Legacy shape; read for older designs. Use `icons`. */
    links?: Array<{
      name: string;
      href: string;
    }>;
  };
}

export interface VideoComponent extends EmailComponent {
  type: "video";
  props: {
    src: string; // Video URL (YouTube, Vimeo, or direct MP4)
    poster?: string; // Thumbnail/poster image URL
    width?: string; // Video width
    height?: string; // Video height
    align?: "left" | "center" | "right";
    autoplay?: boolean;
    controls?: boolean;
  };
}

export interface HtmlComponent extends EmailComponent {
  type: "html";
  props: {
    code: string; // Raw HTML code
    align?: "left" | "center" | "right";
    padding?: string;
    backgroundColor?: string;
  };
}

export interface ColumnSettings {
  backgroundColor?: string;
  padding?: string;
  align?: "left" | "center" | "right";
}

export interface ColumnsComponent extends EmailComponent {
  type: "columns";
  props: {
    columnCount: number;
    // Background color for the entire row (all columns), independent of
    // each column's own background.
    backgroundColor?: string;
    // Custom width percentages for each column (0 = auto-equal distribution)
    width1?: number;
    width2?: number;
    width3?: number;
    width4?: number;
    // Column-specific settings
    columnSettings1?: ColumnSettings;
    columnSettings2?: ColumnSettings;
    columnSettings3?: ColumnSettings;
    columnSettings4?: ColumnSettings;
  };
  // Independent column arrays instead of flat children
  column1: EmailComponent[];
  column2: EmailComponent[];
  column3?: EmailComponent[];
  column4?: EmailComponent[];
  // Legacy support: flat children array (deprecated)
  children?: EmailComponent[];
}

export interface SectionComponent extends EmailComponent {
  type: "section";
  props: {
    backgroundColor?: string;
    padding?: string;
  };
  children: EmailComponent[];
}

export interface AccordionComponent extends EmailComponent {
  type: "accordion";
  props: {
    items: Array<{
      title: string;
      content: string;
      isOpen?: boolean;
    }>;
    titleColor?: string;
    titleBackground?: string;
    contentColor?: string;
    contentBackground?: string;
    borderColor?: string;
    padding?: string;
  };
}

export interface CarouselComponent extends EmailComponent {
  type: "carousel";
  props: {
    items: Array<{
      image: string;
      title?: string;
      description?: string;
      link?: string;
      buttonText?: string;
    }>;
    autoRotate?: boolean;
    interval?: number;
    showDots?: boolean;
    showArrows?: boolean;
    height?: string;
  };
}

export interface MenuComponent extends EmailComponent {
  type: "menu";
  props: {
    items: Array<{
      label: string;
      href: string;
    }>;
    layout?: "horizontal" | "vertical";
    align?: "left" | "center" | "right";
    backgroundColor?: string;
    textColor?: string;
    hoverColor?: string;
    padding?: string;
    fontSize?: string;
    separator?: boolean;
    separatorColor?: string;
  };
}

export interface ConditionalComponent extends EmailComponent {
  type: "conditional";
  props: {
    variants: Array<{
      name: string;
      condition?: string;
      components: EmailComponent[];
    }>;
    activeVariant?: number;
    fallbackComponents?: EmailComponent[];
  };
}

// Email Template
export interface EmailTemplate {
  id?: string;
  name: string;
  subject?: string;
  components?: EmailComponent[];
  mjml?: string;
  html?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Merge Tags
export interface MergeTag {
  name: string;
  value: string;
  category?: string;
  description?: string;
}

// Export Options
export interface ExportOptions {
  beautify?: boolean;
  minify?: boolean;
  inlineCSS?: boolean;
}

// Builder Configuration (for compatibility)
export interface EmailEditorConfig {
  container?: string | HTMLElement;
  height?: string;
  width?: string;
  mjmlApiEndpoint?: string; // API endpoint for server-side MJML conversion
  storageManager?: unknown;
  assetManager?: unknown;
  plugins?: EmailEditorPlugin[];
  pluginsOpts?: Record<string, unknown>;
  canvas?: unknown;
}

export type EmailEditorPlugin =
  | string
  | ((editor: unknown, options?: Record<string, unknown>) => void)
  | { id: string; options?: Record<string, unknown> };

// Design System
export interface DesignSystem {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    text: string;
    textSecondary: string;
    background: string;
    border: string;
  };
  typography: {
    fontFamily: string;
    headingFont?: string;
    bodyFont?: string;
    fontSize: {
      xs: string;
      sm: string;
      md: string;
      lg: string;
      xl: string;
      xxl: string;
    };
    fontWeight: {
      normal: string;
      medium: string;
      semibold: string;
      bold: string;
    };
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    xxl: string;
  };
  borderRadius: {
    none: string;
    sm: string;
    md: string;
    lg: string;
    full: string;
  };
  containerWidth: string;
  contentAlignment: "left" | "center" | "right";
  links: {
    color: string;
    underline: boolean;
  };
}

export const defaultDesignSystem: DesignSystem = {
  colors: {
    primary: "#007bff",
    secondary: "#6c757d",
    accent: "#28a745",
    text: "#212529",
    textSecondary: "#6c757d",
    background: "var(--canvas-background)",
    border: "#dee2e6",
  },
  typography: {
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    headingFont:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    bodyFont:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    fontSize: {
      xs: "12px",
      sm: "14px",
      md: "16px",
      lg: "18px",
      xl: "24px",
      xxl: "32px",
    },
    fontWeight: {
      normal: "400",
      medium: "500",
      semibold: "600",
      bold: "700",
    },
  },
  spacing: {
    xs: "4px",
    sm: "8px",
    md: "16px",
    lg: "24px",
    xl: "32px",
    xxl: "48px",
  },
  borderRadius: {
    none: "0",
    sm: "4px",
    md: "6px",
    lg: "8px",
    full: "9999px",
  },
  containerWidth: "600px",
  contentAlignment: "left",
  links: {
    color: "#007bff",
    underline: true,
  },
};

/**
 * Email Design Structure
 * Represents the complete email design with components and design system
 */
export interface EmailDesign {
  components: EmailComponent[];
  designSystem?: DesignSystem;
  version?: string;
}
