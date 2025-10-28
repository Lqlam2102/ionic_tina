<script setup>
import { ref, computed } from "vue";
import API from "@/helpers/api/useAxios.js";
import { getImage } from "@/base/components/image/getImage.js";
import Image from "@/base/components/image/Image.vue";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Autoplay, Pagination, Navigation, Parallax } from "swiper";

const newNews = ref([]);

const slides = computed(() =>
  newNews.value.map((news) => {
    const slide = {
      image: news.thumbnail,
      title: news.title,
      ctaText: "Đọc thêm",
      ctaLink: {
        name: "HomePortalTinaDetail",
        params: { slug: news?.slug ?? news?.id },
      },
    };

    if (news.category?.name) {
      slide.category = news.category.name;
    }

    if (news.created_date) {
      slide.date = new Date(news.created_date).toLocaleDateString("vi-VN");
    }

    return slide;
  })
);

const fetchBannerData = async () => {
  try {
    const response = await API().get("/slide-show-config?is_main=true");
    console.log("Banner data:", response.results); // kiểm tra dữ liệu
    newNews.value = response?.results?.[0]?.list_post || [];
  } catch (error) {
    console.error("Lỗi khi lấy dữ liệu banner:", error);
  }
};

fetchBannerData();
</script>

<template>
  <section
    class="showcase-slider position-relative overflow-hidden pb-3"
    style="height: 100vh; max-height: 900px"
  >
    <Swiper
      class="h-100"
      :modules="[Autoplay, Pagination, Navigation, Parallax]"
      :speed="1000"
      :slides-per-view="1"
      parallax
      :autoplay="{ delay: 3000, disableOnInteraction: false }"
      :pagination="{ el: '.showcaseSlider-pagination', clickable: true }"
      :navigation="{
        nextEl: '.showcaseSlider-next',
        prevEl: '.showcaseSlider-prev',
      }"
    >
      <SwiperSlide v-if="slides.length === 0">
        <div class="text-center text-white p-5">Không có dữ liệu slide</div>
      </SwiperSlide>

      <SwiperSlide v-for="(slide, i) in slides" :key="i">
        <div
          class="slide-content position-relative d-flex align-items-end p-4 h-100"
          :style="{
            backgroundImage: `url(${getImage(slide.image)})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }"
        >
          <Image
            :src="slide.image"
            class="position-absolute top-0 start-0 w-100 h-100"
            style="object-fit: cover"
          />
          <div
            class="overlay position-absolute top-0 start-0 w-100 h-100"
          ></div>

          <div class="content position-relative text-white">
            <div class="meta mb-2">
              <span v-if="slide.category" class="badge bg-warning text-dark">
                {{ slide.category }}
              </span>
              <small v-if="slide.date" class="ms-2">{{ slide.date }}</small>
            </div>

            <h2 class="title text-white text__show--title-line-2">
              {{ slide.title }}
            </h2>
            <router-link :to="slide.ctaLink" class="btn btn-outline-light mt-3">
              {{ slide.ctaText }}
            </router-link>
          </div>
        </div>
      </SwiperSlide>
    </Swiper>

    <div class="showcaseSlider-pagination swiper-pagination"></div>
    <div class="showcaseSlider-prev swiper-button-prev"></div>
    <div class="showcaseSlider-next swiper-button-next"></div>
  </section>
</template>

<style scoped>
.showcase-slider {
  position: relative;
}

.slide-content .overlay {
  background-color: rgba(0, 0, 0, 0.5);
}

.content .title {
  font-size: 2rem;
  line-height: 1.2;
}

.swiper-pagination {
  bottom: 1rem !important;
}

.swiper-pagination-bullet {
  width: 12px;
  height: 12px;
  background: #fff;
  opacity: 0.6;
}

.swiper-pagination-bullet-active {
  opacity: 1;
}

.swiper-button-prev,
.swiper-button-next {
  color: #fff;
}

.swiper-button-prev {
  left: 1rem;
}

.swiper-button-next {
  right: 1rem;
}
.text__show--title-line-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.3;
}
</style>
