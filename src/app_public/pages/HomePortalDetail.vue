<script setup>
import { useRoute } from "vue-router";
import { ref, computed, provide, inject, watch } from "vue";
import Modal from "@/base/components/dtwinUI/Modal.vue";
import API from "@/helpers/api/useAxios.js";
import { limitText, formatDateTime } from "@/base/common/common.js";
import Comment from "../components/post-details/Comment.vue";
import { newsStore } from "@/app_public/state/news_portal";
import NewsCard from "../components/NewsCard.vue";
import Image from "@/base/components/image/Image.vue";
import LayoutTina from "../layout/LayoutTina.vue";
// Ionic Components
import { 
  IonPage, IonContent
} from "@ionic/vue";

newsStore.fetchLatest();
const latestNews = computed(() => newsStore.latest);
const route = useRoute();

const articleId = ref(route.params.slug);
provide("articleId", articleId);

const CURRENTUSER = inject("user");
const fetchArticle = async () => {
  try {
    const response = await API().get(`posts/${articleId.value}/`);
    article.value = { ...response };
    bookmarkFolder.value = article.value.is_saved;
    if (response?.id) {
      articleId.value = response.id;
    }
  } catch (error) {
    console.error("Lỗi khi lấy bài viết:", error);
  }
};

const fetchPostReactions = async () => {
  try {
    const response = await API().get(`post-reactions/post/${articleId.value}/`);
    postReactions.value = response.results;
  } catch (error) {
    console.error("Lỗi khi lấy cảm xúc bài viết:", error);
  }
};

const isReaction = () => {
  const userId = CURRENTUSER.value?.id;
  if (!userId || !postReactions.value?.length) {
    return {
      checked: false,
      class: "ri-heart-line",
      type: null,
    };
  }
  const reaction = postReactions.value.find(
    (item) => item.updated_by === userId && !item.is_deleted
  );
  if (reaction) {
    return {
      checked: true,
      class: "text-primary ri-heart-fill", // hoặc tuỳ theo reaction_type
      type: reaction.reaction_type,
    };
  } else {
    return {
      checked: false,
      class: "ri-heart-line",
      type: null,
    };
  }
};

fetchArticle();
fetchPostReactions();

const isModalVisible = ref(false);

// Dữ liệu cảm xúc (emotion)
const postReactions = ref([]);

const article = ref({
  title: "",
  thumbnail: "",
  summary: "",
  content: "",
  created_date: "",
  category: {
    name: "",
  },
  topics: [],
  tags: [],
  video: "",
  audio: "",
});

const authorName = computed(() => {
  return (
    article.value.author_user?.str ||
    article.value.author_department?.name ||
    "Không rõ"
  );
});
const searchQuery = ref("");
const recipients = ref([
  { id: 1, name: "Nguyễn Văn A" },
  { id: 2, name: "Trần Thị B" },
  { id: 3, name: "Phạm Văn C" },
]);

