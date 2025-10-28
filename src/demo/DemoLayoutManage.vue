<script setup>
import { ref, computed } from "vue";
import User from "@/base/components/user/User.vue";
import ShowApp from "@/base/components/user/ShowApp.vue";
import Notify from "@/base/components/user/Notify.vue";

const menuItems = ref([
  {
    id: "categories",
    name: "Quản lý danh mục",
    shortName: "Danh mục",
    href: "/manage/categories",
    icon: "ri-folder-5-line",
    active: false,
    submenu: [
      {
        name: "Tất cả danh mục",
        href: "/manage/categories",
        icon: "ri-list-check",
      },
      {
        name: "Thêm danh mục mới",
        href: "/manage/categories/create",
        icon: "ri-add-circle-line",
      },
      {
        name: "Danh mục đã xóa",
        href: "/manage/categories/trash",
        icon: "ri-delete-bin-line",
      },
    ],
  },
  {
    id: "posts",
    name: "Quản lý tin tức",
    shortName: "Tin tức",
    href: "/manage/posts",
    icon: "ri-newspaper-line",
    active: false,
    submenu: [
      {
        name: "Tất cả tin tức",
        href: "/manage/posts",
        icon: "ri-article-line",
      },
      {
        name: "Viết tin mới",
        href: "/manage/posts/create",
        icon: "ri-edit-box-line",
      },
      { name: "Bản nháp", href: "/manage/posts/draft", icon: "ri-draft-line" },
      {
        name: "Đã xuất bản",
        href: "/manage/posts/published",
        icon: "ri-send-plane-line",
      },
    ],
  },
  {
    name: "Tổ chức",
    shortName: "Tổ chức",
    href: "/manage/organizations",
    icon: "ri-building-fill",
    active: false,
  },
  {
    name: "Người dùng",
    shortName: "Người dùng",
    href: "/manage/user",
    icon: "ri-team-line",
    active: false,
  },
  {
    name: "Thông báo",
    shortName: "Thông báo",
    href: "/manage/notification",
    icon: "ri-notification-fill",
    active: false,
  },
  {
    name: "Nhật ký hệ thống",
    shortName: "Nhật ký",
    href: "/system/logs",
    icon: "ri-book-read-fill",
    active: false,
  },
  {
    name: "Cấu hình trang chủ",
    shortName: "Cấu hình",
    href: "/manage/settings",
    icon: "bx bx-slider",
    active: false,
  },
]);

// Computed property để lấy menu đang active
const activeMenu = computed(() => {
  return menuItems.value.find((item) => item.active);
});
</script>

<template>
  <div class="position-fixed" style="inset: 0">
    <div class="w-100 h-100 d-flex">
      <div
        class="card d-flex flex-column h-100 shadow px-1"
        style="width: 4.5rem"
      >
        <!-- Navigation Menu -->
        <ul class="nav nav-pills nav-flush flex-column mb-auto text-center">
          <div
            class="d-flex justify-content-center align-items-center"
            style="width: 4.5rem; height: 4.5rem"
          >
            <div class="dropdown topbar-head-dropdown header-item">
              <button
                type="button"
                class="btn btn-icon btn-topbar btn-ghost-secondary rounded-circle border"
                data-bs-toggle="dropdown"
                aria-haspopup="true"
                aria-expanded="false"
              >
                <i class="bx bx-category-alt fs-22"></i>
              </button>
              <ShowApp></ShowApp>
            </div>
          </div>
          <li v-for="item in menuItems" :key="item.id" class="nav-item w-100">
            <a
              :href="item.href"
              :class="[
                'hover-bg-light nav-link py-2 rounded-2 table-hover d-flex flex-column align-items-center',
                { 'text-primary': item.active },
              ]"
            >
              <i :class="[item.icon, 'fs-18']"></i>
              <small class="sidebar-text text-nowrap">
                {{ item.shortName }}
              </small>
            </a>
          </li>
        </ul>

        <!-- User Dropdown -->
        <div class="border-top nav nav-pills">
          <a
            href="#"
            class="align-items-center d-flex flex-column hover-bg-light nav-link py-2 rounded-2 table-hover w-100"
          >
            <i class="mdi mdi-spin mdi-cog-outline fs-18"> </i>
            <small class="sidebar-text text-nowrap"> Cài đặt </small>
          </a>
        </div>
      </div>

      <!-- body -->
      <div class="flex-1 d-flex flex-column">
        <header class="header-custom card mb-0" style="height: 4.5rem">
          <div class="row justify-content-center align-items-center h-100 px-2">
            <div
              class="col-12 d-none d-md-flex justify-content-between align-items-center"
              style="min-height: 54px"
            >
              <!-- Left Section -->
              <div class="d-none d-md-flex align-items-center">
                <!-- Apps Dropdown -->
                <div class="dropdown topbar-head-dropdown header-item">
                  <button type="button" class="btn btn-icon btn-topbar">
                    <i class="ri-user-2-line fs-22"></i>
                  </button>
                </div>

                <!-- Date & Time -->
                <div class="flex-grow-1">
                  <div class="page-title-box m-0 p-0 shadow-none">
                    <h4 class="mb-sm-0 bg-transparent">Thông tin cá nhân</h4>
                  </div>
                </div>
              </div>

              <!-- Right Section -->
              <div
                class="d-flex gap-2 justify-content-center align-items-center"
              >
                <Notify />
                <User />
              </div>
            </div>
          </div>
        </header>
        <!-- Sidebar chi tiết -->
        <div class="p-2 h-100 card mb-0" style="width: 190px">
          <!-- Sidebar chi tiết - Hiển thị submenu của menu active -->
          <div class="flex-shrink-0 sidebar-detail" v-if="activeMenu">
            <!-- <h6 class="sidebar-title">{{ activeMenu.name }}</h6> -->
            <ul class="nav nav-pills flex-column mb-auto">
              <li v-for="subItem in activeMenu.submenu" :key="subItem.name">
                <a href="#" class="nav-link d-flex align-items-center">
                  <i :class="[subItem.icon, 'fs-18 me-2']"></i>
                  <span class="text-nowrap">{{ subItem.name }}</span>
                </a>
              </li>
            </ul>
          </div>

          <!-- Hiển thị khi không có menu active -->
          <div class="flex-shrink-0 p-3 sidebar-detail" v-else>
            <div class="text-center text-muted py-4">
              <i class="ri-information-line fs-1 mb-2"></i>
              <p>Vui lòng chọn một menu</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.header-custom {
  /* background-color: var(--vz-primary) !important; */
  z-index: 1;
}
</style>
