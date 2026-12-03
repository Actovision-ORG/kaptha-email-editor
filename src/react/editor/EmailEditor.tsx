/**
 * EmailEditor – public entry component with ref forwarding.
 */

import React, { forwardRef, useImperativeHandle } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { EmailEditorProvider, useEmailEditor } from "../context";
import { DropFeedbackProvider } from "../canvas";
import { EmailComponent, MJMLConverter } from "../../core";
import { EmailEditorContent } from "./EmailEditorContent";
import { generateBasicHTML } from "../modals/ExportModal";
import type { EmailEditorProps, EmailEditorHandle } from "../types";
import "../assets/css/EmailEditor.css";

export type { EmailEditorProps, EmailEditorHandle };

const EmailEditorWithRef = forwardRef<EmailEditorHandle, EmailEditorProps>(
  (
    {
      initialDesign,
      customBlocks,
      variables,
      isDarkMode,
      exportButton,
      saveButton,
      showPoweredBy,
      onSave,
      onChange,
      height = "100vh",
      style,
    },
    ref,
  ) => {
    const editorRef = React.useRef<EmailEditorHandle | null>(null);

    // Expose methods via ref
    useImperativeHandle(ref, () => ({
      loadDesign: (design: { components: EmailComponent[] }) => {
        editorRef.current?.loadDesign(design);
      },
      saveDesign: () => {
        return editorRef.current?.saveDesign() || { components: [] };
      },
      exportHtml: async () => {
        return editorRef.current?.exportHtml() || { html: "", mjml: "" };
      },
      exportMjml: () => {
        return editorRef.current?.exportMjml() || "";
      },
      exportJson: () => {
        return editorRef.current?.exportJson() || { components: [] };
      },
    }));

    return (
      <DndProvider backend={HTML5Backend}>
        <DropFeedbackProvider>
          <EmailEditorProvider
            {...(initialDesign && { initialDesign })}
            {...(customBlocks && { customBlocks })}
            {...(variables && { variables })}
          >
            <EmailEditorContentWithMethods
              ref={editorRef}
              {...(onSave && { onSave })}
              {...(onChange && { onChange })}
              height={height}
              isDarkMode={isDarkMode}
              exportButton={exportButton}
              saveButton={saveButton}
              {...(showPoweredBy !== undefined && { showPoweredBy })}
              {...(style && { style })}
            />
          </EmailEditorProvider>
        </DropFeedbackProvider>
      </DndProvider>
    );
  },
);

EmailEditorWithRef.displayName = "EmailEditor";

export const EmailEditor = EmailEditorWithRef;

const EmailEditorContentWithMethods = forwardRef<
  EmailEditorHandle,
  Pick<
    EmailEditorProps,
    | "onSave"
    | "onChange"
    | "height"
    | "style"
    | "isDarkMode"
    | "exportButton"
    | "saveButton"
    | "showPoweredBy"
  >
>((props, ref) => {
  const { components, setComponents, designSystem } = useEmailEditor();
  const mjmlConverter = React.useMemo(() => new MJMLConverter(), []);

  useImperativeHandle(ref, () => ({
    loadDesign: (design: { components: EmailComponent[] }) => {
      setComponents(design.components);
    },
    saveDesign: () => {
      return { components };
    },
    exportHtml: async () => {
      const mjml = mjmlConverter.templateToMJML({ name: "Export", components });
      let html: string;
      try {
        html = await mjmlConverter.mjmlToHTML(mjml);
      } catch {
        // Browser environment: MJML server-side not available, use basic HTML generation
        console.warn(
          "[Kaptha] MJML-to-HTML conversion unavailable in browser. Using basic HTML fallback. Configure mjmlApiEndpoint for full MJML rendering.",
        );
        html = generateBasicHTML(components, designSystem);
      }
      return { html, mjml };
    },
    exportMjml: () => {
      return mjmlConverter.templateToMJML({ name: "Export", components });
    },
    exportJson: () => {
      return { components };
    },
  }));

  return <EmailEditorContent {...props} />;
});

EmailEditorContentWithMethods.displayName = "EmailEditorContentWithMethods";
