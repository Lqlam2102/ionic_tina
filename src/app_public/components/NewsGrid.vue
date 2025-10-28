<template>
  <div class="row g-5">
    <!-- Tin Mới nhất (Latest News) -->
    <div class="col-xl-8">
      <div>
        <h3 class="text__title--portal">Tin mới nhất</h3>
        <hr class="text-primary mt-0 opacity-100" />
      </div>

      <!-- Kiểm tra cả loading và có dữ liệu không -->
      <div v-if="newsStore.loadingLatest || latestNews.length === 0">
        <Swiper
          :modules="[Navigation]"
          :slides-per-view="1"
          :space-between="20"
          class="mySwiper"
        >
          <SwiperSlide>
            <div class="row g-3">
              <div class="col-12">
                <NewsCard :loading="true" :type="'card-img-end'" />
              </div>
              <div v-for="i in 8" :key="i" class="col-md-6">
                <NewsCard :loading="true" :type="'list'" />
              </div>
            </div>
          </SwiperSlide>
        </Swiper>
      </div>

      <!-- Khi đã có dữ liệu -->
      <div v-else>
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
              <div v-for="post in group.bottom" :key="post.id" class="col-md-6">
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
    </div>

    <!-- Tin Nổi Bật (Featured News) -->
    <div class="col-xl-4">
      <h3 class="text__title--portal">Tin Nổi Bật</h3>
      <hr class="text-primary mt-0 opacity-100" />

      <!-- Kiểm tra cả loading và có dữ liệu không -->
      <div v-if="newsStore.loadingFeatured || featuredNews.length === 0">
        <Swiper
          :modules="[Navigation]"
          :slides-per-view="1"
          :space-between="20"
          class="mySwiper"
        >
          <SwiperSlide>
            <div class="row g-3">
              <div v-for="i in 7" :key="i" class="col-md-6 col-xl-12">
                <NewsCard :loading="true" :type="'list'" />
              </div>
            </div>
          </SwiperSlide>
        </Swiper>
      </div>

      <!-- Khi đã có dữ liệu -->
      <div v-else>
        <Swiper
          :modules="[Navigation]"
          :slides-per-view="1"
          :space-between="20"
          :navigation="{
            nextEl: '.showcaseSlider-next-featured',
            prevEl: '.showcaseSlider-prev-featured',
          }"
          class="mySwiper"
        >
          <SwiperSlide v-for="(group, index) in featuredGroups" :key="index">
            <div class="row g-3">
              <div
                v-for="post in group"
                :key="post.id"
                class="col-md-6 col-xl-12"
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
</template>

<script setup>
import { newsStore } from "@/app_public/state/news_portal";
import { computed, onMounted } from "vue";
import NewsCard from "./NewsCard.vue";

const latestNews = computed(() => newsStore.latest || []);
const featuredNews = computed(() => newsStore.featured || []);

import { Swiper, SwiperSlide } from "swiper/vue";
import { Navigation } from "swiper";

import "swiper/css";
import "swiper/css/navigation";

// Đảm bảo fetch data khi component mounted
onMounted(() => {
  // Nếu chưa có data thì fetch
  if (latestNews.value.length === 0) {
    newsStore.fetchLatest();
  }
  if (featuredNews.value.length === 0) {
    newsStore.fetchFeatured();
  }
});

// Chia thành nhóm
const featuredGroups = computed(() => {
  if (!featuredNews.value.length) return [];
  const groups = [];
  for (let i = 0; i < featuredNews.value.length; i += 7) {
    groups.push(featuredNews.value.slice(i, i + 7));
  }
  return groups;
});

const latestGroups = computed(() => {
  if (!latestNews.value.length) return [];
  const groups = [];
  if (latestNews.value.length > 9) {
    for (let i = 0; i < latestNews.value.length; i += 9) {
      const slice3latestNews = latestNews.value.slice(i, i + 9);
      groups.push({
        top: slice3latestNews[0],
        bottom: slice3latestNews.slice(1, 9),
      });
    }
  }
  return groups;
});
</script>

<style scoped>
.avatar-xl {
  width: 120px;
  height: 90px;
  object-fit: cover;
}
.card-img-top {
  height: 260px;
  object-fit: cover;
}
</style>
