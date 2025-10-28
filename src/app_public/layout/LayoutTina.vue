<!-- filepath: e:\METATWIN\cms-tina-web\src\app_public\layouts\BaseLayout.vue -->
<template>
  <div>
    <!-- Header -->
    <HeaderTina />

    <!-- Nội dung chính -->
    <div class="content-wrapper">
      <div class="pt-4"></div>
      <slot />
    </div>

    <!-- Footer -->
    <Footer />
  </div>
</template>

<script setup>
import HeaderTina from "../components/HeaderTina.vue";
import Footer from "../components/FooterStore.vue";
</script>

<style scoped>
.content-wrapper {
  max-width: 100vw;
}
</style>

<style>
hr.text-primary {
  border-top: 2px solid !important;
}

.text__title--portal {
  font-size: 1rem;
  color: var(--vz-primary) !important;
  font-weight: 700;
  line-height: 1.2;
  text-transform: uppercase;
}
.text-justify {
  text-align: justify;
}
</style>
