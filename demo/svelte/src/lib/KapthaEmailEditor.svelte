<script lang="ts">
  import { createEventDispatcher, onDestroy, onMount } from 'svelte';
  import {
    createEditor,
    type EmailDesign,
    type EmailTemplate,
    type KapthaEmailEditor,
    type VanillaEditorOptions,
  } from '@actovision/kaptha-email-editor/vanilla';

  export let minHeight = '600px';
  export let initialDesign: EmailDesign | undefined = undefined;
  export let customBlocks: VanillaEditorOptions['customBlocks'] = [];
  export let isDarkMode = false;

  const dispatch = createEventDispatcher<{
    ready: KapthaEmailEditor;
    designChange: EmailDesign;
    save: EmailTemplate;
    error: Error;
  }>();

  let container: HTMLDivElement;
  let editor: KapthaEmailEditor | null = null;

  /** Parent components can call editor methods: bind:this={wrapper}; wrapper.getEditor()?.exportHtml() */
  export const getEditor = () => editor;

  onMount(() => {
    editor = createEditor({
      container,
      initialDesign,
      customBlocks,
      isDarkMode,
      onReady: () => editor && dispatch('ready', editor),
      onChange: (design) => dispatch('designChange', design),
      onSave: (template) => dispatch('save', template),
      onError: (err) => dispatch('error', err),
    });
  });

  $: editor?.setDarkMode(isDarkMode);

  onDestroy(() => {
    editor?.destroy();
    editor = null;
  });
</script>

<div bind:this={container} style="min-height: {minHeight};"></div>
