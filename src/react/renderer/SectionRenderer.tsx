import React from "react";
import { EmailComponent, log } from "../../core";
import { useEmailEditor } from "../context";
import { ComponentRenderer } from "./ComponentRenderer";

/**
 * Section renderer with clickable children
 */
export const SectionRenderer: React.FC<{
  component: EmailComponent;
  isPreviewMode: boolean;
}> = ({ component, isPreviewMode }) => {
  const { selectedComponent, setSelectedComponent } = useEmailEditor();
  log.debug("[SectionRenderer] component:", component);
  return (
    <div
      style={{
        backgroundColor: component.props.backgroundColor || "transparent",
        padding: component.props.padding || "20px",
      }}
    >
      {(component.children || []).map(
        (child: EmailComponent, index: number) => {
          const isSelected = selectedComponent === child.id;

          // Preview mode: clean render without editor classes
          if (isPreviewMode) {
            return (
              <div key={child.id || index}>
                <ComponentRenderer
                  component={child}
                  isPreviewMode={isPreviewMode}
                />
              </div>
            );
          }

          return (
            <div
              key={child.id || index}
              className={
                isSelected ? "eb-component-card selected" : "eb-component-card"
              }
              onClick={(e) => {
                e.stopPropagation();
                setSelectedComponent(child.id);
              }}
              style={{
                cursor: "pointer",
              }}
            >
              <ComponentRenderer
                component={child}
                isPreviewMode={isPreviewMode}
              />
            </div>
          );
        },
      )}
    </div>
  );
};
