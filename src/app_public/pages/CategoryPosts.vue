<script setup>
import { useRoute } from "vue-router";
import { ref, computed, onMounted, watch } from "vue";
import LayoutTina from "../layout/LayoutTina.vue";
import NewsCard from "../components/NewsCard.vue";
import API from "@/helpers/api/useAxios.js";
import { base64Encode } from "@/base/common/common.js";
import { useCategory } from "../state/useCategory.js";
import { newsStore } from "@/app_public/state/news_portal";

const route = useRoute();
const { getCategoryBySlug } = useCategory();
const categorySlug = computed(() => route.params.categorySlug);
const posts = ref([]);
const categoryName = computed(
  () => getCategoryBySlug(categorySlug.value)?.tree_path_str ?? "Chuyên mục"
);
const loading = ref(false);

const fetchPostsByCategory = async () => {
  loading.value = true;
  try {
    let url = "posts/";

    if (categorySlug.value) {
      const filterParam = base64Encode(
        `[["category__slug", "icontains", "${categorySlug.value}"]]`
      );
      url += `?filter=${filterParam}`;
    }

    const response = await API().get(url);
    posts.value = response.results || [];
  } catch (error) {
    console.error("Lỗi khi lấy bài viết chuyên mục:", error);
    posts.value = [];
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchPostsByCategory();
  newsStore.fetchLatest();
});

watch(categorySlug, () => {
  fetchPostsByCategory();
  newsStore.fetchLatest();
});

const latestNews = computed(() => newsStore.latest || []);

import { Swiper, SwiperSlide } from "swiper/vue";
import { Navigation } from "swiper";

import "swiper/css";
import "swiper/css/navigation";

// Chia thành nhóm 5 bài mỗi slide
const featuredGroups = computed(() => {
  if (!latestNews.value.length) return [];
  const groups = [];
  for (let i = 0; i < latestNews.value.length; i += 4) {
    groups.push(latestNews.value.slice(i, i + 4));
  }
  return groups;
});

const latestGroups = computed(() => {
  if (!posts.value.length) return [];
  const groups = [];
  if (posts.value.length > 3) {
    for (let i = 0; i < posts.value.length; i += 3) {
      const slice3posts = posts.value.slice(i, i + 3);
      groups.push({
        top: slice3posts[0],
        bottom: slice3posts.slice(1, 3),
      });
    }
  } else {
    groups.push({
      top: posts.value[0],
      bottom: posts.value.slice(1, 3),
    });
  }
  return groups;
});

// Computed để kiểm tra có bài viết không
const hasPosts = computed(() => posts.value.length > 0);
const hasLatestNews = computed(() => latestNews.value.length > 0);
</script>

