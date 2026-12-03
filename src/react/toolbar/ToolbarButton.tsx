import React from "react";
import { useDrag } from "react-dnd";
import { ItemTypes } from "../constants";
import type { ToolbarButtonProps } from "../types";

export const ToolbarButton: React.FC<ToolbarButtonProps> = ({
  componentType,
  icon,
  label,
}) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: ItemTypes.NEW_COMPONENT,
    item: { componentType },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  return (
    <button
      ref={drag as unknown as React.Ref<HTMLButtonElement>}
      data-testid={`draggable-${componentType}`}
      className="eb-toolbar-button sdfdsf"
      style={{
        opacity: isDragging ? 0.5 : 1,
        cursor: isDragging ? "grabbing" : "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: "6px",

        border: "1px solid var(--eb-border)",
        background: "var(--eb-surface)",
        borderRadius: "6px",
      }}
    >
      <span
        className="eb-toolbar-icon"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </span>
      <span
        className="eb-toolbar-label"
        style={{
          fontSize: "12px",
          fontWeight: 500,
          color: "var(--eb-text)",
          textAlign: "center",
          lineHeight: 1,
          flex: "0 0 auto",
        }}
      >
        {label}
      </span>
    </button>
  );
};
