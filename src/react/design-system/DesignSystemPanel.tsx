/**
 * Design System Panel
 * Allows users to customize global design tokens
 */

import React, { useState } from "react";
import { DesignSystem } from "../../core";
import type { DesignSystemPanelProps } from "../types";

export const DesignSystemPanel: React.FC<DesignSystemPanelProps> = ({
  designSystem,
  onUpdate,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<
    "colors" | "typography" | "spacing"
  >("colors");
  const [localDesignSystem, setLocalDesignSystem] =
    useState<DesignSystem>(designSystem);

  const handleColorChange = (
    key: keyof DesignSystem["colors"],
    value: string,
  ) => {
    const updated = {
      ...localDesignSystem,
      colors: {
        ...localDesignSystem.colors,
        [key]: value,
      },
    };
    setLocalDesignSystem(updated);
    onUpdate(updated);
  };

  const handleTypographyChange = (
    category: "fontFamily" | "headingFont" | "bodyFont",
    value: string,
  ) => {
    const updated = {
      ...localDesignSystem,
      typography: {
        ...localDesignSystem.typography,
        [category]: value,
      },
    };
    setLocalDesignSystem(updated);
    onUpdate(updated);
  };

  const handleFontSizeChange = (
    key: keyof DesignSystem["typography"]["fontSize"],
    value: string,
  ) => {
    const updated = {
      ...localDesignSystem,
      typography: {
        ...localDesignSystem.typography,
        fontSize: {
          ...localDesignSystem.typography.fontSize,
          [key]: value,
        },
      },
    };
    setLocalDesignSystem(updated);
    onUpdate(updated);
  };

  const handleSpacingChange = (
    key: keyof DesignSystem["spacing"],
    value: string,
  ) => {
    const updated = {
      ...localDesignSystem,
      spacing: {
        ...localDesignSystem.spacing,
        [key]: value,
      },
    };
    setLocalDesignSystem(updated);
    onUpdate(updated);
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "8px",
    border: "1px solid var(--eb-border)",
    borderRadius: "6px",
    fontSize: "14px",
    background: "var(--eb-surface)",
    color: "var(--eb-text)",
    marginTop: "4px",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: "12px",
    fontWeight: "bold",
    color: "var(--eb-text-secondary)",
    marginBottom: "4px",
  };

  const sectionStyle: React.CSSProperties = {
    marginBottom: "20px",
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        className="eb-panel"
        style={{
          width: "90%",
          maxWidth: "600px",
          maxHeight: "80vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="eb-panel-header"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: "18px",
              fontWeight: 600,
              color: "var(--eb-text)",
            }}
          >
            Design System
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "1px solid var(--eb-border)",
              borderRadius: 8,
              fontSize: "16px",
              cursor: "pointer",
              color: "var(--eb-text-secondary)",
              padding: "4px 8px",
              lineHeight: "1",
            }}
          >
            Close
          </button>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: "flex",
            borderBottom: "1px solid var(--eb-border)",
            backgroundColor: "var(--eb-surface)",
          }}
        >
          {["colors", "typography", "spacing"].map((tab) => (
            <button
              key={tab}
              onClick={() =>
                setActiveTab(tab as "colors" | "typography" | "spacing")
              }
              style={{
                flex: 1,
                padding: "12px",
                border: "none",
                backgroundColor:
                  activeTab === tab
                    ? "var(--eb-surface-raised)"
                    : "transparent",
                borderBottom:
                  activeTab === tab
                    ? "2px solid var(--eb-accent)"
                    : "2px solid transparent",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: activeTab === tab ? "bold" : "normal",
                color:
                  activeTab === tab
                    ? "var(--eb-accent)"
                    : "var(--eb-text-secondary)",
                textTransform: "capitalize",
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="eb-panel-body" style={{ overflowY: "auto", flex: 1 }}>
          {activeTab === "colors" && (
            <div>
              <h3
                style={{
                  marginTop: 0,
                  fontSize: "16px",
                  marginBottom: "16px",
                  color: "var(--eb-text)",
                }}
              >
                Color Palette
              </h3>

              <div style={sectionStyle}>
                <label style={labelStyle}>
                  Primary Color
                  <input
                    type="color"
                    value={localDesignSystem.colors.primary}
                    onChange={(e) =>
                      handleColorChange("primary", e.target.value)
                    }
                    style={inputStyle}
                  />
                </label>
              </div>

              <div style={sectionStyle}>
                <label style={labelStyle}>
                  Secondary Color
                  <input
                    type="color"
                    value={localDesignSystem.colors.secondary}
                    onChange={(e) =>
                      handleColorChange("secondary", e.target.value)
                    }
                    style={inputStyle}
                  />
                </label>
              </div>

              <div style={sectionStyle}>
                <label style={labelStyle}>
                  Accent Color
                  <input
                    type="color"
                    value={localDesignSystem.colors.accent}
                    onChange={(e) =>
                      handleColorChange("accent", e.target.value)
                    }
                    style={inputStyle}
                  />
                </label>
              </div>

              <div style={sectionStyle}>
                <label style={labelStyle}>
                  Text Color
                  <input
                    type="color"
                    value={localDesignSystem.colors.text}
                    onChange={(e) => handleColorChange("text", e.target.value)}
                    style={inputStyle}
                  />
                </label>
              </div>

              <div style={sectionStyle}>
                <label style={labelStyle}>
                  Secondary Text Color
                  <input
                    type="color"
                    value={localDesignSystem.colors.textSecondary}
                    onChange={(e) =>
                      handleColorChange("textSecondary", e.target.value)
                    }
                    style={inputStyle}
                  />
                </label>
              </div>

              <div style={sectionStyle}>
                <label style={labelStyle}>
                  Background Color
                  <input
                    type="color"
                    value={localDesignSystem.colors.background}
                    onChange={(e) =>
                      handleColorChange("background", e.target.value)
                    }
                    style={inputStyle}
                  />
                </label>
              </div>

              <div style={sectionStyle}>
                <label style={labelStyle}>
                  Border Color
                  <input
                    type="color"
                    value={localDesignSystem.colors.border}
                    onChange={(e) =>
                      handleColorChange("border", e.target.value)
                    }
                    style={inputStyle}
                  />
                </label>
              </div>
            </div>
          )}

          {activeTab === "typography" && (
            <div>
              <h3
                style={{
                  marginTop: 0,
                  fontSize: "16px",
                  marginBottom: "16px",
                  color: "var(--eb-text)",
                }}
              >
                Typography
              </h3>

              <div style={sectionStyle}>
                <label style={labelStyle}>
                  Font Family
                  <input
                    type="text"
                    value={localDesignSystem.typography.fontFamily}
                    onChange={(e) =>
                      handleTypographyChange("fontFamily", e.target.value)
                    }
                    style={inputStyle}
                    placeholder="Arial, Helvetica, sans-serif"
                  />
                </label>
              </div>

              <div style={sectionStyle}>
                <label style={labelStyle}>
                  Heading Font
                  <input
                    type="text"
                    value={localDesignSystem.typography.headingFont}
                    onChange={(e) =>
                      handleTypographyChange("headingFont", e.target.value)
                    }
                    style={inputStyle}
                    placeholder="Georgia, serif"
                  />
                </label>
              </div>

              <div style={sectionStyle}>
                <label style={labelStyle}>
                  Body Font
                  <input
                    type="text"
                    value={localDesignSystem.typography.bodyFont}
                    onChange={(e) =>
                      handleTypographyChange("bodyFont", e.target.value)
                    }
                    style={inputStyle}
                    placeholder="Arial, sans-serif"
                  />
                </label>
              </div>

              <h4
                style={{
                  fontSize: "14px",
                  marginTop: "24px",
                  marginBottom: "12px",
                  color: "var(--eb-text-secondary)",
                }}
              >
                Font Sizes
              </h4>

              {Object.entries(localDesignSystem.typography.fontSize).map(
                ([key, value]) => (
                  <div key={key} style={sectionStyle}>
                    <label style={labelStyle}>
                      {key.toUpperCase()}
                      <input
                        type="text"
                        value={(value as string) || ""}
                        onChange={(e) =>
                          handleFontSizeChange(
                            key as keyof DesignSystem["typography"]["fontSize"],
                            e.target.value,
                          )
                        }
                        style={inputStyle}
                        placeholder="16px"
                      />
                    </label>
                  </div>
                ),
              )}
            </div>
          )}

          {activeTab === "spacing" && (
            <div>
              <h3
                style={{
                  marginTop: 0,
                  fontSize: "16px",
                  marginBottom: "16px",
                  color: "var(--eb-text)",
                }}
              >
                Spacing Scale
              </h3>

              {Object.entries(localDesignSystem.spacing).map(([key, value]) => (
                <div key={key} style={sectionStyle}>
                  <label style={labelStyle}>
                    {key.toUpperCase()}
                    <input
                      type="text"
                      value={(value as string) || ""}
                      onChange={(e) =>
                        handleSpacingChange(
                          key as keyof DesignSystem["spacing"],
                          e.target.value,
                        )
                      }
                      style={inputStyle}
                      placeholder="16px"
                    />
                  </label>
                </div>
              ))}

              <div
                style={{
                  marginTop: "24px",
                  padding: "16px",
                  backgroundColor: "var(--eb-surface)",
                  borderRadius: "8px",
                  border: "1px solid var(--eb-border)",
                }}
              >
                <p
                  style={{
                    margin: "0 0 8px 0",
                    fontSize: "12px",
                    fontWeight: "bold",
                    color: "var(--eb-text-secondary)",
                  }}
                >
                  Preview:
                </p>
                <div
                  style={{
                    display: "flex",
                    gap: "8px",
                    alignItems: "flex-end",
                  }}
                >
                  {Object.entries(localDesignSystem.spacing).map(
                    ([key, value]) => (
                      <div key={key} style={{ textAlign: "center" }}>
                        <div
                          style={{
                            width: (value as string) || undefined,
                            height: (value as string) || undefined,
                            backgroundColor: "var(--eb-accent)",
                            marginBottom: "4px",
                          }}
                        />
                        <span
                          style={{
                            fontSize: "10px",
                            color: "var(--eb-text-secondary)",
                          }}
                        >
                          {key}
                        </span>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="eb-panel-footer"
          style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}
        >
          <button
            onClick={onClose}
            style={{
              padding: "8px 16px",
              backgroundColor: "var(--eb-muted)",
              color: "var(--eb-text)",
              border: "1px solid var(--eb-border)",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "bold",
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
