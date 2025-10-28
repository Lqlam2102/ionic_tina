<template>
  <div class="ckeditor-wrapper">
    <div ref="editorElement"></div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import ClassicEditor from '@ckeditor/ckeditor5-build-classic'

export default {
  name: 'CKEditorWrapper',
  props: {
    modelValue: {
      type: String,
      default: ''
    }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const editorElement = ref(null)
    let editor = null

    const editorConfig = {
      toolbar: {
        items: [
          'heading', '|',
          'bold', 'italic', 'underline', '|',
          'bulletedList', 'numberedList', '|',
          'outdent', 'indent', '|',
          'blockQuote', 'insertTable', '|',
          'link', '|',
          'undo', 'redo'
        ]
      },
      language: 'vi',
      table: {
        contentToolbar: [
          'tableColumn',
          'tableRow',
          'mergeTableCells'
        ]
      }
    }

    onMounted(async () => {
      try {
        editor = await ClassicEditor.create(editorElement.value, editorConfig)
        
        // Set initial content
        if (props.modelValue) {
          editor.setData(props.modelValue)
        }

        // Listen for changes
        editor.model.document.on('change:data', () => {
          const data = editor.getData()
          emit('update:modelValue', data)
        })

        console.log('CKEditor created successfully!')
      } catch (error) {
        console.error('Error creating CKEditor:', error)
      }
    })

    onUnmounted(() => {
      if (editor) {
        editor.destroy()
      }
    })

    // Watch for external changes
    watch(() => props.modelValue, (newValue) => {
      if (editor && newValue !== editor.getData()) {
        editor.setData(newValue || '')
      }
    })

    return {
      editorElement
    }
  }
}
</script>

<style scoped>
.ckeditor-wrapper {
  width: 100%;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
}

.ckeditor-wrapper:focus-within {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

/* CKEditor styles */
:deep(.ck-editor__editable) {
  min-height: 400px;
  border-radius: 0;
}

:deep(.ck-editor__editable:focus) {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

:deep(.ck-toolbar) {
  border-radius: 0;
}
</style>
