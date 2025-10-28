<template>
  <div class="editor-layout" :style="{ '--sidebar-width': sidebarWidth + 'px' }">
    <!-- Cột trái: Tìm kiếm -->
    <div class="sidebar-container" :class="{ hidden: !sidebarVisible }" :style="{ width: sidebarWidth + 'px' }">
      <SearchSidebar 
        @article-selected="handleArticleSelected"
        @content-copied="handleContentCopied"
      />
      <div class="sidebar-resizer" @mousedown="startResize"></div>
    </div>

    <!-- Cột giữa: Trình soạn thảo -->
    <div class="main-content">
      <div class="content-header">
        <div class="header-actions">
          <button @click="toggleSidebar" class="toggle-sidebar-btn" :title="sidebarVisible ? 'Ẩn tìm kiếm' : 'Hiện tìm kiếm'">
            {{ sidebarVisible ? '📋' : '🔍' }}
          </button>
          <h2 class="page-title">
            {{ isEditing ? 'Chỉnh sửa tin tức' : 'Tạo tin tức mới' }}
          </h2>
        </div>
        <div class="citation-indicator" v-if="hasCitations">
          📚 {{ citationsCount }} nguồn trích dẫn
        </div>
      </div>

      <div class="editor-container">
        <NewsEditor />
      </div>
    </div>

    <!-- Cột phải: Meta panel -->
    <EditorMetaPanel />
  </div>
</template>

<script>
import { ref, computed } from 'vue'
import SearchSidebar from './SearchSidebar.vue'
import NewsEditor from './NewsEditor.vue'
import EditorMetaPanel from './EditorMetaPanel.vue'
import { useCitation } from '../composables/useCitation'

export default {
  name: 'EditorLayout',
  components: {
    SearchSidebar,
    NewsEditor,
    EditorMetaPanel
  },
  setup() {
    const sidebarVisible = ref(true)
    const sidebarWidth = ref(600)
    let resizing = false
    const { citations } = useCitation()
    
    const citationsCount = computed(() => citations.value.length)

    const isEditing = computed(() => {
      // Check if we're editing an existing article
      return window.location.pathname.includes('/editor/') && 
             window.location.pathname !== '/editor'
    })

    const hasCitations = computed(() => citationsCount.value > 0)

    const toggleSidebar = () => {
      sidebarVisible.value = !sidebarVisible.value
    }

    const startResize = (e) => {
      resizing = true
      document.body.style.cursor = 'col-resize'
      const startX = e.clientX
      const startWidth = sidebarWidth.value
      const onMove = (ev) => {
        if (!resizing) return
        const dx = ev.clientX - startX
        const next = Math.min(Math.max(startWidth + dx, 360), 900)
        sidebarWidth.value = next
      }
      const onUp = () => {
        resizing = false
        document.body.style.cursor = ''
        window.removeEventListener('mousemove', onMove)
        window.removeEventListener('mouseup', onUp)
      }
      window.addEventListener('mousemove', onMove)
      window.addEventListener('mouseup', onUp)
    }

    const handleArticleSelected = (article) => {
      console.log('Article selected:', article)
      // You can implement logic to populate the editor with selected article content
    }

    const handleContentCopied = (content) => {
      console.log('Content copied with citation:', content)
      citationsCount.value++
    }

    return {
      sidebarVisible,
      citationsCount,
      sidebarWidth,
      isEditing,
      hasCitations,
      toggleSidebar,
      startResize,
      handleArticleSelected,
      handleContentCopied
    }
  }
}
</script>

<style scoped>
.editor-layout {
  display: grid;
  grid-template-columns: var(--sidebar-width, 600px) 1fr 320px; /* trái - giữa - phải */
  height: 100vh;
  background: #f8fafc;
}

.sidebar-container {
  position: relative;
  flex-shrink: 0;
  transition: width 0.15s ease;
}

.sidebar-container.hidden { width: 0; overflow: hidden; display: none; }
.sidebar-resizer {
  position: absolute;
  top: 0;
  right: 0;
  width: 6px;
  height: 100%;
  cursor: col-resize;
  background: transparent;
}
.sidebar-resizer:hover {
  background: rgba(0,0,0,0.05);
}

.main-content { display: flex; flex-direction: column; overflow: hidden; }

.content-header {
  background: white;
  border-bottom: 1px solid #e2e8f0;
  padding: 1rem 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.toggle-sidebar-btn {
  background: #667eea;
  color: white;
  border: none;
  padding: 0.5rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.toggle-sidebar-btn:hover {
  background: #5a67d8;
  transform: translateY(-1px);
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.citation-indicator {
  background: #f0f9ff;
  color: #0369a1;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  border: 1px solid #bae6fd;
}

.editor-container {
  flex: 1;
  overflow-y: auto;
  padding: 0;
}

/* Responsive */
@media (max-width: 1280px) {
  .editor-layout { grid-template-columns: var(--sidebar-width, 480px) 1fr 300px; }
}

@media (max-width: 768px) {
  .editor-layout { grid-template-columns: 1fr; }
  .sidebar-container { width: 100%; height: auto; }
  
  .content-header {
    padding: 0.75rem 1rem;
  }
  
  .page-title {
    font-size: 1.25rem;
  }
}

@media (max-width: 480px) {
  .sidebar-container {
    height: 35vh;
  }
  
  .main-content {
    height: 65vh;
  }
  
  .header-actions {
    gap: 0.5rem;
  }
  
  .toggle-sidebar-btn {
    padding: 0.375rem;
    font-size: 0.875rem;
  }
  
  .page-title {
    font-size: 1.125rem;
  }
  
  .citation-indicator {
    padding: 0.375rem 0.75rem;
    font-size: 0.8rem;
  }
}
</style>
