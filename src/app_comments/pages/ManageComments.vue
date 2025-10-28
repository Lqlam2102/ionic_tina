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
          <ArticleViewer
            :article="data?.post_id"
          />
          <hr>
          <div class="p-3">
            <p>Bình luận:</p>
            <Comment
              :articleId="data?.post_id?.id"
            />
            <CommentItem
              :comment="data"
            />
          </div>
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
import { useRouter } from "vue-router";
import ArticleViewer from "@/app_manage_posts/components/ArticleViewer.vue";
import CommentItem from "@/app_public/components/post-details/CommentItem.vue";
import Comment from "@/app_public/components/post-details/Comment.vue";
const router = useRouter();
const currentData = ref(null);

const endpointMap = {
  post_id: "/posts",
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
const appPath = router.currentRoute.value.path;
const approvalManageRef = ref(null);
const currentItem = ref(null);
const viewObject = (data, hideAct = false) => {
  hideAction.value = hideAct;
  showModal.value = true;
  currentItem.value = data;
  // approvalManageRef.value.loadData();
};
</script>
