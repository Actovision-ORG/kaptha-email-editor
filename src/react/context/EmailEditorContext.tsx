/**
 * Email Builder Context
 */

import React, { createContext, useContext, useState } from "react";
import {
  EmailComponent,
  ColumnsComponent,
  EmailTemplate,
  EmailDesign,
  MergeTag,
  DesignSystem,
  defaultDesignSystem,
  log,
} from "../../core";
import type {
  CustomBlock,
  EmailEditorContextType,
  EmailEditorProviderProps,
} from "../types";

// ID counter for deterministic IDs in E2E tests
let __idCounter = 0;

// Generate component ID (deterministic for E2E tests if enabled)
export const generateComponentId = () => {
  const deterministic =
    typeof window !== "undefined" &&
    (window as unknown as Record<string, unknown>).__E2E_DETERMINISTIC_IDS;
  if (deterministic) {
    __idCounter += 1;
    return `comp-${__idCounter}`;
  }
  return `comp-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

export type { CustomBlock };

export const EmailEditorContext = createContext<
  EmailEditorContextType | undefined
>(undefined);

export const useEmailEditor = () => {
  const context = useContext(EmailEditorContext);
  if (!context) {
    throw new Error("useEmailEditor must be used within EmailEditorProvider");
  }
  return context;
};

export const EmailEditorProvider: React.FC<EmailEditorProviderProps> = ({
  children,
  initialDesign,
  customBlocks = [],
  variables = [],
}) => {
  log.debug("[EmailEditorProvider] customBlocks:", customBlocks);

  const [components, setComponentsState] = useState<EmailComponent[]>(
    initialDesign?.components || [],
  );
  const [selectedComponent, setSelectedComponent] = useState<string | null>(
    null,
  );
  const [mergeTags, setMergeTags] = useState<MergeTag[]>([]);
  const [template, setTemplateState] = useState<EmailTemplate>({
    name: "Untitled",
    components: initialDesign?.components || [],
  });

  // History management for undo/redo
  const [history, setHistory] = useState<EmailComponent[][]>([
    [...(initialDesign?.components || [])],
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Design System
  const [designSystem, setDesignSystem] =
    useState<DesignSystem>(defaultDesignSystem);

  // Helper to deep clone components
  const deepCloneComponents = (src: EmailComponent[]): EmailComponent[] => {
    return src.map((c) => JSON.parse(JSON.stringify(c)));
  };

  // Insert custom block into canvas
  const insertCustomBlock = (blockId: string, index?: number) => {
    const block = customBlocks.find((b) => b.id === blockId);
    if (!block) return;
    const cloned = deepCloneComponents(block.components);
    const newComponents = [...components];
    if (index !== undefined) {
      // Insert maintaining order
      cloned.forEach((comp, i) => {
        newComponents.splice(index + i, 0, comp);
      });
    } else {
      newComponents.push(...cloned);
    }
    setComponents(newComponents);
  };

  // Update history when components change (debounced to avoid too many history entries)
  const updateHistory = (newComponents: EmailComponent[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push([...newComponents]);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const setComponents = (newComponents: EmailComponent[]) => {
    setComponentsState(newComponents);
    updateHistory(newComponents);
  };

  const addComponent = (component: EmailComponent, index?: number) => {
    const newComponents = [...components];
    if (index !== undefined) {
      newComponents.splice(index, 0, component);
    } else {
      newComponents.push(component);
    }
    setComponents(newComponents);
  };

  const removeComponent = (id: string) => {
    // Recursively remove component from nested structures
    const removeComponentDeep = (comps: EmailComponent[]): EmailComponent[] => {
      return comps
        .filter((comp) => {
          if (comp.id === id) return false; // Remove this component
          return true;
        })
        .map((comp) => {
          // Check in section children
          if (comp.type === "section" && comp.children) {
            return { ...comp, children: removeComponentDeep(comp.children) };
          }

          // Check in columns
          if (comp.type === "columns") {
            const columnsComp = comp as ColumnsComponent;
            const updated = { ...columnsComp } as ColumnsComponent;
            for (let i = 1; i <= 4; i++) {
              const colKey = `column${i}` as
                | "column1"
                | "column2"
                | "column3"
                | "column4";
              const colArray = columnsComp[colKey];
              if (colArray && Array.isArray(colArray)) {
                Object.assign(updated, {
                  [colKey]: removeComponentDeep(colArray),
                });
              }
            }
            return updated;
          }

          return comp;
        });
    };

    const newComponents = removeComponentDeep(components);
    setComponents(newComponents);
    if (selectedComponent === id) {
      setSelectedComponent(null);
    }
  };

  // Deep clone a component with new IDs
  const deepCloneComponent = (comp: EmailComponent): EmailComponent => {
    const cloned = {
      ...comp,
      id: generateComponentId(),
    } as EmailComponent;

    // Clone children (for sections)
    if (comp.children && Array.isArray(comp.children)) {
      cloned.children = comp.children.map((child) => deepCloneComponent(child));
    }

    // Clone columns
    if (comp.type === "columns") {
      const columnsComp = comp as ColumnsComponent;
      for (let i = 1; i <= 4; i++) {
        const colKey = `column${i}` as
          | "column1"
          | "column2"
          | "column3"
          | "column4";
        const colArray = columnsComp[colKey];
        if (colArray && Array.isArray(colArray)) {
          Object.assign(cloned, {
            [colKey]: colArray.map((child: EmailComponent) =>
              deepCloneComponent(child),
            ),
          });
        }
      }
    }

    return cloned;
  };

  // Find component and its parent info for cloning
  const findComponentWithContext = (
    comps: EmailComponent[],
    id: string,
    parentInfo?: { parent: EmailComponent; key: string; index: number },
  ): {
    component: EmailComponent | null;
    parentInfo?: { parent: EmailComponent; key: string; index: number };
    topLevelIndex?: number;
  } => {
    for (let i = 0; i < comps.length; i++) {
      const comp = comps[i];
      if (!comp) continue;

      if (comp.id === id) {
        return {
          component: comp,
          ...(parentInfo && { parentInfo }),
          ...(parentInfo === undefined && { topLevelIndex: i }),
        };
      }

      // Check in section children
      if (comp.type === "section" && comp.children) {
        for (let j = 0; j < comp.children.length; j++) {
          const child = comp.children[j];
          if (!child) continue;

          const result = findComponentWithContext([child], id, {
            parent: comp,
            key: "children",
            index: j,
          });
          if (result.component) return result;
        }
      }

      // Check in columns
      if (comp.type === "columns") {
        const columnsComp = comp as ColumnsComponent;
        for (let colIdx = 1; colIdx <= 4; colIdx++) {
          const colKey = `column${colIdx}` as
            | "column1"
            | "column2"
            | "column3"
            | "column4";
          const column = columnsComp[colKey];
          if (column && Array.isArray(column)) {
            for (let j = 0; j < column.length; j++) {
              const colItem = column[j];
              if (!colItem) continue;

              const result = findComponentWithContext([colItem], id, {
                parent: comp,
                key: colKey,
                index: j,
              });
              if (result.component) return result;
            }
          }
        }
      }
    }
    return { component: null };
  };

  const cloneComponent = (id: string) => {
    const { component, parentInfo, topLevelIndex } = findComponentWithContext(
      components,
      id,
    );
    if (!component) return;

    const cloned = deepCloneComponent(component);

    if (topLevelIndex !== undefined) {
      // Top-level component - insert after original
      const newComponents = [...components];
      newComponents.splice(topLevelIndex + 1, 0, cloned);
      setComponents(newComponents);
    } else if (parentInfo) {
      // Nested component - insert after original in parent
      const newComponents = updateComponentDeep(
        components,
        parentInfo.parent.id,
        (() => {
          if (parentInfo.key === "children") {
            const newChildren = [...(parentInfo.parent.children || [])];
            newChildren.splice(parentInfo.index + 1, 0, cloned);
            return { children: newChildren };
          } else {
            // Column
            const column = [
              ...((parentInfo.parent as ColumnsComponent)[
                parentInfo.key as "column1" | "column2" | "column3" | "column4"
              ] || []),
            ];
            column.splice(parentInfo.index + 1, 0, cloned);
            return { [parentInfo.key]: column };
          }
        })(),
      );
      setComponents(newComponents);
    }

    // Select the cloned component
    setSelectedComponent(cloned.id);
  };

  // Recursively update a component by id in the tree
  const updateComponentDeep = (
    comps: EmailComponent[],
    id: string,
    updates: Partial<EmailComponent>,
    path: string = "",
  ): EmailComponent[] => {
    return comps.map((comp, idx) => {
      const currentPath = path
        ? `${path} > ${comp.type}[${comp.id}]`
        : `${comp.type}[${comp.id}]`;
      if (comp.id === id) {
        log.debug(
          "[updateComponentDeep] MATCH at",
          currentPath,
          "Applying updates:",
          updates,
        );
        log.debug(
          "[updateComponentDeep] comp BEFORE:",
          JSON.stringify(comp, null, 2),
        );
        // For columns, always create new arrays for columns if present in updates
        if (comp.type === "columns") {
          const colComp = comp as ColumnsComponent;
          const newObj = { ...colComp } as Record<string, unknown>;
          for (let i = 1; i <= 4; i++) {
            const colKey = `column${i}` as
              | "column1"
              | "column2"
              | "column3"
              | "column4";
            const u = updates as Record<string, unknown>;
            if (u[colKey]) {
              // Always create a new array reference
              newObj[colKey] = Array.isArray(u[colKey])
                ? [...(u[colKey] as EmailComponent[])]
                : u[colKey];
              log.debug(
                "[updateComponentDeep]",
                colKey,
                "updated to:",
                newObj[colKey],
              );
            }
          }
          const result = { ...newObj, ...updates };
          log.debug(
            "[updateComponentDeep] comp AFTER:",
            JSON.stringify(result, null, 2),
          );
          return result as unknown as EmailComponent;
        }
        return { ...comp, ...updates } as EmailComponent;
      }
      // Handle columns children
      if (comp.type === "columns") {
        const colComp = comp as ColumnsComponent;
        const updated = { ...colComp } as ColumnsComponent;
        for (let i = 1; i <= 4; i++) {
          const colKey = `column${i}` as
            | "column1"
            | "column2"
            | "column3"
            | "column4";
          if (colComp[colKey]) {
            // Always create a new array reference for columns
            Object.assign(updated, {
              [colKey]: updateComponentDeep(
                [...colComp[colKey]!],
                id,
                updates,
                `${currentPath} > ${colKey}`,
              ),
            });
          }
        }
        return updated;
      }
      // Handle generic children
      if (Array.isArray(comp.children) && comp.children.length > 0) {
        return {
          ...comp,
          children: updateComponentDeep(
            [...comp.children],
            id,
            updates,
            `${currentPath} > children`,
          ),
        };
      }
      return comp;
    });
  };

  const updateComponent = (id: string, updates: Partial<EmailComponent>) => {
    log.debug("[updateComponent] Called with id:", id, "updates:", updates);
    const newComponents = updateComponentDeep(components, id, updates);
    log.debug(
      "[updateComponent] Setting new components:",
      JSON.stringify(newComponents, null, 2),
    );
    setComponents(newComponents);
  };

  const moveComponent = (dragIndex: number, hoverIndex: number) => {
    const newComponents = [...components];
    const [removed] = newComponents.splice(dragIndex, 1);
    if (removed) {
      newComponents.splice(hoverIndex, 0, removed);
      setComponents(newComponents);
    }
  };

  const undo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const prevState = history[newIndex];
      if (prevState) {
        setComponentsState(prevState);
      }
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      const nextState = history[newIndex];
      if (nextState) {
        setComponentsState(nextState);
      }
    }
  };

  const addMergeTagsHandler = (tags: MergeTag[]) => {
    setMergeTags((prev) => [...prev, ...tags]);
  };

  const setTemplate = (newTemplate: EmailTemplate) => {
    setTemplateState(newTemplate);
    setComponents(newTemplate.components || []);
  };

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  return (
    <EmailEditorContext.Provider
      value={{
        components,
        setComponents,
        addComponent,
        removeComponent,
        updateComponent,
        cloneComponent,
        moveComponent,
        selectedComponent,
        setSelectedComponent,
        mergeTags,
        addMergeTags: addMergeTagsHandler,
        template,
        setTemplate,
        undo,
        redo,
        canUndo,
        canRedo,
        designSystem,
        setDesignSystem,
        customBlocks,
        insertCustomBlock,
        variables,
      }}
    >
      {children}
    </EmailEditorContext.Provider>
  );
};
