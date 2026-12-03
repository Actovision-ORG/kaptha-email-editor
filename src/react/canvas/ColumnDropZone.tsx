import React from "react";
import { useDrop } from "react-dnd";
import { ItemTypes } from "../constants";
import { log } from "../../core";
import type { ColumnDropZoneProps } from "../types";

export const ColumnDropZone: React.FC<ColumnDropZoneProps> = ({
  columnIndex,
  parentId,
  children,
  onDropComponent,
}) => {
  const [{ isOver, canDrop }, drop] = useDrop({
    accept: [ItemTypes.NEW_COMPONENT, ItemTypes.COMPONENT],
    drop: (item: { id?: string; componentType?: string }, monitor) => {
      log.debug("[ColumnDropZone] Drop triggered!", {
        item,
        columnIndex,
        parentId,
        didDrop: monitor.didDrop(),
        itemType: monitor.getItemType(),
      });

      if (monitor.didDrop()) {
        log.debug(
          "[ColumnDropZone] Already handled by nested target, ignoring",
        );
        return; // Already handled by a nested drop target
      }

      log.debug("[ColumnDropZone] Calling onDropComponent");
      onDropComponent(item, columnIndex);

      // Return a truthy value to indicate drop was handled and prevent bubbling
      return { dropped: true };
    },
    collect: (monitor) => ({
      isOver: monitor.isOver({ shallow: true }),
      canDrop: monitor.canDrop(),
    }),
  });

  const isActive = isOver && canDrop;

  return (
    <div
      ref={drop as unknown as React.Ref<HTMLDivElement>}
      className={isOver ? "eb-column-dropzone active" : "eb-column-dropzone"}
      style={{
        minHeight: "100px",
        position: "relative",
      }}
    >
      {children || (
        <div
          style={{
            textAlign: "center",
            color: "#6c757d",
            padding: "10px",
            fontSize: "14px",
          }}
        >
          {isActive ? "Drop here" : "Drop components here"}
        </div>
      )}
    </div>
  );
};
