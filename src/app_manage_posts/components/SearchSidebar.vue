<template>
  <div class="search-sidebar d-flex flex-column h-100">
    <!-- Card chứa tab và search input -->
    <div class="card mb-3">
      <div class="card-header p-3 pb-0">
        <BTabs
          v-model="activeTabIndex"
          nav-class="nav nav-tabs nav-tabs-custom gap-2"
        >
          <BTab title="Tìm kiếm" />
          <BTab title="Tài liệu" />
        </BTabs>
      </div>
      <div class="card-body p-3">
        <div class="input-group">
          <input
            v-model="searchQuery"
            type="text"
            class="form-control"
            placeholder="Nhập từ khóa tìm kiếm..."
            @keyup.enter="searchWeb"
          />
          <button
            @click="searchWeb"
            class="btn btn-primary"
            :disabled="isSearching"
            type="button"
          >
            <i
              class="fs-6"
              :class="isSearching ? 'ri-loader-4-line' : 'ri-search-2-line'"
            ></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Nội dung chính -->
    <div class="flex-grow-1 d-flex flex-column">
      <!-- Tab Tìm kiếm -->
      <div v-if="activeTabIndex === 0" class="h-100 d-flex flex-column">
        <!-- Loading state -->
        <div v-if="isSearching" class="text-center py-5">
          <div class="spinner-border text-primary mb-2"></div>
          <p class="text-muted">Đang tìm kiếm...</p>
        </div>

        <!-- Kết quả tìm kiếm -->
        <div
          v-else-if="searchResults.length > 0 && !selectedArticle"
          class="h-100 d-flex flex-column"
        >
          <div class="card flex-grow-1">
            <AccordionRecord
              :title="`Kết quả tìm kiếm (${searchResults.length})`"
            >
              <div class="">
                <div class="list-group list-group-flush">
                  <div
                    v-for="(result, index) in searchResults"
                    :key="index"
                    class="list-group-item list-group-item-action cursor-pointer"
                    @click="viewArticle(result)"
                  >
                    <h6 class="mb-1">{{ result.title }}</h6>
                    <p v-if="result.snippet" class="text-muted small mb-2">
                      {{ result.snippet }}
                    </p>
                    <div class="d-flex gap-2 align-items-center">
                      <small
                        v-if="result.publishDate"
                        class="text-muted text-truncate"
                        >{{ result.publishDate }}</small
                      >
                      <small class="text-muted text-truncate">{{
                        result.link
                      }}</small>
                    </div>
                  </div>
                </div>
              </div>
            </AccordionRecord>
          </div>
        </div>

        <!-- Chi tiết article -->
        <div v-else-if="selectedArticle" class="h-100 d-flex flex-column">
          <div class="card flex-grow-1">
            <div class="card-header">
              <div class="d-flex align-items-center">
                <button
                  @click="closeArticle"
                  class="btn btn-outline-secondary btn-sm me-2 text-nowrap d-flex align-items-center gap-2"
                >
                  <i class="ri-arrow-left-line"></i> Quay lại
                </button>
                <!-- <h6 class="card-title mb-0 text-truncate">
                  {{ selectedArticle.title }}
                </h6> -->
                <!-- <div class="ms-auto">
                  <a
                    :href="selectedArticle.resolvedLink || selectedArticle.link"
                    target="_blank"
                    class="btn btn-primary btn-sm"
                  >
                    <i class="ri-external-link-line"></i> Mở tab mới
                  </a>
                </div> -->
              </div>
            </div>
            <div class="card-body p-0 flex-grow-1">
              <iframe
                :src="selectedArticle.resolvedLink || selectedArticle.link"
                class="w-100 h-100 border-0"
                frameborder="0"
                allowfullscreen
                referrerpolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>
        </div>

        <!-- Empty state -->
        <!-- <div class="text-center flex-1 py-5 card">
          <i class="ri-search-line text-muted mb-3"></i>
          <p class="text-muted">Nhập từ khóa để tìm kiếm</p>
        </div> -->
        <AccordionRecord v-else title="# Kết quả tìm kiếm">
          <!-- Kết quả 1 -->
          <div class="search-result-item py-3 border-bottom">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <h6 class="result-title mb-1">Xu hướng công nghệ AI 2025</h6>
                <p class="result-source mb-0 text-muted small">
                  TechCrunch • 2 giờ trước
                </p>
              </div>
            </div>
          </div>

          <!-- Kết quả 2 -->
          <div class="search-result-item py-3 border-bottom">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <h6 class="result-title mb-1">Phát triển ChatGPT mới nhất</h6>
                <p class="result-source mb-0 text-muted small">
                  VnExpress • 5 giờ trước
                </p>
              </div>
            </div>
          </div>

          <!-- Kết quả 3 -->
          <div class="search-result-item py-3">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <h6 class="result-title mb-1">Thị trường công nghệ Việt Nam</h6>
                <p class="result-source mb-0 text-muted small">
                  Bloomberg • 1 ngày trước
                </p>
              </div>
            </div>
          </div>
        </AccordionRecord>
      </div>

      <!-- Tab Tài liệu -->
      <div v-else-if="activeTabIndex === 1" class="h-100 d-flex flex-column">
        <div class="card flex-grow-1">
          <div class="card-body">
            <p class="text-muted text-center py-5">
              Nội dung tài liệu sẽ hiển thị ở đây
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Citations section -->
    <div v-if="citations.length > 0" class="mt-3">
      <div class="card">
        <div class="card-header">
          <h6 class="card-title mb-0">
            Nguồn trích dẫn ({{ citations.length }})
          </h6>
        </div>
        <div class="card-body p-0">
          <div class="list-group list-group-flush">
            <div
              v-for="(citation, index) in citations"
              :key="index"
              class="list-group-item"
            >
              <div class="d-flex justify-content-between align-items-start">
                <div class="flex-grow-1">
                  <strong class="d-block">{{ citation.title }}</strong>
                  <small class="text-muted d-block">{{ citation.url }}</small>
                  <small class="text-muted">{{ citation.addedAt }}</small>
                </div>
                <button
                  @click="removeCitationItem(index)"
                  class="btn btn-sm btn-outline-danger ms-2"
                >
                  <i class="ri-close-line"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from "vue";
