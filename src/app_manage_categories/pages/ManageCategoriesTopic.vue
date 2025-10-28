<script setup>
import FormManage from "@/base/components/form/builder/FormManage.vue";
</script>

<template>
  <FormManage
    :pageLayout="'none'"
    title="Chủ đề"
    sourceApi="categories/topic"
    up-to-top
  />
</template>
