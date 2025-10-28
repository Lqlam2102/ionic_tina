// composables/useWorkflow.js
import { ref, computed, watch } from "vue";
import {
  // getWorkflowInfo,
  getMyTask,
  ApproveAction,
  FeedbackAction,
  RejectAction,
  getDetailInstance,
} from "../services/workflowService";

export function useWorkflow(appPathRef) {
  const myTaskData = ref([]);
  const isLoading = ref(false);
  const displayStructure = ref({});
  const activeTab = ref("need_approval");

  const taskData = computed(() => {
    if (!myTaskData.value) {
      return {
        current_page_number: 1,
        next: null,
        page_size: 0,
        previous: 0,
        results: [],
        total_objects: 0,
        total_pages: 1,
      };
    }
    return myTaskData.value;
  });

  const loadData = async (rejected = false) => {
    isLoading.value = true;
      // const workflowInfo = await getWorkflowInfo(appPathRef.value);
      // if (!workflowInfo?.workflow) return;

    // displayStructure.value = workflowInfo.display_structure;
    myTaskData.value = await getMyTask(appPathRef.value, rejected);
    isLoading.value = false;
  };

  const getActions = (stepType) => {
    const forwardActions = [
      {
        name: stepType == "approval" ? "Phê duyệt" : "Chuyển tiếp",
        class: "btn btn-success",
        action: ApproveAction,
        msg: "Khi thực hiện thao tác này, bài viết sẽ được phê duyệt và hoàn thành hoặc chuyển tiếp đến bước tiếp theo (nếu có).",
      },
      { name: "Phản hồi", class: "btn btn-warning", action: FeedbackAction, msg: "Khi thực hiện thao tác này, bài viết sẽ được phản hồi và chuyển về bước trước đó." },
    ];
    if (stepType == "approval") {
      return [
        ...forwardActions,
        { name: "Từ chối", class: "btn btn-primary", action: RejectAction, msg: "Khi thực hiện thao tác này, đồng nghĩa với việc bài viết sẽ bị từ chối." },
      ];
    }
    return forwardActions;
  };

  watch(activeTab, (newVal) => {
    loadData(newVal === "rejected");
  });

  return {
    myTaskData,
    isLoading,
    displayStructure,
    activeTab,
    taskData,
    loadData,
    getActions,
    ApproveAction,
    FeedbackAction,
    RejectAction,
    getDetailInstance,
  };
}
