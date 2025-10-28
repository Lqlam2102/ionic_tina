<script setup>
import { computed, defineProps } from "vue";
import Image from "@/base/components/image/Image.vue";

const props = defineProps({
  type: {
    type: String,
    default: "card", // hoặc "list"
  },
  post: {
    type: Object,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const post = computed(() => props.post);
const goToDetail = () => {
  const slugOrId = props.post?.slug || props.post?.id;
  if (!slugOrId) return "#";
  return {
    name: "HomePortalTinaDetail",
    params: { slug: slugOrId },
  };
};

const getImagePath = (post) => {
  const path = post?.thumbnail || post?.img;
  if (!path) return "";

  return path;
};
// ✅ Format ngày
function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    // second: "2-digit",
  });
}
</script>

<template>
  <router-link :to="goToDetail()">
    <div class="card m-0 cursor-pointer">
      <!-- Kiểu hiển thị dạng card lớn -->
      <template v-if="type === 'card'">
        <template v-if="props.loading">
          <div class="placeholder-glow">
            <div
              class="card-img-top bg-secondary placeholder"
              style="height: 260px"
            ></div>
            <div class="card-body">
              <h5 class="card-title placeholder-glow">
                <span class="placeholder col-8"></span>
              </h5>
              <p class="card-text placeholder-glow">
                <span class="placeholder col-6"></span>
                <span class="placeholder col-4"></span>
              </p>
            </div>
          </div>
        </template>
        <template v-else>
          <!-- Hình ảnh -->
          <Image
            :src="getImagePath(post)"
            :alt="post.title"
            class="card-img-top img-fluid"
            style="height: 260px; object-fit: cover"
          />

          <!-- Ngày tháng nổi góc phải -->
          <div
            class="position-absolute top-0 end-0 m-3 bg-white bg-opacity-75 rounded-3 px-3 py-2 text-center shadow-sm"
          >
            <div class="fw-bold fs-5 text-dark">
              {{ new Date(post.created_date).getDate() }}
            </div>
            <div class="text-muted">
              {{
                new Date(post.created_date).toLocaleDateString("vi-VN", {
                  month: "short",
                })
              }}
            </div>
          </div>

          <!-- Nội dung -->
          <div class="card-body">
            <div
              class="flex-grow-1 p-2 overflow-hidden w-auto d-flex justify-content-between flex-column"
              style="min-height: 60px"
            >
              <!-- Tiêu đề giới hạn độ dài -->
              <h5
                class="mt-0 fw-bold text-justify text__show--title-line-3"
                :title="post.title"
              >
                {{ post.title }}
              </h5>

              <!-- Ngày tạo -->
              <p
                class="card-text d-flex align-items-center gap-1 m-0 text-muted small"
              >
                <i class="ri-timer-line"></i>
                {{ formatDate(post.created_date) }}
              </p>
            </div>
          </div>
        </template>
      </template>

      <template v-else-if="type === 'list'">
        <template v-if="props.loading">
          <div
            class="rounded bg-secondary placeholder"
            style="width: 120px; height: 90px"
          ></div>
          <div class="flex-grow-1 ps-3">
            <p class="placeholder-glow mb-2">
              <span class="placeholder col-10"></span>
            </p>
            <p class="placeholder-glow">
              <span class="placeholder col-6"></span>
            </p>
          </div>
        </template>
        <div v-else class="d-flex align-items-center position-relative">
          <!-- Hình ảnh -->
          <Image
            :src="getImagePath(post)"
            class="flex-shrink-0 rounded avatar-xl"
            :alt="post.title"
          />
          <!-- Nội dung -->
          <div
            class="flex-grow-1 p-2 overflow-hidden w-auto d-flex flex-column justify-content-between"
          >
            <!-- Tiêu đề -->
            <h5
              class="mt-0 fw-bold text__show--title-line-2"
              :title="post.title"
            >
              {{ post.title }}
            </h5>
            <p
              class="card-text d-flex align-items-center gap-1 m-0 text-muted small"
            >
              <i class="ri-timer-line"></i>
              {{ formatDate(post.created_date) }}
            </p>
          </div>
        </div>
      </template>
      <!-- Kiểu card-img-end -->
      <template v-if="type === 'card-img-end'">
        <template v-if="props.loading">
          <div class="img-card img-card--row flex-container placeholder-glow">
            <div class="img-card--inner flex-container">
              <div class="txt-wrapper">
                <h5 class="placeholder col-8"></h5>
                <hr class="my-2" />
                <p class="placeholder-glow">
                  <span class="placeholder col-6"></span>
                  <span class="placeholder col-4"></span>
                </p>
              </div>
              <div class="img-wrapper">
                <div
                  class="bg-secondary placeholder"
                  style="width: 400px; height: 300px"
                ></div>
              </div>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="d-flex align-items-center">
            <div class="px-3">
              <h5 class="fw-bold">{{ post?.title }}</h5>
              <hr class="my-3" />
              <p class="text-justify text__show--title-line-3">
                {{ post?.description || post?.summary }}
              </p>
              <p
                class="card-text d-flex align-items-center gap-1 mt-3 text-muted small"
              >
                <i class="ri-timer-line"></i>
                {{ formatDate(post?.created_date) }}
              </p>
            </div>
            <Image
              :src="getImagePath(post)"
              :alt="post?.title"
              height="320"
              width="400"
              class="object-cover"
            />
          </div>
        </template>
      </template>
    </div>
  </router-link>
</template>

<style scoped>
.avatar-xl {
  width: 120px;
  height: 96px;
  object-fit: cover;
}
.card-img-top {
  height: 260px;
  object-fit: cover;
}
.card {
  transition: box-shadow 0.3s ease;
  overflow: hidden;
}
.card:hover {
  box-shadow: 0 0.75rem 1rem rgba(0, 0, 0, 0.1);
  border: 1px solid var(--vz-primary);
}

.card:hover img {
  transform: scale(1.1);
}
.card img {
  transition: transform 0.6s ease;
  will-change: transform;
}

.text__show--title-line-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.3;
  text-align: left;
}
.text__show--title-line-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.3;
  text-align: left;
}
</style>
