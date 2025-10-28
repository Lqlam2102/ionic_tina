<template>
  <div class="row">
    <div class="col-xl-8 d-flex flex-column">
      <div>
        <h3 class="text__title--portal">Tin mới nhất</h3>
        <hr class="text-primary mt-0 opacity-100" />
      </div>
      <div class="d-flex justify-content-between flex-column flex-1">
        <div class="row g-3">
          <div class="col-12">
            <div class="row g-3">
              <div class="col-12">
                <div v-if="top1">
                  <div class="card m-0 card-animate cursor-pointer">
                    <Image
                      :src="top1.img"
                      class="card-img-top"
                      :alt="top1.title"
                    />
                    <div
                      class="card-body d-flex flex-column justify-content-between"
                      style="height: 95px"
                    >
                      <h5
                        class="card-title fs-15 fw-bold flex-1 overflow-hidden"
                      >
                        {{ top1.title }}
                      </h5>
                      <p class="card-text">{{ top1.summary }}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div v-for="post in top3" :key="post.id" class="col-md-6">
                <NewsCard :type="'list'" :post="post" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="col-xl-4">
      <h3 class="text__title--portal">Xem gần đây</h3>
      <hr class="text-primary mt-0 opacity-100" />
      <div class="row g-3" style="max-height: 650px; overflow-y: auto">
        <div
          v-for="post in recentNews"
          :key="post.id"
          class="col-md-6 col-xl-12"
        >
          <NewsCard :type="'list'" :post="post" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { newsStore } from "@/app_public/state/news_portal";
import NewsCard from "./NewsCard.vue";
import Image from "@/base/components/image/Image.vue";

const latestNews = computed(() => newsStore.latest);
const recentNews = computed(() => newsStore.recent);

// top1: phần tử đầu tiên hoặc null nếu list rỗng
const top1 = computed(() =>
  latestNews.value.length > 0 ? latestNews.value[0] : null
);

// top3: 2 phần tử tiếp theo (index 1 và 2)
const top3 = computed(() => latestNews.value.slice(1, 3));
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
.card-img-top-six {
  height: 123px;
  object-fit: cover;
}
</style>
