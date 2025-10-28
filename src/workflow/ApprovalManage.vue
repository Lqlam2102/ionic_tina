<script setup>
import Layout from "@/app_manage_dynamic_api/layout/main.vue";
import approvalTableView from "./components/approvalTableView.vue";
import { useRoute } from "vue-router";
import {
  computed,
  onMounted,
  defineProps,
  defineEmits,
  defineExpose,
} from "vue";
import { useWorkflow } from "./composables/useWorkflow";

import Tabs from "primevue/tabs";
import TabList from "primevue/tablist";
import Tab from "primevue/tab";
import TabPanels from "primevue/tabpanels";
import TabPanel from "primevue/tabpanel";

const props = defineProps({ appPath: { type: String, required: true } });

const appPath = computed(() => {
  let path = props.appPath || useRoute().path;
  return path.endsWith("/") ? path.slice(0, -1) : path;
});

const {
  taskData,
  isLoading,
  displayStructure,
  activeTab,
  loadData,
  ApproveAction,
  FeedbackAction,
  RejectAction,
  getDetailInstance,
} = useWorkflow(appPath);

onMounted(loadData);

const emit = defineEmits(["view"]);
const viewObject = async (data, hideAct) => {
  if (!data.id) return;
  const detailData = await getDetailInstance(data.id);
  emit("view", detailData, hideAct);
};

defineExpose({
  loadData,
  ApproveAction,
  FeedbackAction,
  RejectAction,
});
</script>

<template>
  <Layout
    :pageLayout="'none'"
    :address="{ title: 'Phê duyệt tin tức' }"
    chooseMenu="ban-do"
  >
    <div class="container-fluid h-100 p-0">
      <div class="chat-wrapper gap-xl-1 p-1 h-100 d-flex flex-column">
        <div class="card mb-0 flex-grow-1 position-relative">
          <div class="card-body pt-2 h-100 container-fluid">
            <Tabs v-model:value="activeTab">
              <TabList>
                <Tab value="need_approval">Cần phê duyệt</Tab>
                <!-- <Tab value="approved">Đã phê duyệt</Tab> -->
                <Tab value="rejected">Đã từ chối</Tab>
              </TabList>
              <TabPanels>
                <TabPanel value="need_approval">
                  <approvalTableView
                    @reloadData="loadData"
                    :displayStructure="displayStructure"
                    :taskData="taskData"
                    @view="viewObject"
                    :isLoading="isLoading"
                  />
                </TabPanel>
                <TabPanel value="approved">
                  <approvalTableView
                    @reloadData="loadData"
                    :displayStructure="displayStructure"
                    :taskData="taskData"
                    :isLoading="isLoading"
                    @view="viewObject"
                    :hideAction="true"
                  />
                </TabPanel>
                <TabPanel value="rejected">
                  <approvalTableView
                    @reloadData="loadData"
                    :displayStructure="displayStructure"
                    :taskData="taskData"
                    :isLoading="isLoading"
                    @view="viewObject"
                    :hideAction="true"
                  />
                </TabPanel>
              </TabPanels>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  </Layout>
</template>
