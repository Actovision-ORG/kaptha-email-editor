import React, { createRef } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import KapthaEmailEditor, {
  formatEmailBuilderVariable,
  replaceEmailBuilderVariable,
  MJMLConverter,
} from '../src/index';
import type { EditorMethods } from '../src/index';

const textDesign = {
  components: [
    { id: 'text-1', type: 'text', props: { text: 'Hello from test', fontSize: '24px' } },
  ],
};

describe('KapthaEmailEditor (React)', () => {
  const originalFetch = (global as any).fetch;
  let fetchSpy: jest.Mock;
  let warnSpy: jest.SpyInstance;

  beforeEach(() => {
    // jsdom has no fetch; install a stub so any network call is detected
    fetchSpy = jest.fn(() => Promise.reject(new Error('editor must not make network requests')));
    (global as any).fetch = fetchSpy;
    warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    (global as any).fetch = originalFetch;
    warnSpy.mockRestore();
  });

  it('renders the editor immediately without an API key', () => {
    render(<KapthaEmailEditor />);
    expect(screen.getByTestId('email-editor')).toBeInTheDocument();
    expect(screen.getByTestId('canvas')).toBeInTheDocument();
    expect(screen.queryByText(/Loading Kaptha Email Editor/)).not.toBeInTheDocument();
  });

  it('makes no network requests and injects no CDN script or stylesheet', () => {
    render(<KapthaEmailEditor />);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(document.querySelector('script[src]')).toBeNull();
    expect(document.querySelector('link[rel="stylesheet"]')).toBeNull();
  });

  it('accepts the deprecated apiKey prop and warns', () => {
    render(<KapthaEmailEditor apiKey="kpdv_legacy" />);
    expect(screen.getByTestId('email-editor')).toBeInTheDocument();
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('`apiKey` is no longer required'));
  });

  it('calls onLoad then onReady exactly once', () => {
    const calls: string[] = [];
    render(
      <React.StrictMode>
        <KapthaEmailEditor onLoad={() => calls.push('load')} onReady={() => calls.push('ready')} />
      </React.StrictMode>,
    );
    expect(calls).toEqual(['load', 'ready']);
  });

  it('renders initialDesign', () => {
    render(<KapthaEmailEditor initialDesign={textDesign} />);
    expect(screen.getAllByText('Hello from test').length).toBeGreaterThan(0);
  });

  it('hides Export and Save buttons when disabled', () => {
    render(<KapthaEmailEditor exportButton={false} saveButton={false} />);
    expect(screen.queryByText('Export')).not.toBeInTheDocument();
    expect(screen.queryByText('Save')).not.toBeInTheDocument();
  });

  it('shows the Powered by credit by default and hides it with showPoweredBy={false}', () => {
    const { unmount } = render(<KapthaEmailEditor />);
    expect(screen.getByTestId('powered-by')).toBeInTheDocument();
    unmount();
    render(<KapthaEmailEditor showPoweredBy={false} />);
    expect(screen.queryByTestId('powered-by')).not.toBeInTheDocument();
  });

  it('shows Export and Save buttons by default', () => {
    render(<KapthaEmailEditor />);
    expect(screen.getByText('Export')).toBeInTheDocument();
    expect(screen.getByText('Save')).toBeInTheDocument();
  });

  it('exposes ref methods: loadDesign / saveDesign / exportJson / exportMjml / exportHtml', async () => {
    const ref = createRef<EditorMethods>();
    render(<KapthaEmailEditor ref={ref} />);

    expect(ref.current!.saveDesign()).toEqual({ components: [] });

    act(() => ref.current!.loadDesign(textDesign));
    expect(ref.current!.saveDesign().components).toHaveLength(1);
    expect(ref.current!.exportJson().components[0].id).toBe('text-1');

    const mjml = ref.current!.exportMjml();
    expect(mjml).toContain('<mjml>');
    expect(mjml).toContain('Hello from test');

    // In a browser (jsdom) MJML isn't available, so HTML comes from the built-in fallback
    const { html } = await ref.current!.exportHtml();
    expect(html).toContain('Hello from test');
  });

  it('calls onDesignChange when the design changes', async () => {
    const onDesignChange = jest.fn();
    const ref = createRef<EditorMethods>();
    render(<KapthaEmailEditor ref={ref} onDesignChange={onDesignChange} />);

    act(() => ref.current!.loadDesign(textDesign));
    await waitFor(() =>
      expect(onDesignChange).toHaveBeenLastCalledWith({ components: textDesign.components }),
    );
  });

  it('setDarkMode and destroy work via ref', () => {
    const ref = createRef<EditorMethods>();
    render(<KapthaEmailEditor ref={ref} />);

    act(() => ref.current!.setDarkMode(true));
    expect(screen.getByTestId('email-editor')).toBeInTheDocument();

    act(() => ref.current!.destroy());
    expect(screen.queryByTestId('email-editor')).not.toBeInTheDocument();
  });

  it('renders independent instances', () => {
    render(
      <>
        <KapthaEmailEditor minHeight="600px" />
        <KapthaEmailEditor minHeight="700px" />
      </>,
    );
    expect(screen.getAllByTestId('email-editor')).toHaveLength(2);
  });
});

describe('public helpers', () => {
  it('formats and replaces variables', () => {
    expect(formatEmailBuilderVariable('user.name')).toBe('{{user.name}}');
    expect(
      replaceEmailBuilderVariable('Hi {{user.name}} ($&)', [['user.name', 'Jo $1']]),
    ).toBe('Hi Jo $1 ($&)');
  });

  it('exports MJMLConverter for server-side rendering', () => {
    const mjml = new MJMLConverter().templateToMJML({
      name: 'Test',
      components: textDesign.components as any,
    });
    expect(mjml).toContain('Hello from test');
  });
});
