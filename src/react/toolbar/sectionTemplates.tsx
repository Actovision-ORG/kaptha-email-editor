import React from "react";
import {
  LayoutPanelLeft,
  FileText,
  LayoutGrid,
  Columns3,
  Columns4,
} from "lucide-react";
import type { SectionTemplate } from "../types";
export type { SectionTemplate };

export const sectionTemplates: SectionTemplate[] = [
  // Priority templates
  {
    name: "2 Cols (30/70)",
    icon: <LayoutPanelLeft size={18} />,
    config: { columnCount: 2, width1: 30, width2: 70 },
  },
  {
    name: "2 Cols (70/30)",
    icon: <LayoutPanelLeft size={18} style={{ transform: "scaleX(-1)" }} />,
    config: { columnCount: 2, width1: 70, width2: 30 },
  },
  {
    name: "3 Cols (20/40/40)",
    icon: <Columns3 size={18} />,
    config: { columnCount: 3, width1: 20, width2: 40, width3: 40 },
  },
  {
    name: "3 Cols (40/20/40)",
    icon: <Columns3 size={18} />,
    config: { columnCount: 3, width1: 40, width2: 20, width3: 40 },
  },

  // Standard templates
  {
    name: "Blank",
    icon: <FileText size={18} />,
    config: { columnCount: 1, width1: 100 },
  },
  {
    name: "2 Cols (50/50)",
    icon: <LayoutGrid size={18} />,
    config: { columnCount: 2, width1: 50, width2: 50 },
  },
  {
    name: "3 Cols (33/33/33)",
    icon: <Columns3 size={18} />,
    config: { columnCount: 3, width1: 33, width2: 33, width3: 34 },
  },
  {
    name: "4 Cols (25×4)",
    icon: <Columns4 size={18} />,
    config: { columnCount: 4, width1: 25, width2: 25, width3: 25, width4: 25 },
  },
  {
    name: "2 Cols (33/67)",
    icon: <LayoutPanelLeft size={18} />,
    config: { columnCount: 2, width1: 33, width2: 67 },
  },
  {
    name: "2 Cols (67/33)",
    icon: <LayoutPanelLeft size={18} style={{ transform: "scaleX(-1)" }} />,
    config: { columnCount: 2, width1: 67, width2: 33 },
  },

  // Additional templates
  {
    name: "3 Cols (20/20/60)",
    icon: <Columns3 size={18} />,
    config: { columnCount: 3, width1: 20, width2: 20, width3: 60 },
  },
  {
    name: "3 Cols (60/20/20)",
    icon: <Columns3 size={18} />,
    config: { columnCount: 3, width1: 60, width2: 20, width3: 20 },
  },
  {
    name: "4 Cols (20/30/30/20)",
    icon: <Columns4 size={18} />,
    config: { columnCount: 4, width1: 20, width2: 30, width3: 30, width4: 20 },
  },
  {
    name: "4 Cols (10/40/40/10)",
    icon: <Columns4 size={18} />,
    config: { columnCount: 4, width1: 10, width2: 40, width3: 40, width4: 10 },
  },
];
