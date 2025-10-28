<template>
  <actionButton
    v-for="(action, index) in actions"
    :class="action.class"
    :key="index"
    :action="action"
    :itemId="itemId"
    :data="data"
    :note="note"
    :stepTypeCode="stepTypeCode"
    @trigger="emit('trigger')"
  ></actionButton>
</template>

<script setup>
import { defineProps, defineEmits } from "vue";
import actionButton from "./actionButton.vue";

defineProps({
  actions: {
    type: Array,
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
</script>
