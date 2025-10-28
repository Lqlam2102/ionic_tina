<template>
  <ApprovalManage
    :appPath="appPath"
    ref="approvalManageRef"
    @view="viewObject"
  />
  <Modal
    id="modal-view-approval-post"
    v-model="showModal"
    size="fullscreen"
    hideFooter
  >
    <div v-if="showModal">
      <BaseView
        :hideAction="hideAction"
        :currentItem="currentItem"
        :refactorFunc="refactorData"
        :loadData="handleLoadData"
        :actions="getActions(currentItem.current_step.step_type.code)"
        :updatedData="currentData"
      >
        <template #content="{ data }">
          <FormPost
            :idPost="currentItem.id"
            :data="data"
            @update:data="updateData"
          />
        </template>
      </BaseView>
    </div>
  </Modal>
</template>

<script setup>
import { ref } from "vue";
import ApprovalManage from "@/workflow/ApprovalManage.vue";
import Modal from "@/base/components/dtwinUI/Modal.vue";
import BaseView from "@/workflow/components/baseView.vue";
import { useWorkflow } from "@/workflow/composables/useWorkflow";
import { fetchFields } from "@/workflow/utils/refactorData";
import FormPost from "@/app_manage_posts/components/FormPost.vue";
import API from "@/helpers/api/useAxios";
const currentData = ref(null);

const updateData = async (data) => {
  currentData.value = { ...currentData.value, ...data };
  console.log("data", data);
  if (data.thumbnail instanceof File || data.thumbnail instanceof Blob) {
    const formData = new FormData();
    formData.append("file", data.thumbnail);
    const response = await API().post("storage/", formData);
    data.thumbnail = response.id;
  }
  if (data.video instanceof File || data.video instanceof Blob) {
    const formData = new FormData();
    formData.append("file", data.video);
    const response = await API().post("storage/", formData);
    data.video = response.id;
  }
  if (data.audio instanceof File || data.audio instanceof Blob) {
    const formData = new FormData();
    formData.append("file", data.audio);
    const response = await API().post("storage/", formData);
    data.audio = response.id;
  }
  currentData.value = { ...currentData.value, ...data };
};

const endpointMap = {
  tags: "/categories/tag",
  topics: "/categories/topic",
  category: "/categories/category",
  author_user: "/user",
  author_department: "/department",
  thumbnail: "/storage",
  video: "/storage",
  audio: "/storage",
};

const refactorData = async (data) => {
  return await fetchFields(data, endpointMap);
};

const handleLoadData = () => {
  showModal.value = false;
  approvalManageRef.value.loadData();
};

const { getActions } = useWorkflow();

const showModal = ref(false);
const hideAction = ref(false);
const appPath = "/manage/posts";
const approvalManageRef = ref(null);
const currentItem = ref(null);
const viewObject = (data, hideAct = false) => {
  hideAction.value = hideAct;
  showModal.value = true;
  currentItem.value = data;
  // approvalManageRef.value.loadData();
};
</script>
