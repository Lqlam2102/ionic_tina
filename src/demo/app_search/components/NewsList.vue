<template>
  <div class="container">
    <!-- Header -->
    <div class="mb-4">
      <div class="flex justify-between items-center mb-6">
        <div>
          <h1 class="text-3xl font-bold text-gray-800 mb-2">📰 Quản lý tin tức</h1>
          <p class="text-gray-600">Quản lý và chỉnh sửa các bài viết của bạn</p>
        </div>
        <router-link to="/editor" class="btn btn-primary">
          <span>✏️</span>
          Tạo tin mới
        </router-link>
      </div>
    </div>

    <!-- Thống kê -->
    <div class="grid grid-3 mb-6">
      <div class="card p-4 text-center">
        <div class="text-2xl font-bold text-blue-600">{{ totalArticles }}</div>
        <div class="text-sm text-gray-600">Tổng số bài viết</div>
      </div>
      <div class="card p-4 text-center">
        <div class="text-2xl font-bold text-green-600">{{ recentArticles }}</div>
        <div class="text-sm text-gray-600">Bài viết gần đây</div>
      </div>
      <div class="card p-4 text-center">
        <div class="text-2xl font-bold text-purple-600">{{ categories.length }}</div>
        <div class="text-sm text-gray-600">Thể loại</div>
      </div>
    </div>

    <!-- Bộ lọc -->
    <div class="card p-4 mb-6">
      <div class="flex gap-4 items-center">
        <div class="flex-1">
          <input
            v-model="searchQuery"
            type="text"
            class="form-input"
            placeholder="Tìm kiếm bài viết..."
          />
        </div>
        <select v-model="selectedCategory" class="form-input" style="width: 200px;">
          <option value="">Tất cả thể loại</option>
          <option v-for="category in categories" :key="category" :value="category">
            {{ getCategoryName(category) }}
          </option>
        </select>
        <select v-model="sortBy" class="form-input" style="width: 150px;">
          <option value="newest">Mới nhất</option>
          <option value="oldest">Cũ nhất</option>
          <option value="title">Theo tiêu đề</option>
        </select>
      </div>
    </div>

    <!-- Danh sách bài viết -->
    <div v-if="filteredArticles.length > 0" class="grid grid-2">
      <div
        v-for="article in filteredArticles"
        :key="article.id"
        class="card news-card"
      >
        <div class="p-4">
          <div class="flex justify-between items-start mb-3">
            <div class="flex-1">
              <h3 class="text-lg font-semibold mb-2">{{ article.title }}</h3>
              <p v-if="article.summary" class="text-gray-600 text-sm mb-3">
                {{ article.summary }}
              </p>
            </div>
            <div class="news-actions">
              <router-link
                :to="`/editor/${article.id}`"
                class="btn btn-secondary"
                style="padding: 0.5rem;"
              >
                ✏️
              </router-link>
              <button
                @click="deleteArticle(article.id)"
                class="btn btn-danger"
                style="padding: 0.5rem;"
              >
                🗑️
              </button>
            </div>
          </div>

          <div class="news-meta">
            <div class="flex items-center gap-4 text-sm text-gray-500">
              <span v-if="article.author">👤 {{ article.author }}</span>
              <span v-if="article.category">
                🏷️ {{ getCategoryName(article.category) }}
              </span>
              <span>📅 {{ formatDate(article.createdAt) }}</span>
            </div>
          </div>

          <!-- Preview nội dung -->
          <div class="mt-3 p-3 bg-gray-50 rounded-lg">
            <div
              class="text-sm text-gray-700"
              v-html="getContentPreview(article.content)"
            ></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else class="card">
      <div class="empty-state">
        <div class="text-6xl mb-4">📝</div>
        <h3>Chưa có bài viết nào</h3>
        <p class="mb-4">Hãy tạo bài viết đầu tiên của bạn!</p>
        <router-link to="/editor" class="btn btn-primary">
          <span>✏️</span>
          Tạo tin mới
        </router-link>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useNewsStore } from '../stores/newsStore'

