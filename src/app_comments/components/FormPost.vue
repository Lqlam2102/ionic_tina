<script setup>
import {
  ref,
  reactive,
  defineProps,
  computed,
  onMounted,
  watch,
  defineEmits,
} from "vue";
import TabRightAction from "../../base/components/dtwinUI/TabRightAction.vue";
import TextEditor from "@/base/components/editor/TextEditor.vue";
import Photo from "@/base/components/photo/Photo.vue";
import Select from "@/base/components/select/Select.vue";
import TreeSelect from "@/base/components/tree-select/TreeSelect.vue";
import API from "@/helpers/api/useAxios.js";
import { BASE_URL } from "@/helpers/api/axiosHttp";
import { ID_ORGANIZATION } from "@/helpers/utils/config_system";
import AccordionRecord from "@/base/components/accordion/AccordionRecord.vue";
import { successToast } from "@/helpers/api/toastStyle";
import { isUUID } from "@/helpers/utils/stringHandle";

const emit = defineEmits(["update:data"]);

const props = defineProps({
  idPost: {
    type: String,
    default: "",
  },
  data: {
    type: Object,
    default: () => {},
  },
});

const isEditMode = computed(() => !!props.idPost);

const category = ref(null);
const author = ref(null);

const isLoading = ref(false); // Trạng thái loading
const isShowSidebar = ref(true); // Trạng thái hiển thị sidebar
const article = reactive({
  title: "",
  summary: "",
  content: "",
  thumbnail: null,
  category: "",
  topics: [],
  author_department: "",
  author_user: "",
  tags: [],
  keywords: "",
  is_important: false,
  source: null,
  is_hot: false,
  video: "",
  audio: "",
  type: 2, // 0 - Audio, 1 - Video, 2 - Văn bản
});
// Danh sách loại nội dung: 0 - Audio, 1 - Video, 2 - Văn bản
const contentTypes = [
  { id: 2, label: "Bài viết" },
  { id: 1, label: "Video" },
  { id: 0, label: "Audio" },
];
const authorTypes = [
  { id: "department", label: "Phòng ban" },
  { id: "user", label: "Người dùng" },
];

const selectedAuthorType = ref("department"); // mặc định là phòng ban

const assignData = (data) => {
  if (data.author_user?.username) {
    selectedAuthorType.value = "user";
  } else {
    selectedAuthorType.value = "department";
  }

  Object.assign(article, {
    title: data.title,
    summary: data.summary,
    content: data.content,
    // authors: data.authors,
    author_department: data.author_department?.id ?? data.author_department,
    author_user: data.author_user?.id ?? data.author_user,
    thumbnail: data.thumbnail?.id ?? data.thumbnail,
    category: data.category?.id || "",
    topics: data.topics || [],
    tags: data.tags || [],
    keywords: data.keywords || "",
    is_important: data.is_important,
    source: data.source,
    is_hot: data.is_hot,
    video: data.video?.id ?? data.video,
    audio: data.audio?.id ?? data.audio,
    type: data.type,
  });

  category.value = data.category;
  author.value = data.author_department ?? data.author_user;
};

const audioPreview = computed(() => {
  return article.audio ?? article.audio?.id ?? article.audio?.file;
});
const videoPreview = computed(() => {
  return article.video ?? article.video?.id ?? article.video?.file;
});
const thumbnailPreview = computed(() => {
  return article.thumbnail ?? article.thumbnail?.id ?? article.thumbnail?.file;
});

const fetchPost = async () => {
  if (!isEditMode.value) return;
  isLoading.value = true;
  try {
    const data = await API().get(`posts/${props.idPost}`);
    assignData(data);
  } catch (error) {
    console.error("Lỗi khi lấy bài viết:", error);
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  if (props.data) {
    assignData(props.data);
  } else {
    fetchPost();
  }
});

const submitPost = async (_paylod = {}) => {
  if (article.thumbnail && typeof article.thumbnail !== "string") {
    await uploadFile(article.thumbnail, (response) => {
      article.thumbnail = response?.id;
    });
  }

  const method = isEditMode.value ? "patch" : "post";
  const url = isEditMode.value ? `posts/${props.idPost}/` : "posts/";
  if (selectedAuthorType.value === "user") {
    delete article.author_department;
  } else if (selectedAuthorType.value === "department") {
    delete article.author_user;
  }
  const data = { ...article, ..._paylod };
  ["audio", "thumbnail", "video"].forEach((key) => {
    if (!isUUID(article[key])) {
      delete data[key];
    }
  });
  try {
    const res = await API()[method](
      url,
      data,
      isEditMode.value ? "Đã cập nhật bài viết" : false,
      "Vui lòng thử lại"
    );
    if (res?.error) return;
    if (res?.id == "WORKFLOW_INSTANCE") {
      successToast("Đã gửi yêu cầu tạo bài viết");
    }
    if (!isEditMode.value) {
      // Reset form nếu là tạo mới
      Object.assign(article, {
        title: "",
        summary: "",
        content: "",
        thumbnail: null,
        category: "",
        topics: [],
        tags: [],
        keywords: "",
        is_important: false,
        source: null,
        is_hot: false,
        video: "",
        audio: "",
        type: 2,
      });
      category.value = null;
    }
  } catch (error) {
    console.error("Lỗi khi gửi bài viết:", error);
  }
};

