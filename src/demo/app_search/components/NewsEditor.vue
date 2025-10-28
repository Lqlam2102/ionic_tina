<template>
  <div class="news-editor">
    <!-- Header với logo và action buttons -->
    <div class="editor-header">
      <div class="header-left">
        <div class="logo">
          <div class="logo-icon">📰</div>
        </div>
      </div>
      <div class="header-actions">
        <button class="btn btn-outline">Xem trước</button>
        <button class="btn btn-outline">Lưu nháp</button>
        <button class="btn btn-primary" @click="saveArticle" :disabled="!canSave">
          Gửi bài
        </button>
      </div>
    </div>

    <!-- Form content -->
    <div class="editor-content">
      <form @submit.prevent="saveArticle">
        <!-- Tiêu đề -->
        <div class="field-group">
          <input
            v-model="article.title"
            type="text"
            class="title-input"
            placeholder="Nhập tiêu đề bài viết..."
            required
          />
          <div class="url-preview">URL: {{ generateSlug(article.title) }}</div>
        </div>

        <!-- Tóm tắt/Sapo -->
        <div class="field-group">
          <input
            v-model="article.summary"
            type="text"
            class="summary-input"
            placeholder="Nhập tóm tắt/sapô..."
          />
        </div>

        <!-- Toolbar -->
        <div class="editor-toolbar">
          <button type="button" class="toolbar-btn" title="Bold">
            <strong>B</strong>
          </button>
          <button type="button" class="toolbar-btn" title="Italic">
            <em>I</em>
          </button>
          <button type="button" class="toolbar-btn" title="Underline">
            <u>U</u>
          </button>
          <button type="button" class="toolbar-btn" title="Bullet List">
            •
          </button>
          <button type="button" class="toolbar-btn" title="Numbered List">
            1.
          </button>
          <button type="button" class="toolbar-btn" title="Link">
            🔗
          </button>
          <button type="button" class="toolbar-btn toolbar-btn-primary">
            📷 Thêm hình ảnh
          </button>
          <button type="button" class="toolbar-btn toolbar-btn-primary">
            🎥 Thêm video
          </button>
        </div>

        <!-- Nội dung chính -->
        <div class="content-editor">
          <CKEditorWrapper v-model="article.content" />
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useNewsStore } from '../stores/newsStore'
import CKEditorWrapper from './CKEditorWrapper.vue'

export default {
  name: 'NewsEditor',
  components: {
    CKEditorWrapper
  },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const newsStore = useNewsStore()

    const article = ref({
      id: '',
      title: '',
      summary: '',
      content: '',
      author: '',
      category: '',
      createdAt: '',
      updatedAt: ''
    })

    const isEditing = computed(() => !!route.params.id)
    const canSave = computed(() => article.value.title.trim() && article.value.content.trim())

    const loadArticle = () => {
      if (isEditing.value) {
        const existingArticle = newsStore.getArticleById(route.params.id)
        if (existingArticle) {
          article.value = { ...existingArticle }
        } else {
          router.push('/')
        }
      }
    }

    const saveArticle = () => {
      if (!canSave.value) return

      newsStore.saveArticle(article.value)
      router.push('/')
    }

    const generateSlug = (title) => {
      if (!title) return 'duong-dan-bai-viet'
      return title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim()
    }

    onMounted(() => {
      loadArticle()
    })

    return {
      article,
      isEditing,
      canSave,
      saveArticle,
      generateSlug
    }
  }
}
</script>

<style scoped>
.news-editor {
  height: 100%;
  background: white;
  display: flex;
  flex-direction: column;
}

/* Header */
.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  background: white;
}

.header-left {
  display: flex;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
}

.logo-icon {
  font-size: 1.5rem;
  margin-right: 0.5rem;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.btn {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid transparent;
}

.btn-outline {
  background: white;
  border-color: #d1d5db;
  color: #374151;
}

.btn-outline:hover {
  background: #f9fafb;
}

.btn-primary {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.btn-primary:hover:not(:disabled) {
  background: #2563eb;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Content */
.editor-content {
  flex: 1;
  padding: 1.5rem;
  overflow-y: auto;
}

.field-group {
  margin-bottom: 1.5rem;
}

.title-input {
  width: 100%;
  font-size: 1.5rem;
  font-weight: 600;
  padding: 0.75rem 0;
  border: none;
  border-bottom: 2px solid #e5e7eb;
  background: transparent;
  outline: none;
}

.title-input:focus {
  border-bottom-color: #3b82f6;
}

.url-preview {
  font-size: 0.875rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

.summary-input {
  width: 100%;
  font-size: 1rem;
  padding: 0.75rem 0;
  border: none;
  border-bottom: 1px solid #e5e7eb;
  background: transparent;
  outline: none;
}

.summary-input:focus {
  border-bottom-color: #3b82f6;
}

/* Toolbar */
.editor-toolbar {
  display: flex;
  gap: 0.5rem;
  padding: 1rem 0;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.toolbar-btn {
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.toolbar-btn:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

.toolbar-btn-primary {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.toolbar-btn-primary:hover {
  background: #2563eb;
}

/* Content Editor */
.content-editor {
  min-height: 400px;
}

/* Responsive */
@media (max-width: 768px) {
  .editor-header {
    padding: 0.75rem 1rem;
  }
  
  .header-actions {
    gap: 0.5rem;
  }
  
  .btn {
    padding: 0.375rem 0.75rem;
    font-size: 0.8rem;
  }
  
  .editor-content {
    padding: 1rem;
  }
  
  .title-input {
    font-size: 1.25rem;
  }
  
  .editor-toolbar {
    gap: 0.25rem;
  }
  
  .toolbar-btn {
    padding: 0.375rem 0.5rem;
    font-size: 0.8rem;
  }
}
</style>
