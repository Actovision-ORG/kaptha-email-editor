import React from "react";
import { useDrag } from "react-dnd";
import { log } from "../../core";
import { ItemTypes } from "../constants";
import type { CustomBlockButtonProps } from "../types";
import { Package } from "lucide-react";

export const CustomBlockButton: React.FC<CustomBlockButtonProps> = ({
  block,
}) => {
  log.debug("[CustomBlockButton] render:", block.id, block.name);

  const [{ isDragging }, drag] = useDrag(() => ({
    type: ItemTypes.NEW_COMPONENT,
    item: { customBlockId: block.id },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  return (
    <button
      ref={drag as unknown as React.Ref<HTMLButtonElement>}
      data-testid={`toolbar-custom-block-${block.id}`}
      className="eb-toolbar-button"
      style={{
        opacity: isDragging ? 0.5 : 1,
        cursor: isDragging ? "grabbing" : "pointer",
        width: "80px",
        height: "70px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: "6px",
        padding: 0,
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
        {block.thumbnail ? (
          <span>{block.thumbnail}</span>
        ) : (
          <Package style={{ color: "#4d4d4d" }} size={18} />
        )}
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
          display: "-webkit-box",
          WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {block.name}
      </span>
    </button>
  );
};
