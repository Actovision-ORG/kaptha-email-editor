/**
 * @actovision/kaptha-email-editor
 *
 * Open-source drag-and-drop email editor for React, built on React DnD and
 * MJML. Renders directly in your app: no API key, no CDN, no network calls.
 *
 * @example
 * ```tsx
 * import KapthaEmailEditor from '@actovision/kaptha-email-editor';
 *
 * function App() {
 *   return <KapthaEmailEditor onReady={() => console.log('Editor ready!')} />;
 * }
 * ```
 *
 * Not using React? See `@actovision/kaptha-email-editor/vanilla`.
 */

import * as React from 'react';
import {
  Component,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { EmailEditor } from './react/editor';
import type { EmailEditorHandle } from './react/types';
import type { EmailComponent, EmailTemplate } from './core/types';
import type { EmailBuilderVariable } from './core/utils/variables';
import { warnApiKeyDeprecated } from './deprecations';

export {
  VARIABLE_START,
  VARIABLE_END,
  formatEmailBuilderVariable,
  replaceEmailBuilderVariable,
} from './core/utils/variables';
export type { EmailBuilderVariable } from './core/utils/variables';
export { MJMLConverter } from './core/MJMLConverter';
export { emailTemplates, templateCategories } from './core/templates';
export type { EmailComponent, EmailTemplate } from './core/types';

export interface EmailDesign {
  components: any[];
}

export interface EditorMethods {
  loadDesign: (design: EmailDesign) => void;
  saveDesign: () => EmailDesign;
  exportHtml: () => Promise<{ html: string; mjml: string }>;
  exportMjml: () => string;
  exportJson: () => EmailDesign;
  setDarkMode: (isDark: boolean) => void;
  destroy: () => void;
}

export interface CustomBlock {
  id: string;
  name: string;
  category?: string;
  thumbnail?: string;
  components: any[];
}

export interface KapthaEmailEditorProps {
  /**
   * @deprecated No longer used. The editor is fully open source and needs no
   * key. Accepted (and ignored) so existing code keeps compiling.
   */
  apiKey?: string;

  /**
   * Minimum height of the editor container
   * @default '600px'
   */
  minHeight?: string;

  /**
   * Enable dark mode
   * @default false
   */
  isDarkMode?: boolean;

  /**
   * Custom blocks to add to the editor
   */
  customBlocks?: CustomBlock[];

  /**
   * Initial design to load (read once, on mount; use `ref.loadDesign` later)
   */
  initialDesign?: EmailDesign;

  /**
   * User-defined variables made available for insertion into text-based
   * fields (Text, etc.). Provide the human-readable `label` and the raw
   * `value` (WITHOUT delimiters) — the editor generates the `{{value}}`
   * placeholder internally.
   *
   * @example
   * variables={[
   *   { label: "User Name", value: "user.name" },
   *   { label: "Company Name", value: "company.name" },
   * ]}
   */
  variables?: EmailBuilderVariable[];

  /**
   * Show the Export button in the toolbar
   * @default true
   */
  exportButton?: boolean;

  /**
   * Show the Save button in the toolbar
   * @default true
   */
  saveButton?: boolean;

  /**
   * Show the small "Powered by Actovision" credit under the side panel.
   * Optional: the MIT license doesn't require it, but it's appreciated.
   * @default true
   */
  showPoweredBy?: boolean;

  /**
   * Called once the editor has mounted and its ref methods are usable
   */
  onReady?: () => void;

  /**
   * Callback when design changes
   */
  onDesignChange?: (design: EmailDesign) => void;

  /**
   * Callback when the Save button is clicked
   */
  onSave?: (design: EmailDesign) => void;

  /**
   * Called when the editor mounts (just before `onReady`)
   */
  onLoad?: () => void;

  /**
   * Called if the editor throws while rendering
   */
  onError?: (error: Error) => void;
}

interface ErrorBoundaryProps {
  onError: (error: Error) => void;
  children: React.ReactNode;
}

class EditorErrorBoundary extends Component<ErrorBoundaryProps, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    this.props.onError(error);
  }

  render() {
    if (this.state.error) {
      return (
        <div
          role="alert"
          style={{
            padding: '20px',
            textAlign: 'center',
            color: '#c53030',
            background: '#fff5f5',
            border: '1px solid #fc8181',
            borderRadius: '8px',
            margin: '10px',
            fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
            fontSize: '14px',
          }}
        >
          <strong>Kaptha Email Editor failed to render</strong>
          <p style={{ margin: '8px 0 0', color: '#742a2a' }}>{this.state.error.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Kaptha Email Editor React Component
 */
const KapthaEmailEditor = forwardRef<EditorMethods, KapthaEmailEditorProps>((props, ref) => {
  const {
    apiKey,
    minHeight = '600px',
    isDarkMode = false,
    exportButton = true,
    saveButton = true,
    showPoweredBy = true,
    customBlocks,
    initialDesign,
    variables,
    onReady,
    onDesignChange,
    onSave,
    onLoad,
    onError,
  } = props;

  const editorRef = useRef<EmailEditorHandle>(null);
  const [darkMode, setDarkMode] = useState(isDarkMode);
  const [destroyed, setDestroyed] = useState(false);

  // Latest callbacks, so changing them never remounts the editor
  const callbacks = useRef({ onReady, onDesignChange, onSave, onLoad, onError });
  callbacks.current = { onReady, onDesignChange, onSave, onLoad, onError };

  // initialDesign is only read on mount
  const initialDesignRef = useRef(initialDesign);

  useEffect(() => {
    if (apiKey !== undefined) warnApiKeyDeprecated();
  }, [apiKey]);

  useEffect(() => {
    setDarkMode(isDarkMode);
  }, [isDarkMode]);

  // Fire onLoad/onReady once per mount (guarded for React StrictMode)
  const readyFired = useRef(false);
  useEffect(() => {
    if (readyFired.current) return;
    readyFired.current = true;
    callbacks.current.onLoad?.();
    callbacks.current.onReady?.();
  }, []);

  useImperativeHandle(ref, () => ({
    loadDesign: (design: EmailDesign) => {
      editorRef.current?.loadDesign(design as { components: EmailComponent[] });
    },
    saveDesign: () => editorRef.current?.saveDesign() ?? { components: [] },
    exportHtml: async () =>
      (await editorRef.current?.exportHtml()) ?? { html: '', mjml: '' },
    exportMjml: () => editorRef.current?.exportMjml() ?? '',
    exportJson: () => editorRef.current?.exportJson() ?? { components: [] },
    setDarkMode: (isDark: boolean) => setDarkMode(isDark),
    destroy: () => setDestroyed(true),
  }), []);

  if (destroyed) return null;

  return (
    <div style={{ height: '100%', width: '100%', minHeight, position: 'relative' }}>
      <EditorErrorBoundary onError={(err) => callbacks.current.onError?.(err)}>
        <EmailEditor
          ref={editorRef}
          {...(initialDesignRef.current && {
            initialDesign: initialDesignRef.current as { components: EmailComponent[] },
          })}
          customBlocks={(customBlocks ?? []) as any}
          variables={variables ?? []}
          isDarkMode={darkMode}
          exportButton={exportButton}
          saveButton={saveButton}
          showPoweredBy={showPoweredBy}
          onChange={(components: EmailComponent[]) =>
            callbacks.current.onDesignChange?.({ components })
          }
          onSave={(template: EmailTemplate) =>
            callbacks.current.onSave?.({ ...template, components: template.components ?? [] })
          }
        />
      </EditorErrorBoundary>
    </div>
  );
});

KapthaEmailEditor.displayName = 'KapthaEmailEditor';

export default KapthaEmailEditor;