const isUploading = ref(false); // Trạng thái upload
// Hàm xử lý upload
const uploadFile = async (file, fc_success = () => {}) => {
  if (!file) {
    alert("Vui lòng chọn một file trước khi gửi.");
    return;
  }

  const formData = new FormData();
  formData.append("file", file);
  try {
    isUploading.value = true;
    const response = await API().post("storage/", formData);
    fc_success(response);
  } catch (error) {
    console.error("Lỗi khi upload:", error);
  } finally {
    isUploading.value = false;
  }
};

const getFile = (file) => {
  if (isUUID(file)) {
    return `${BASE_URL}/api/storage/${file}/access`;
  }
  return file;
};

watch(article, (newVal) => {
  if (!props.data) return;
  let val = { ...newVal };
  if (newVal) {
    emit("update:data", val);
  }
});
</script>

<template>
  <form
    class="w-100 h-100 d-flex"
    action="javascript:void(0)"
    @submit="submitPost"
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
            <div
              class="card-header d-flex align-items-center gap-2"
              v-if="!props.data"
            >
              <h5 class="card-title mb-0 flex-grow-1">
                {{ isEditMode ? "Chỉnh sửa bài viết" : "Tạo bài viết mới" }}
              </h5>
              <div class="d-flex gap-2 align-items-center">
                <button
                  v-if="false"
                  type="button"
                  class="btn btn-light"
                  @click="submitPost({ is_draft: true })"
                >
                  Lưu nháp
                </button>

                <button type="submit" class="btn btn-primary">
                  {{ isEditMode ? "Chỉnh sửa" : "Đăng bài" }}
                </button>
              </div>
            </div>
            <div class="card-body">
              <!-- Tiêu đề -->
              <div class="mb-3">
                <label class="form-label"
                  >Tiêu đề <span class="text-danger">*</span></label
                >
                <input
                  type="text"
                  v-model="article.title"
                  class="form-control"
                  placeholder="Nhập tiêu đề bài viết"
                />
              </div>
              <div class="mb-3">
                <!-- Tabs lựa chọn loại nội dung -->
                <ul class="nav nav-tabs mb-3" role="tablist">
                  <li
                    v-for="type in contentTypes"
                    :key="type.id"
                    class="nav-item"
                    role="presentation"
                  >
                    <button
                      class="nav-link"
                      :class="{ active: article.type === type.id }"
                      @click="article.type = type.id"
                      type="button"
                      role="tab"
                    >
                      {{ type.label }}
                    </button>
                  </li>
                </ul>

                <div v-if="article.type === 0">
                  <label class="form-label">🎧 Chọn file Audio:</label>
                  <input
                    type="file"
                    class="form-control"
                    accept="audio/*"
                    @change="
                      (e) =>
                        uploadFile(
                          e.target.files[0],
                          (response) => (article.audio = response.id)
                        )
                    "
                  />

                  <!-- Audio -->
                  <audio
                    v-if="audioPreview"
                    :src="getFile(audioPreview)"
                    controls
                    class="w-100 mt-2"
                  >
                    Trình duyệt của bạn không hỗ trợ audio.
                  </audio>
                </div>

                <div v-else-if="article.type === 1">
                  <label class="form-label">🎥 Chọn file Video:</label>
                  <input
                    type="file"
                    class="form-control"
                    accept="video/*"
                    @change="
                      (e) =>
                        uploadFile(
                          e.target.files[0],
                          (response) => (article.video = response.id)
                        )
                    "
                  />
                  <!-- Video -->
                  <video
                    v-if="videoPreview"
                    :src="getFile(videoPreview)"
                    :poster="article.thumbnail"
                    controls
                    class="w-100 rounded shadow-sm"
                  >
                    Trình duyệt của bạn không hỗ trợ video.
                  </video>
                </div>
                <div v-else>
                  <TextEditor
                    v-model="article.content"
                    :uploadUrl="`${BASE_URL}/api/storage/`"
                    keyFromData="file"
                  ></TextEditor>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <TabRightAction v-model="isShowSidebar" class="m-0 mt-0">
      <template #header> </template>
      <template #body>
        <AccordionRecord class="card" title="Hình ảnh">
          <!-- Ảnh minh họa -->
          <div class="mb-3 px-2">
            <label class="form-label">Ảnh minh họa</label>
            <Photo
              id="img__thumbnail--post"
              v-model="article.thumbnail"
              :currentPhoto="getFile(thumbnailPreview)"
            ></Photo>
          </div>
        </AccordionRecord>
        <AccordionRecord class="card" title="Danh Mục">
          <div class="px-2">
            <div class="mb-3">
              <label class="form-label">
                Chuyên mục <span class="text-danger">*</span>
              </label>
              <TreeSelect
                class="position-relative"
                :api="`${BASE_URL}/api/categories/category?all`"
                :convert="true"
                @on-selected="(data) => (article.category = data?.id)"
                :defaultSelected="category"
              >
              </TreeSelect>
            </div>
            <!-- Chủ đề -->
            <div class="mb-3">
              <label class="form-label">Chủ đề</label>
              <Select
                :api="`${BASE_URL}/api/categories/topic/`"
                v-model="article.topics"
                :multiSelect="true"
                :defaultValue="article.topics"
                @change-data="(data) => (article.topics = data)"
              ></Select>
            </div>
            <!-- Thẻ -->
            <div class="mb-3">
              <label class="form-label">Thẻ</label>
              <Select
                :api="`${BASE_URL}/api/categories/tag/`"
                v-model="article.tags"
                :multiSelect="true"
                :defaultValue="article.tags"
                @change-data="(data) => (article.tags = data)"
              ></Select>
            </div>
            <div class="mb-3">
              <label class="form-label">Từ khóa</label>
              <input class="form-control" v-model="article.keywords" />
            </div>
          </div>
        </AccordionRecord>
        <AccordionRecord class="card" title="Thiết lập">
          <!-- Toggle switches dạng cột -->
          <div class="mb-3 px-2">
            <div class="row g-2">
              <div class="col-12">
                <label class="form-label">Tác giả</label>
                <!-- Tabs lựa chọn loại tác giả -->
                <ul class="nav nav-tabs mb-3" role="tablist">
                  <li
                    v-for="type in authorTypes"
                    :key="type.id"
                    class="nav-item"
                    role="presentation"
                  >
                    <button
                      class="nav-link"
                      :class="{ active: selectedAuthorType === type.id }"
                      @click="selectedAuthorType = type.id"
                      type="button"
                      role="tab"
                    >
                      {{ type.label }}
                    </button>
                  </li>
                </ul>

                <!-- Chọn phòng ban -->
                <div v-if="selectedAuthorType === 'department'">
                  <TreeSelect
                    class="position-relative"
                    :api="`${BASE_URL}/api/organization/${ID_ORGANIZATION}/department/?all`"
                    :convert="true"
                    @on-selected="
                      (data) => (article.author_department = data?.id)
                    "
                    :defaultSelected="author"
                  >
                  </TreeSelect>
                </div>

                <!-- Chọn người dùng -->
                <div v-else>
                  <Select
                    :api="`${BASE_URL}/api/user`"
                    v-model="article.author_user"
                    :defaultValue="author"
                    labelField="str"
                    searchField="username"
                    @on-selected="(data) => (article.author_user = data?.id)"
                  ></Select>
                </div>
              </div>
              <div class="col-12">
                <label class="form-label">Nguồn tin</label>
                <input class="form-control" v-model="article.source" />
              </div>
              <div class="col-6">
                <div class="form-check form-switch">
                  <input
                    class="form-check-input"
                    v-model="article.is_hot"
                    type="checkbox"
                  />
                  <label class="form-check-label">Tin nóng</label>
                </div>
              </div>
              <div class="col-6">
                <div class="form-check form-switch">
                  <input
                    class="form-check-input"
                    v-model="article.is_important"
                    type="checkbox"
                  />
                  <label class="form-check-label">Tin quan trọng</label>
                </div>
              </div>
            </div>
          </div>
        </AccordionRecord>
        <AccordionRecord class="card" title="Trích đoạn">
          <!-- Mô tả -->
          <div class="mb-3 px-2">
            <!-- <label class="form-label">Mô tả</label> -->
            <textarea
              class="form-control"
              rows="3"
              placeholder="Nhập mô tả ngắn"
              v-model="article.summary"
            ></textarea></div
        ></AccordionRecord>
      </template>
    </TabRightAction>
  </form>
</template>
