import React from "react";
import {
  EmailComponent,
  ColumnsComponent,
  ColumnSettings,
  ComponentType,
  log,
} from "../../core";
import { useEmailEditor, generateComponentId } from "../context";
import { ColumnDropZone, DraggableComponent, useDropFeedback } from "../canvas";
import { ComponentRenderer } from "./ComponentRenderer";
import { componentTemplates } from "../constants";
import type { ColumnsRendererProps } from "../types";

export const ColumnsRenderer: React.FC<ColumnsRendererProps> = ({
  component: initialComponent,
  isPreviewMode = false,
}) => {
  const { components, updateComponent, moveComponent, setSelectedComponent } =
    useEmailEditor();
  let pushMessage: (text: string) => void = () => {};
  try {
    // Provider may not exist in some embedding contexts
    pushMessage = useDropFeedback().pushMessage;
  } catch {}

  // Find the latest version of this component from context
  const findComponentById = React.useCallback(
    (comps: EmailComponent[], id: string): EmailComponent | null => {
      for (const comp of comps) {
        if (comp.id === id) {
          log.debug(
            "[findComponentById] FOUND component:",
            comp.id,
            "type:",
            comp.type,
            "data:",
            comp,
          );
          return comp;
        }
        if (comp.type === "columns") {
          const colComp = comp as ColumnsComponent;
          for (let i = 1; i <= 4; i++) {
            const colKey = `column${i}` as keyof ColumnsComponent;
            if (colComp[colKey]) {
              const found = findComponentById(
                colComp[colKey] as EmailComponent[],
                id,
              );
              if (found) return found;
            }
          }
        }
        if (Array.isArray(comp.children)) {
          const found = findComponentById(comp.children, id);
          if (found) return found;
        }
      }
      log.debug("[findComponentById] NOT FOUND in", comps.length, "components");
      return null;
    },
    [],
  );

  // Always use the latest component from context
  const component = React.useMemo(() => {
    log.debug(
      "[ColumnsRenderer] Looking for component:",
      initialComponent.id,
      "in",
      components.length,
      "top-level components",
    );
    return (
      (findComponentById(
        components,
        initialComponent.id,
      ) as ColumnsComponent) || initialComponent
    );
  }, [components, initialComponent.id, findComponentById]);

  log.debug(
    "[ColumnsRenderer] Rendering with component:",
    component.id,
    "column1:",
    component.column1,
    "column2:",
    component.column2,
  );

  // Calculate column widths
  const getColumnWidths = () => {
    const {
      columnCount,
      width1 = 0,
      width2 = 0,
      width3 = 0,
      width4 = 0,
    } = component.props;
    const widths = [width1, width2, width3, width4].slice(0, columnCount);

    // If all widths are 0, use auto-equal distribution
    const totalWidth = widths.reduce((sum, w) => sum + w, 0);
    if (totalWidth === 0) {
      return Array(columnCount).fill(`${100 / columnCount}fr`);
    }

    return widths.map((w) => `${w}fr`);
  };

  const handleDropInColumn = (
    item: { id?: string; componentType?: string },
    columnIndex: number,
  ) => {
    const columnKey = `column${columnIndex + 1}` as keyof ColumnsComponent;
    const columnComponents = (component[columnKey] as EmailComponent[]) || [];

    log.debug("[ColumnsRenderer.handleDropInColumn] START", {
      item,
      columnIndex,
      columnKey,
      currentColumnLength: columnComponents.length,
      componentId: component.id,
    });

    // Check if it's an existing component being moved (has an id property)
    if (item.id && !item.componentType) {
      log.debug(
        "[ColumnsRenderer] Detected existing component move (has id, no componentType)",
      );
      // Moving existing component
      // Remove from source and add to target column
      // This would need more complex logic to handle cross-column moves
      log.debug(
        "Moving existing component to column",
        columnIndex,
        "item:",
        item,
      );
      // TODO: Implement moving existing components between columns
      return;
    }

    // Adding new component from toolbar - use template with default props
    if (!item.componentType) {
      log.error(
        "[ColumnsRenderer] ERROR: Invalid drop item - no componentType:",
        item,
      );
      return;
    }

    log.debug("[ColumnsRenderer] Looking for template:", item.componentType);
    const template = componentTemplates[item.componentType as ComponentType];
    if (!template) {
      log.error(
        "[ColumnsRenderer] ERROR: No template found for:",
        item.componentType,
      );
      return;
    }

    log.debug("[ColumnsRenderer] Template found:", template);

    const defaultProps = template?.props ? { ...template.props } : {};
    const newComponent: EmailComponent = {
      ...template,
      id: generateComponentId(),
      type: item.componentType,
      props: defaultProps,
    } as EmailComponent;

    const updatedColumn = [...columnComponents, newComponent];
    log.debug("[ColumnsRenderer] Created new component:", newComponent);
    log.debug(
      "[ColumnsRenderer] Updated column will have",
      updatedColumn.length,
      "components",
    );
    log.debug("[ColumnsRenderer] Calling updateComponent with:", {
      id: component.id,
      updates: { [columnKey]: updatedColumn },
    });

    updateComponent(component.id, {
      [columnKey]: updatedColumn,
    });

    // Select the newly added component to open its property editor
    setSelectedComponent(newComponent.id);

    // Feedback toast
    pushMessage(`Added ${item.componentType} to column ${columnIndex + 1}`);
    log.debug("[ColumnsRenderer.handleDropInColumn] COMPLETE");
  };

  const renderColumn = (columnIndex: number) => {
    const columnKey = `column${columnIndex + 1}` as keyof ColumnsComponent;
    const settingsKey =
      `columnSettings${columnIndex + 1}` as keyof typeof component.props;
    const columnComponents = (component[columnKey] as EmailComponent[]) || [];
    const columnSettings =
      (component.props[settingsKey] as ColumnSettings) || {};

    log.debug("[renderColumn]", columnKey, "components:", columnComponents);

    // Preview mode: render clean without drag/drop wrappers
    if (isPreviewMode) {
      return (
        <div
          key={columnIndex}
          style={{
            backgroundColor: columnSettings.backgroundColor || "transparent",
            textAlign: columnSettings.align || "left",
          }}
        >
          {columnComponents.length > 0 &&
            columnComponents.map((child) => (
              <ComponentRenderer
                key={child.id}
                component={child}
                isPreviewMode={isPreviewMode}
              />
            ))}
        </div>
      );
    }

    return (
      <div
        key={columnIndex}
        className="eb-column"
        style={{
          backgroundColor: columnSettings.backgroundColor || "transparent",
          textAlign: columnSettings.align || "left",
        }}
      >
        <ColumnDropZone
          columnIndex={columnIndex}
          parentId={component.id}
          onDropComponent={handleDropInColumn}
        >
          {columnComponents.length > 0 &&
            columnComponents.map((child, index) => (
              <DraggableComponent
                key={child.id}
                component={child}
                index={index}
              >
                <ComponentRenderer
                  component={child}
                  isPreviewMode={isPreviewMode}
                />
              </DraggableComponent>
            ))}
        </ColumnDropZone>
      </div>
    );
  };

  const columnWidths = getColumnWidths();
  const { columnCount, backgroundColor } = component.props;

  return (
    <div
      className="eb-columns"
      style={{
        display: "grid",
        gridTemplateColumns: columnWidths.join(" "),
        gap: "10px",
        backgroundColor: backgroundColor || "transparent",
      }}
    >
      {Array.from({ length: columnCount }).map((_, index) =>
        renderColumn(index),
      )}
    </div>
  );
};
