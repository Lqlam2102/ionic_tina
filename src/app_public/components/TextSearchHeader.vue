<template>
  <form class="w-100" @submit.prevent="handleSubmit">
    <div class="search-wrapper" :class="{ active: isActive }">
      <div class="row justify-content-center">
        <div class="col-12 col-md-6 col-xl-4">
          <div
            class="d-flex bg-white flex-column shadow rounded-2"
            :class="{ 'custom-rounded-height': showResults }"
          >
            <div class="input-holder bg-white">
              <input
                type="text"
                class="search-input form-control"
                placeholder="Tìm kiếm..."
                v-model="searchValue"
                ref="searchInput"
                @keyup.enter="handleSubmit"
              />
              <button
                class="search-icon"
                type="button"
                @click="handleSearchClick"
              >
                <span>
                  <i
                    v-if="!loading"
                    class="ri-search-line text-muted fs-22"
                  ></i>
                  <div
                    v-else
                    class="spinner-border spinner-border-sm text-muted"
                    role="status"
                  >
                    <span class="visually-hidden">Loading...</span>
                  </div>
                </span>
              </button>
            </div>
            <div
              class="flex-1 overflow-hidden result-container"
              v-if="showResults"
            >
              <SimpleBar
                style="overflow-x: hidden"
                class="w-100 h-100 bg-white"
              >
                <!-- Loading spinner -->
                <div v-if="loading" class="text-center py-4">
                  <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                  </div>
                </div>

                <!-- Kết quả tìm kiếm -->
                <div v-else>
                  <span v-html="resultMessage"></span>
                  <div class="row g-3">
                    <div
                      v-for="post in posts"
                      :key="post.id"
                      class="col-12"
                      @click="closeSearch"
                    >
                      <NewsCard :type="'list'" :post="post" />
                    </div>
                  </div>

                  <!-- Thông báo không có kết quả -->
                  <div
                    v-if="searchValue.trim() && posts.length === 0"
                    class="text-center py-4 text-muted"
                  >
                    Không tìm thấy kết quả nào phù hợp.
                  </div>
                </div>
              </SimpleBar>
            </div>
          </div>
          <span
            class="close"
            @click="
              () => {
                closeSearch();
                $emit('update:modelValue', false);
              }
            "
          ></span>
        </div>
      </div>
    </div>
  </form>
</template>

<script setup>
import { ref, computed, nextTick, defineProps, watch, defineEmits } from "vue";
import API from "@/helpers/api/useAxios.js";
import { SimpleBar } from "simplebar-vue3";
import { base64Encode } from "@/base/common/common.js";
import NewsCard from "../components/NewsCard.vue";

const props = defineProps({
  modelValue: {
    type: Boolean,
  },
});

const emit = defineEmits(["update:modelValue"]);

const isActive = ref(false);
const searchValue = ref("");
const showResults = ref(false);
const searchInput = ref(null);
const loading = ref(false);
const posts = ref([]);

const resultMessage = computed(() => {
  if (!searchValue.value.trim().length) {
    return "";
  }
  return `Tìm kiếm kết quả cho từ khoá: <b>${searchValue.value}</b>`;
});

const buildSearchFilter = (keyword = "") => {
  if (!keyword.trim()) return "";

  const fields = [
    "title",
    "or_category__name",
    "or_tags__name",
    "or_topics__name",
  ];

  const conditions = fields.map((field) => [
    field,
    "unaccent_word_icontains",
    keyword.trim(),
  ]);

  return base64Encode(JSON.stringify(conditions));
};

const fetchFilteredPosts = async () => {
  // Không gọi API nếu searchValue rỗng
  if (!searchValue.value.trim()) {
    posts.value = [];
    showResults.value = false;
    return;
  }

  loading.value = true;
  showResults.value = true;

  try {
    const filter = buildSearchFilter(searchValue.value);
    const url = filter ? `posts/?filter=${filter}` : "posts/";
    const res = await API().get(url);
    posts.value = res.results || [];
  } catch (err) {
    console.error("Lỗi khi tìm kiếm bài viết:", err);
    posts.value = [];
  } finally {
    loading.value = false;
  }
};

const handleSearchClick = () => {
  if (!isActive.value) {
    // Mở search mode
    isActive.value = true;
    nextTick(() => {
      searchInput.value?.focus();
    });
  } else {
    // Đã active, thực hiện tìm kiếm khi click icon
    handleSubmit();
  }
};

