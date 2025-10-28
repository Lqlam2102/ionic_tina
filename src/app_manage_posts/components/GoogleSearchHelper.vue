<template>
  <div class="search-helper">
    <div class="helper-header">
      <h4>📋 Hướng dẫn copy nội dung</h4>
      <button @click="toggleHelper" class="toggle-btn">
        {{ showHelper ? 'Ẩn' : 'Hiện' }}
      </button>
    </div>
    
    <div v-if="showHelper" class="helper-content">
      <div class="instruction">
        <p><strong>Cách copy nội dung từ Google Search:</strong></p>
        <ol>
          <li>Trong iframe Google Search, chọn và copy nội dung bạn muốn</li>
          <li>Paste vào editor bên phải</li>
          <li>Hệ thống sẽ tự động thêm nguồn trích dẫn</li>
        </ol>
      </div>
      
      <div class="manual-citation">
        <h5>Thêm nguồn thủ công:</h5>
        <div class="citation-input">
          <input
            v-model="manualTitle"
            type="text"
            placeholder="Tiêu đề bài viết..."
            class="citation-input-field"
          />
          <input
            v-model="manualUrl"
            type="url"
            placeholder="URL nguồn..."
            class="citation-input-field"
          />
          <button @click="addManualCitation" class="add-citation-btn">
            ➕ Thêm nguồn
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useCitation } from '../composables/useCitation'

export default {
  name: 'GoogleSearchHelper',
  setup() {
    const { addCitation } = useCitation()
    const showHelper = ref(false)
    const manualTitle = ref('')
    const manualUrl = ref('')

    const toggleHelper = () => {
      showHelper.value = !showHelper.value
    }

    const addManualCitation = () => {
      if (!manualTitle.value.trim() || !manualUrl.value.trim()) {
        alert('Vui lòng nhập đầy đủ tiêu đề và URL')
        return
      }

      const citation = {
        title: manualTitle.value,
        url: manualUrl.value,
        addedAt: new Date().toLocaleString('vi-VN')
      }

      addCitation(citation)
      
      // Clear inputs
      manualTitle.value = ''
      manualUrl.value = ''
      
      alert('Đã thêm nguồn trích dẫn!')
    }

    return {
      showHelper,
      manualTitle,
      manualUrl,
      toggleHelper,
      addManualCitation
    }
  }
}
</script>

<style scoped>
.search-helper {
  margin-top: 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f8fafc;
}

.helper-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e2e8f0;
}

.helper-header h4 {
  margin: 0;
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
}

.toggle-btn {
  background: #667eea;
  color: white;
  border: none;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.75rem;
}

.toggle-btn:hover {
  background: #5a67d8;
}

.helper-content {
  padding: 1rem;
}

.instruction {
  margin-bottom: 1rem;
}

.instruction p {
  margin: 0 0 0.5rem 0;
  font-size: 0.875rem;
  color: #374151;
}

.instruction ol {
  margin: 0;
  padding-left: 1.5rem;
  font-size: 0.8rem;
  color: #6b7280;
}

.instruction li {
  margin-bottom: 0.25rem;
}

.manual-citation h5 {
  margin: 0 0 0.75rem 0;
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
}

.citation-input {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.citation-input-field {
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 0.8rem;
}

.citation-input-field:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.1);
}

.add-citation-btn {
  background: #10b981;
  color: white;
  border: none;
  padding: 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
  transition: all 0.2s ease;
}

.add-citation-btn:hover {
  background: #059669;
}

/* Responsive */
@media (max-width: 768px) {
  .helper-content {
    padding: 0.75rem;
  }
  
  .citation-input {
    gap: 0.375rem;
  }
}
</style>
