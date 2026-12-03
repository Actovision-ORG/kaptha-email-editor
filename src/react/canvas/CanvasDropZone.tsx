/**
 * Canvas Drop Zone
 * Accepts components dragged from the toolbar
 */

import React from "react";
import { useDrop } from "react-dnd";
import {
  ComponentType,
  ColumnsComponent,
  EmailComponent,
  log,
} from "../../core";
import { useEmailEditor, generateComponentId } from "../context";
import { ItemTypes, componentTemplates } from "../constants";
import type { CanvasDropZoneProps } from "../types";

export const CanvasDropZone: React.FC<CanvasDropZoneProps> = ({
  children,
  maxWidth = "600px",
}) => {
  const { addComponent, insertCustomBlock, designSystem } = useEmailEditor();

  const [{ isOver, canDrop }, drop] = useDrop({
    accept: ItemTypes.NEW_COMPONENT,
    drop: (
      item: {
        componentType?: string;
        customBlockId?: string;
        sectionConfig?: Record<string, number>;
      },
      monitor,
    ) => {
      // Check if drop was already handled by a nested drop zone (e.g., column)
      if (monitor.didDrop()) {
        log.debug(
          "[CanvasDropZone] Drop already handled by nested zone, ignoring",
        );
        return;
      }

      log.debug("[CanvasDropZone] Handling drop at canvas level", item);

      // If dragging a custom block
      if (item.customBlockId) {
        insertCustomBlock(item.customBlockId);
        return;
      }

      // Handle section config (column layouts with specific widths)
      if (item.sectionConfig) {
        const template = componentTemplates.columns;
        const newComponent: EmailComponent = {
          ...template,
          id: generateComponentId(),
          props: {
            ...template.props,
            ...item.sectionConfig,
          },
          column1: [],
          column2: [],
          column3: item.sectionConfig.columnCount >= 3 ? [] : undefined,
          column4: item.sectionConfig.columnCount >= 4 ? [] : undefined,
        } as unknown as ColumnsComponent;
        addComponent(newComponent);
        return;
      }

      const template = componentTemplates[item.componentType as ComponentType];
      if (!template) return;
      const newComponent: EmailComponent = {
        id: generateComponentId(),
        type: item.componentType as ComponentType,
        props: template.props || {},
        ...(template.children !== undefined && { children: template.children }),
      };
      addComponent(newComponent);
    },
    collect: (monitor) => ({
      isOver: monitor.isOver({ shallow: true }), // Only highlight when directly over canvas, not nested zones
      canDrop: monitor.canDrop(),
    }),
  });

  const isActive = isOver && canDrop;

  return (
    <div
      ref={drop as unknown as React.Ref<HTMLDivElement>}
      className="canvas_container"
      style={{
        borderRadius: "5px",
        backgroundColor: isActive ? "#e3f2fd" : designSystem.colors.background,
        border: isActive ? "2px dashed #007bff" : "2px solid transparent",
      }}
    >
      {children}
    </div>
  );
};
