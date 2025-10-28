<script setup>
import { defineProps, computed } from "vue";
import Image from "@/base/components/image/Image.vue";

const props = defineProps({
  article: {
    type: Object,
    required: true,
  },
});

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

const authorName = computed(() => {
  return (
    props.article.author_user || props.article.author_department || "Không rõ"
  );
});
</script>

<template>
  <div class="row w-100">
    <div class="col-xl-8 col-lg-8">
      <article class="card-body text-justify">
        <!-- Tiêu đề -->
        <h2 class="text-primary fw-bold">{{ article.title }}</h2>

        <!-- Ngày tạo -->
        <p class="text-muted d-flex align-items-center gap-1">
          <i class="ri-timer-line"></i> {{ formatDate(article.created_date) }}
        </p>

        <!-- Tóm tắt -->
        <p class="fw-bold">{{ article.summary }}</p>

        <!-- Hình ảnh -->
        <div class="text-center my-4" v-if="article.thumbnail">
          <Image
            :src="article.thumbnail"
            class="img-fluid rounded"
            alt="ảnh bài viết"
          />
        </div>

        <!-- Video -->
        <video
          v-if="article.type === 1 && article.video"
          :src="article.video"
          :poster="article.thumbnail"
          controls
          class="w-100 rounded shadow-sm"
        >
          Trình duyệt của bạn không hỗ trợ video.
        </video>

        <!-- Audio -->
        <audio
          v-if="article.type === 0 && article.audio"
          :src="article.audio"
          controls
          class="w-100 mt-2"
        >
          Trình duyệt của bạn không hỗ trợ audio.
        </audio>

        <!-- Nội dung -->
        <div v-html="article.content" class="article-content mt-4" />

        <div class="mt-4 text-muted">
          <p>🔗 Nguồn: {{ article.source || "Không rõ" }}</p>
        </div>
        <div class="mt-4 text-muted d-flex justify-content-end">
          <div class="align-items-center d-flex p-2 rounded-2">
            <div class="flex-shrink-0 me-3">
              <div class="avatar-sm">
                <div class="avatar-title bg-light text-primary rounded-circle fs-24">
                  <i class=" ri-quill-pen-line"></i>
                </div>
              </div>
            </div>

            <!-- Tên và chức danh -->
            <div>
              <h5 class="fs-14 mb-1">Tác giả</h5>
              <p class="fs-13 text-muted mb-0">
                {{ authorName?.str ?? authorName?.name ?? "Tác giả bài viết" }}
              </p>
            </div>
          </div>
        </div>

        <!-- Thông tin thêm -->
        <div class="mt-4 text-muted">
          <div class="d-flex align-items-center flex-wrap gap-2">
            <span class="badge bg-primary-subtle text-primary"> Từ khoá </span>
            <span class="badge bg-primary-subtle text-primary">
              {{ article.keywords }}</span
            >
          </div>
        </div>
      </article>
    </div>

    <div class="col-xl-4 col-lg-4">
      <div class="mb-3">
        <div>
          <h3 class="text__title--portal">Chủ đề</h3>
          <hr class="text-primary mt-0 opacity-100" />
        </div>

        <div class="card-body d-flex align-items-center flex-wrap gap-2">
          <!-- Icon tag -->
          <i class="ri-folders-line fs-20 text-muted"></i>

          <!-- Các nút tag -->
          <button
            v-for="topic in article.topics"
            :key="topic.id"
            type="button"
            class="btn btn-sm btn-soft-dark rounded-pill"
          >
            {{ topic.name }}
          </button>
        </div>
      </div>

      <div class="mb-3">
        <div>
          <h3 class="text__title--portal">Thẻ</h3>
          <hr class="text-primary mt-0 opacity-100" />
        </div>

        <div class="card-body d-flex align-items-center flex-wrap gap-2">
          <!-- Icon tag -->
          <i class="ri-price-tag-3-line fs-20 text-muted"></i>

          <!-- Các nút tag -->
          <button
            v-for="tag in article.tags"
            :key="tag.id"
            type="button"
            class="btn btn-sm btn-soft-dark rounded-pill"
          >
            {{ tag.name }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.text-primary {
  color: var(--vz-primary) !important;
}
.bg-tina {
  background-color: var(--vz-primary) !important;
  color: white !important;
}

.text__title--portal {
  font-size: 1rem;
  color: var(--vz-primary) !important;
  font-weight: 700;
  line-height: 1.2;
  text-transform: uppercase;
}
.text-justify {
  text-align: justify;
}
</style>
