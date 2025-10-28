<template>
  <div class="search-sidebar">
    <!-- Google Search API -->
    <div class="search-section">
      <h4 class="section-title">🌐 Tìm kiếm tin tức trên web</h4>
      <div class="search-input-group">
        <input
          v-model="searchQuery"
          type="text"
          class="search-input"
          placeholder="Nhập từ khóa tìm kiếm..."
          @keyup.enter="searchWeb"
        />
        <button @click="searchWeb" class="search-btn" :disabled="isSearching">
          {{ isSearching ? "⏳" : "🔍" }}
        </button>
      </div>

      <div v-if="isSearching" class="loading-state">
        <div class="loading-spinner"></div>
        <p>Đang tìm kiếm...</p>
      </div>

      <div v-if="searchResults.length > 0" class="search-results">
        <div class="results-header">
          <h4>📰 Kết quả tìm kiếm ({{ searchResults.length }})</h4>
          <div v-if="searchSource" class="api-status">
            <span class="status-badge" :class="searchStatus">
              🔍 {{ searchSource }}
            </span>
          </div>
        </div>
        <div
          v-for="(result, index) in searchResults"
          :key="index"
          class="result-item"
          @click="viewArticle(result)"
        >
          <!-- Tiêu đề -->
          <h5 class="result-title">{{ result.title }}</h5>

          <!-- Tóm tắt (nếu có) -->
          <p v-if="result.snippet" class="result-summary">
            {{ result.snippet }}
          </p>

          <!-- Source: Tên website và URL -->
          <div class="result-source">
            <div class="source-info">
              <span class="source-name">{{
                result.displayLink || result.author || "Nguồn"
              }}</span>
              <span class="source-url">{{ result.link }}</span>
            </div>
            <button @click.stop="copyWithCitation(result)" class="copy-btn">
              📋 Copy với nguồn
            </button>
          </div>
        </div>
      </div>

      <!-- Inline viewer phủ lên danh sách kết quả trong panel -->
      <div v-if="selectedArticle" class="inline-viewer">
        <div class="inline-toolbar">
          <button @click="closeArticle" class="back-btn">← Quay lại</button>
          <div class="title">{{ selectedArticle.title }}</div>
          <div class="spacer"></div>
          <a
            :href="selectedArticle.resolvedLink || selectedArticle.link"
            target="_blank"
            class="view-original-btn"
            >🔗 Mở tab mới</a
          >
          <button @click="copyWithCitation(selectedArticle)" class="copy-btn">
            📋 Copy với nguồn
          </button>
        </div>
        <iframe
          :src="selectedArticle.resolvedLink || selectedArticle.link"
          class="inline-iframe"
          frameborder="0"
          allowfullscreen
          referrerpolicy="no-referrer-when-downgrade"
        ></iframe>
      </div>
    </div>

    <!-- Google Search Helper -->
    <GoogleSearchHelper />

    <!-- Nguồn trích dẫn đã thêm -->
    <div v-if="citations.length > 0" class="citations-section">
      <h4 class="section-title">📚 Nguồn trích dẫn</h4>
      <div class="citations-list">
        <div
          v-for="(citation, index) in citations"
          :key="index"
          class="citation-item"
        >
          <div class="citation-content">
            <strong>{{ citation.title }}</strong>
            <p>{{ citation.url }}</p>
            <small>{{ citation.addedAt }}</small>
          </div>
          <button
            @click="removeCitationItem(index)"
            class="remove-citation-btn"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from "vue";
import { useCitation } from "../composables/useCitation";
import { searchWithFallback } from "../config/search";
import GoogleSearchHelper from "./GoogleSearchHelper.vue";

