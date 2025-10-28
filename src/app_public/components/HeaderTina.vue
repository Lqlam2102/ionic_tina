<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import Notify from "@/base/components/user/Notify.vue";
import User from "@/base/components/user/User.vue";
import ShowApp from "@/base/components/user/ShowApp.vue";
import { useCategory } from "../state/useCategory.js";
import { useRoute } from "vue-router";
import TextSearchHeader from "./TextSearchHeader.vue";

const route = useRoute();
const currentSlug = computed(() => route.params.categorySlug);

// Kiểm tra link có khớp slug không
const isActiveLink = (link) => {
  if (!currentSlug.value) return false;
  return link?.params?.categorySlug == currentSlug.value;
};

// Kiểm tra item hoặc children có khớp slug không
const isActiveItem = (item) => {
  if (isActiveLink(item.link)) return true;
  if (item.children?.some((child) => isActiveLink(child.link))) return true;
  return false;
};

const category = useCategory();
const menuItems = category.sidebarItems;
const fetchCategories = category.fetchCategories;

const lastY = ref(0);
const scrollDirection = ref("up");
const isAtTop = ref(true);
// Tạo reactive để chứa ngày, giờ và múi giờ
const currentDate = ref("");
const currentTime = ref("");
const timezone = ref("");
const showSearch = ref(false);

// Hàm định dạng và cập nhật ngày giờ
function updateDateTime() {
  const now = new Date();

  // Danh sách thứ trong tuần bằng tiếng Việt
  const weekdays = [
    "Chủ nhật",
    "Thứ hai",
    "Thứ ba",
    "Thứ tư",
    "Thứ năm",
    "Thứ sáu",
    "Thứ bảy",
  ];

  // Lấy thứ, ngày, tháng, năm
  const dayName = weekdays[now.getDay()];
  const day = String(now.getDate()).padStart(2, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const year = now.getFullYear();

  // Gán định dạng "Thứ X, dd/mm/yyyy"
  currentDate.value = `${dayName}, ${day}/${month}/${year}`;

  // Định dạng giờ: phút
  const hour = String(now.getHours()).padStart(2, "0");
  const minute = String(now.getMinutes()).padStart(2, "0");
  currentTime.value = `${hour}:${minute}`;

  // Tính múi giờ (GMT +X)
  const offsetHours = -now.getTimezoneOffset() / 60;
  const sign = offsetHours >= 0 ? "+" : "";
  timezone.value = `GMT ${sign}${offsetHours}`;
}

let timerId = null;

function onWindowScroll() {
  const currentY = window.scrollY;

  // Kiểm tra đang ở top
  isAtTop.value = currentY === 0;
  const y = window.scrollY;
  scrollDirection.value = y > lastY.value ? "down" : "up";
  lastY.value = y;
}

onMounted(() => {
  window.addEventListener("scroll", onWindowScroll, { passive: true });
  // Cập nhật ngay khi component mount
  updateDateTime();
  // Cập nhật mỗi phút
  timerId = setInterval(updateDateTime, 60000);

  fetchCategories();
});
onUnmounted(() => {
  window.removeEventListener("scroll", onWindowScroll);
  // Dọn dẹp interval khi component unmount
  clearInterval(timerId);
});
</script>

<template>
  <header class="bg-white position-fixed">
    <div
      class="row justify-content-center align-items-center px-2 header__top--name"
    >
      <transition name="slide-fade">
        <div
          v-if="scrollDirection === 'up'"
          class="col-xl-11 d-none d-md-flex justify-content-between align-items-center"
          style="min-height: 54px"
        >
          <div class="d-none d-md-flex align-items-center gap-2">
            <div class="dropdown topbar-head-dropdown header-item">
              <button
                type="button"
                class="btn btn-icon btn-topbar btn-ghost-primary rounded-circle border"
                data-bs-toggle="dropdown"
                aria-haspopup="true"
                aria-expanded="false"
              >
                <i class="bx bx-category-alt fs-22"></i>
              </button>
              <ShowApp></ShowApp>
            </div>
            <div class="flex-grow-1">
              <h5 class="fs-12 mb-1 text-white">
                {{ currentDate }}
              </h5>
              <p class="text-white mb-0 fs-12">
                {{ currentTime }},
                <span class="fw-medium">({{ timezone }})</span>
              </p>
            </div>
          </div>
          <h1
            class="text-uppercase m-0 text-white shadow fw-bold"
            style="font-size: 30px"
          >
            Hệ thống tin A
          </h1>
          <div class="d-flex justify-content-center align-items-center">
            <Notify />
            <div
              class="text-muted mx-2"
              style="border-left: 1px solid; height: 32px"
            ></div>
            <User />
          </div>
        </div>
      </transition>
      <hr class="text-muted m-0" />
    </div>
    <div
      class="row bg-primary justify-content-center align-items-center h-100 px-3 px-xl-0"
    >
      <div style="min-height: 40px" class="col-xl-11 align-content-center">
        <div class="d-flex justify-content-between align-items-center h-100">
          <div class="flex-1">
            <ul class="d-none d-md-flex navbar-nav flex-row gap-1">
              <li
                v-for="item in menuItems"
                :key="item.id"
                class="nav-item dropdown px-2"
                :class="{ show: item.show }"
                :style="
                  isActiveItem(item)
                    ? { backgroundColor: 'rgba(255, 255, 255, 0.3)' }
                    : {}
                "
                @mouseenter="item.show = true"
                @mouseleave="item.show = false"
              >
                <RouterLink
                  class="nav-link d-flex align-items-center justify-content-center flex-fill text-white"
                  :to="item.link"
                >
                  <i
                    v-if="item.icon"
                    :class="item.icon"
                    style="transform: scale(1.5)"
                  ></i>
                  <span class="text-nowrap text-uppercase">{{
                    item.title
                  }}</span>
                  <span v-if="item.badge" class="badge bg-danger ms-1">
                    {{ item.badge }}
                  </span>
                  <i
                    v-if="item.children?.length"
                    class="ms-1 ri-arrow-down-s-line"
                  ></i>
                </RouterLink>

                <ul
                  v-if="item.children?.length"
                  class="dropdown-menu dropdown-menu-end p-2"
                  :class="{ show: item.show }"
                >
                  <li
                    v-for="child in item.children"
                    :key="child.title"
                    :class="{
                      'bg-soft-secondary': isActiveLink(child.link),
                    }"
                  >
                    <RouterLink class="dropdown-item" :to="child.link">
                      {{ child.title }}
                    </RouterLink>
                  </li>
                </ul>
              </li>
            </ul>
          </div>

          <div class="d-flex align-items-center">
            <!-- Nút mở modal -->
            <button
              class="btn btn-ghost-light btn-icon text-white rounded-circle"
              @click="showSearch = true"
              title="Tìm kiếm"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="feather feather-search icon-sm"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </button>

            <div
              class="text-muted mx-2"
              style="border-left: 1px solid; height: 22px"
            ></div>
            <div class="dropdown">
              <button
                type="button"
                class="btn btn-icon btn-topbar btn-ghost-secondary rounded-circle"
                data-bs-toggle="dropdown"
                aria-haspopup="true"
                aria-expanded="false"
              >
                <img
                  src="@/assets/images/flags/vn.svg"
                  alt="Header Language"
                  height="20"
                  class="rounded"
                />
              </button>
              <div class="dropdown-menu dropdown-menu-end" style="">
                <a
                  href="javascript:void(0);"
                  class="dropdown-item notify-item language py-2"
                  data-lang="en"
                  title="Vietnamese"
                >
                  <img
                    src="@/assets/images/flags/vn.svg"
                    alt="user-image"
                    class="me-2 rounded"
                    height="18"
                  />
                  <span class="align-middle">Vietnamese</span>
                </a>
                <a
                  href="javascript:void(0);"
                  class="dropdown-item notify-item language py-2"
                  data-lang="en"
                  title="English"
                >
                  <img
                    src="@/assets/images/flags/us.svg"
                    alt="user-image"
                    class="me-2 rounded"
                    height="18"
                  />
                  <span class="align-middle">English</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div
      class="w-100 p-2 bg-body d-flex justify-content-center align-items-center search-container"
      :class="{ 'search-open': showSearch, 'search-closed': !showSearch }"
    >
      <TextSearchHeader v-model="showSearch" />
    </div>
    <div
      v-if="isAtTop && !showSearch"
      class="d-none d-md-block w-100 p-2 bg-body"
    ></div>
  </header>
