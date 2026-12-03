<template>
  <div ref="containerRef" :style="{ minHeight }" />
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  createEditor,
  type EmailDesign,
  type EmailTemplate,
  type KapthaEmailEditor,
  type VanillaEditorOptions,
} from '@actovision/kaptha-email-editor/vanilla';

const props = withDefaults(
  defineProps<{
    initialDesign?: EmailDesign;
    customBlocks?: VanillaEditorOptions['customBlocks'];
    isDarkMode?: boolean;
    minHeight?: string;
  }>(),
  { minHeight: '600px', isDarkMode: false },
);

const emit = defineEmits<{
  ready: [editor: KapthaEmailEditor];
  designChange: [design: EmailDesign];
  save: [template: EmailTemplate];
  error: [error: Error];
}>();

const containerRef = ref<HTMLDivElement | null>(null);
let editor: KapthaEmailEditor | null = null;

onMounted(() => {
  if (!containerRef.value) return;
  editor = createEditor({
    container: containerRef.value,
    initialDesign: props.initialDesign,
    customBlocks: props.customBlocks,
    isDarkMode: props.isDarkMode,
    onReady: () => editor && emit('ready', editor),
    onChange: (design) => emit('designChange', design),
    onSave: (template) => emit('save', template),
    onError: (err) => emit('error', err),
  });
});

watch(
  () => props.isDarkMode,
  (isDark) => editor?.setDarkMode(isDark),
);

onBeforeUnmount(() => {
  editor?.destroy();
  editor = null;
});

// Parent components can call editor methods: wrapperRef.value.getEditor()?.exportHtml()
defineExpose({ getEditor: () => editor });
</script>
