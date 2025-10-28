<!-- components/ActionButton.vue -->
<template>
  <button :class="[action.class]" @click="onClick" v-tooltip.top="action.msg">
    {{ action.name }}
  </button>
</template>

<script setup>
import { defineProps, defineEmits } from "vue";
const props = defineProps({
  action: {
    type: Object,
    required: true,
  },
  itemId: {
    type: [String, Number],
    required: true,
  },
  stepTypeCode: {
    type: String,
    required: true,
  },
  data: {
    type: Object,
    required: false,
  },
  note: {
    type: String,
    required: false,
  },
});

const emit = defineEmits(["trigger"]);

async function onClick() {
  const response = await props.action.action(props.itemId, props.stepTypeCode, props.data, props.note);
  if (!response) return;

  emit("trigger");
}
</script>