<template>
  <LayoutTina>
    <div
      class="row justify-content-center m-0 p-0"
      style="max-width: 100vw; overflow-y: auto"
    >
      <div class="col-md-11 px-2">
        <div class="p-5 m-3"></div>
        <div class="page-title-right mb-3">
          <ol class="breadcrumb fs-13 m-0" v-show="!loading">
            <li class="breadcrumb-item">
              <router-link to="/">Trang chủ</router-link>
            </li>
            <li class="breadcrumb-item">Chuyên mục</li>
            <li class="breadcrumb-item">
              {{ categoryName }}
            </li>
          </ol>
        </div>
        
        <!-- Loading state -->
        <div v-if="loading" class="row g-3">
          <div class="col-xl-8">
            <div class="placeholder-glow">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="placeholder col-4" style="height: 30px"></div>
                <div class="placeholder col-2" style="height: 30px"></div>
              </div>
              <div class="row g-3">
                <div class="col-12">
                  <NewsCard :loading="true" :type="'card-img-end'" />
                </div>
                <div v-for="i in 2" :key="i" class="col-md-6">
                  <NewsCard :loading="true" :type="'list'" />
                </div>
              </div>
            </div>
          </div>
          <div class="col-xl-4">
            <div class="placeholder-glow">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="placeholder col-4" style="height: 30px"></div>
                <div class="placeholder col-2" style="height: 30px"></div>
              </div>
              <div class="row g-3">
                <div v-for="i in 4" :key="i" class="col-md-6 col-xl-12">
                  <NewsCard :loading="true" :type="'list'" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty state - không có bài viết -->
        <div v-else-if="!hasPosts" class="text-center py-5">
          <div class="empty-state">
            <i class="ri-folder-open-line fs-1 text-muted mb-3"></i>
            <h4 class="text-muted">Không có bài viết nào</h4>
            <p class="text-muted mb-4">Chuyên mục này hiện chưa có bài viết nào.</p>
          </div>
        </div>

        <!-- Content state - có bài viết -->
        <div v-else class="row mb-3 g-3">
          <div class="col-xl-8">
            <div>
              <div class="d-flex justify-content-between align-items-center">
                <h3 class="text__title--portal">
                  {{ categoryName }}
                </h3>
                <div class="mb-2">
                  <button class="btn btn-sm btn-soft-secondary">
                    Theo dõi
                  </button>
                </div>
              </div>
              <hr class="text-primary mt-0 opacity-100" />
            </div>

            <Swiper
              :modules="[Navigation]"
              :slides-per-view="1"
              :space-between="20"
              :navigation="{
                nextEl: '.latestSlider-next',
                prevEl: '.latestSlider-prev',
              }"
              class="mySwiper"
            >
              <SwiperSlide v-for="(group, index) in latestGroups" :key="index">
                <div class="row g-3">
                  <div class="col-12">
                    <div v-if="group.top">
                      <NewsCard
                        :loading="false"
                        :type="'card-img-end'"
                        :post="group.top"
                      />
                    </div>
                  </div>
                  <div
                    v-for="post in group.bottom"
                    :key="post.id"
                    class="col-md-6"
                  >
                    <NewsCard :loading="false" :type="'list'" :post="post" />
                  </div>
                </div>
              </SwiperSlide>
            </Swiper>

            <div
              class="d-flex flex-1 justify-content-center align-items-center gap-5 pt-4 mt-3"
            >
              <div
                class="latestSlider-prev swiper-button-prev position-relative"
                style="width: 48px; height: 48px; border-radius: 50%"
              ></div>
              <div
                class="latestSlider-next swiper-button-next position-relative"
                style="width: 48px; height: 48px; border-radius: 50%"
              ></div>
            </div>
          </div>

          <div class="col-xl-4">
            <div>
              <div class="d-flex justify-content-between align-items-center">
                <h3 class="text__title--portal">Tin mới nhất</h3>
                <div class="mb-2">
                  <button class="btn btn-sm btn-soft-secondary" disabled>
                    Xem
                  </button>
                </div>
              </div>
              <hr class="text-primary mt-0 opacity-100" />
            </div>

            <!-- Loading cho tin mới nhất -->
            <div v-if="newsStore.loadingLatest || !hasLatestNews" class="row g-3">
              <div v-for="i in 4" :key="i" class="col-md-6 col-xl-12">
                <NewsCard :loading="true" :type="'list'" />
              </div>
            </div>

            <!-- Content cho tin mới nhất -->
            <Swiper
              v-else
              :modules="[Navigation]"
              :slides-per-view="1"
              :space-between="20"
              :navigation="{
                nextEl: '.showcaseSlider-next-featured',
                prevEl: '.showcaseSlider-prev-featured',
              }"
              class="mySwiper"
            >
              <SwiperSlide
                v-for="(group, index) in featuredGroups"
                :key="index"
              >
                <div class="row g-3">
                  <div
                    v-for="post in group"
                    :key="post.id"
                    class="col-md-6 col-xl-12"
                  >
                    <NewsCard
                      :loading="false"
                      :type="'list'"
                      :post="post"
                    />
                  </div>
                </div>
              </SwiperSlide>
            </Swiper>
            
            <div
              v-if="hasLatestNews"
              class="d-flex flex-1 justify-content-center align-items-center gap-5 pt-4 mt-3"
            >
              <div
                class="showcaseSlider-prev-featured swiper-button-prev position-relative"
                style="width: 48px; height: 48px; border-radius: 50%"
              ></div>
              <div
                class="showcaseSlider-next-featured swiper-button-next position-relative"
                style="width: 48px; height: 48px; border-radius: 50%"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </LayoutTina>
</template>

<style scoped>
.decor-top {
  padding-top: 20px;
  margin-top: 2rem;
  border-top: 8px solid #f8f9fa;
}
.avatar-xl {
  width: 120px;
  height: 90px;
  object-fit: cover;
}
.card-img-top {
  height: 260px;
  object-fit: cover;
}

.empty-state {
  padding: 4rem 1rem;
}

.empty-state i {
  font-size: 4rem;
  opacity: 0.5;
}
</style>