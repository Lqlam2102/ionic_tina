<script setup>
import {ref, computed, onMounted } from "vue";
import API from "@/helpers/api/useAxios.js";

const categoryStore = {
  topics: ref([]),
  async fetchTopics() {
    try {
      const response = await API().get("/categories/topic?per_page=15");
      categoryStore.topics.value = response.results || [];
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  },
};

onMounted(() => {
  categoryStore.fetchTopics();
});

// Sửa: truy cập đúng vào ref value
const allCategories = computed(() => {
  return categoryStore.topics.value || [];
});

</script>

<template>
  <div class="right-home">
    <h3 class="text__title--portal">Chuyên đề</h3>
    <hr class="text-primary mt-0 opacity-100" />
    <div class="card">
      <div class="card-body p-0">
        <!-- Debug info
        <div class="p-2 bg-light border-bottom small">
          Tổng: {{ allCategories.length }} items | Cột 1:
          {{ firstColumnCategories.length }} items | Cột 2:
          {{ secondColumnCategories.length }} items
        </div> -->

        <div class="row g-0">
          <!-- Cột 1 -->
          <div
            class="col-md-6 col-xl-4"
            v-for="cat in allCategories"
            :key="cat.id"
          >
            <div class="border-bottom category-item">
              <router-link
                :to="{
                  name: 'TopicPosts',
                  params: { topicSlug: cat.slug },
                }"
                class="d-block p-3 text-decoration-none"
              >
                <div class="fw-bold text-primary">{{ cat.name }}</div>
                <small class="text-muted"
                  >Chuyên đề về {{ cat.name.toLowerCase() }}</small
                >
              </router-link>
            </div>
          </div>
        </div>

        <!-- Hiển thị khi không có dữ liệu -->
        <div
          v-if="allCategories.length === 0"
          class="p-3 text-center text-muted"
        >
          Đang tải chuyên đề...
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.right-home {
  margin-bottom: 20px;
}

.card {
  border: 1px solid #dee2e6;
  border-radius: 8px;
  overflow: hidden;
}

.category-item {
  border-right: 1px solid #dee2e6;
}

.col-md-6:last-child .category-item {
  border-right: none;
}

a:hover {
  background-color: rgba(13, 110, 253, 0.05);
  transition: background-color 0.2s ease;
}

.text-muted {
  font-size: 0.875rem;
}
</style>