export default {
  name: 'NewsList',
  setup() {
    const newsStore = useNewsStore()
    const searchQuery = ref('')
    const selectedCategory = ref('')
    const sortBy = ref('newest')

    const articles = computed(() => newsStore.getRecentArticles)
    
    const totalArticles = computed(() => articles.value.length)
    
    const recentArticles = computed(() => {
      const oneWeekAgo = new Date()
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
      return articles.value.filter(article => 
        new Date(article.createdAt) > oneWeekAgo
      ).length
    })

    const categories = computed(() => {
      const cats = [...new Set(articles.value.map(article => article.category).filter(Boolean))]
      return cats
    })

    const filteredArticles = computed(() => {
      let filtered = articles.value

      // Lọc theo tìm kiếm
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        filtered = filtered.filter(article =>
          article.title.toLowerCase().includes(query) ||
          article.summary?.toLowerCase().includes(query) ||
          article.content.toLowerCase().includes(query)
        )
      }

      // Lọc theo thể loại
      if (selectedCategory.value) {
        filtered = filtered.filter(article => article.category === selectedCategory.value)
      }

      // Sắp xếp
      filtered = [...filtered].sort((a, b) => {
        switch (sortBy.value) {
          case 'oldest':
            return new Date(a.createdAt) - new Date(b.createdAt)
          case 'title':
            return a.title.localeCompare(b.title)
          case 'newest':
          default:
            return new Date(b.createdAt) - new Date(a.createdAt)
        }
      })

      return filtered
    })

    const getCategoryName = (category) => {
      const categoryNames = {
        'thoi-su': 'Thời sự',
        'kinh-te': 'Kinh tế',
        'the-thao': 'Thể thao',
        'giai-tri': 'Giải trí',
        'cong-nghe': 'Công nghệ',
        'suc-khoe': 'Sức khỏe',
        'giao-duc': 'Giáo dục',
        'khac': 'Khác'
      }
      return categoryNames[category] || category
    }

    const formatDate = (dateString) => {
      const date = new Date(dateString)
      return date.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    const getContentPreview = (content) => {
      // Loại bỏ HTML tags và giới hạn độ dài
      const textContent = content.replace(/<[^>]*>/g, '')
      return textContent.length > 150 
        ? textContent.substring(0, 150) + '...'
        : textContent
    }

    const deleteArticle = (id) => {
      if (confirm('Bạn có chắc chắn muốn xóa bài viết này?')) {
        newsStore.deleteArticle(id)
      }
    }

    onMounted(() => {
      // Load articles from store
    })

    return {
      searchQuery,
      selectedCategory,
      sortBy,
      articles,
      totalArticles,
      recentArticles,
      categories,
      filteredArticles,
      getCategoryName,
      formatDate,
      getContentPreview,
      deleteArticle
    }
  }
}
</script>

<style scoped>
.flex {
  display: flex;
}

.justify-between {
  justify-content: space-between;
}

.items-center {
  align-items: center;
}

.items-start {
  align-items: flex-start;
}

.flex-1 {
  flex: 1;
}

.gap-4 {
  gap: 1rem;
}

.text-3xl {
  font-size: 1.875rem;
}

.text-2xl {
  font-size: 1.5rem;
}

.text-lg {
  font-size: 1.125rem;
}

.text-sm {
  font-size: 0.875rem;
}

.font-bold {
  font-weight: 700;
}

.font-semibold {
  font-weight: 600;
}

.text-blue-600 {
  color: #2563eb;
}

.text-green-600 {
  color: #16a34a;
}

.text-purple-600 {
  color: #9333ea;
}

.text-gray-800 {
  color: #1f2937;
}

.text-gray-600 {
  color: #4b5563;
}

.text-gray-500 {
  color: #6b7280;
}

.text-gray-700 {
  color: #374151;
}

.mb-2 {
  margin-bottom: 0.5rem;
}

.mb-3 {
  margin-bottom: 0.75rem;
}

.mb-4 {
  margin-bottom: 1rem;
}

.mb-6 {
  margin-bottom: 1.5rem;
}

.mt-3 {
  margin-top: 0.75rem;
}

.p-3 {
  padding: 0.75rem;
}

.p-4 {
  padding: 1rem;
}

.text-center {
  text-align: center;
}

.rounded-lg {
  border-radius: 0.5rem;
}

.bg-gray-50 {
  background-color: #f9fafb;
}

.text-6xl {
  font-size: 3.75rem;
}
</style>
