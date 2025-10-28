<script setup>
import Swal from "sweetalert2";
import { ref, computed, reactive } from "vue";
import Layout from "@/app_manage_dynamic_api/layout/main.vue";
import Select from "@/base/components/select/Select.vue";
import API from "@/helpers/api/useAxios.js";
import { BASE_URL } from "@/helpers/api/axiosHttp";
import AddInforBasic from "@/base/components/type_form_record/AddInforBasic.vue";
const isLoading = ref(false);
const tabConfigs = [
  {
    key: "slide",
    label: "Slide trang tin tức",
    api: "slide-show-config",
  },
  {
    key: "latest",
    label: "Cấu hình tin tức mới nhất",
    api: "news-config",
  },
  {
    key: "highlight",
    label: "Cấu hình tin tức nổi bật",
    api: "highlight-news-config",
  },
];

const activeTab = ref("slide");

// Map nhanh API theo tab
const apiPathMap = Object.fromEntries(
  tabConfigs.map((tab) => [tab.key, tab.api])
);

const configs = reactive({
  slide: { results: [], current_page_number: 1, per_page: 10 },
  latest: { results: [], current_page_number: 1, per_page: 10 },
  highlight: { results: [], current_page_number: 1, per_page: 10 },
});

const showModalConfigSlide = ref(false);

const formData = ref({
  name: "",
  is_main: false,
  configText: "",
  type: "add", // add | edit | view
  configType: "slide", // slide | latest | highlight
  id: null,
  list_post: [],
});

const modalTitle = computed(() => {
  switch (formData.value.type) {
    case "add":
      return `Tạo mới cấu hình ${labelMap[formData.value.configType]}`;
    case "edit":
      return `Chỉnh sửa cấu hình ${labelMap[formData.value.configType]}`;
    case "view":
      return `Xem chi tiết cấu hình ${labelMap[formData.value.configType]}`;
    default:
      return "Cấu hình";
  }
});

const labelMap = {
  slide: "slide",
  latest: "tin tức mới nhất",
  highlight: "tin tức nổi bật",
};

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleString("vi-VN");
}

function resetForm() {
  formData.value = {
    name: "",
    is_main: false,
    configText: "",
    type: "add",
    configType: activeTab.value,
    id: null,
  };
}

function handleClickAdd() {
  resetForm();
  showModalConfigSlide.value = true;
}

function handleClickView(item) {
  formData.value.type = "view";
  formData.value.configType = activeTab.value;
  formData.value.id = item.id;
  showModalConfigSlide.value = true;
  fetchDetails(item.id);
}

function handleClickEdit(item) {
  formData.value.type = "edit";
  formData.value.configType = activeTab.value;
  formData.value.id = item.id;
  showModalConfigSlide.value = true;
  fetchDetails(item.id);
}

function handleClickDelete(item) {
  Swal.fire({
    title: "Bạn có chắc chắn?",
    text: "Thao tác này sẽ xóa cấu hình!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Xóa",
    cancelButtonText: "Huỷ",
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
  }).then((result) => {
    if (result.isConfirmed) {
      API()
        .remove(
          `${apiPathMap[activeTab.value]}/${item.id}/`,
          "Xóa thành công",
          "Xóa thất bại"
        )
        .then(() => fetchConfigs(activeTab.value));
    }
  });
}

function handleClickActive(item) {
  Swal.fire({
    title: "Bạn có chắc chắn?",
    text: "Thao tác này sẽ thay đổi trạng thái sử dụng!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Kích hoạt",
    cancelButtonText: "Huỷ",
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
  }).then((result) => {
    if (result.isConfirmed) {
      API()
        .patch(`${apiPathMap[activeTab.value]}/${item.id}/`, {
          is_main: !item.is_main,
        })
        .then(() => fetchConfigs(formData.value.configType));
    }
  });
}

async function fetchDetails(id) {
  try {
    const response = await API().get(
      `${formData.value.configType}-show-config/${id}/`
    );
    formData.value.name = response.name;
    formData.value.is_main = response.is_main;
    formData.value.configText = response.config;
    formData.value.list_post = response.list_post;
  } catch (error) {
    console.error("Lỗi khi tải chi tiết:", error);
  }
}

function handleSubmit() {
  try {
    const payload = {
      name: formData.value.name,
      is_main: formData.value.is_main,
      config: formData.value.configText,
      list_post: formData.value.list_post,
    };
    const endpoint = `${apiPathMap[formData.value.configType]}`;
    const method = formData.value.type === "edit" ? "patch" : "post";
    const url =
      formData.value.type === "edit"
        ? `${endpoint}/${formData.value.id}/`
        : `${endpoint}/`;

    API()
      // eslint-disable-next-line no-unexpected-multiline
      [method](url, payload, "Lưu thành công", "Thất bại")
      .then(() => {
        resetForm();
        showModalConfigSlide.value = false;
        fetchConfigs(formData.value.configType);
      });
  } catch (error) {
    alert("Cấu hình không hợp lệ. Vui lòng kiểm tra lại.");
  }
}

async function fetchConfigs(type) {
  const endpoint = apiPathMap[type];
  try {
    const response = await API().get(`${endpoint}/?per_page=10&page=1`);
    configs[type] = response;
  } catch (error) {
    console.error(`Lỗi khi tải dữ liệu ${type}:`, error);
  }
}

fetchConfigs("slide");
fetchConfigs("latest");
fetchConfigs("highlight");
</script>