import { useCitation } from "../composables/useCitation";
import { searchWithFallback } from "../config/search";
import AccordionRecord from "@/base/components/dtwinUI/AccordionInfor.vue";

export default {
  name: "SearchSidebar",
  emits: ["article-selected", "content-copied"],
  components: {
    AccordionRecord,
  },
  setup() {
    const { citations, removeCitation, startTracking, stopTracking } =
      useCitation();

    const activeTabIndex = ref(0);
    const searchQuery = ref("");
    const searchResults = ref([]);
    const selectedArticle = ref(null);
    const isSearching = ref(false);
    const searchStatus = ref(null);
    const searchSource = ref(null);

    const searchWeb = async () => {
      if (!searchQuery.value.trim()) return;

      isSearching.value = true;
      searchResults.value = [];
      searchStatus.value = null;
      searchSource.value = null;

      try {
        const response = await searchWithFallback(searchQuery.value);
        searchResults.value = response.results;
        searchStatus.value = response.status;
        searchSource.value = response.source;
      } catch (error) {
        console.error("❌ Lỗi tìm kiếm:", error);
        searchResults.value = [
          {
            title: "Lỗi tìm kiếm",
            snippet: `Không thể tìm kiếm cho "${searchQuery.value}". Lỗi: ${error.message}`,
            link: "#",
            displayLink: "error",
          },
        ];
        searchStatus.value = "error";
      } finally {
        isSearching.value = false;
      }
    };

    const extractUrlParam = (link) => {
      try {
        const url = new URL(link);
        if (
          (url.hostname.endsWith("google.com") ||
            url.hostname.endsWith("googleusercontent.com")) &&
          (url.pathname.startsWith("/url") ||
            url.searchParams.get("url") ||
            url.searchParams.get("q"))
        ) {
          return (
            url.searchParams.get("url") || url.searchParams.get("q") || link
          );
        }
        if (link.includes("url=")) {
          const match = link.match(/url=([^&]+)/);
          if (match && match[1]) return decodeURIComponent(match[1]);
        }
        return link;
      } catch (_) {
        return link;
      }
    };

    const normalizeUrl = (link) => {
      if (!link) return "";
      let resolved = extractUrlParam(link);
      if (/^\/.+/.test(resolved)) return "";
      if (resolved.startsWith("about:blank")) return "";
      if (resolved.startsWith("//")) resolved = "https:" + resolved;
      if (!/^https?:\/\//i.test(resolved)) resolved = "https://" + resolved;
      if (/^https?:\/\/\/.+/.test(resolved)) return "";
      try {
        const u = new URL(resolved);
        if (
          u.hostname.includes("google.") &&
          (u.pathname === "/502" || u.pathname === "/404")
        )
          return "";
      } catch (_) {
        return "";
      }
      return resolved;
    };

    const resolveArticleUrl = (result) => {
      let url = normalizeUrl(result.link);
      if (url) return url;
      url = normalizeUrl(result.formattedUrl);
      if (url) return url;
      if (
        result.displayLink &&
        /[a-z0-9.-]+\.[a-z]{2,}$/i.test(result.displayLink)
      ) {
        const guess = "https://" + result.displayLink;
        const g = normalizeUrl(guess);
        if (g) return g;
      }
      return "";
    };

    const viewArticle = (result) => {
      const resolvedLink = resolveArticleUrl(result);
      if (!resolvedLink) {
        window.open(
          result.link ||
            result.formattedUrl ||
            "https://" + (result.displayLink || ""),
          "_blank"
        );
        return;
      }
      selectedArticle.value = { ...result, resolvedLink };
    };

    const closeArticle = () => {
      selectedArticle.value = null;
    };

    const removeCitationItem = (index) => {
      removeCitation(index);
    };

    onMounted(() => {
      startTracking();
    });

    onUnmounted(() => {
      stopTracking();
    });

    return {
      searchQuery,
      searchResults,
      selectedArticle,
      isSearching,
      citations,
      activeTabIndex,
      searchWeb,
      viewArticle,
      closeArticle,
      removeCitationItem,
    };
  },
};
</script>

<style scoped>
.cursor-pointer {
  cursor: pointer;
}
/* Đảm bảo iframe chiếm toàn bộ không gian */
.card-body .h-100 {
  min-height: 400px;
}
</style>
