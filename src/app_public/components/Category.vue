<template>
  <div class="row">
    <div class="col-12 d-flex flex-column">
      <div>
        <div class="d-flex justify-content-between align-items-center">
          <h3 class="text__title--portal">Chuyên mục</h3>
          <div class="d-flex gap-2 justify-content-end mb-2">
            <TreeSelect
              class="position-relative"
              :api="`${BASE_URL}/api/categories/category?all`"
              :convert="true"
              @on-selected="(data) => fetchCategoryViewedDebounced(data?.slug)"
            >
            </TreeSelect>
          </div>
        </div>
        <hr class="text-primary mt-0 opacity-100" />
      </div>
      <div class="row g-5">
        <div class="col-xl-8 h-xl-100">
          <NewsCard :type="'card-img-end'" :post="top1" />
        </div>
        <div class="col-xl-4">
          <div class="row g-3">
            <div v-for="post in top3" :key="post.id" class="col-md-6 col-xl-12">
              <NewsCard :type="'list'" :post="post" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { debounce } from "lodash";
import { computed } from "vue";
import { BASE_URL } from "@/helpers/api/axiosHttp";
import TreeSelect from "@/base/components/tree-select/TreeSelect.vue";
import { newsStore } from "@/app_public/state/news_portal";
// import Image from "@/base/components/image/Image.vue";
import NewsCard from "./NewsCard.vue";
const category = computed(() => newsStore.category);
// top1: phần tử đầu, hoặc null nếu list rỗng
const top1 = computed(() => (category.value.length ? category.value[0] : null));

// top3: 3 phần tử tiếp theo, slice(1,4)
const top3 = computed(() => {
  // nếu list ngắn, slice vẫn trả về mảng phù hợp
  return category.value.slice(1, 4);
});

const fetchCategoryViewedDebounced = debounce((slug) => {
  if (slug) {
    newsStore.fetchCategoryViewed(slug);
  }
}, 500); // 500ms delay
// ✅ Format ngày
</script>

<style scoped>
.avatar-xl {
  width: 120px;
  height: 90px;
  object-fit: cover;
}
.card-img-top {
  object-fit: cover;
  height: 100%;
  width: 100%;
}
</style>
