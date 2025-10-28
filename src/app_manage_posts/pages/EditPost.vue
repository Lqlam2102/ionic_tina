<script setup>
import FormPost from "../components/FormPost.vue";
import { useRoute } from "vue-router";

const route = useRoute();
const slugPost = route.params.slug;
</script>

<template>
  <FormPost :idPost="slugPost"></FormPost>
</template>
