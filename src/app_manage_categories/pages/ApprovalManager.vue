<script setup>
import { ref } from "vue";
import Layout from "@/app_manage_dynamic_api/layout/main.vue";

const isLoading = ref(false); // Trạng thái loading

const activeTab = ref("categories");

// Dữ liệu mẫu
const categories = ref([
  { id: 1, name: "Thời sự" },
  { id: 2, name: "Kinh tế" },
]);

const topics = ref([
  { id: 1, name: "Biến đổi khí hậu" },
  { id: 2, name: "Chuyển đổi số" },
]);

const tags = ref([
  { id: 1, name: "#ASEAN2025" },
  { id: 2, name: "#HộiNghịCấpCao" },
]);

const approve = (type, id) => {
  console.log(`Đã duyệt ${type} với ID: ${id}`);
  // Gọi API hoặc cập nhật trạng thái tại đây
};
</script>

<template>
  <Layout
    :address="{
      title: 'Phê duyệt',
    }"
    chooseMenu="ban-do"
  >
    <div class="chat-wrapper gap-xl-1 mx-n4 p-1 h-100 d-flex overflow-hidden">
      <div
        class="mb-0 card flex-grow-1 position-relative"
        style="overflow: hidden auto"
      >
        <div class="card-body container-fluid">
          <div>
            <div v-if="isLoading" class="text-center">
              <!-- Sử dụng hiệu ứng loading của Bootstrap -->
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
            </div>
            <div v-else class="position-absolute p-3" style="inset: 0">
              <div class="card">
                <div class="card-body">
                  <!-- Tabs -->
                  <ul class="nav nav-tabs mb-3" role="tablist">
                    <li class="nav-item" role="presentation">
                      <button
                        class="nav-link"
                        :class="{ active: activeTab === 'categories' }"
                        @click="activeTab = 'categories'"
                        type="button"
                        role="tab"
                      >
                        Chuyên mục
                      </button>
                    </li>
                    <li class="nav-item" role="presentation">
                      <button
                        class="nav-link"
                        :class="{ active: activeTab === 'topics' }"
                        @click="activeTab = 'topics'"
                        type="button"
                        role="tab"
                      >
                        Chủ đề
                      </button>
                    </li>
                    <li class="nav-item" role="presentation">
                      <button
                        class="nav-link"
                        :class="{ active: activeTab === 'tags' }"
                        @click="activeTab = 'tags'"
                        type="button"
                        role="tab"
                      >
                        Thẻ
                      </button>
                    </li>
                  </ul>

                  <!-- Tab content -->
                  <div class="tab-content text-muted">
                    <div
                      class="tab-pane fade"
                      :class="{ 'show active': activeTab === 'categories' }"
                      role="tabpanel"
                    >
                      <h6>Danh sách chuyên mục cần duyệt</h6>
                      <ul class="list-group">
                        <li
                          v-for="item in categories"
                          :key="item.id"
                          class="list-group-item d-flex justify-content-between align-items-center"
                        >
                          {{ item.name }}
                          <button
                            class="btn btn-sm btn-success"
                            @click="approve('category', item.id)"
                          >
                            Duyệt
                          </button>
                        </li>
                      </ul>
                    </div>

                    <div
                      class="tab-pane fade"
                      :class="{ 'show active': activeTab === 'topics' }"
                      role="tabpanel"
                    >
                      <h6>Danh sách chủ đề cần duyệt</h6>
                      <ul class="list-group">
                        <li
                          v-for="item in topics"
                          :key="item.id"
                          class="list-group-item d-flex justify-content-between align-items-center"
                        >
                          {{ item.name }}
                          <button
                            class="btn btn-sm btn-success"
                            @click="approve('topic', item.id)"
                          >
                            Duyệt
                          </button>
                        </li>
                      </ul>
                    </div>

                    <div
                      class="tab-pane fade"
                      :class="{ 'show active': activeTab === 'tags' }"
                      role="tabpanel"
                    >
                      <h6>Danh sách thẻ cần duyệt</h6>
                      <ul class="list-group">
                        <li
                          v-for="item in tags"
                          :key="item.id"
                          class="list-group-item d-flex justify-content-between align-items-center"
                        >
                          {{ item.name }}
                          <button
                            class="btn btn-sm btn-success"
                            @click="approve('tag', item.id)"
                          >
                            Duyệt
                          </button>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Layout>
</template>
