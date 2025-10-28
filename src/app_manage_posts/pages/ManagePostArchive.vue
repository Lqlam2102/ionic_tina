<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import API from "@/helpers/api/useAxios.js";
import Modal from "@/base/components/dtwinUI/Modal.vue";
import FormManage from "@/base/components/form/builder/FormManage.vue";
import ArticleViewer from "../components/ArticleViewer.vue";
import Swal from "sweetalert2";

const router = useRouter();
const formManage = ref(null);
const modalData = ref({
  show: false,
  id: null,
  article: null,
});
const handleClickView = async ($e) => {
  const temp = $e.target.offsetParent.getAttribute("item");
  if (!temp) return;
  const value = JSON.parse(temp);
  modalData.value.id = value?.id;
  modalData.value.show = true;

  try {
    const response = await API().get(`posts/${modalData.value.id}/`);
    modalData.value.article = response;
  } catch (error) {
    console.error("Lỗi khi lấy bài viết:", error);
  }
};
const handleClickEdit = ($e) => {
  const temp = $e.target.offsetParent.getAttribute("item");
  if (!temp) return;
  const value = JSON.parse(temp);
  router.push({ name: "EditTinaAdd", params: { slug: value.id } });
};

const handleClickUnarchive = async ($e) => {
  const temp = $e.target.offsetParent.getAttribute("item");
  if (!temp) return;
  const value = JSON.parse(temp);
  const itemId = value.id;
  const result = await Swal.fire({
    title: "Bạn có muốn bỏ lưu trữ bài viết này không?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
  });
  if (!result.isConfirmed) {
    return;
  }
  await API().post(
    `posts/${itemId}/unarchive/`,
    {},
    "Bỏ lưu trữ thành công!",
    "Bỏ lưu trữ thất bại"
  );
  formManage.value.handleReloadData();
};
const handleClickDelete = async ($e) => {
  const temp = $e.target.offsetParent.getAttribute("item");
  if (!temp) return;
  const value = JSON.parse(temp);
  const itemId = value.id;
  const result = await Swal.fire({
    title: "Bạn có muốn xoá bài viết này không?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
  });
  if (!result.isConfirmed) {
    return;
  }
  await API().remove(`posts/${itemId}/`);
  formManage.value.handleReloadData();
};
</script>

<template>
  <FormManage
    :pageLayout="'none'"
    ref="formManage"
    title="Quản lý tin tức"
    sourceApi="posts/archive"
    preloadApi="posts/preload"
    no-add
    no-view
    no-edit
    no-delete
  >
    <li @click="handleClickView">
      <div class="dropdown-item">
        <i class="ri-eye-line align-bottom me-2 text-muted"></i>
        Xem chi tiết
      </div>
    </li>
    <li @click="handleClickEdit">
      <div class="dropdown-item">
        <i class="ri-pencil-fill align-bottom me-2 text-muted"></i>
        Chỉnh sửa
      </div>
    </li>
    <li @click="handleClickUnarchive">
      <div class="dropdown-item">
        <i class="ri-inbox-unarchive-fill align-bottom me-2 text-muted"></i>
        Bỏ lưu trữ
      </div>
    </li>
    <li @click="handleClickDelete">
      <div class="dropdown-item">
        <i class="ri-delete-bin-fill align-bottom me-2 text-muted"></i>
        Xóa
      </div>
    </li>
  </FormManage>
  <Modal
    v-model="modalData.show"
    id="modal__view--post"
    title="Xem chi tiết tin tức"
    hideFooter
    size="xl"
  >
    <div style="max-height: 80vh; overflow-y: auto">
      <ArticleViewer v-if="modalData.article" :article="modalData.article" />
      <div v-else class="text-center py-5">
        <i class="ri-loader-4-line ri-spin fs-24 text-muted"></i>
        <p>Đang tải bài viết...</p>
      </div>
    </div>
  </Modal>
</template>
