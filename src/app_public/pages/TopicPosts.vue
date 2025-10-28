<script setup>
import { useRoute } from "vue-router";
import { ref, computed, onMounted, watch } from "vue";
import Header from "../components/HeaderTina.vue";
import Footer from "../components/FooterStore.vue";
import NewsCard from "../components/NewsCard.vue";
import API from "@/helpers/api/useAxios.js";
import { base64Encode } from "@/base/common/common.js";

const route = useRoute();
const topicSlug = computed(() => route.params.topicSlug);
const posts = ref([]);
const topicName = ref("");
const loading = ref(false);

const fetchPostsByTopic = async () => {
  loading.value = true;
  try {
    let url = "posts/";
    if (topicSlug.value) {
      const filterParam = base64Encode(
        `[["topics__slug", "icontains", "${topicSlug.value}"]]`
      );
      url += `?filter=${filterParam}`;
    }

    const response = await API().get(url);
    posts.value = response.results || [];
    topicName.value =
      posts.value[0]?.topics?.[0]?.name || topicSlug.value || "Chủ đề";
  } catch (error) {
    console.error("Lỗi khi lấy bài viết theo chủ đề:", error);
    posts.value = [];
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchPostsByTopic();
});

watch(topicSlug, () => {
  fetchPostsByTopic();
});
</script>

<template>
  <Header />
  <div class="pt-4"></div>
  <div class="mb-3" style="max-width: 100vw; min-height: 550px">
    <div class="p-5 m-3"></div>
    <div class="row justify-content-center m-0">
      <div class="col-11 px-xl-5">
        <div class="page-title-right mb-3">
          <ol class="breadcrumb m-0 fs-13" v-show="!loading">
            <li class="breadcrumb-item">
              <router-link to="/">Trang chủ</router-link>
            </li>
            <li class="breadcrumb-item">
              Chủ đề
            </li>
            <li class="breadcrumb-item">
              {{ topicName }}
            </li>
          </ol>
        </div>
      </div>

      <div class="col-11 px-xl-5">
        <!-- Loading skeleton -->
        <div v-if="loading" class="row g-4">
          <div
            v-for="i in 6"
            :key="'skeleton-topic-' + i"
            class="col-md-6 col-xl-4"
          >
            <NewsCard :loading="true" :post="{}" />
          </div>
        </div>

        <!-- Không có bài viết -->
        <div v-else-if="posts.length === 0" class="text-center py-5">
          <div class="empty-state">
            <i class="ri-article-line fs-1 text-muted mb-3"></i>
            <h5 class="text-muted">Không có bài viết nào</h5>
            <p class="text-muted mb-4">Chủ đề này hiện chưa có bài viết nào.</p>
          </div>
        </div>

        <!-- Hiển thị bài viết -->
        <div v-else class="row g-4">
          <div v-for="post in posts" :key="post.id" class="col-md-6 col-xl-4">
            <NewsCard :post="post" />
          </div>
        </div>
      </div>
    </div>
  </div>
  <Footer class="bg-tina" />
</template>

<style scoped>
.decor-top {
  padding-top: 20px;
  margin-top: 2rem;
  border-top: 8px solid #f8f9fa;
}

.empty-state {
  padding: 3rem 1rem;
}

.empty-state i {
  font-size: 4rem;
  opacity: 0.5;
}
</style>

<style>
.text__title--portal {
  font-size: 1rem;
  color: var(--vz-primary) !important;
  font-weight: 700;
  line-height: 1.2;
  text-transform: uppercase;
}

.card-animate {
  border: 1px solid rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
}

.card-animate:hover {
  transform: translateY(-0.1rem) !important;
  box-shadow: 0 3px 6px rgba(30, 32, 37, 0.1) !important;
  border-color: var(--vz-primary) !important;
}
</style>