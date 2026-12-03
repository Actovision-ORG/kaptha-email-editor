/**
 * Draggable Component
 */

import React, { useRef } from "react";
import { useDrag, useDrop } from "react-dnd";
import { useEmailEditor } from "../context";
import { ItemTypes } from "../constants";
import type { DraggableComponentProps } from "../types";

export const DraggableComponent: React.FC<DraggableComponentProps> = ({
  component,
  index,
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { moveComponent, selectedComponent, setSelectedComponent } =
    useEmailEditor();

  const [{ isDragging }, drag] = useDrag({
    type: ItemTypes.COMPONENT,
    item: { index, id: component.id },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver }, drop] = useDrop({
    accept: [ItemTypes.COMPONENT, ItemTypes.NEW_COMPONENT],
    hover: (item: { index: number; id: string }) => {
      // Only handle hover for COMPONENT type (reordering existing components)
      if (!ref.current || !item.index) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;

      if (dragIndex === hoverIndex) {
        return;
      }

      moveComponent(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
    drop: () => {
      // Don't handle drop - let it bubble to nested drop zones
      return undefined;
    },
    collect: (monitor) => ({
      isOver: monitor.isOver({ shallow: true }),
    }),
  });

  drag(drop(ref));

  const isSelected = selectedComponent === component.id;

  return (
    <div
      ref={ref}
      className={
        isSelected ? "eb-component-card selected" : "eb-component-card"
      }
      onClick={(e) => {
        e.stopPropagation();
        setSelectedComponent(component.id);
      }}
      style={{
        opacity: isDragging ? 0.5 : 1,
        cursor: "move",
      }}
    >
      {children}
    </div>
  );
};
