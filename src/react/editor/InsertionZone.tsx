/**
 * InsertionZone – lightweight inline drop zone for inserting before/after components.
 */

import React from "react";
import { useDrop } from "react-dnd";
import {
  EmailComponent,
  ColumnsComponent,
  ComponentType,
} from "../../core";
import { useEmailEditor, generateComponentId } from "../context";
import { ItemTypes, componentTemplates } from "../constants";

export const InsertionZone: React.FC<{ insertIndex: number }> = ({
  insertIndex,
}) => {
  const { addComponent, insertCustomBlock } = useEmailEditor();
  const [{ isOver }, drop] = useDrop({
    accept: ItemTypes.NEW_COMPONENT,
    drop: (item: {
      componentType?: string;
      customBlockId?: string;
      sectionConfig?: Record<string, number>;
    }) => {
      if (item.customBlockId) {
        insertCustomBlock(item.customBlockId, insertIndex);
        return;
      }

      // Handle section config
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
        addComponent(newComponent, insertIndex);
        return;
      }

      const type = item.componentType as ComponentType;
      const template = componentTemplates[type];
      if (!template) return;
      const newComponent: EmailComponent = {
        id: generateComponentId(),
        type,
        props: template.props || {},
        ...(template.children !== undefined && { children: template.children }),
      };
      addComponent(newComponent, insertIndex);
    },
    collect: (monitor) => ({ isOver: monitor.isOver() }),
  });
  return (
    <div
      ref={drop as unknown as React.Ref<HTMLDivElement>}
      style={{
        height: isOver ? 15 : 8,
        margin: "4px 0",
        borderRadius: 4,
        background: isOver ? "#afd5ff" : "transparent",
        transition: "background 0.15s",
      }}
    />
  );
};
