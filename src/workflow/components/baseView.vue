<script setup>
import { ref, defineProps, computed, onMounted } from "vue";
import TextEditor from "@/base/components/editor/TextEditor.vue";
import { BASE_URL } from "@/helpers/api/axiosHttp";
import Tabs from "primevue/tabs";
import TabList from "primevue/tablist";
import Tab from "primevue/tab";
import TabPanels from "primevue/tabpanels";
import TabPanel from "primevue/tabpanel";
import Loading from "@/base/components/search/searching.vue";
import BlockUI from "primevue/blockui";
import actionButtons from "./actionButtons.vue";
import Stepper from "primevue/stepper";
import StepList from "primevue/steplist";
// import StepPanels from "primevue/steppanels";
// import StepItem from "primevue/stepitem";
import Step from "primevue/step";
// import StepPanel from "primevue/steppanel";
/*
currentItem: {}
refactorFunc: async Function
*/
const props = defineProps({
  currentItem: {
    type: Object,
    required: true,
  },
  refactorFunc: {
    type: Function,
    required: true,
  },
  updatedData: {
    type: Object,
    required: false,
  },
  actions: {
    type: Array,
    required: true,
  },
  loadData: {
    type: Function,
    required: true,
  },
  hideAction: {
    type: Boolean,
    required: false,
  },
});

const activeTab = ref("current");
const currentDataRefactor = ref(null);
const prevDataRefactor = ref(null);
const isLoading = ref(true);

const currentData = computed(() => {
  return props.currentItem.data;
});

const prevData = computed(() => {
  return props.currentItem.prev_data ?? currentData.value;
});

const note = computed(() => {
  return props.currentItem.note ?? "";
});

const getDataRefactor = async (data) => {
  console.log("data", data);
  if (!props.refactorFunc) return data;
  return await props.refactorFunc(data);
};

onMounted(async () => {
  currentDataRefactor.value = await getDataRefactor(currentData.value);
  prevDataRefactor.value = await getDataRefactor(prevData.value);
  isLoading.value = false;
});

const getStepIndex = (stepId) => {
  return (
    props.currentItem.workflow.steps.findIndex((step) => step.id === stepId) + 1
  );
};

const data = ref({
  note: "",
});
</script>

<template>
  <div class="flex justify-center">
    <div class="flex justify-center">
      <Stepper :value="getStepIndex(currentItem.current_step.id)" linear>
        <StepList>
          <Step
            :value="getStepIndex(step.id)"
            v-for="step in currentItem.workflow.steps"
            :key="step.id"
          >
            {{ step.name }}
          </Step>
          <Step :value="currentItem.workflow.steps.length + 1">
            Hoàn thành quy trình
          </Step>
        </StepList>
      </Stepper>
    </div>
  </div>

  <Tabs v-model:value="activeTab" v-if="currentItem.workflow.steps.length > 1">
    <TabList class="flex-column" v-model:value="activeTab">
      <Tab value="prev">Trước</Tab>
      <Tab value="current">Hiện tại</Tab>
    </TabList>
    <TabPanels>
      <TabPanel value="current">
        <template v-if="isLoading">
          <Loading />
        </template>
        <template v-else>
          <BlockUI :blocked="!currentItem.current_step?.can_edit_data">
            <slot name="content" :data="currentDataRefactor"></slot>
            <div class="p-3" v-if="!isLoading">
              <p>Ghi chú:</p>
              <TextEditor
                v-model="data.note"
                :uploadUrl="`${BASE_URL}/api/storage/`"
                keyFromData="file"
              ></TextEditor>
            </div>
          </BlockUI>
        </template>
      </TabPanel>
      <TabPanel value="prev">
        <template v-if="isLoading">
          <Loading />
        </template>
        <template v-else>
          <BlockUI :blocked="true">
            <slot name="content" :data="prevDataRefactor"></slot>
            <div class="p-3" v-if="!isLoading">
              <p>Ghi chú:</p>
              <TextEditor
                v-model="note"
                :uploadUrl="`${BASE_URL}/api/storage/`"
                keyFromData="file"
              ></TextEditor>
            </div>
          </BlockUI>
        </template>
      </TabPanel>
    </TabPanels>
  </Tabs>
  <div v-else>
    <template v-if="isLoading">
      <Loading />
    </template>
    <template v-else>
      <BlockUI :blocked="!currentItem.current_step?.can_edit_data">
        <div class="p-3">
          <slot name="content" :data="currentDataRefactor"></slot>
        </div>

        <TextEditor
          class="p-3"
          v-if="hideAction"
          v-model="note"
          :uploadUrl="`${BASE_URL}/api/storage/`"
          keyFromData="file"
        ></TextEditor>
      </BlockUI>
      <div v-if="!isLoading">
        <p class="mt-2">Ghi chú:</p>
        <TextEditor
          v-if="!hideAction"
          v-model="data.note"
          :uploadUrl="`${BASE_URL}/api/storage/`"
          keyFromData="file"
        ></TextEditor>
      </div>
    </template>
  </div>

  <div
    class="hstack gap-2 justify-content-end ml-auto mt-3"
    v-if="!isLoading && !hideAction"
  >
    <actionButtons
      :actions="actions"
      :itemId="currentItem.id"
      :data="updatedData"
      :note="data.note"
      :stepTypeCode="currentItem.current_step.step_type.code"
      @trigger="loadData()"
    ></actionButtons>
  </div>
</template>