<template>
  <Layout
    :address="{
      title: labelMap[activeTab],
    }"
    chooseMenu="ban-do"
  >
    <div class="chat-wrapper gap-xl-1 mx-n4 p-1 h-100 overflow-hidden">
      <form
        class="w-100 h-100 d-flex"
        action="javascript:void(0)"
        @submit="() => {}"
      >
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
              <div v-else class="position-absolute p-2" style="inset: 0">
                <div class="">
                  <ul class="nav nav-tabs" role="tablist">
                    <li
                      v-for="tab in tabConfigs"
                      :key="tab.key"
                      class="nav-item"
                      role="presentation"
                    >
                      <button
                        class="nav-link"
                        :class="{ active: activeTab === tab.key }"
                        @click="activeTab = tab.key"
                        type="button"
                        role="tab"
                      >
                        {{ tab.label }}
                      </button>
                    </li>
                  </ul>
                </div>
                <div
                  class="d-flex justify-content-between align-items-center card-body ps-1"
                >
                  <h6 class="fw-bold">DANH SÁCH</h6>
                  <a
                    href="javascript:void(0);"
                    class="btn btn-label btn-primary"
                    @click="handleClickAdd"
                    ><div class="d-flex">
                      <div class="flex-shrink-0">
                        <i
                          class="mdi mdi-plus label-icon align-middle fs-16"
                        ></i>
                      </div>
                      <div class="flex-grow-1">Thêm</div>
                    </div>
                  </a>
                </div>
                <div class="card-body">
                  <!-- Tab content -->
                  <div class="tab-content text-muted">
                    <div class="tab-pane fade show active" role="tabpanel">
                      <div
                        class="table-responsive table-card"
                        style="min-height: 450px"
                      >
                        <table class="table align-middle table-nowrap mb-0">
                          <thead class="table-light">
                            <tr>
                              <th scope="col">Mã</th>
                              <th scope="col">Tên</th>
                              <th scope="col">Ngày cập nhật</th>
                              <th scope="col">Trạng thái</th>
                              <th scope="col" style="width: 150px">
                                Hành động
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr
                              v-for="item in configs[activeTab].results"
                              :key="item.id"
                            >
                              <td>{{ item.id }}</td>
                              <td>{{ item.name }}</td>
                              <td>{{ formatDate(item.updated_date) }}</td>
                              <td>
                                <span
                                  class="badge"
                                  :class="[
                                    item.is_main
                                      ? 'bg-secondary'
                                      : 'bg-dark-subtle text-body',
                                  ]"
                                >
                                  {{ item.is_main_str }}
                                </span>
                              </td>
                              <td class="text-center">
                                <div class="dropdown">
                                  <button
                                    class="btn btn-soft-secondary btn-sm"
                                    type="button"
                                    data-bs-toggle="dropdown"
                                    aria-expanded="false"
                                  >
                                    <i class="mdi mdi-dots-vertical"></i>
                                  </button>
                                  <ul class="dropdown-menu dropdown-menu-end">
                                    <li>
                                      <div
                                        class="dropdown-item"
                                        @click="handleClickView(item)"
                                      >
                                        <i
                                          class="ri-eye-fill align-bottom me-2 text-muted"
                                        ></i>
                                        Xem chi tiết
                                      </div>
                                    </li>
                                    <li>
                                      <div
                                        class="dropdown-item"
                                        @click="handleClickEdit(item)"
                                      >
                                        <i
                                          class="ri-pencil-fill align-bottom me-2 text-muted"
                                        ></i>
                                        Chỉnh sửa
                                      </div>
                                    </li>
                                    <li>
                                      <div
                                        class="dropdown-item text-danger"
                                        @click="handleClickDelete(item)"
                                      >
                                        <i
                                          class="ri-delete-bin-fill align-bottom me-2 text-muted"
                                        ></i>
                                        Xóa
                                      </div>
                                    </li>
                                    <li>
                                      <div
                                        class="dropdown-item"
                                        @click="handleClickActive(item)"
                                      >
                                        <b-form-checkbox
                                          :checked="
                                            item.is_main === 'Đang sử dụng'
                                          "
                                          switch
                                          disabled
                                        >
                                          Sử dụng
                                        </b-form-checkbox>
                                      </div>
                                    </li>
                                  </ul>
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  </Layout>
  <b-modal
    v-model="showModalConfigSlide"
    :title="modalTitle"
    :ok-title="formData.type === 'view' ? null : 'Gửi'"
    cancel-title="Huỷ"
    @ok="handleSubmit"
  >
    <b-form>
      <b-form-group label="Tên cấu hình">
        <b-form-input
          v-model="formData.name"
          :disabled="formData.type === 'view'"
          required
        />
      </b-form-group>

      <b-form-group label="Trạng thái chính">
        <b-form-checkbox
          v-model="formData.is_main"
          :disabled="formData.type === 'view'"
          switch
        >
          Sử dụng
        </b-form-checkbox>
      </b-form-group>

      <b-form-group v-if="activeTab == 'slide'" label="Danh sách slide">
        <Select
          :api="`${BASE_URL}/api/posts/`"
          v-model="formData.list_post"
          :labelField="'title'"
          :multiSelect="true"
          :defaultValue="formData.list_post"
          :disabled="formData.type === 'view'"
          @change-data="(data) => (formData.list_post = data)"
        />
      </b-form-group>

      <b-form-group v-else label="Cấu hình danh mục">
        <AddInforBasic
          v-model="formData.configText"
          :field="{ disable: formData.type === 'view' }"
        />
      </b-form-group>
    </b-form>
  </b-modal>
</template>
