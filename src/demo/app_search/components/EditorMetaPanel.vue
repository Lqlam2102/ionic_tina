<template>
  <aside class="meta-panel">
    <div class="card">
      <h3 class="card-title">Ảnh đại diện</h3>
      <div class="cover-upload">
        <input type="file" accept="image/*" @change="onFileChange" />
        <div v-if="previewUrl" class="cover-preview">
          <img :src="previewUrl" alt="cover" />
        </div>
        <p class="hint">PNG, JPG (tối đa 5MB)</p>
      </div>
    </div>

    <div class="card">
      <h3 class="card-title">Trạng thái phê duyệt</h3>
      <div class="workflow">
        <button
          v-for="step in steps"
          :key="step.value"
          class="step"
          :class="{ active: step.value === status }"
          @click="status = step.value"
        >
          {{ step.label }}
        </button>
      </div>
      <div class="field">
        <label>Hiển thị</label>
        <select v-model="visibility">
          <option value="public">Công khai (Đã xuất bản)</option>
          <option value="private">Riêng tư (Bản nháp)</option>
          <option value="scheduled">Lên lịch</option>
        </select>
      </div>
      <div class="dates">
        <div class="date-item">
          <label>Ngày khởi tạo:</label>
          <span>{{ createdAt }}</span>
        </div>
        <div class="date-item">
          <label>Cập nhật lần cuối:</label>
          <span>{{ updatedAt }}</span>
        </div>
      </div>
    </div>

    <div class="card">
      <h3 class="card-title">Danh mục</h3>
      <div class="field">
        <label>Chuyên mục</label>
        <select v-model="category">
          <option value="">Chọn chuyên mục</option>
          <option value="thoi-su">Thời sự</option>
          <option value="kinh-doanh">Kinh doanh</option>
          <option value="cong-nghe">Công nghệ</option>
          <option value="the-thao">Thể thao</option>
        </select>
      </div>
      <div class="field">
        <label>Chủ đề</label>
        <input v-model="topic" type="text" placeholder="Nhập chủ đề" />
      </div>
      <div class="field">
        <label>Thẻ (Tags)</label>
        <input v-model="tags" type="text" placeholder="Nhập từ khóa, cách nhau bởi dấu phẩy" />
      </div>
    </div>
  </aside>
</template>

<script>
import { ref } from 'vue'

export default {
  name: 'EditorMetaPanel',
  setup() {
    const previewUrl = ref('')
    const status = ref('draft')
    const visibility = ref('public')
    const category = ref('')
    const topic = ref('')
    const tags = ref('')
    const steps = [
      { value: 'draft', label: 'Nháp' },
      { value: 'review', label: 'Duyệt' },
      { value: 'published', label: 'Xuất bản' }
    ]

    const createdAt = new Date().toLocaleString('vi-VN')
    const updatedAt = new Date().toLocaleString('vi-VN')

    const onFileChange = (e) => {
      const file = e.target.files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (ev) => {
        previewUrl.value = ev.target?.result
      }
      reader.readAsDataURL(file)
    }

    return {
      previewUrl,
      status,
      visibility,
      category,
      topic,
      tags,
      steps,
      createdAt,
      updatedAt,
      onFileChange
    }
  }
}
</script>

<style scoped>
.meta-panel {
  width: 320px;
  padding: 1rem;
  background: #f8fafc;
  border-left: 1px solid #e2e8f0;
  overflow-y: auto;
}

.card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 1rem;
}

.card-title {
  margin: 0 0 0.75rem 0;
  font-size: 0.95rem;
  font-weight: 700;
  color: #1f2937;
}

.cover-upload input[type="file"] {
  width: 100%;
}

.cover-preview {
  margin-top: 0.75rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.cover-preview img {
  width: 100%;
  display: block;
}

.hint { color: #6b7280; font-size: 0.8rem; margin-top: 0.5rem; }

.workflow { display: flex; gap: 0.5rem; margin-bottom: 0.75rem; }
.step {
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 999px;
  padding: 0.25rem 0.6rem;
  font-size: 0.8rem;
  cursor: pointer;
}
.step.active {
  background: #667eea;
  color: #fff;
  border-color: #667eea;
}

.field { display: flex; flex-direction: column; gap: 0.35rem; margin-bottom: 0.75rem; }
.field label { font-size: 0.82rem; color: #374151; }
.field input, .field select { border: 1px solid #e5e7eb; border-radius: 8px; padding: 0.5rem 0.6rem; font-size: 0.9rem; }

.dates { margin-top: 0.5rem; }
.date-item { display: flex; justify-content: space-between; font-size: 0.82rem; color: #6b7280; }
</style>

