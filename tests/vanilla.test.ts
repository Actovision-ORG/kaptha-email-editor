import { act } from '@testing-library/react';
import { createEditor, KapthaEmailEditor, version } from '../src/vanilla';
import vanillaDefault from '../src/vanilla';

describe('vanilla createEditor', () => {
  let container: HTMLDivElement;
  let warnSpy: jest.SpyInstance;

  beforeEach(() => {
    container = document.createElement('div');
    container.id = 'editor-root';
    document.body.appendChild(container);
    warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    container.remove();
    warnSpy.mockRestore();
  });

  it('mounts synchronously with no API key and fires onReady asynchronously', async () => {
    const onReady = jest.fn();
    let editor!: KapthaEmailEditor;
    act(() => {
      editor = createEditor({ container, onReady });
    });

    expect(container.querySelector('[data-testid="email-editor"]')).not.toBeNull();
    expect(onReady).not.toHaveBeenCalled();
    await new Promise((r) => setTimeout(r, 0));
    expect(onReady).toHaveBeenCalledTimes(1);

    act(() => editor.destroy());
    expect(container.querySelector('[data-testid="email-editor"]')).toBeNull();
  });

  it('accepts a CSS selector and the deprecated apiKey', () => {
    let editor!: KapthaEmailEditor;
    act(() => {
      editor = createEditor({ container: '#editor-root', apiKey: 'kpdv_legacy' });
    });
    expect(container.querySelector('[data-testid="email-editor"]')).not.toBeNull();
    expect(editor.getWorkspaceId()).toBe('');
    expect(editor.getValidatedDomain()).toBeNull();
    act(() => editor.destroy());
  });

  it('supports showPoweredBy: false', () => {
    let editor!: KapthaEmailEditor;
    act(() => {
      editor = createEditor({ container, showPoweredBy: false });
    });
    expect(container.querySelector('[data-testid="email-editor"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="powered-by"]')).toBeNull();
    act(() => editor.destroy());
  });

  it('throws and reports onError for a missing container', () => {
    const onError = jest.fn();
    expect(() => createEditor({ container: '#nope', onError })).toThrow(
      'Container element not found: #nope',
    );
    expect(onError).toHaveBeenCalled();
  });

  it('round-trips a design and emits change events', async () => {
    const onChange = jest.fn();
    const listener = jest.fn();
    let editor!: KapthaEmailEditor;
    act(() => {
      editor = KapthaEmailEditor.create({ container, onChange });
    });
    editor.addEventListener('change', listener);

    const design = {
      components: [{ id: 't1', type: 'text' as const, props: { text: 'Vanilla hi' } }],
    };
    act(() => editor.loadDesign(design));

    expect(editor.saveDesign().components).toHaveLength(1);
    expect(editor.exportMjml()).toContain('Vanilla hi');
    expect(onChange).toHaveBeenLastCalledWith({ components: design.components });
    expect(listener).toHaveBeenCalled();
    act(() => editor.destroy());
  });

  it('keeps the old global API shape on the default export', () => {
    expect(typeof vanillaDefault.createEditor).toBe('function');
    expect(vanillaDefault.KapthaEmailEditor).toBe(KapthaEmailEditor);
    expect(typeof version).toBe('string');
  });
});