const handleSubmit = () => {
  if (searchValue.value.trim()) {
    fetchFilteredPosts();
  } else {
    // Nếu search rỗng, chỉ hiển thị thanh search
    showResults.value = false;
    posts.value = [];
  }
};

const closeSearch = () => {
  isActive.value = false;
  searchValue.value = "";
  showResults.value = false;
  posts.value = [];
  loading.value = false;
  emit("update:modelValue", false);
};

watch(
  () => props.modelValue,
  (value) => {
    if (value) {
      isActive.value = true;
      nextTick(() => {
        searchInput.value?.focus();
      });
    } else {
      closeSearch();
    }
  }
);

// Giữ focus trên input khi đang active
watch(isActive, (newVal) => {
  if (newVal) {
    nextTick(() => {
      searchInput.value?.focus();
    });
  }
});
</script>
<style scoped>
.search-wrapper {
  position: relative;
}
.custom-rounded-height {
  border-radius: 8px;
  height: 385px;
  width: 100%;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease-in-out;
}

.search-wrapper .input-holder {
  overflow: hidden;
  height: 100%;
  width: 100%;
  background: rgba(255, 255, 255, 0);
  border-radius: 6px;
  position: relative;
  transition: all 0.3s ease-in-out;
}

.search-wrapper.active .input-holder {
  width: 100%;
  height: 40px;
  max-width: 100%;
  transition: all 0.5s cubic-bezier(0, 0.105, 0.035, 1.57);
}

.search-wrapper .input-holder .search-input {
  width: 100%;
  height: 100%;
  padding: 0px 70px 0 20px;
  opacity: 0;
  position: absolute;
  top: 0px;
  left: 0px;
  background: transparent;
  box-sizing: border-box;
  border: none;
  outline: none;
  font-weight: 400;
  line-height: 20px;
  transform: translate(0, 60px);
  transition: all 0.3s cubic-bezier(0, 0.105, 0.035, 1.57);
  transition-delay: 0.3s;
}

.search-wrapper.active .input-holder .search-input {
  opacity: 1;
  transform: translate(0, 0px);
}

.search-wrapper .input-holder .search-icon {
  width: 48px;
  height: 100%;
  border: none;
  border-radius: 6px;
  background: #fff;
  padding: 0px;
  outline: none;
  position: relative;
  z-index: 2;
  float: right;
  cursor: pointer;
  transition: all 0.3s ease-in-out;
  display: flex;
  align-items: center;
  justify-content: center;
}

.search-wrapper.active .input-holder .search-icon {
  width: 48px;
  height: 100%;
  border-radius: 30px;
}

.search-wrapper .input-holder .search-icon span {
  display: inline-block;
  vertical-align: middle;
  position: relative;
  transition: all 0.4s cubic-bezier(0.65, -0.6, 0.24, 1.65);
}

/* Search icon styles */
.search-wrapper .input-holder .search-icon span i {
  transition: all 0.3s ease-in-out;
}

.search-wrapper .close {
  position: absolute;
  z-index: 1;
  top: 50%;
  right: 50%;
  transform: translate(50%, -50%);
  width: 25px;
  height: 25px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.285, -0.45, 0.935, 0.11);
  transition-delay: 0.2s;
}

.search-wrapper.active .close {
  right: -50px;
  transform: rotate(45deg);
  transition: all 0.6s cubic-bezier(0, 0.105, 0.035, 1.57);
  transition-delay: 0.5s;
  top: calc(50% - 12px);
}

.search-wrapper .close::before,
.search-wrapper .close::after {
  position: absolute;
  content: "";
  background: #ccc;
  border-radius: 2px;
}

.search-wrapper .close::before {
  width: 5px;
  height: 25px;
  left: 10px;
  top: 0px;
}

.search-wrapper .close::after {
  width: 25px;
  height: 5px;
  left: 0px;
  top: 10px;
}

.search-wrapper .result-container {
  width: 100%;
  text-align: center;
  background: white;
  padding: 10px;
  border-radius: 5px;
}

/* Responsive */
@media screen and (max-width: 560px) {
  .search-wrapper.active .input-holder {
    width: 200px;
  }

  .search-wrapper {
    position: relative;
    transform: none;
    top: auto;
    left: auto;
    margin: 20px auto;
  }
}

/* Thêm animation cho result container */
.result-container {
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
