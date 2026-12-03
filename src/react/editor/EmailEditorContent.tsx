/**
 * EmailEditorContent – main editor canvas, sidebar, action bar, and modals.
 */

import React, { useState } from "react";
import { useEmailEditor, generateComponentId } from "../context";
import { ComponentToolbar } from "../toolbar";
import { DraggableComponent, CanvasDropZone } from "../canvas";
import { componentTemplates } from "../constants";
import {
  EmailComponent,
  ColumnsComponent,
  ComponentType,
  log,
  EmailTemplate,
  emailTemplates,
} from "../../core";
import { ComponentRenderer } from "../renderer";
import { PropertyEditor } from "../property-editor";
import { TemplateSelector } from "../templates";
import { DesignSystemPanel } from "../design-system";
import { ExportModal, ImageUploadModal } from "../modals";
import { viewportOptions, getAllViewportOptions } from "./viewportOptions";
import { InsertionZone } from "./InsertionZone";
import type { EmailEditorProps } from "../types";
import {
  Monitor,
  Tablet,
  Smartphone,
  Download,
  Sun,
  Moon,
  Undo2,
  Redo2,
  ChevronDown,
  Eye,
  Edit3,
  Save,
} from "lucide-react";

export type { EmailEditorProps };

export const EmailEditorContent: React.FC<
  Pick<
    EmailEditorProps,
    | "onSave"
    | "onChange"
    | "height"
    | "style"
    | "isDarkMode"
    | "exportButton"
    | "saveButton"
    | "showPoweredBy"
  >
