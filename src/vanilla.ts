/**
 * Kaptha Email Editor – framework-agnostic API.
 *
 * Mounts the editor into any DOM element, for apps that don't use React
 * (Vue, Svelte, Angular, plain HTML). Available as:
 *   - `import { createEditor } from "@actovision/kaptha-email-editor/vanilla"`
 *   - a `<script>` tag build exposing `window.KapthaEmailEditor`
 *
 * No API key, no network calls: the editor renders immediately.
 */

import * as React from "react";
import * as ReactDOM from "react-dom/client";
import { flushSync } from "react-dom";
import { EmailEditor } from "./react/editor";
import type { EmailEditorHandle } from "./react/types";
import type { EmailComponent, EmailDesign, EmailTemplate } from "./core/types";
import type { EmailBuilderVariable } from "./core/utils/variables";
import { warnApiKeyDeprecated } from "./deprecations";

export * from "./core";

declare const __KAPTHA_VERSION__: string;
export const version: string =
  typeof __KAPTHA_VERSION__ !== "undefined" ? __KAPTHA_VERSION__ : "0.0.0-dev";

export interface VanillaEditorOptions {
  container: HTMLElement | string;
  /**
   * @deprecated No longer used. The editor is fully open source and needs no
   * key. Accepted (and ignored) so existing integrations keep working.
   */
  apiKey?: string;
  /** @deprecated Not applied; size the container element instead. */
  minHeight?: string;
  customBlocks?: Array<{
    id: string;
    name: string;
    category?: string;
    thumbnail?: string;
    components: EmailComponent[];
  }>;
  initialDesign?: EmailDesign;
  /**
   * User-defined variables made available for insertion into text-based
   * fields. Each is `{ label, value }`; the editor wraps `value` into the
   * `{{value}}` placeholder format internally.
   */
  variables?: EmailBuilderVariable[];
  isDarkMode?: boolean;
  exportButton?: boolean;
  saveButton?: boolean;
  /** Show the "Powered by Actovision" credit (default true). Not required by the license. */
  showPoweredBy?: boolean;
  onReady?: () => void;
  onLoad?: (design: EmailDesign) => void;
  onChange?: (design: EmailDesign) => void;
  onSave?: (template: EmailTemplate) => void;
  onError?: (error: Error) => void;
}

type Listener = (...args: unknown[]) => void;

export class KapthaEmailEditor {
  private container: HTMLElement;
  private reactRoot: ReactDOM.Root | null = null;
  private editorRef = React.createRef<EmailEditorHandle>();
  private options: VanillaEditorOptions;
  private eventListeners: Map<string, Listener[]> = new Map();
  private isDarkMode: boolean;
  private exportButton: boolean;
  private saveButton: boolean;

  /** Use `createEditor()` or `KapthaEmailEditor.create()` instead. */
  private constructor(options: VanillaEditorOptions) {
    this.options = options;

    if (typeof options.container === "string") {
      const el = document.querySelector(options.container);
      if (!el) {
        const error = new Error(
          `Container element not found: ${options.container}`,
        );
        options.onError?.(error);
        throw error;
      }
      this.container = el as HTMLElement;
    } else {
      this.container = options.container;
    }

    if (options.apiKey !== undefined) warnApiKeyDeprecated();

    this.isDarkMode = options.isDarkMode ?? false;
    this.exportButton = options.exportButton ?? true;
    this.saveButton = options.saveButton ?? true;
  }

  /**
   * Create and mount an editor. Returns synchronously; `onReady` fires once
   * the editor's methods are usable.
   */
  static create(options: VanillaEditorOptions): KapthaEmailEditor {
    const editor = new KapthaEmailEditor(options);
    editor.init();
    return editor;
  }

  private init(): void {
    this.reactRoot = ReactDOM.createRoot(this.container);
    // Render synchronously so the editor ref is attached before onReady.
    flushSync(() => this.renderEditor());
    // Keep onReady async (as before) so callers can store the instance first.
    setTimeout(() => this.options.onReady?.(), 0);
  }

  private renderEditor(): void {
    if (!this.reactRoot) return;

    this.reactRoot.render(
      React.createElement(EmailEditor, {
        ref: this.editorRef,
        ...(this.options.initialDesign && {
          initialDesign: this.options.initialDesign,
        }),
        customBlocks: this.options.customBlocks || [],
        variables: this.options.variables || [],
        isDarkMode: this.isDarkMode,
        exportButton: this.exportButton,
        saveButton: this.saveButton,
        showPoweredBy: this.options.showPoweredBy ?? true,
        onChange: (components: EmailComponent[]) => {
          const design: EmailDesign = { components };
          this.emit("change", design);
          this.options.onChange?.(design);
        },
        onSave: (template: EmailTemplate) => {
          this.emit("save", template);
          this.options.onSave?.(template);
        },
      }),
    );
  }

  /** Switch dark mode on or off. */
  setDarkMode(isDark: boolean): void {
    this.isDarkMode = isDark;
    this.renderEditor();
  }

  /** Replace the current design. */
  loadDesign(design: EmailDesign): void {
    this.editorRef.current?.loadDesign(design);
  }

  /** Current design as JSON. */
  saveDesign(): EmailDesign {
    return this.editorRef.current?.saveDesign() ?? { components: [] };
  }

  /** Export as HTML and MJML. */
  async exportHtml(): Promise<{ html: string; mjml: string }> {
    return (await this.editorRef.current?.exportHtml()) ?? { html: "", mjml: "" };
  }

  /** Export as MJML. */
  exportMjml(): string {
    return this.editorRef.current?.exportMjml() ?? "";
  }

  /** Export as JSON (same as `saveDesign`). */
  exportJson(): EmailDesign {
    return this.saveDesign();
  }

  /** @deprecated Always returns "". Workspaces came from the removed key check. */
  getWorkspaceId(): string {
    return "";
  }

  /** @deprecated Always returns null. Domains came from the removed key check. */
  getValidatedDomain(): string | null {
    return null;
  }

  addEventListener(event: string, callback: Listener): void {
    if (!this.eventListeners.has(event)) this.eventListeners.set(event, []);
    this.eventListeners.get(event)!.push(callback);
  }

  removeEventListener(event: string, callback: Listener): void {
    const listeners = this.eventListeners.get(event);
    if (!listeners) return;
    const index = listeners.indexOf(callback);
    if (index > -1) listeners.splice(index, 1);
  }

  private emit(event: string, ...args: unknown[]): void {
    this.eventListeners.get(event)?.forEach((callback) => callback(...args));
  }

  /** Unmount the editor and remove listeners. */
  destroy(): void {
    this.reactRoot?.unmount();
    this.reactRoot = null;
    this.eventListeners.clear();
  }
}

/** Create and mount an editor instance. */
export const createEditor = (
  options: VanillaEditorOptions,
): KapthaEmailEditor => KapthaEmailEditor.create(options);

export default { version, createEditor, KapthaEmailEditor };
