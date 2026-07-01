<template>
  <div class="wysiwyg-editor">
    <QuillEditor
      :content="modelValue"
      :theme="theme"
      :toolbar="toolbar"
      :placeholder="placeholder"
      @update:content="updateContent"
    />
  </div>
</template>

<script setup>
import { QuillEditor } from "@vueup/vue-quill";
import "@vueup/vue-quill/dist/vue-quill.snow.css";

const props = defineProps({
  modelValue: {
    type: String,
    default: "",
  },
  theme: {
    type: String,
    default: "snow",
  },
  placeholder: {
    type: String,
    default: "Enter content...",
  },
});

const emit = defineEmits(["update:modelValue"]);

const updateContent = (content) => {
  emit("update:modelValue", content);
};
</script>

<style scoped>
.wysiwyg-editor {
  border: 1px solid #ddd;
  border-radius: 4px;
  overflow: hidden;
}

.wysiwyg-editor :deep(.ql-toolbar) {
  border-bottom: 1px solid #ddd;
  background-color: #f8f9fa;
}

.wysiwyg-editor :deep(.ql-container) {
  border: none;
  min-height: 150px;
  font-size: 1rem;
}

.wysiwyg-editor :deep(.ql-editor) {
  min-height: 150px;
  font-family: inherit;
}
</style>
