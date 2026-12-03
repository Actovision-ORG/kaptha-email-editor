import React, { useState } from "react";
import { ComponentType, log } from "../../core";
import { ItemTypes, componentTemplates } from "../constants";
import { useEmailEditor } from "../context";
import type { ComponentToolbarWrapperProps } from "../types";
import { ToolbarButton } from "./ToolbarButton";
import { SectionButton } from "./SectionButton";
import { CustomBlockButton } from "./CustomBlockButton";
import { sectionTemplates } from "./sectionTemplates";
import type { SectionTemplate } from "../types";
import {
  Type,
  MousePointerClick,
  Image as ImageIcon,
  Video,
  Code,
  Minus,
  MoveVertical,
  Share2,
  LayoutGrid,
  Box,
  Palette,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Package,
  Blocks,
  ListTree,
  ImagePlay,
  Menu as MenuIcon,
  GitBranch,
  LayoutTemplate,
} from "lucide-react";

// Re-export for backward compatibility
export { ItemTypes };
export { componentTemplates };

export const ComponentToolbar: React.FC<ComponentToolbarWrapperProps> = ({
  onContentVisibilityChange,
  onTemplatesClick,
}) => {
  const [activeTab, setActiveTab] = useState<
    "elements" | "sections" | "blocks" | "design" | "templates"
  >("elements");
  const [isContentVisible, setIsContentVisible] = useState(true);
  const [expandedSections, setExpandedSections] = useState<{
    general: boolean;
    colors: boolean;
    typography: boolean;
    links: boolean;
  }>({ general: true, colors: false, typography: false, links: false });
  const [sectionGroupsExpanded, setSectionGroupsExpanded] = useState<{
    popular: boolean;
    standard: boolean;
    more: boolean;
  }>({ popular: true, standard: false, more: false });
  const { designSystem, setDesignSystem, customBlocks } = useEmailEditor();

  log.debug("[ComponentToolbar] customBlocks:", customBlocks);

  const handleToggleContent = () => {
    const newValue = !isContentVisible;
    setIsContentVisible(newValue);
    if (onContentVisibilityChange) {
      onContentVisibilityChange(newValue);
    }
  };

  const toggleSection = (
    section: "general" | "colors" | "typography" | "links",
  ) => {
    setExpandedSections((prev) => {
      const isCurrentlyExpanded = prev[section];
      // If closing the current section, just toggle it
      if (isCurrentlyExpanded) {
        return { ...prev, [section]: false };
      }
      // If opening a section, close all others and open this one
      return {
        general: section === "general",
        colors: section === "colors",
        typography: section === "typography",
        links: section === "links",
      };
    });
  };

  const addComponent = (type: ComponentType) => {
    const event = new CustomEvent("addComponent", { detail: { type } });
    window.dispatchEvent(event);
  };

  const addCustomBlock = (blockId: string) => {
    const event = new CustomEvent("addComponent", {
      detail: { customBlockId: blockId },
    });
    window.dispatchEvent(event);
  };

  const addSection = (config: SectionTemplate["config"]) => {
    const event = new CustomEvent("addComponent", {
      detail: {
        type: "columns",
        sectionConfig: config,
      },
    });
    window.dispatchEvent(event);
  };

  return (
    <aside className="eb-toolbar">
      <div className="eb-toolbar-container">
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            minWidth: "84px",
            maxWidth: "84px",
            background: "var(--eb-surface)",
            borderRight: "1px solid var(--eb-border)",
            height: "100%",
            zIndex: "100",
          }}
        >
          <div className="eb-toolbar-tabs-vertical">
            <button
              className={`eb-toolbar-tab-icon ${activeTab === "elements" ? "active" : ""}`}
              onClick={() => setActiveTab("elements")}
              title="Elements"
            >
              <Box size={20} />
              <span className="eb-toolbar-tab-label">Elements</span>
            </button>
            <button
              className={`eb-toolbar-tab-icon ${activeTab === "sections" ? "active" : ""}`}
              onClick={() => setActiveTab("sections")}
              title="Sections"
            >
              <LayoutGrid size={20} />
              <span className="eb-toolbar-tab-label">Sections</span>
            </button>
            <button
              className={`eb-toolbar-tab-icon ${activeTab === "blocks" ? "active" : ""}`}
              onClick={() => setActiveTab("blocks")}
              title="Custom Blocks"
            >
              <Blocks size={20} />
              <span
                className="eb-toolbar-tab-label"
                style={{ lineHeight: "1.2" }}
              >
                Custom
                <br />
                Blocks
              </span>
            </button>
            <button
              className={`eb-toolbar-tab-icon ${activeTab === "design" ? "active" : ""}`}
              onClick={() => setActiveTab("design")}
              title="Design"
            >
              <Palette size={20} />
              <span className="eb-toolbar-tab-label">Design</span>
            </button>

            <button
              className={`eb-toolbar-tab-icon ${activeTab === "templates" ? "active" : ""}`}
              onClick={() => {
                if (onTemplatesClick) {
                  onTemplatesClick();
                  return;
                }
                setActiveTab("templates");
              }}
              title="Templates"
            >
              <LayoutTemplate size={20} />
              <span className="eb-toolbar-tab-label">Templates</span>
            </button>
          </div>
          <button
            className="eb-toolbar-tab-icon"
            onClick={handleToggleContent}
            title={isContentVisible ? "Hide panel" : "Show panel"}
            style={{
              position: "absolute",
              bottom: "8px",
              left: "8px",
              right: "8px",
              margin: 0,
            }}
          >
            {isContentVisible ? (
              <ChevronLeft size={20} />
            ) : (
              <ChevronRight size={20} />
            )}
            <span className="eb-toolbar-tab-label">
              {isContentVisible ? "Hide" : "Show"}
            </span>
          </button>
        </div>

        {isContentVisible && (
          <div
            className="eb-toolbar-content-area"
            style={{ animation: "slideInFromLeft 0.25s ease-out forwards" }}
          >
            {activeTab === "elements" && (
              <div className="eb-toolbar-content">
                <h3>Elements</h3>
                <div className="drag_btn_container">
                  <ToolbarButton
                    componentType="text"
                    icon={<Type size={18} />}
                    label="Text"
                  />
                  <ToolbarButton
                    componentType="button"
                    icon={<MousePointerClick size={18} />}
                    label="Button"
                  />
                  <ToolbarButton
                    componentType="image"
                    icon={<ImageIcon size={18} />}
                    label="Image"
                  />
                  <ToolbarButton
                    componentType="video"
                    icon={<Video size={18} />}
                    label="Video"
                  />
                  <ToolbarButton
                    componentType="divider"
                    icon={<Minus size={18} />}
                    label="Divider"
                  />
                  <ToolbarButton
                    componentType="spacer"
                    icon={<MoveVertical size={18} />}
                    label="Spacer"
                  />
                  <ToolbarButton
                    componentType="accordion"
                    icon={<ListTree size={18} />}
                    label="Accordion"
                  />
                  {/* <ToolbarButton
                    componentType="carousel"
                    icon={<ImagePlay size={18} />}
                    label="Carousel"
                  /> */}
                  <ToolbarButton
                    componentType="menu"
                    icon={<MenuIcon size={18} />}
                    label="Menu"
                  />
                  {/* <ToolbarButton
                    componentType="conditional"
                    icon={<GitBranch size={18} />}
                    label="A/B Test"
                  /> */}
                  <ToolbarButton
                    componentType="social"
                    icon={<Share2 size={18} />}
                    label="Social"
                  />
                  <ToolbarButton
                    componentType="html"
                    icon={<Code size={18} />}
                    label="HTML"
                  />
                </div>
              </div>
            )}

            {activeTab === "blocks" && (
              <div className="eb-toolbar-content">
                <h3>Custom Blocks</h3>
                {customBlocks.length === 0 ? (
                  <div
                    style={{
                      padding: "40px 20px",
                      textAlign: "center",
                      color: "var(--eb-text-secondary)",
                      fontSize: "14px",
                    }}
                  >
                    <Package
                      size={48}
                      style={{ opacity: 0.3, marginBottom: "12px" }}
                    />
                    <p style={{ margin: 0 }}>No custom blocks available.</p>
                    <p style={{ margin: "8px 0 0 0", fontSize: "12px" }}>
                      Add custom blocks via the editor configuration.
                    </p>
                  </div>
                ) : (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: "12px",
                      justifyItems: "center",
                      alignItems: "center",
                    }}
                  >
                    {customBlocks.map((block) => (
                      <CustomBlockButton key={block.id} block={block} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "sections" && (
              <div className="eb-toolbar-content">
                <h3>Sections</h3>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  {/* Popular group */}
                  <div
                    style={{
                      borderRadius: "8px",
                      border: "1px solid var(--eb-border)",
                      overflow: "hidden",
                      background: "var(--eb-surface)",
                    }}
                  >
                    <h4
                      onClick={() =>
                        setSectionGroupsExpanded((s) => {
                          const next = !s.popular;
                          return next
                            ? { popular: true, standard: false, more: false }
                            : { popular: false, standard: false, more: false };
                        })
                      }
                      style={{
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        userSelect: "none",
                        margin: 0,
                        padding: "10px 12px",
                        background: sectionGroupsExpanded.popular
                          ? "var(--eb-primary, #6366f1)"
                          : "transparent",
                        color: sectionGroupsExpanded.popular
                          ? "#fff"
                          : "var(--eb-text)",
                        transition: "background 0.2s, color 0.2s",
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        Popular
                      </span>

                      <ChevronDown
                        size={14}
                        style={{
                          transform: sectionGroupsExpanded.popular
                            ? "rotate(0deg)"
                            : "rotate(-90deg)",
                          transition: "transform 0.25s ease",
                          opacity: 0.7,
                        }}
                      />
                    </h4>

                    {/* Animated content area */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateRows: sectionGroupsExpanded.popular
                          ? "1fr"
                          : "0fr",
                        transition: "grid-template-rows 0.25s ease",
                      }}
                    >
                      <div style={{ overflow: "hidden" }}>
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "1fr",
                            gap: "8px",
                            padding: "10px",
                          }}
                        >
                          {sectionTemplates
                            .filter((t) =>
                              [
                                "2 Cols (30/70)",
                                "2 Cols (70/30)",
                                "3 Cols (20/40/40)",
                                "3 Cols (40/20/40)",
                              ].includes(t.name),
                            )
                            .map((template) => (
                              <SectionButton
                                key={`popular-${template.name}`}
                                template={template}
                              />
                            ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Standard */}
                  <div
                    style={{
                      borderRadius: "8px",
                      border: "1px solid var(--eb-border)",
                      overflow: "hidden",
                      background: "var(--eb-surface)",
                    }}
                  >
                    <h4
                      onClick={() =>
                        setSectionGroupsExpanded((s) => {
                          const next = !s.standard;
                          return next
                            ? { popular: false, standard: true, more: false }
                            : { popular: false, standard: false, more: false };
                        })
                      }
                      style={{
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        userSelect: "none",
                        margin: 0,
                        padding: "10px 12px",
                        background: sectionGroupsExpanded.standard
                          ? "var(--eb-primary, #6366f1)"
                          : "transparent",
                        color: sectionGroupsExpanded.standard
                          ? "#fff"
                          : "var(--eb-text)",
                        transition: "background 0.2s, color 0.2s",
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        Standard
                      </span>
                      <ChevronDown
                        size={14}
                        style={{
                          transform: sectionGroupsExpanded.standard
                            ? "rotate(0deg)"
                            : "rotate(-90deg)",
                          transition: "transform 0.25s ease",
                          opacity: 0.7,
                        }}
                      />
                    </h4>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateRows: sectionGroupsExpanded.standard
                          ? "1fr"
                          : "0fr",
                        transition: "grid-template-rows 0.25s ease",
                      }}
                    >
                      <div style={{ overflow: "hidden" }}>
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "1fr",
                            gap: "8px",
                            padding: "10px",
                          }}
                        >
                          {sectionTemplates
                            .filter((t) =>
                              [
                                "Blank",
                                "2 Cols (50/50)",
                                "3 Cols (33/33/33)",
                                "4 Cols (25×4)",
                                "2 Cols (33/67)",
                                "2 Cols (67/33)",
                              ].includes(t.name),
                            )
                            .map((template) => (
                              <SectionButton
                                key={`standard-${template.name}`}
                                template={template}
                              />
                            ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* More */}
                  <div
                    style={{
                      borderRadius: "8px",
                      border: "1px solid var(--eb-border)",
                      overflow: "hidden",
                      background: "var(--eb-surface)",
                    }}
                  >
                    <h4
                      onClick={() =>
                        setSectionGroupsExpanded((s) => {
                          const next = !s.more;
                          return next
                            ? { popular: false, standard: false, more: true }
                            : { popular: false, standard: false, more: false };
                        })
                      }
                      style={{
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        userSelect: "none",
                        margin: 0,
                        padding: "10px 12px",
                        background: sectionGroupsExpanded.more
                          ? "var(--eb-primary, #6366f1)"
                          : "transparent",
                        color: sectionGroupsExpanded.more
                          ? "#fff"
                          : "var(--eb-text)",
                        transition: "background 0.2s, color 0.2s",
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        More
                      </span>
                      <ChevronDown
                        size={14}
                        style={{
                          transform: sectionGroupsExpanded.more
                            ? "rotate(0deg)"
                            : "rotate(-90deg)",
                          transition: "transform 0.25s ease",
                          opacity: 0.7,
                        }}
                      />
                    </h4>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateRows: sectionGroupsExpanded.more
                          ? "1fr"
                          : "0fr",
                        transition: "grid-template-rows 0.25s ease",
                      }}
                    >
                      <div style={{ overflow: "hidden" }}>
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "1fr",
                            gap: "8px",
                            padding: "10px",
                          }}
                        >
                          {sectionTemplates
                            .filter((t) =>
                              [
                                "3 Cols (20/20/60)",
                                "3 Cols (60/20/20)",
                                "4 Cols (20/30/30/20)",
                                "4 Cols (10/40/40/10)",
                              ].includes(t.name),
                            )
                            .map((template) => (
                              <SectionButton
                                key={`more-${template.name}`}
                                template={template}
                              />
                            ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "design" && (
              <div className="eb-toolbar-content">
                <h3>Design System</h3>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  {/* General Settings */}
                  <div
                    style={{
                      borderRadius: "8px",
                      border: "1px solid var(--eb-border)",
                      overflow: "hidden",
                      background: "var(--eb-surface)",
                    }}
                  >
                    <h4
                      onClick={() => toggleSection("general")}
                      style={{
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        userSelect: "none",
                        margin: 0,
                        padding: "10px 12px",
                        background: expandedSections.general
                          ? "var(--eb-primary, #6366f1)"
                          : "transparent",
                        color: expandedSections.general
                          ? "#fff"
                          : "var(--eb-text)",
                        transition: "background 0.2s, color 0.2s",
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        General Settings
                      </span>
                      <ChevronDown
                        size={14}
                        style={{
                          transform: expandedSections.general
                            ? "rotate(0deg)"
                            : "rotate(-90deg)",
                          transition: "transform 0.25s ease",
                          opacity: 0.7,
                        }}
                      />
                    </h4>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateRows: expandedSections.general
                          ? "1fr"
                          : "0fr",
                        transition: "grid-template-rows 0.25s ease",
                      }}
                    >
                      <div style={{ overflow: "hidden" }}>
                        <div style={{ padding: "12px" }}>
                          {/* Background Color */}
                          <div style={{ marginBottom: "12px" }}>
                            <label
                              style={{
                                display: "block",
                                fontSize: "12px",
                                fontWeight: 600,
                                marginBottom: "6px",
                                color: "var(--eb-text)",
                              }}
                            >
                              Background Color
                            </label>
                            <input
                              type="color"
                              value={designSystem.colors.background}
                              onChange={(e) =>
                                setDesignSystem({
                                  ...designSystem,
                                  colors: {
                                    ...designSystem.colors,
                                    background: e.target.value,
                                  },
                                })
                              }
                              style={{
                                width: "100%",
                                height: "36px",
                                border: "1px solid var(--eb-border)",
                                borderRadius: "6px",
                                cursor: "pointer",
                                padding: "2px",
                                background: "transparent",
                              }}
                            />
                          </div>

                          {/* Content Width */}
                          <div style={{ marginBottom: "12px" }}>
                            <label
                              style={{
                                display: "block",
                                fontSize: "12px",
                                fontWeight: 600,
                                marginBottom: "6px",
                                color: "var(--eb-text)",
                              }}
                            >
                              Content Width: {designSystem.containerWidth}
                            </label>
                            <input
                              type="range"
                              min="400"
                              max="800"
                              step="50"
                              value={parseInt(designSystem.containerWidth)}
                              onChange={(e) =>
                                setDesignSystem({
                                  ...designSystem,
                                  containerWidth: `${e.target.value}px`,
                                })
                              }
                              style={{ width: "100%" }}
                            />
                          </div>

                          {/* Content Alignment */}
                          <div style={{ marginBottom: "12px" }}>
                            <label
                              style={{
                                display: "block",
                                fontSize: "12px",
                                fontWeight: 600,
                                marginBottom: "6px",
                                color: "var(--eb-text)",
                              }}
                            >
                              Content Alignment
                            </label>
                            <select
                              value={designSystem.contentAlignment}
                              onChange={(e) =>
                                setDesignSystem({
                                  ...designSystem,
                                  contentAlignment: e.target.value as
                                    | "left"
                                    | "center"
                                    | "right",
                                })
                              }
                              style={{
                                width: "100%",
                                padding: "10px",
                                border: "1px solid var(--eb-border)",
                                borderRadius: "var(--eb-radius-sm)",
                                background: "var(--eb-surface)",
                                color: "var(--eb-text)",
                                fontSize: "13px",
                                cursor: "pointer",
                              }}
                            >
                              <option value="left">Left</option>
                              <option value="center">Center</option>
                              <option value="right">Right</option>
                            </select>
                          </div>

                          {/* Font Family */}
                          <div style={{ marginBottom: "12px" }}>
                            <label
                              style={{
                                display: "block",
                                fontSize: "12px",
                                fontWeight: 600,
                                marginBottom: "6px",
                                color: "var(--eb-text)",
                              }}
                            >
                              Font Family
                            </label>
                            <select
                              value={designSystem.typography.fontFamily}
                              onChange={(e) =>
                                setDesignSystem({
                                  ...designSystem,
                                  typography: {
                                    ...designSystem.typography,
                                    fontFamily: e.target.value,
                                  },
                                })
                              }
                              style={{
                                width: "100%",
                                padding: "10px",
                                border: "1px solid var(--eb-border)",
                                borderRadius: "var(--eb-radius-sm)",
                                background: "var(--eb-surface)",
                                color: "var(--eb-text)",
                                fontSize: "13px",
                                cursor: "pointer",
                              }}
                            >
                              <option value="Arial, sans-serif">Arial</option>
                              <option value="Helvetica, sans-serif">
                                Helvetica
                              </option>
                              <option value="Verdana, sans-serif">
                                Verdana
                              </option>
                              <option value="Tahoma, sans-serif">Tahoma</option>
                              <option value="'Trebuchet MS', sans-serif">
                                Trebuchet MS
                              </option>
                              <option value="'Times New Roman', serif">
                                Times New Roman
                              </option>
                              <option value="Georgia, serif">Georgia</option>
                              <option value="'Courier New', monospace">
                                Courier New
                              </option>
                            </select>
                          </div>

                          {/* Font Weight */}
                          <div style={{ marginBottom: "4px" }}>
                            <label
                              style={{
                                display: "block",
                                fontSize: "12px",
                                fontWeight: 600,
                                marginBottom: "6px",
                                color: "var(--eb-text)",
                              }}
                            >
                              Font Weight
                            </label>
                            <select
                              value={designSystem.typography.fontWeight.normal}
                              onChange={(e) =>
                                setDesignSystem({
                                  ...designSystem,
                                  typography: {
                                    ...designSystem.typography,
                                    fontWeight: {
                                      ...designSystem.typography.fontWeight,
                                      normal: e.target.value,
                                    },
                                  },
                                })
                              }
                              style={{
                                width: "100%",
                                padding: "10px",
                                border: "1px solid var(--eb-border)",
                                borderRadius: "var(--eb-radius-sm)",
                                background: "var(--eb-surface)",
                                color: "var(--eb-text)",
                                fontSize: "13px",
                                cursor: "pointer",
                              }}
                            >
                              <option value="300">Light (300)</option>
                              <option value="400">Normal (400)</option>
                              <option value="500">Medium (500)</option>
                              <option value="600">Semibold (600)</option>
                              <option value="700">Bold (700)</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Colors */}
                  <div
                    style={{
                      borderRadius: "8px",
                      border: "1px solid var(--eb-border)",
                      overflow: "hidden",
                      background: "var(--eb-surface)",
                    }}
                  >
                    <h4
                      onClick={() => toggleSection("colors")}
                      style={{
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        userSelect: "none",
                        margin: 0,
                        padding: "10px 12px",
                        background: expandedSections.colors
                          ? "var(--eb-primary, #6366f1)"
                          : "transparent",
                        color: expandedSections.colors
                          ? "#fff"
                          : "var(--eb-text)",
                        transition: "background 0.2s, color 0.2s",
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        Colors
                      </span>
                      <ChevronDown
                        size={14}
                        style={{
                          transform: expandedSections.colors
                            ? "rotate(0deg)"
                            : "rotate(-90deg)",
                          transition: "transform 0.25s ease",
                          opacity: 0.7,
                        }}
                      />
                    </h4>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateRows: expandedSections.colors
                          ? "1fr"
                          : "0fr",
                        transition: "grid-template-rows 0.25s ease",
                      }}
                    >
                      <div style={{ overflow: "hidden" }}>
                        <div style={{ padding: "12px" }}>
                          {/* Primary Color */}
                          <div style={{ marginBottom: "12px" }}>
                            <label
                              style={{
                                display: "block",
                                fontSize: "12px",
                                fontWeight: 600,
                                marginBottom: "6px",
                                color: "var(--eb-text)",
                              }}
                            >
                              Primary Color
                            </label>
                            <input
                              type="color"
                              value={designSystem.colors.primary}
                              onChange={(e) =>
                                setDesignSystem({
                                  ...designSystem,
                                  colors: {
                                    ...designSystem.colors,
                                    primary: e.target.value,
                                  },
                                })
                              }
                              style={{
                                width: "100%",
                                height: "36px",
                                border: "1px solid var(--eb-border)",
                                borderRadius: "6px",
                                cursor: "pointer",
                                padding: "2px",
                                background: "transparent",
                              }}
                            />
                          </div>

                          {/* Text Color */}
                          <div style={{ marginBottom: "4px" }}>
                            <label
                              style={{
                                display: "block",
                                fontSize: "12px",
                                fontWeight: 600,
                                marginBottom: "6px",
                                color: "var(--eb-text)",
                              }}
                            >
                              Text Color
                            </label>
                            <input
                              type="color"
                              value={designSystem.colors.text}
                              onChange={(e) =>
                                setDesignSystem({
                                  ...designSystem,
                                  colors: {
                                    ...designSystem.colors,
                                    text: e.target.value,
                                  },
                                })
                              }
                              style={{
                                width: "100%",
                                height: "36px",
                                border: "1px solid var(--eb-border)",
                                borderRadius: "6px",
                                cursor: "pointer",
                                padding: "2px",
                                background: "transparent",
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Typography */}
                  <div
                    style={{
                      borderRadius: "8px",
                      border: "1px solid var(--eb-border)",
                      overflow: "hidden",
                      background: "var(--eb-surface)",
                    }}
                  >
                    <h4
                      onClick={() => toggleSection("typography")}
                      style={{
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        userSelect: "none",
                        margin: 0,
                        padding: "10px 12px",
                        background: expandedSections.typography
                          ? "var(--eb-primary, #6366f1)"
                          : "transparent",
                        color: expandedSections.typography
                          ? "#fff"
                          : "var(--eb-text)",
                        transition: "background 0.2s, color 0.2s",
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        Typography
                      </span>
                      <ChevronDown
                        size={14}
                        style={{
                          transform: expandedSections.typography
                            ? "rotate(0deg)"
                            : "rotate(-90deg)",
                          transition: "transform 0.25s ease",
                          opacity: 0.7,
                        }}
                      />
                    </h4>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateRows: expandedSections.typography
                          ? "1fr"
                          : "0fr",
                        transition: "grid-template-rows 0.25s ease",
                      }}
                    >
                      <div style={{ overflow: "hidden" }}>
                        <div style={{ padding: "12px" }}>
                          {/* Base Font Size */}
                          <div style={{ marginBottom: "4px" }}>
                            <label
                              style={{
                                display: "block",
                                fontSize: "12px",
                                fontWeight: 600,
                                marginBottom: "6px",
                                color: "var(--eb-text)",
                              }}
                            >
                              Base Font Size:{" "}
                              {designSystem.typography.fontSize.md}
                            </label>
                            <input
                              type="range"
                              min="12"
                              max="20"
                              value={parseInt(
                                designSystem.typography.fontSize.md,
                              )}
                              onChange={(e) =>
                                setDesignSystem({
                                  ...designSystem,
                                  typography: {
                                    ...designSystem.typography,
                                    fontSize: {
                                      ...designSystem.typography.fontSize,
                                      md: `${e.target.value}px`,
                                    },
                                  },
                                })
                              }
                              style={{ width: "100%" }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Links */}
                  <div
                    style={{
                      borderRadius: "8px",
                      border: "1px solid var(--eb-border)",
                      overflow: "hidden",
                      background: "var(--eb-surface)",
                    }}
                  >
                    <h4
                      onClick={() => toggleSection("links")}
                      style={{
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        userSelect: "none",
                        margin: 0,
                        padding: "10px 12px",
                        background: expandedSections.links
                          ? "var(--eb-primary, #6366f1)"
                          : "transparent",
                        color: expandedSections.links
                          ? "#fff"
                          : "var(--eb-text)",
                        transition: "background 0.2s, color 0.2s",
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        Links
                      </span>
                      <ChevronDown
                        size={14}
                        style={{
                          transform: expandedSections.links
                            ? "rotate(0deg)"
                            : "rotate(-90deg)",
                          transition: "transform 0.25s ease",
                          opacity: 0.7,
                        }}
                      />
                    </h4>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateRows: expandedSections.links
                          ? "1fr"
                          : "0fr",
                        transition: "grid-template-rows 0.25s ease",
                      }}
                    >
                      <div style={{ overflow: "hidden" }}>
                        <div style={{ padding: "12px" }}>
                          {/* Link Color */}
                          <div style={{ marginBottom: "12px" }}>
                            <label
                              style={{
                                display: "block",
                                fontSize: "12px",
                                fontWeight: 600,
                                marginBottom: "6px",
                                color: "var(--eb-text)",
                              }}
                            >
                              Link Color
                            </label>
                            <input
                              type="color"
                              value={designSystem.links.color}
                              onChange={(e) =>
                                setDesignSystem({
                                  ...designSystem,
                                  links: {
                                    ...designSystem.links,
                                    color: e.target.value,
                                  },
                                })
                              }
                              style={{
                                width: "100%",
                                height: "36px",
                                border: "1px solid var(--eb-border)",
                                borderRadius: "6px",
                                cursor: "pointer",
                                padding: "2px",
                                background: "transparent",
                              }}
                            />
                          </div>

                          {/* Link Underline */}
                          <div style={{ marginBottom: "4px" }}>
                            <label
                              style={{
                                display: "flex",
                                alignItems: "center",
                                fontSize: "12px",
                                fontWeight: 600,
                                color: "var(--eb-text)",
                                cursor: "pointer",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={designSystem.links.underline}
                                onChange={(e) =>
                                  setDesignSystem({
                                    ...designSystem,
                                    links: {
                                      ...designSystem.links,
                                      underline: e.target.checked,
                                    },
                                  })
                                }
                                style={{
                                  marginRight: "8px",
                                  cursor: "pointer",
                                }}
                              />
                              Underline Links
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