> = ({
  onSave,
  onChange,
  height = "100vh",
  style,
  isDarkMode,
  exportButton = true,
  saveButton = true,
  showPoweredBy = true,
}) => {
  const {
    components,
    template,
    setComponents,
    undo,
    redo,
    canUndo,
    canRedo,
    setTemplate,
    designSystem,
    setDesignSystem,
    selectedComponent,
    setSelectedComponent,
    insertCustomBlock,
  } = useEmailEditor();
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [showDesignSystemPanel, setShowDesignSystemPanel] = useState(false);
  const [viewportMode, setViewportMode] = useState<
    "desktop" | "tablet" | "mobile"
  >("desktop");
  const [selectedViewport, setSelectedViewport] =
    useState<string>("desktop-600");
  const [showViewportDropdown, setShowViewportDropdown] = useState(false);
  // const [showSavedBlocksPanel, setShowSavedBlocksPanel] = useState(false); // Removed: Blocks feature
  const [showExportModal, setShowExportModal] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">(
    isDarkMode ? "dark" : "light",
  );

  // Sync theme with isDarkMode prop when it changes
  React.useEffect(() => {
    if (isDarkMode !== undefined) {
      setTheme(isDarkMode ? "dark" : "light");
    }
  }, [isDarkMode]);
  const [isSidebarContentVisible, setIsSidebarContentVisible] = useState(true);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  React.useEffect(() => {
    if (onChange) {
      onChange(components);
    }
  }, [components, onChange]);

  // Close viewport dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (showViewportDropdown) {
        setShowViewportDropdown(false);
      }
    };

    if (showViewportDropdown) {
      document.addEventListener("click", handleClickOutside);
    }

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [showViewportDropdown]);

  // Keyboard shortcuts for undo/redo
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo]);

  // Handle custom addComponent event from toolbar
  React.useEffect(() => {
    const handleAddComponent = (e: Event) => {
      const customEvent = e as CustomEvent;
      const { type, sectionConfig, customBlockId } = customEvent.detail;

      log.debug("[EmailEditor] handleAddComponent:", {
        type,
        sectionConfig,
        customBlockId,
      });

      // Handle custom block insertion
      if (customBlockId) {
        insertCustomBlock(customBlockId);
        return;
      }

      const template = componentTemplates[type as ComponentType];
      if (!template) {
        log.error("[EmailEditor] No template found for type:", type);
        return;
      }

      let newComponent: EmailComponent = {
        ...template,
        id: generateComponentId(),
        type: type as ComponentType,
      } as EmailComponent;

      // Apply section config if provided
      if (sectionConfig && type === "columns") {
        log.debug("[EmailEditor] Applying section config:", sectionConfig);
        newComponent = {
          ...newComponent,
          props: {
            ...newComponent.props,
            ...sectionConfig,
          },
          column1: [],
          column2: [],
          column3: sectionConfig.columnCount >= 3 ? [] : undefined,
          column4: sectionConfig.columnCount >= 4 ? [] : undefined,
        } as ColumnsComponent;
      }

      log.debug("[EmailEditor] Adding component:", newComponent);
      setComponents([...components, newComponent]);
    };

    window.addEventListener("addComponent", handleAddComponent);
    return () => window.removeEventListener("addComponent", handleAddComponent);
  }, [components, setComponents, insertCustomBlock]);

  const handleTemplateSelect = (selectedTemplate: EmailTemplate) => {
    setTemplate(selectedTemplate);
    setShowTemplateSelector(false);
  };

  // Get current viewport width
  const getCurrentViewportWidth = () => {
    const current = getAllViewportOptions().find(
      (opt) => opt.id === selectedViewport,
    );
    return current?.width || "600px";
  };

  // Get current viewport info
  const getCurrentViewportInfo = () => {
    return getAllViewportOptions().find((opt) => opt.id === selectedViewport);
  };

  const handleSave = () => {
    const templateData: EmailTemplate = {
      ...template,
      components,
      updatedAt: new Date(),
    };

    // If onSave callback provided, use it
    if (onSave) {
      onSave(templateData);
    }
  };

  // Debug theme changes
  React.useEffect(() => {
    log.debug("[EmailEditor] Theme changed to:", theme);
    log.debug("[EmailEditor] Root className will be:", `eb-root ${theme}`);
  }, [theme]);

  return (
    <>
      {/* Action Bar */}

      <div
        data-testid="email-editor"
        className={`eb-root ${theme}`}
        style={{
          display: "flex",
          // gridTemplateColumns: isSidebarContentVisible ? "33% 67%" : "auto 1fr",
          height: "100%",
          backgroundColor: "var(--eb-bg)",
          color: "var(--eb-text)",

          ...style,
        }}
      >
        {/* Sidebar */}
        <div
          data-testid="component-panel"
          className="eb-panel"
          style={{
            borderRight: "1px solid var(--eb-border)",
            overflowY: "hidden",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            borderTop: "0",
          }}
        >
          <div
            style={{
              overflow: "hidden",
              display: "flex",
              flexGrow: "1",
            }}
          >
            <ComponentToolbar
              onContentVisibilityChange={setIsSidebarContentVisible}
              onTemplatesClick={() => setShowTemplateSelector(true)}
            />
          </div>
          {selectedComponent && (
            <div
              data-testid="property-editor"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 48,
                background: "var(--eb-surface)",
                zIndex: 100,
                overflowY: "auto",
                borderRight: "1px solid var(--eb-border)",
                display: "flex",
                animation: "slideInFromLeft 0.25s ease-out forwards",
              }}
            >
              <PropertyEditor />
            </div>
          )}
          {isSidebarContentVisible && showPoweredBy && (
            <div
              data-testid="powered-by"
              style={{
                width: "100%",
                height: "48px",
                padding: "10px 0",
                borderTop: "1px solid var(--eb-border)",
                background: "var(--eb-surface)",
                fontSize: "11px",
                textAlign: "center",
                letterSpacing: "0.5px",
                color: "var(--eb-text-secondary)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <p>
                Powered by {"  "}
                <a
                  href="https://actovision.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-block",
                    fontWeight: 600,
                    color: "var(--eb-text)",
                    textDecoration: "none",
                  }}
                >
                  Actovision
                </a>
              </p>
            </div>
          )}
        </div>

        {/* Canvas + Action Bar */}
        <div
          className="eb-canvas"
          style={{
            padding: "0",
            overflowY: "auto",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            flexGrow: 1,
          }}
          onClick={() => setSelectedComponent(null)}
        >
          <div className={`top-bars eb-root eb-panel ${theme}`}>
            {/* Center cluster: viewport controls  */}
            <div className="vp-group">
              <div className="vp-btn-group">
                <button
                  onClick={() => {
                    setViewportMode("desktop");
                    setSelectedViewport("desktop-600");
                  }}
                  title="Desktop"
                  className={`vp-mode-btn${viewportMode === "desktop" ? " active" : ""}`}
                >
                  <Monitor size={16} />
                </button>

                <button
                  onClick={() => {
                    setViewportMode("tablet");
                    setSelectedViewport("tablet-768");
                  }}
                  title="Tablet"
                  className={`vp-mode-btn${viewportMode === "tablet" ? " active" : ""}`}
                >
                  <Tablet size={16} />
                </button>

                <button
                  onClick={() => {
                    setViewportMode("mobile");
                    setSelectedViewport("mobile-393");
                  }}
                  title="Mobile"
                  className={`vp-mode-btn${viewportMode === "mobile" ? " active" : ""}`}
                >
                  <Smartphone size={16} />
                </button>
              </div>

              <div className="vp-divider" />

              <div className="vp-select-wrap">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowViewportDropdown(!showViewportDropdown);
                  }}
                  className="vp-select-btn"
                >
                  <span>{getCurrentViewportInfo()?.name || "Select size"}</span>
                  <ChevronDown size={14} />
                </button>

                {showViewportDropdown && (
                  <div
                    className="eb-panel vp-dropdown"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {viewportOptions[viewportMode].map((option) => (
                      <button
                        key={option.id}
                        onClick={() => {
                          setSelectedViewport(option.id);
                          setShowViewportDropdown(false);
                        }}
                        className={`vp-dropdown-item${selectedViewport === option.id ? " active" : ""}`}
                      >
                        <div className="vp-dropdown-item-name">
                          {option.name}
                        </div>
                        <div className="vp-dropdown-item-desc">
                          {option.description}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            {/* Right cluster: actions */}
            <div className="right-cluster">
              <button
                onClick={() => setIsPreviewMode(!isPreviewMode)}
                className="btn btn-text-icon"
                style={{
                  background: isPreviewMode
                    ? "var(--eb-accent)"
                    : "var(--eb-surface-raised)",
                  color: isPreviewMode ? "white" : "var(--eb-text)",
                  border:
                    "1px solid " +
                    (isPreviewMode
                      ? "var(--eb-accent)"
                      : "var(--eb-border-strong)"),
                }}
              >
                {isPreviewMode ? (
                  <>
                    <Edit3 size={16} />
                    Edit
                  </>
                ) : (
                  <>
                    <Eye size={16} />
                    Preview
                  </>
                )}
              </button>
              {/* <button
                onClick={() => setShowTemplateSelector(true)}
                style={{
                  padding: "10px 18px",
                  background: "var(--eb-warning)",
                  color: "white",
                  border: "none",
                  borderRadius: "var(--eb-radius-sm)",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <FileText size={16} />
                Templates
              </button> */}
              {exportButton && (
                <button
                  onClick={() => setShowExportModal(true)}
                  className="btn btn-text-icon"
                >
                  <Download size={16} />
                  Export
                </button>
              )}

              {saveButton && (
                <button onClick={handleSave} className="save-btn">
                  <Save />
                  <span>Save</span>
                </button>
              )}
              {/* <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
                className="theme-toggle-btn"
              >
                {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              </button> */}
              <button
                onClick={undo}
                disabled={!canUndo}
                title="Undo (Cmd+Z)"
                className="btn"
                style={{
                  padding: "8px",
                  background: canUndo
                    ? "var(--eb-surface-raised)"
                    : "var(--eb-surface)",
                  color: canUndo ? "var(--eb-text)" : "var(--eb-muted)",
                  border: "1px solid var(--eb-border)",
                  borderRadius: "var(--eb-radius-sm)",
                  cursor: canUndo ? "pointer" : "not-allowed",
                  opacity: canUndo ? 1 : 0.5,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <Undo2 size={18} />
              </button>
              <button
                onClick={redo}
                disabled={!canRedo}
                title="Redo (Cmd+Shift+Z)"
                style={{
                  padding: "8px",
                  background: canRedo
                    ? "var(--eb-surface-raised)"
                    : "var(--eb-surface)",
                  color: canRedo ? "var(--eb-text)" : "var(--eb-muted)",
                  border: "1px solid var(--eb-border)",
                  borderRadius: "var(--eb-radius-sm)",
                  cursor: canRedo ? "pointer" : "not-allowed",
                  opacity: canRedo ? 1 : 0.5,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <Redo2 size={18} />
              </button>
            </div>
          </div>
          {/* Viewport indicator */}
          <div
            style={{
              textAlign: "center",
              margin: "10px 0 0",
              fontSize: "12px",
              color: "var(--eb-text-secondary)",
              fontWeight: 600,
            }}
          >
            {getCurrentViewportInfo() && (
              <>
                {viewportMode === "desktop" && "🖥️ "}
                {viewportMode === "tablet" && "📱 "}
                {viewportMode === "mobile" && "📱 "}
                {getCurrentViewportInfo()?.name}
              </>
            )}
          </div>
          {/* Canvas drop zone */}
          <div
            data-testid="canvas"
            style={{
              padding: "20px",
              flex: 1,
              backgroundImage: isPreviewMode
                ? "none"
                : "linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
              backgroundPosition: "center center",
            }}
          >
            {/* Outer 90% canvas - droppable with design system background */}
            {isPreviewMode ? (
              // Preview mode: clean render without drag/drop
              <div
                style={{
                  // width: "90%",
                  margin: "0 auto",
                  backgroundColor: designSystem.colors.background,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                  minHeight: "500px",
                  padding: "20px",
                  transition: "all 0.2s",
                }}
              >
                <div
                  style={{
                    width: getCurrentViewportWidth(),
                    maxWidth: designSystem.containerWidth,
                    margin: "0 auto",
                    minHeight: "400px",
                  }}
                >
                  {components.length === 0 ? (
                    <div
                      style={{
                        padding: "60px 20px",
                        textAlign: "center",
                        color: "#6c757d",
                      }}
                    >
                      <p style={{ fontSize: "18px", marginBottom: "10px" }}>
                        No content to preview
                      </p>
                      <p style={{ fontSize: "14px" }}>
                        Exit preview mode to add components
                      </p>
                    </div>
                  ) : (
                    components.map((component) => (
                      <div key={component.id} style={{ marginBottom: "8px" }}>
                        <ComponentRenderer
                          component={component}
                          isPreviewMode={isPreviewMode}
                        />
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              // Edit mode: draggable components
              <CanvasDropZone>
                {/* Inner wrapper constrained by selected viewport width */}
                <div
                  style={{
                    width: getCurrentViewportWidth(),
                    maxWidth: designSystem.containerWidth,
                    margin: "0 auto",
                    minHeight: "400px",
                  }}
                >
                  {components.length === 0 ? (
                    <div
                      style={{
                        padding: "60px 20px",
                        textAlign: "center",
                        color: "#6c757d",
                      }}
                    >
                      <p style={{ fontSize: "18px", marginBottom: "10px" }}>
                        Start building your email
                      </p>
                      <p style={{ fontSize: "14px" }}>
                        Drag components from the sidebar or click to add
                      </p>
                    </div>
                  ) : (
                    components.map((component, index) => (
                      <React.Fragment key={component.id}>
                        <InsertionZone insertIndex={index} />
                        <DraggableComponent component={component} index={index}>
                          <ComponentRenderer
                            component={component}
                            isPreviewMode={isPreviewMode}
                          />
                        </DraggableComponent>
                        {index === components.length - 1 && (
                          <InsertionZone insertIndex={components.length} />
                        )}
                      </React.Fragment>
                    ))
                  )}
                </div>
              </CanvasDropZone>
            )}
          </div>
        </div>

        {/* Modals */}
        {showTemplateSelector && (
          <TemplateSelector
            templates={emailTemplates}
            onSelect={handleTemplateSelect}
            onClose={() => setShowTemplateSelector(false)}
          />
        )}
        {showDesignSystemPanel && (
          <DesignSystemPanel
            designSystem={designSystem}
            onUpdate={setDesignSystem}
            onClose={() => setShowDesignSystemPanel(false)}
          />
        )}
        {showExportModal && (
          <ExportModal onClose={() => setShowExportModal(false)} />
        )}
      </div>
    </>
  );
};