</template>

<style>
.header__top--name .dropdown-menu.show {
  top: 17px !important;
}
</style>

<style scoped>
.search-container {
  transition: all 0.3s ease-in-out;
  overflow: hidden;
}

.search-open {
  min-height: 115px;
  opacity: 1;
}

.search-closed {
  height: 0px;
  opacity: 0;
  padding: 0 !important; /* Quan trọng: remove padding khi đóng */
}

header {
  top: 0;
  left: 0;
  right: 0;
  z-index: 1030;
  transition: height 0.3s ease;
}
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
  overflow: hidden;
}

/* bắt đầu: ẩn, dịch lên, độ cao 0 */
.slide-fade-enter-from,
.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

/* kết thúc: hiện đầy đủ, dịch về vị trí, độ cao đủ lớn */
.slide-fade-enter-to,
.slide-fade-leave-from {
  opacity: 1;
  transform: translateY(0);
}

.nav-item {
  position: relative;
}

.dropdown-menu {
  display: none;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.dropdown-menu.show {
  display: block;
  opacity: 1;
}

.nav-item.show > .nav-link {
  /* khi hover đổi màu link, nếu cần */
  background-color: rgba(0, 0, 0, 0.05);
}
/* Ẩn dropdown mặc định */
.nav-item .dropdown-menu {
  display: none;
  position: absolute; /* cho menu “nổi” trên các phần tử khác */
  top: 100%; /* ngay sát đáy của li */
  left: 0; /* canh trái theo li */
  min-width: 200px; /* bạn tự điều chỉnh */
  background-color: #fff;
  border: 1px solid rgba(0, 0, 0, 0.15);
  z-index: 1000; /* nổi lên trên cùng */
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* Khi hover li thì chỉ dropdown-menu của li đó show */
.nav-item:hover > .dropdown-menu {
  display: block;
}

/* Tùy chọn: style khi hover vào link chính */
.nav-item:hover > .nav-link {
  background-color: rgba(0, 0, 0, 0.05);
}
.nav-item::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0); /* mặc định trong suốt */
  transition: background-color 0.3s ease;
  z-index: 1; /* nằm dưới nội dung */
  pointer-events: none; /* không chặn tương tác */
}

.nav-item:hover::before {
  background-color: rgba(255, 255, 255, 0.3); /* lớp phủ trắng mờ */
}

.btn-ghost-tina:hover {
  background-color: var(--vz-primary)1a !important;
  color: var(--vz-primary) !important;
}

.header__top--name {
  background-image: url("../assets/bg-tina.jpg");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  height: 88px;
}
</style>