export default {
  name: "SearchSidebar",
  components: {
    GoogleSearchHelper,
  },
  emits: ["article-selected", "content-copied"],
  setup(props, { emit }) {
    const {
      citations,
      addCitation,
      removeCitation,
      startTracking,
      stopTracking,
    } = useCitation();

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
        console.log("🔍 Bắt đầu tìm kiếm với từ khóa:", searchQuery.value);

        // Sử dụng Google API với fallback
        const response = await searchWithFallback(searchQuery.value);
        console.log("📊 Kết quả tìm kiếm:", response);

        searchResults.value = response.results;
        searchStatus.value = response.status;
        searchSource.value = response.source;

        if (response.results.length === 0) {
          console.warn("⚠️ Không có kết quả tìm kiếm");
        }
      } catch (error) {
        console.error("❌ Lỗi tìm kiếm:", error);
        // Hiển thị thông báo lỗi cho người dùng
        searchResults.value = [
          {
            title: "Lỗi tìm kiếm",
            snippet: `Không thể tìm kiếm cho "${searchQuery.value}". Lỗi: ${error.message}`,
            link: "#",
            displayLink: "error",
            formattedUrl: "#",
          },
        ];
        searchStatus.value = "error";
        searchSource.value = "None";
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
      // Reject root-relative paths like "/502"
      if (/^\/.+/.test(resolved)) return "";
      if (resolved.startsWith("about:blank")) return "";
      if (resolved.startsWith("//")) resolved = "https:" + resolved;
      if (!/^https?:\/\//i.test(resolved)) resolved = "https://" + resolved;
      // Guard against malformed scheme resulting in https:///path
      if (/^https?:\/\/\/.+/.test(resolved)) return "";
      // Avoid Google's error endpoints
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
      // Try primary link first
      let url = normalizeUrl(result.link);
      if (url) return url;
      // Try formattedUrl
      url = normalizeUrl(result.formattedUrl);
      if (url) return url;
      // Build from displayLink if looks like a domain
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
        // Fallback: mở tab mới nếu không xác định được URL an toàn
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

    const copyWithCitation = (result) => {
      const citation = {
        title: result.title,
        url: result.link,
        addedAt: new Date().toLocaleString("vi-VN"),
      };

      addCitation(citation);

      // Copy to clipboard with citation
      const contentWithCitation = `${result.snippet}\n\nNguồn: ${result.title} - ${result.link}`;

      if (navigator.clipboard) {
        navigator.clipboard.writeText(contentWithCitation).then(() => {
          emit("content-copied", contentWithCitation);
        });
      }
    };

    const removeCitationItem = (index) => {
      removeCitation(index);
    };

    const clearSearch = () => {
      searchQuery.value = "";
      searchResults.value = [];
      selectedArticle.value = null;
    };

    // Removed unused helpers (getContentPreview, formatDate) for cleanliness

    onMounted(() => {
      // Bắt đầu theo dõi clipboard
      startTracking();
    });

    onUnmounted(() => {
      // Dừng theo dõi clipboard
      stopTracking();
    });

    return {
      searchQuery,
      searchResults,
      selectedArticle,
      isSearching,
      searchStatus,
      searchSource,
      citations,
      searchWeb,
      viewArticle,
      closeArticle,
      copyWithCitation,
      removeCitationItem,
      clearSearch,
    };
  },
};
</script>

<style scoped>
.search-sidebar {
  width: 100%;
  height: 100%;
  background: #f8fafc;
  border-right: 1px solid #e2e8f0;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #e2e8f0;
}

.sidebar-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.sidebar-subtitle {
  color: #6b7280;
  font-size: 0.875rem;
  margin: 0;
}

.search-section {
  margin-bottom: 2rem;
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0; /* enable child overflow */
  flex: 1;
}

.section-title {
  font-size: 1rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 1rem;
}

.search-input-group {
  position: relative;
  margin-bottom: 1rem;
}

.search-input {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.875rem;
  transition: all 0.3s ease;
}

.search-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.clear-btn,
.search-btn {
  position: absolute;
  right: 0.5rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.clear-btn:hover,
.search-btn:hover {
  background: #f3f4f6;
}

.search-results {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.result-item {
  padding: 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  margin-bottom: 0.75rem;
  cursor: pointer;
  transition: all 0.3s ease;
  background: white;
}

.result-item:hover {
  border-color: #667eea;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.1);
}

.external-result {
  border-left: 4px solid #10b981;
}

.result-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
  line-height: 1.4;
}

.result-summary {
  font-size: 0.8rem;
  color: #6b7280;
  margin-bottom: 0.75rem;
  line-height: 1.4;
}

.results-header {
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.results-header h4 {
  margin: 0;
  font-size: 0.9rem;
  font-weight: 600;
  color: #374151;
}

.api-status {
  display: flex;
  align-items: center;
}

.status-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

.status-badge.success {
  background: #d1fae5;
  color: #065f46;
  border: 1px solid #a7f3d0;
}

.status-badge.error {
  background: #fee2e2;
  color: #991b1b;
  border: 1px solid #fca5a5;
}

.result-source {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid #f1f5f9;
}

.source-info {
  display: flex;
  flex-direction: column;
  flex: 1;
  margin-right: 0.5rem;
}

.source-name {
  font-size: 0.75rem;
  font-weight: 600;
  color: #667eea;
  margin-bottom: 0.25rem;
}

.source-url {
  font-size: 0.7rem;
  color: #9ca3af;
  word-break: break-all;
  line-height: 1.3;
}

.copy-btn {
  background: #667eea;
  color: white;
  border: none;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.copy-btn:hover {
  background: #5a67d8;
}

.citations-section {
  border-top: 2px solid #e2e8f0;
  padding-top: 1.5rem;
}

.citations-list {
  max-height: 200px;
  overflow-y: auto;
}

.citation-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 0.75rem;
  background: #f1f5f9;
  border-radius: 6px;
  margin-bottom: 0.5rem;
}

.citation-content {
  flex: 1;
}

.citation-content strong {
  font-size: 0.8rem;
  color: #1f2937;
  display: block;
  margin-bottom: 0.25rem;
}

.citation-content p {
  font-size: 0.75rem;
  color: #667eea;
  margin: 0 0 0.25rem 0;
  word-break: break-all;
}

.citation-content small {
  font-size: 0.7rem;
  color: #9ca3af;
}

.remove-citation-btn {
  background: #ef4444;
  color: white;
  border: none;
  padding: 0.25rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.75rem;
  margin-left: 0.5rem;
}

.remove-citation-btn:hover {
  background: #dc2626;
}

/* Loading state */
.loading-state {
  text-align: center;
  padding: 2rem;
  color: #6b7280;
}

.loading-spinner {
  width: 2rem;
  height: 2rem;
  border: 3px solid #e2e8f0;
  border-top: 3px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* Article viewer */
/* Inline viewer overlay */
.inline-viewer {
  position: absolute;
  inset: 0;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  z-index: 10;
}

.inline-toolbar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
}

.inline-toolbar .title {
  flex: 1;
  font-size: 0.9rem;
  font-weight: 600;
  color: #1f2937;
}
.inline-toolbar .spacer {
  width: 1px;
  height: 24px;
  background: #e5e7eb;
  margin: 0 0.25rem;
}

.back-btn {
  background: #667eea;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
  margin-right: 1rem;
  transition: background 0.3s ease;
}

.back-btn:hover {
  background: #5a67d8;
}

.article-header h3 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: #1f2937;
  flex: 1;
  line-height: 1.4;
}

.inline-iframe {
  width: 100%;
  height: calc(100% - 48px);
  border: none;
  flex: 1;
}

.article-snippet {
  color: #374151;
  line-height: 1.6;
  margin-bottom: 1.5rem;
}

.article-source {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
  margin: 1rem;
  flex-shrink: 0;
}

.article-source h4 {
  margin: 0 0 0.75rem 0;
  font-size: 0.9rem;
  font-weight: 600;
  color: #374151;
}

.source-details p {
  margin: 0.5rem 0;
  font-size: 0.85rem;
  color: #4b5563;
}

.source-link {
  color: #667eea;
  text-decoration: underline;
  word-break: break-all;
}

.source-link:hover {
  color: #5a67d8;
}

.article-actions {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  padding: 1rem;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
  flex-shrink: 0;
}

.article-actions.compact {
  justify-content: space-between;
}

.view-original-btn {
  background: #10b981;
  color: white;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-size: 0.875rem;
  transition: all 0.2s ease;
}

.view-original-btn:hover {
  background: #059669;
  color: white;
}

/* Responsive */
@media (max-width: 768px) {
  .search-sidebar {
    width: 100%;
    height: auto;
    max-height: 50vh;
  }

  .inline-iframe {
    height: calc(100% - 44px);
  }

  .article-source {
    margin: 0.5rem;
    padding: 0.75rem;
  }

  .article-actions {
    padding: 0.75rem;
    flex-direction: column;
  }
}
</style>
