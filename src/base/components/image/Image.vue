<template>
  <img v-bind="$attrs" :src="imgSrc" @error="onError" />
</template>

<script setup>
import { ref, watch, defineProps } from "vue";
import {
  ImageDefault,
  UserImageDefault,
  LogoDefault,
} from "@/base/components/image/getImage.js";
const props = defineProps({
  src: String,
  fallback: {
    type: String,
    default: ImageDefault,
  },
});

const imgSrc = ref(props.src || props.fallback); // nếu src rỗng thì dùng fallback

watch(
  () => props.src,
  (newSrc) => {
    imgSrc.value = newSrc || props.fallback;
  }
);

function onError() {
  if (props.fallback === "user") {
    imgSrc.value = UserImageDefault;
  } else if (props.fallback === "logo") {
    imgSrc.value = LogoDefault;
  } else {
    imgSrc.value = props.fallback;
  }
}
</script>
