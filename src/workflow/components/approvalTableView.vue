<template>
  <div class="table-responsive" style="min-height: 300px">
    <table class="table table-bordered align-middle table-nowrap">
      <thead class="table-light">
        <tr>
          <th scope="col" style="width: 46px; max-width: 46px">
            <div class="form-check text-center">STT</div>
          </th>
          <th
            scope="col"
            v-for="field in _displayStructure.fields"
            :key="field.id"
          >
            <div class="form-check text-center">
              {{ field.name }}
            </div>
          </th>
          <th scope="col">
            <div class="form-check text-center">Bước hiện tại</div>
          </th>
          <th scope="col">
            <div class="form-check text-center">Thuộc quy trình</div>
          </th>
          <th
            scope="col"
            :class="{ col_tb_width: props.taskData?.results?.length }"
          >
            <div class="form-check text-center">Hành động</div>
          </th>
        </tr>
      </thead>
      <tbody>
        <template v-if="isLoading">
          <tr>
            <td colspan="8" class="text-center">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
            </td>
          </tr>
        </template>
        <template v-else-if="!props.taskData?.results?.length">
          <tr>
            <td colspan="9">Hiện tại, không có đối tượng nào cần phê duyệt!</td>
          </tr>
        </template>
        <template v-else>
          <tr v-for="(item, index) in props.taskData.results" :key="index">
            <td>{{ index + 1 }}</td>
            <template v-for="field in _displayStructure?.fields" :key="field.id">
              <td class="td-wrap-text">
                {{ getItemvalue(item, field) }}
              </td>
            </template>
            <td class="text-center">
              {{ item.current_step.name }}
            </td>
            <td class="text-center">
              {{ item.workflow.name }}
            </td>
            <td>
              <div
                class="d-flex gap-2 justify-content-center align-items-center"
              >
                <button class="btn btn-info" @click="emit('view', item, props.hideAction)">
                  Xem
                </button>
                <template v-if="!props.hideAction">
                  <button v-tooltip.top="action.msg" :class="action.class" @click="emit('view', item)" v-for="action in getActions(item.current_step.step_type.code)" :key="action.name">
                    {{ action.name }}
                  </button>
                </template>
              </div>
            </td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { defineEmits, defineProps, computed } from "vue";
import { useWorkflow } from "../composables/useWorkflow";
const { getActions } = useWorkflow();
// import actionButtons from "./actionButtons.vue";
const emit = defineEmits(["view", "reloadData"]);

const _displayStructure = computed(() => {
  const item = props.taskData?.results?.[0];
  return item?.display_structure || {};
});

const props = defineProps({
  taskData: {
    type: Object,
    required: true,
  },
  displayStructure: {
    type: Object,
    required: true,
  },
  isLoading: {
    type: Boolean,
    required: true,
  },
  hideAction: {
    type: Boolean,
    required: false,
    default: false,
  },
});

const getItemvalue = (item, field) => {
  const data = item?.data;
  return data[field.field];
};

</script>

<style scoped>
.col_tb_width {
  width: 46px;
}
.td-wrap-text {
  white-space: normal;
  word-wrap: break-word;
  word-break: break-word;
  max-width: 280px;
  min-width: 280px;
}
</style>
