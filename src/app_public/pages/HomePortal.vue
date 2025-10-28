<script setup>
import { computed, onMounted } from "vue";
import LayoutTina from "../layout/LayoutTina.vue";
import Banner from "../components/Banner.vue";
import NewGrid from "../components/NewsGrid.vue";
import MenuCategory from "../components/MenuCategory.vue";
import Category from "../components/Category.vue";
import { newsStore } from "@/app_public/state/news_portal";
import NewsCard from "../components/NewsCard.vue";
// Ionic Components
import { 
  IonPage, IonContent
} from "@ionic/vue";

const video = computed(() => newsStore.video);
const audio = computed(() => newsStore.audio);
onMounted(() => {
  newsStore.initAll(); // hoặc gọi từng cái: newsStore.fetchHot()
});
</script>

<template>
  <ion-page>
    <ion-content :fullscreen="true" class="ion-padding">
  <LayoutTina>
    <div class="p-5 mt-4"></div>
    <div
      class="row justify-content-center m-0 p-0"
      style="max-width: 100vw; overflow-y: auto"
    >
      <div class="col-md-11 px-2">
        <Banner v-show="false"></Banner>
        <NewGrid></NewGrid>
        <div class="decor-top"></div>
        <MenuCategory></MenuCategory>
        <div class="decor-top"></div>
        <Category></Category>
        <div class="decor-top"></div>

        <div class="row mb-3 g-5">
          <div class="col-lg-7">
            <div>
              <h3 class="text__title--portal">Video</h3>
              <hr class="text-primary mt-0 opacity-100" />
            </div>
            <div class="row g-3">
              <div
                class="col-md-6"
                v-for="post in video.slice(0, 4)"
                :key="post.id"
              >
                <NewsCard
                  :loading="newsStore.loadingVideo"
                  :type="'card'"
                  :post="post"
                />
              </div>
            </div>
          </div>
          <div class="col-lg-5 mb-3">
            <div>
              <h3 class="text__title--portal">Audio</h3>
              <hr class="text-primary mt-0 opacity-100" />
            </div>

            <div
              class="row flex-md-row-reverse bg-tina overflow-hidden m-0 mb-3"
              style="border-radius: 4px"
            >
              <div class="col-12 m-0 p-0">
                <img
                  src="../assets/img_audio.png"
                  alt=""
                  class="img-fluid h-100 w-100"
                />
              </div>
            </div>

            <div class="row g-3">
              <div class="col-12">
                <h3 class="text__title--portal">Danh sách tin</h3>
              </div>
              <div
                class="col-6 col-lg-12"
                v-for="post in audio.slice(0, 6)"
                :key="post.id"
              >
                <NewsCard
                  :loading="newsStore.loadingAudio"
                  :type="'list'"
                  :post="post"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  
  </LayoutTina>
</ion-content>
  </ion-page>
</template>

<style scoped>
.decor-top {
  padding-top: 20px;
  margin-top: 2rem;
  border-top: 8px solid #f8f9fa;
}
</style>
