/**
 * Canvas-related types
 */
import React, { ReactNode } from "react";
import { EmailComponent } from "../../core";

export interface CanvasDropZoneProps {
  children: React.ReactNode;
  maxWidth?: string;
}

export interface ColumnDropZoneProps {
  columnIndex: number;
  parentId: string;
  children?: ReactNode;
  onDropComponent: (
    item: { id?: string; componentType?: string },
    columnIndex: number,
  ) => void;
}

export interface DraggableComponentProps {
  component: EmailComponent;
  index: number;
  children: React.ReactNode;
}

export interface DropMessage {
  id: string;
  text: string;
  createdAt: number;
}

export interface DropFeedbackContextType {
  messages: DropMessage[];
  pushMessage: (text: string) => void;
}
