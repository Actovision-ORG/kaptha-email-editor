/**
 * Template Selector Modal
 */

import React, { useState } from "react";
import { EmailTemplate } from "../../core";
import type { TemplateSelectorProps } from "../types";

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  templates,
  onSelect,
  onClose,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categories = {
    all: "All Templates",
    popular: "Popular",
    marketing: "Marketing",
    transactional: "Transactional",
    engagement: "Engagement",
  };

  const filterTemplates = () => {
    const templateList = Object.entries(templates);

    if (selectedCategory === "all") {
      return templateList;
    }

    // Filter by category (you can enhance this with actual category data)
    const categoryMap: Record<string, string[]> = {
      popular: ["welcome", "newsletter", "promotional"],
      marketing: ["promotional", "announcement", "reengagement"],
      transactional: ["transactional", "reminder"],
      engagement: ["welcome", "feedback", "invitation"],
    };

    return templateList.filter(([key]) =>
      categoryMap[selectedCategory]?.includes(key),
    );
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
      className="template_popup"
      onClick={onClose}
    >
      <div
        className="eb-panel"
        style={{
          borderRadius: "12px",
          padding: "30px",
          maxWidth: "900px",
          width: "90%",
          maxHeight: "80vh",
          overflow: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: "24px",
              fontWeight: "bold",
              color: "var(--eb-text)",
            }}
          >
            Choose a Template
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: "28px",
              cursor: "pointer",
              color: "var(--eb-muted)",
              padding: "0",
              lineHeight: "1",
            }}
          >
            ×
          </button>
        </div>

        {/* Category Tabs */}
        <div
          style={{
            display: "flex",
            gap: "10px",
            marginBottom: "30px",
            flexWrap: "wrap",
          }}
        >
          {Object.entries(categories).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setSelectedCategory(key)}
              style={{
                padding: "8px 16px",
                backgroundColor:
                  selectedCategory === key
                    ? "var(--eb-accent)"
                    : "var(--eb-surface-raised)",
                color:
                  selectedCategory === key
                    ? "white"
                    : "var(--eb-text-secondary)",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: selectedCategory === key ? "bold" : "normal",
                transition: "all 0.2s",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Templates Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
            gap: "20px",
          }}
        >
          {filterTemplates().map(([key, template]) => (
            <div
              key={key}
              onClick={() => onSelect(template)}
              style={{
                border: "2px solid var(--eb-border)",
                borderRadius: "8px",
                padding: "20px",
                cursor: "pointer",
                transition: "all 0.2s",
                backgroundColor: "var(--eb-surface)",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.borderColor = "var(--eb-accent)";
                e.currentTarget.style.boxShadow =
                  "0 4px 12px rgba(59, 130, 246, 0.15)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.borderColor = "var(--eb-border)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              {/* Template Preview Icon */}
              <div
                style={{
                  width: "100%",
                  height: "150px",
                  backgroundColor: "var(--eb-surface-raised)",
                  borderRadius: "6px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "15px",
                  fontSize: "48px",
                }}
              >
                {key === "blank" && "📄"}
                {key === "welcome" && "👋"}
                {key === "newsletter" && "📰"}
                {key === "promotional" && "🎉"}
                {key === "transactional" && "📦"}
                {key === "invitation" && "✉️"}
                {key === "announcement" && "📢"}
                {key === "feedback" && "💬"}
                {key === "reminder" && "⏰"}
                {key === "reengagement" && "💙"}
              </div>

              {/* Template Name */}
              <h3
                style={{
                  margin: "0 0 8px 0",
                  fontSize: "16px",
                  fontWeight: "bold",
                  color: "var(--eb-text)",
                }}
              >
                {template.name}
              </h3>

              {/* Component Count */}
              <p
                style={{
                  margin: 0,
                  fontSize: "13px",
                  color: "var(--eb-text-secondary)",
                }}
              >
                {template.components?.length || 0} components
              </p>
            </div>
          ))}
        </div>

        {/* Start from Scratch Option */}
        <div
          style={{
            marginTop: "30px",
            paddingTop: "20px",
            borderTop: "1px solid var(--eb-border)",
          }}
        >
          <button
            onClick={() => onSelect({ name: "Untitled", components: [] })}
            style={{
              width: "100%",
              padding: "14px",
              backgroundColor: "var(--eb-surface-hover)",
              color: "var(--eb-text)",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: "bold",
            }}
          >
            Start from Scratch
          </button>
        </div>
      </div>
    </div>
  );
};