const filteredRecipients = computed(() =>
  recipients.value.filter((r) =>
    r.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
);

const handleShare = () => {
  // Logic chia sẻ bài viết đến người nhận
  console.log("Chia sẻ đến:", filteredRecipients.value);
  isModalVisible.value = false;
};
const emotions = [
  {
    name: "Like",
    src: "https://mir-s3-cdn-cf.behance.net/project_modules/disp/e4299734559659.56d57de04bda4.gif",
    value: "like",
  },
  {
    name: "Heart",
    src: "https://mir-s3-cdn-cf.behance.net/project_modules/disp/65ea2034559659.56d57de06cea2.gif",
    value: "love",
  },
  {
    name: "Laugh",
    src: "https://mir-s3-cdn-cf.behance.net/project_modules/disp/35c9bf34559659.56d57de0eb467.gif",
    value: "haha",
  },
  {
    name: "Sad",
    src: "https://mir-s3-cdn-cf.behance.net/project_modules/disp/3eee1d34559659.56d59de621daa.gif",
    value: "sad",
  },
  {
    name: "Awe",
    src: "https://mir-s3-cdn-cf.behance.net/project_modules/disp/6105c734559659.56d59c54f0d05.gif",
    value: "wow",
  },
  {
    name: "Angry",
    src: "https://mir-s3-cdn-cf.behance.net/project_modules/disp/e66e6e34559659.56d57de095aee.gif",
    value: "angry",
  },
];
// BOOKMARK
// Biến lưu trạng thái đánh dấu và thư mục
const isBookmarkModalVisible = ref(false);
const bookmarkFolder = ref(article.value.is_saved);
const folders = ref([]);
const selectedFolderId = ref("");
const newFolderName = ref("");
const isCreatingFolder = ref(false);
const openBookmarkModal = async () => {
  isBookmarkModalVisible.value = true;
  selectedFolderId.value = "DEFAULT";
  isCreatingFolder.value = false;
  newFolderName.value = "";

  const res = await API().get("collections/my?=all");
  folders.value = res?.collections || [];
};
const saveBookmark = async () => {
  await API()
    .post(
      "bookmarks/",
      {
        post: articleId.value,
        collection:
          selectedFolderId.value == "DEFAULT" ? "" : selectedFolderId.value,
      },
      "Đã thêm vào thư mục",
      "Thất bại"
    )
    .then((res) => {
      if (res?.error) return;
      bookmarkFolder.value = folders.value.find(
        (f) => f.id === selectedFolderId.value
      );
      isBookmarkModalVisible.value = false;
    });
};

const createFolderAndSave = async () => {
  const res = await API().post("collections/", {
    name: newFolderName.value.trim(),
  });
  folders.value.push(res);
  selectedFolderId.value = res.id;
  await saveBookmark();
};

// Cảm xúc
const show = ref(false);
let timeoutId = null;
const onMouseEnter = () => {
  if (timeoutId) {
    clearTimeout(timeoutId);
    timeoutId = null;
  }
  show.value = true;
};
const hideWithDelay = () => {
  timeoutId = setTimeout(() => {
    show.value = false;
    timeoutId = null;
  }, 500);
};

const selectEmotion = async (emotion) => {
  show.value = false;
  try {
    await API().remove(`post-reactions/post/${articleId.value}/`);
    await API().post(`post-reactions/post/${articleId.value}/`, {
      reaction_type: emotion.value, // hoặc emotion.id tùy backend
    });
    await fetchPostReactions(); // cập nhật lại danh sách cảm xúc
  } catch (error) {
    console.error("Lỗi khi gửi cảm xúc:", error);
  }
};

const onShare = () => {
  console.log("Chia sẻ bài viết");
};

const onPrint = (article = article.value) => {
  const printWindow = window.open("", "_blank", "width=900,height=700");
  if (!printWindow) return;

  const content = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>HỆ THỐNG TIN A</title>
        <meta charset="UTF-8">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.3;
            color: #333;
            background: #fff;
            padding: 30px;
            max-width: 900px;
            margin: 0 auto;
          }
          .breadcrumb {
            border-radius: 8px;
            font-size: 14px; 
            font-weight: bold;
          }
          .breadcrumb a {
            color: var(--vz-primary);
            text-decoration: none;
          }
          .breadcrumb li:not(:last-child)::after {
            content: ">";
            margin: 0 10px;
            color: #6c757d;
          }
          .print-header {
            margin-bottom: 16px;
            padding-bottom: 16px;
            border-bottom: 2px solid var(--vz-primary);
          }
          .print-title {
            color: var(--vz-primary);
            font-size: 28px;
            font-weight: bold;
            margin-bottom: 10px;
            line-height: 1.3;
          }
          .print-meta {
            color: #6c757d;
            font-size: 14px;
          }
          .print-summary {
            background: #f8f9fa;
            padding: 15px 20px;
            border-left: 4px solid var(--vz-primary);
            margin: 20px 0;
            font-weight: bold;
            color: #495057;
            border-radius: 0 8px 8px 0;
          }
          .print-media {
            text-align: center;
          }
          .print-media img {
            max-width: 100%;
            height: auto;
            border-radius: 8px;
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
          }
          .print-media video {
            max-width: 100%;
            height: 450px;
            border-radius: 8px;
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
          }
          .print-media audio {
            width: 100%;
            margin: 15px 0;
          }
          .article-content {
            font-size: 16px;
            margin: 25px 0;
          }
          .article-content p {
            margin-bottom: 15px;
            text-align: justify;
          }
          .article-content img {
            max-width: 100%;
            height: auto;
            margin: 15px 0;
            border-radius: 6px;
          }
          .print-source {
            background: #f8f9fa;
            padding: 12px 15px;
            border-radius: 6px;
            margin: 20px 0;
            color: #6c757d;
          }
          .print-footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 2px dashed #dee2e6;
          }
          .footer-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .footer-item {
            display: flex;
            align-items: center;
            gap: 15px;
          }
          .footer-icon {
            width: 40px;
            height: 40px;
            background: #e9ecef;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: var(--vz-primary);
            font-size: 18px;
          }
          .footer-content h5 {
            font-size: 14px;
            margin-bottom: 5px;
            color: #6c757d;
          }
          .footer-content p {
            font-size: 13px;
            margin: 0;
            color: var(--vz-primary);
            font-weight: 500;
          }
          .print-timestamp {
            text-align: center;
            margin-top: 20px;
            color: #6c757d;
            font-size: 13px;
            padding-top: 15px;
            border-top: 1px solid #dee2e6;
          }
          @media print {
            body {
              padding: 15px;
            }
            .breadcrumb {
              background: none;
              padding: 10px 0;
            }
          }
        </style>
      </head>
      <body>
        <!-- Header -->
        <div class="print-header">
          <h1 class="print-title">${article.title}</h1>
          <div class="print-meta">
            <i>⏰</i> ${formatDateTime(article.created_date).date}
          </div>
        </div>

        <!-- Breadcrumb -->
        <div class="breadcrumb">
          <span>Trang chủ: </span>
          ${
            article.category?.name
              ? `<span>${article.category.name}</span>`
              : ""
          }
          <span>${limitText(article?.title, 80)}</span>
        </div>
        <!-- Tóm tắt -->
        ${
          article.summary
            ? `
          <div class="print-summary">
            ${article.summary}
          </div>
        `
            : ""
        }

        <!-- Hình ảnh -->
        ${
          article.type == 2 && article.thumbnail
            ? `
          <div class="print-media">
            <img src="${article.thumbnail}" alt="Ảnh bài viết" />
          </div>
        `
            : ""
        }

        <!-- Video -->
        ${
          article.video
            ? `
          <div class="print-media">
            <video 
              src="${article.video}" 
              ${article.thumbnail ? `poster="${article.thumbnail}"` : ""}
              controls
            >
              Trình duyệt của bạn không hỗ trợ video.
            </video>
          </div>
        `
            : ""
        }

        <!-- Audio -->
        ${
          article.audio
            ? `
          <div class="print-media">
            <audio src="${article.audio}" controls>
              Trình duyệt của bạn không hỗ trợ audio.
            </audio>
          </div>
        `
            : ""
        }

        <!-- Nội dung chính -->
        <div class="article-content">
          ${article.content || "<p>Nội dung đang được cập nhật...</p>"}
        </div>

        <!-- Nguồn -->
        ${
          article.source
            ? `
          <div class="print-source">
            <strong>🔗 Nguồn:</strong> ${article.source}
          </div>
        `
            : ""
        }

        <!-- Footer -->
        <div class="print-footer">
          <div class="footer-row">
            <!-- Keywords -->
            <div class="footer-item">
              <div class="footer-icon">#</div>
              <div class="footer-content">
                <h5>Từ khoá</h5>
                <p>${article.keywords || "Chưa có từ khoá"}</p>
              </div>
            </div>

            <!-- Tác giả -->
            <div class="footer-item">
              <div class="footer-icon">✍️</div>
              <div class="footer-content">
                <h5>Tác giả</h5>
                <p>${article.author || "Tác giả bài viết"}</p>
              </div>
            </div>
          </div>

          <div class="print-timestamp">
            Được in vào ${new Date().toLocaleString("vi-VN")}
          </div>
        </div>
      </body>
    </html>
  `;

  printWindow.document.write(content);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
};

const fontSize = ref(13); // kích cỡ mặc định

const increaseFont = () => {
  if (fontSize.value < 24) fontSize.value += 2;
};

const decreaseFont = () => {
  if (fontSize.value > 12) fontSize.value -= 2;
};

const resetFont = () => {
  fontSize.value = 13;
};
const newsLink = window.location.href;

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(newsLink);
    console.log("Đã sao chép liên kết:", newsLink);
  } catch (err) {
    console.error("Không thể sao chép liên kết:", err);
  }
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
    second: "2-digit",
  });
}

// Bình luận
const commentsSection = ref(null);

watch(
  () => route.params.slug,
  (newSlug, oldSlug) => {
    if (newSlug !== oldSlug) {
      articleId.value = newSlug;
      fetchArticle();
      fetchPostReactions();
    }
  },
  { deep: true } // gọi ngay lần đầu
);

import AccordionRecord from "@/base/components/accordion/AccordionRecord.vue";
import TreeSelect from "@/base/components/tree-select/TreeSelect.vue";
</script>

<template>
    <ion-page>
      <ion-content :fullscreen="true" class="ion-padding">
  <LayoutTina>
    <div class="p-5 m-3"></div>
    <div class="row justify-content-center m-0">
      <div class="col-11 px-xl-5">
        <div class="page-title-right mb-3">
          <ol class="breadcrumb m-0">
            <li class="breadcrumb-item">
              <router-link to="/">Trang chủ</router-link>
            </li>

            <!-- Chuyên mục -->
            <li class="breadcrumb-item" v-if="article.category?.name">
              {{ article.category.name }}
            </li>

            <!-- Tiêu đề bài báo -->
            <li class="breadcrumb-item active">
              {{ limitText(article?.title, 80) }}
            </li>
          </ol>
        </div>

        <div class="row">
          <div class="col-xl-8 col-lg-8">
            <div class="row">
              <div class="col-md-1 d-none d-md-block">
                <div class="action-bar">
                  <div
                    class="d-flex flex-column align-items-center gap-2 font-toolbar shadow p-2 rounded-pill"
                  >
                    <button
                      class="btn btn-icon btn-soft-dark rounded-circle"
                      @click="increaseFont"
                    >
                      <i class="fs-18 ri-add-line"></i>
                    </button>
                    <button
                      class="btn btn-icon btn-soft-dark rounded-circle"
                      @click="resetFont"
                    >
                      <span class="fs-18">Aa</span>
                    </button>
                    <button
                      class="btn btn-icon btn-soft-dark rounded-circle"
                      @click="decreaseFont"
                    >
                      <i class="fs-18 ri-subtract-line"></i>
                    </button>
                  </div>
                  <button
                    class="btn btn-icon btn-soft-primary rounded-circle"
                    @click="openBookmarkModal"
                    :title="
                      bookmarkFolder
                        ? `Đã đánh dấu vào: ${bookmarkFolder.name}`
                        : 'Đánh dấu tin tức'
                    "
                  >
                    <i
                      :class="
                        bookmarkFolder ? 'ri-bookmark-fill' : 'ri-bookmark-line'
                      "
                      class="fs-18"
                    ></i>
                  </button>

                  <div class="dropdown dropend position-relative">
                    <!-- Nút mở dropdown -->
                    <button
                      class="btn btn-icon btn-soft-primary rounded-circle"
                      type="button"
                      @mouseenter="onMouseEnter"
                      @mouseleave="hideWithDelay"
                      @click="selectEmotion(emotions[0])"
                    >
                      <i class="fs-18" :class="isReaction().class"></i>
                    </button>

                    <!-- Dropdown cảm xúc -->
                    <div
                      class="dropdown-menu p-1 bg-white shadow rounded-pill"
                      data-popper-placement="left-start"
                      :class="{ show: show }"
                      @mouseenter="onMouseEnter"
                      @mouseleave="hideWithDelay"
                    >
                      <div
                        v-for="emotion in emotions"
                        :key="emotion.name"
                        class="emotion-toolbar__icon"
                        @click="selectEmotion(emotion)"
                        :title="emotion.name"
                      >
                        <Image
                          :src="emotion.src"
                          :alt="emotion.name"
                          class="emotion-toolbar__icon-img"
                        />
                      </div>
                    </div>
                  </div>
                  <button
                    v-b-modal.share-news-modal
                    class="btn btn-icon btn-soft-primary rounded-circle"
                    @click="onShare"
                    title="CJia sẻ"
                  >
                    <i class="fs-18 ri-share-line"></i>
                  </button>
                  <button
                    @click="
                      commentsSection.scrollIntoView({ behavior: 'smooth' })
                    "
                    class="btn btn-icon btn-soft-primary rounded-circle"
                    title="Bình luận"
                  >
                    <i class="fs-18 ri-chat-1-line"></i>
                  </button>

                  <button
                    class="btn btn-icon btn-soft-primary rounded-circle"
                    @click="
                      () => {
                        onPrint(article);
                      }
                    "
                    title="In"
                  >
                    <i class="fs-18 ri-printer-line"></i>
                  </button>
                  <button
                    class="btn btn-icon btn-soft-primary rounded-circle"
                    title="Tổng số lượt xem"
                  >
                    <i class="fs-18 ri-eye-line"></i>
                  </button>
                </div>
              </div>
              <div class="col-12 col-md-11">
                <div class="card">
                  <div class="card-header">
                    <!-- Tiêu đề -->
                    <h2 class="text-primary fw-bold">
                      <span :style="{ fontSize: fontSize + 3 + 'px' }">
                        {{ article.title }}
                      </span>
                    </h2>
                    <p
                      class="text-muted card-text d-flex align-items-center gap-1 mb-0"
                    >
                      <i class="ri-timer-line"></i>
                      <span :style="{ fontSize: fontSize - 2 + 'px' }">
                        {{ formatDate(article.created_date) }}
                      </span>
                    </p>
                  </div>

                  <article
                    class="card-body text-justify"
                    :style="{ fontSize: fontSize + 'px' }"
                  >
                    <!-- Tóm tắt -->
                    <p class="fw-bold">{{ article.summary }}</p>

                    <!-- Hình ảnh -->
                    <div class="text-center my-4">
                      <Image
                        v-if="article.type == 2 && article.thumbnail"
                        :src="article.thumbnail"
                        alt="ảnh bài viết"
                        class="img-fluid rounded"
                      />
                    </div>

                    <video
                      height="450"
                      v-if="article.video"
                      :src="article.video"
                      :poster="article.thumbnail"
                      :controls="true"
                      :autoplay="false"
                      class="w-100 rounded shadow-sm"
                    >
                      Trình duyệt của bạn không hỗ trợ video.
                    </video>

                    <audio
                      v-if="article.audio"
                      :src="article.audio"
                      :controls="true"
                      :autoplay="false"
                      class="w-100 mt-2"
                    >
                      Trình duyệt của bạn không hỗ trợ audio.
                    </audio>

                    <!-- Nội dung chính -->
                    <div v-html="article.content" class="article-content" />

                    <div v-if="article.source" class="mt-4 text-muted">
                      <p>🔗 Nguồn: {{ article.source }}</p>
                    </div>

                    <div class="card_footer">
                      <div
                        class="row pt-2 border-bottom-0 border-dashed border-end-0 border-start-0 border-top"
                      >
                        <div class="col-6">
                          <div
                            v-show="article.keywords"
                            class="text-muted d-flex"
                          >
                            <div
                              class="align-items-center d-flex p-2 rounded-2"
                            >
                              <div class="flex-shrink-0 me-3">
                                <div class="avatar-sm">
                                  <div
                                    class="avatar-title bg-light text-primary rounded-circle fs-24"
                                  >
                                    <i class="ri-hashtag"></i>
                                  </div>
                                </div>
                              </div>

                              <!-- Tên và chức danh -->
                              <div>
                                <h5 class="fs-14 mb-1">Từ khoá</h5>
                                <p class="fs-13 text-primary mb-0">
                                  {{ article.keywords }}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div class="col-6">
                          <div class="text-muted d-flex justify-content-end">
                            <div
                              class="align-items-center d-flex p-2 rounded-2"
                            >
                              <div class="flex-shrink-0 me-3">
                                <div class="avatar-sm">
                                  <div
                                    class="avatar-title bg-light text-primary rounded-circle fs-24"
                                  >
                                    <i class="ri-quill-pen-line"></i>
                                  </div>
                                </div>
                              </div>

                              <!-- Tên và chức danh -->
                              <div>
                                <h5 class="fs-14 mb-1">Tác giả</h5>
                                <p class="fs-13 text-muted mb-0">
                                  {{ authorName ?? "Tác giả bài viết" }}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                </div>

                <div class="card" ref="commentsSection">
                  <Comment />
                </div>
              </div>
            </div>
          </div>
          <div class="col-lg-4 mt-lg-0 mt-3">
            <div class="card">
              <AccordionRecord class="card-header pb-0">
                <template #header>
                  <div class="">
                    <h3
                      class="text__title--portal p-2 pb-0 d-flex align-content-center gap-2"
                    >
                      <i class="bx bx-message-square-detail fs-20"></i>
                      Chủ đề
                    </h3>
                    <hr class="text-primary my-0 opacity-100" />
                  </div>
                </template>
                <div
                  class="card-body d-flex align-items-center flex-wrap gap-2"
                >
                  <router-link
                    v-for="topic in article.topics"
                    :key="topic.id"
                    :to="{
                      name: 'TopicPosts',
                      params: { topicSlug: topic.slug },
                    }"
                  >
                    <button type="button" class="btn btn-sm bg-tina">
                      {{ topic.name }}
                    </button>
                  </router-link>
                </div>
              </AccordionRecord>

              <AccordionRecord class="card-footer pb-0">
                <template #header>
                  <div class="">
                    <h3
                      class="text__title--portal p-2 pb-0 d-flex align-content-center gap-2"
                    >
                      <i class="bx bx-purchase-tag fs-20"></i>Thẻ
                    </h3>
                    <hr class="text-primary my-0 opacity-100" />
                  </div>
                </template>
                <div
                  class="card-body d-flex align-items-center flex-wrap gap-2"
                >
                  <!-- Icon tag -->
                  <router-link
                    v-for="tag in article.tags"
                    :key="tag.id"
                    :to="{
                      name: 'TagPosts',
                      params: { tagSlug: tag.slug },
                    }"
                  >
                    <button type="button" class="btn btn-sm bg-tina">
                      {{ tag.name }}
                    </button>
                  </router-link>
                </div>
              </AccordionRecord>
            </div>
            <div class="decor-top"></div>
            <div class="card">
              <div class="card-header pb-0">
                <h3 class="text__title--portal">Tin mới nhất</h3>
                <hr class="text-primary mt-0 opacity-100" />
              </div>
              <div class="card-body">
                <div class="row g-3">
                  <div
                    v-for="post in latestNews"
                    :key="post.id"
                    class="col-md-6 col-lg-12"
                  >
                    <NewsCard :type="'list'" :post="post" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </LayoutTina>
  <Modal
    :id="'share-news-modal'"
    title="Chia sẻ bài viết"
    :modelValue="isModalVisible"
    @update:modelValue="isModalVisible = $event"
    @ok="handleShare"
  >
    <!-- Tiêu đề -->
    <template #title> Chia sẻ bài viết </template>

    <!-- Nội dung bài viết + thanh tìm kiếm -->
    <template #default>
      <div class="tab-content">
        <NewsCard class="mb-3" :type="'list'" :post="article" />
        <div class="input-group">
          <input :value="newsLink" type="text" readonly class="form-control" />
          <button
            class="btn btn-outline-secondary waves-effect waves-light"
            @click="copyLink"
          >
            <i class="ri-file-copy-line me-1"></i> Sao chép
          </button>
        </div>
      </div>

      <div class="search-recipients mt-3">
        <label for="recipient-search">Tìm người nhận:</label>
        <input
          id="recipient-search"
          type="text"
          v-model="searchQuery"
          class="form-control"
          placeholder="Nhập tên người nhận..."
        />
        <ul v-if="filteredRecipients?.length" class="list-group mt-2">
          <li
            v-for="recipient in filteredRecipients"
            :key="recipient.id"
            class="list-group-item"
          >
            {{ recipient.name }}
          </li>
        </ul>
      </div>
    </template>

    <!-- Footer -->
    <template #footer>
      <b-button variant="secondary" @click="isModalVisible = false"
        >Hủy</b-button
      >
      <b-button variant="primary" @click="handleShare">Chia sẻ</b-button>
    </template>
  </Modal>
  <Modal
    :id="'bookmark-news-modal'"
    title="Lưu bài viết"
    :modelValue="isBookmarkModalVisible"
    @update:modelValue="isBookmarkModalVisible = $event"
    hideFooter
  >
    <template #title> Lưu bài viết vào... </template>

    <template #default>
      <div v-if="!isCreatingFolder">
        <label class="">Chọn thư mục:</label>
        <TreeSelect
          class="position-relative"
          :treeData="folders"
          :convert="true"
          @on-selected="(data) => (selectedFolderId = data?.id)"
          :defaultSelected="{ id: 'DEFAULT', name: 'Đã lưu' }"
        >
        </TreeSelect>
        <div class="mt-3">
          <button
            class="btn btn-soft-primary w-100"
            @click="isCreatingFolder = true"
          >
            Tạo thư mục mới
          </button>
        </div>

        <div class="text-end mt-4">
          <b-button
            variant="primary"
            class="ms-2"
            :disabled="!selectedFolderId"
            @click="saveBookmark"
          >
            Lưu tin
          </b-button>
        </div>
      </div>

      <div v-else>
        <label class="">Tên thư mục mới:</label>
        <input
          v-model="newFolderName"
          class="form-control mt-2"
          placeholder="Nhập tên thư mục..."
        />
        <div class="mt-3">
          <label></label>
        </div>
        <div class="text-end mt-4">
          <b-button variant="secondary" @click="isCreatingFolder = false">
            Quay lại
          </b-button>
          <b-button variant="success" class="ms-2" @click="createFolderAndSave">
            Tạo và lưu
          </b-button>
        </div>
      </div>
    </template>
  </Modal>
</ion-content>
</ion-page>
</template>

<style scoped>
.dropdown-menu.show {
  display: flex;
  opacity: 1;
  bottom: calc(100% + 4px);
}
.action-bar {
  position: sticky;
  top: 58px;
  padding: 2px 35px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
  margin-right: 14px;
  z-index: 100;
  align-self: flex-start;
  height: -moz-fit-content;
  height: fit-content;
}

.emotion-toolbar__icon {
  display: inline-block;
  padding: 0px;
  cursor: pointer;
}
.emotion-toolbar__icon-img {
  width: 40px;
  height: 40px;
}

.emotion-toolbar__icon-img:hover {
  transition: scale 0.3s;
  transform: scale(1.1);
}

.decor-top {
  padding-top: 20px;
  margin-top: 2rem;
  border-top: 8px solid #f8f9fa;
}

video {
  max-height: 500px;
  object-fit: contain;
}

audio {
  max-width: 100%;
}
</style>
