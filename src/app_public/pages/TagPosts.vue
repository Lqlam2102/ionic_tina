<script setup>
import { useRoute } from "vue-router";
import { ref, computed, onMounted, watch } from "vue";
import NewsCard from "../components/NewsCard.vue";
import API from "@/helpers/api/useAxios.js";
import LayoutTina from "../layout/LayoutTina.vue";
import { base64Encode } from "@/base/common/common.js";

const route = useRoute();
const tagSlug = computed(() => route.params.tagSlug);
const posts = ref([]);
const tagName = ref("");
const loading = ref(false);

const fetchPostsByTag = async () => {
  loading.value = true;
  try {
    let url = "posts/";

    if (tagSlug.value) {
      const filterParam = base64Encode(
        `[["tags__slug", "icontains", "${tagSlug.value}"]]`
      );
      url += `?filter=${filterParam}`;
    }

    const response = await API().get(url);
    posts.value = response.results || [];
    tagName.value = posts.value[0]?.tags?.[0]?.name || tagSlug.value || "Thẻ";
  } catch (error) {
    console.error("Lỗi khi lấy bài viết theo thẻ:", error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchPostsByTag();
});

watch(tagSlug, () => {
  fetchPostsByTag();
});
</script>

<template>
  <LayoutTina>
    <div class="mb-3" style="max-width: 100vw; min-height: 550px">
      <div class="p-5 m-3"></div>
      <div class="row justify-content-center m-0">
        <div class="col-11 px-xl-5">
          <div class="page-title-right mb-3">
            <ol class="breadcrumb m-0" v-show="!loading">
              <li class="breadcrumb-item">
                <router-link to="/">Trang chủ</router-link>
              </li>
              <li class="breadcrumb-item">
                {{ tagName }}
              </li>
            </ol>
          </div>
        </div>

        <div class="col-11 px-xl-5">
          <div class="row g-4">
            <template v-if="loading">
              <div
                v-for="i in 4"
                :key="'skeleton-tag-' + i"
                class="col-md-6 col-xl-4"
              >
                <NewsCard :loading="true" :post="{}" />
              </div>
            </template>

            <template v-else>
              <div
                v-for="post in posts"
                :key="post.id"
                class="col-md-6 col-xl-4"
              >
                <NewsCard :post="post" />
              </div>
            </template>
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
</style>