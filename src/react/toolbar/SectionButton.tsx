import React, { useState } from "react";
import { useDrag } from "react-dnd";
import { ComponentType } from "../../core";
import { ItemTypes } from "../constants";
import type { SectionButtonProps } from "../types";

export const SectionButton: React.FC<SectionButtonProps> = ({ template }) => {
  const [isHover, setIsHover] = useState(false);
  const [{ isDragging }, drag] = useDrag(() => ({
    type: ItemTypes.NEW_COMPONENT,
    item: {
      componentType: "columns" as ComponentType,
      sectionConfig: template.config,
    },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  return (
    <button
      ref={drag as unknown as React.Ref<HTMLButtonElement>}
      data-testid={`toolbar-section-${template.name.toLowerCase().replace(/\s+/g, "-")}`}
      className="eb-toolbar-button"
      style={{
        opacity: isDragging ? 0.5 : 1,
        cursor: isDragging ? "grabbing" : "pointer",
        width: "100%",
        padding: "0",
        display: "flex",

        background: "transparent",
        border: "none",
        borderRadius: "5px",
        transition: "all 0.15s ease",
      }}
      onMouseEnter={() => setIsHover(true)}
      onMouseLeave={() => setIsHover(false)}
    >
      {/* Column preview */}
      <div
        style={{
          width: "100%",
          padding: "5px",
          background: isHover ? "var(--eb-surface-hover)" : "var(--eb-surface)",
          borderRadius: "5px",
          border: "1.5px solid",
          borderColor: isHover
            ? "var(--eb-primary, #6366f1)"
            : "var(--eb-border)",
          transition: "all 0.15s ease",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "36px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "stretch",
          }}
        >
          {Array.from({ length: template.config.columnCount }).map((_, idx) => {
            const widthKey = `width${idx + 1}` as
              | "width1"
              | "width2"
              | "width3"
              | "width4";
            const pct =
              template.config[widthKey] ??
              Math.floor(100 / template.config.columnCount);
            return (
              <div
                key={idx}
                style={{
                  flex: `0 0 calc(${pct}% - 4px)`,
                  background: isHover
                    ? "rgba(99,102,241,0.12)"
                    : "var(--eb-accent-light)",
                  borderRadius: "5px",
                  border: "1px solid",
                  borderColor: isHover
                    ? "rgba(99,102,241,0.3)"
                    : "var(--eb-border)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: isHover
                    ? "var(--eb-primary, #6366f1)"
                    : "var(--eb-text-secondary)",
                  fontSize: "10px",
                  fontWeight: 600,
                  transition: "all 0.15s ease",
                }}
              >
                {pct}%
              </div>
            );
          })}
        </div>
      </div>
    </button>
  );
};
