<script setup>
import FormManage from "@/base/components/form/builder/FormManage.vue";
</script>

<template>
  <FormManage
    :pageLayout="'none'"
    title="Chuyên mục"
    sourceApi="categories/category"
    up-to-top
  />
</template>
