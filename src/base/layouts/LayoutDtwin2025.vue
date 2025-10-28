<script setup>
import { computed, onMounted, ref } from "vue";
import { SimpleBar } from "simplebar-vue3";
import ShowApp from "@/base/components/user/ShowApp.vue";
import { applications } from "@/helpers/user/applications.js";
import { useRoute, useRouter } from "vue-router";
import { getMenuCurrentPage } from "@/router/routerVar.js";
import HeaderComponent from "../components/header/HeaderDtwin2025.vue"; // Import component header

// Hoặc từ composition API
const router = useRouter();
const route = useRoute();

const ALL_ROUTER_APP = router.getRoutes();

const menuDetails = ref([]);
const isShowingDetails = ref(false);
const pathTabShowingDetails = ref("");
const showMenuDetails = computed(() => {
  const currentPath = route.path;
  // Tìm application
  const foundApp = applications.value.find((app) =>
    app.listPage.some((page) => currentPath.startsWith(`/${page.path}`))
  );

  if (foundApp) {
    return true;
  }
  return false;
});

const currentAppInfo = computed(() => {
  const currentPath = route.path;

  // Tìm application
  const foundApp = applications.value.find((app) =>
    app.listPage.some((page) => currentPath.startsWith(`/${page.path}`))
  );

  if (foundApp) {
    const allPages = foundApp.listPage.map((page) => ({
      ...page,
      active: currentPath.startsWith(`/${page.path}`),
    }));

    const activePage = allPages.find((page) => page.active);

    return {
      app: foundApp,
      activePage: activePage,
      appTitle: foundApp.title,
      appId: foundApp.id,
      pageTitle: activePage?.meta?.title || "",
      pageIcon: activePage?.meta?.icon || "",
      allPages: allPages,
    };
  }
  // Group page
  const groupPage = getRoutesByGroup();
  if (groupPage?.length) {
    const allPages = groupPage.map((item) => ({
      ...item,
      active: item.name === route.name,
    }));

    const activePage = allPages.find((item) => item.active);

    return {
      app: groupPage[0]?.parent || groupPage[0],
      activePage: activePage,
      appTitle:
        groupPage[0]?.parent?.meta?.title || groupPage[0]?.meta?.title || "",
      appId: groupPage[0]?.parent?.name || "",
      pageTitle: activePage?.meta?.title || activePage?.name || "",
      pageIcon: activePage?.meta?.icon || "",
      allPages: allPages,
    };
  }

  return null;
});

// Sử dụng activePage trực tiếp
const activeMenu = computed(() => {
  return currentAppInfo.value?.activePage || null;
});

const handleMenuDetails = (item) => {
  if (isShowingDetails.value && pathTabShowingDetails.value == item.path) {
    isShowingDetails.value = false;
    return;
  }
  pathTabShowingDetails.value = item.path;
  const allTabApp = getMenuCurrentPage(`/${item.path}`, ALL_ROUTER_APP) || [];
  if (allTabApp?.[0]?.meta?.showNavSubMenu) {
    menuDetails.value = allTabApp.map((menu) => ({
      ...menu,
      subMenu: [
        { ...menu, meta: { ...menu.meta, name: menu.meta.subName } },
        ...menu.subMenu,
      ],
    }));
  } else {
    menuDetails.value = allTabApp;
  }
  isShowingDetails.value = true;
};
onMounted(() => {
  // setTimeout(() => {
  //   if (currentAppInfo.value?.activePage) {
  //     handleMenuDetails(currentAppInfo.value.activePage);
  //   }
  // }, 500);
});

const getRouteGroupInfo = (routeName, allRouter) => {
  // Tìm route trực tiếp
  const directRoute = allRouter.find((route) => route.name === routeName);

  if (directRoute) {
    return {
      route: directRoute,
      group: directRoute.meta?.group,
      isDirect: true,
      foundIn: "direct",
    };
  }

  // Tìm trong children
  const parentRoute = allRouter.find((parent) =>
    parent.children?.some((child) => child.name === routeName)
  );

  if (parentRoute) {
    const childRoute = parentRoute.children.find(
      (child) => child.name === routeName
    );
    return {
      route: childRoute,
      parent: parentRoute,
      group: parentRoute.meta?.group || childRoute?.meta?.group,
      isDirect: false,
      foundIn: "children",
    };
  }

  return {
    route: null,
    group: null,
    isDirect: false,
    foundIn: "not found",
  };
};
const getRoutesByGroup = (
  routeName = route.name,
  allRouter = ALL_ROUTER_APP
) => {
  const groupInfo = getRouteGroupInfo(routeName, allRouter);

  if (!groupInfo.group) {
    return [];
  }

  // Tìm tất cả routes có cùng group
  const groupRoutes = [];

  allRouter.forEach((route) => {
    // Thêm route con nếu có cùng group
    if (route.children) {
      route.children.forEach((child) => {
        if (child.meta?.group === groupInfo.group) {
          groupRoutes.push({
            ...child,
            type: "child",
            parent: route,
          });
        }
      });
    }
  });

  return groupRoutes;
};
</script>

<template>
  <div class="position-fixed" style="inset: 0">
    <div class="w-100 h-100 d-flex" style="gap: 1px">
      <div
        class="card d-flex flex-column h-100 px-1"
        style="width: 5rem; min-width: 5rem"
      >
        <!-- Navigation Menu -->
        <ul class="nav nav-pills nav-flush flex-column mb-auto text-center">
          <div
            class="d-flex justify-content-center align-items-center"
            style="height: 5rem"
          >
            <div
              class="top__dropdown dropdown topbar-head-dropdown header-item"
            >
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
          <template v-if="currentAppInfo?.allPages">
            <li
              v-for="item in currentAppInfo.allPages"
              :key="item.id"
              class="nav-item w-100 mb-1"
            >
              <template v-if="showMenuDetails">
                <a
                  href="#"
                  @click.prevent="
                    () => {
                      handleMenuDetails(item);
                    }
                  "
                  :class="[
                    'hover__bg__active nav-link py-2 rounded-2 table-hover d-flex flex-column align-items-center',
                    { 'text-primary bg__active': item.active },
                  ]"
                  :title="item.meta.title"
                >
                  <i :class="[item.meta.icon, 'fs-18']"></i>
                  <small
                    class="sidebar-text text-nowrap"
                    style="
                      text-overflow: ellipsis;
                      width: 4rem;
                      overflow: hidden;
                    "
                  >
                    {{ item.meta.title }}
                  </small>
                </a>
              </template>
              <template v-else>
                <router-link
                  :to="{ name: item.name }"
                  :class="[
                    'hover__bg__active nav-link py-2 rounded-2 table-hover d-flex flex-column align-items-center',
                    { 'text-primary bg__active': item.active },
                  ]"
                  :title="item.meta.title"
                >
                  <i :class="[item.meta.icon, 'fs-18']"></i>
                  <small
                    class="sidebar-text text-nowrap"
                    style="
                      text-overflow: ellipsis;
                      width: 4rem;
                      overflow: hidden;
                    "
                  >
                    {{ item.meta.title }}
                  </small>
                </router-link>
              </template>
            </li>
          </template>
        </ul>

        <!-- User Dropdown -->
        <div
          class="nav nav-pills"
          style="border-top: 1px solid var(--vz-primary)"
        >
          <a
            href="#"
            class="my-1 align-items-center d-flex flex-column hover-bg-light nav-link py-2 rounded-2 table-hover w-100"
          >
            <i class="mdi mdi-spin mdi-cog-outline fs-18"> </i>
            <small class="sidebar-text text-nowrap"> Cài đặt </small>
          </a>
        </div>
      </div>

      <!-- body -->
      <div class="flex-1 d-flex flex-column" style="gap: 1px">
        <!-- Sử dụng HeaderComponent -->
        <HeaderComponent />

        <div class="flex-1 d-flex h-100 position-relative" style="gap: 1px">
          <!-- Sidebar chi tiết -->
          <template v-if="showMenuDetails">
            <div
              class="p-2 h-100 card mb-0"
              v-show="isShowingDetails"
              style="width: 190px; z-index: 1"
            >
              <!-- Transition wrapper cho animation -->
              <transition name="slide-fade">
                <!-- Sidebar chi tiết - Hiển thị submenu của menu active -->
                <div
                  class="flex-shrink-0 sidebar-detail"
                  v-if="activeMenu"
                  key="active-menu"
                >
                  <ul class="navbar-nav h-100">
                    <li
                      class="nav-item"
                      v-for="(menu, index) in menuDetails"
                      :key="menu"
                    >
                      <b-link
                        class="nav-link menu-link d-flex align-items-center gap-2 d-none"
                        :href="'#sidebarMenu' + index"
                        data-bs-toggle="collapse"
                        role="button"
                        aria-expanded="true"
                        :aria-controls="'sidebarMenu' + index"
                      >
                        <i class="fs-18" :class="menu?.meta?.icon"></i>
                        <span data-key="t-dashboards">{{
                          menu?.meta?.title
                        }}</span>
                      </b-link>
                      <div
                        class="collapse menu-dropdown show"
                        :id="'sidebarMenu' + index"
                      >
                        <ul class="nav nav-sm flex-column gap-1">
                          <li
                            class="nav nav-pills"
                            v-for="sub in menu.subMenu"
                            :key="sub"
                          >
                            <router-link
                              :to="{ name: sub.name, params: $route.params }"
                              class="nav-link d-flex align-items-center gap-2 nav-link w-100 hover__bg__active"
                              data-key="t-analytics"
                              :class="{
                                'text-primary bg__active':
                                  route.name == sub.name,
                              }"
                              @click="isShowingDetails = false"
                            >
                              <i class="fs-18" :class="sub?.meta?.icon"></i>
                              {{ sub?.meta?.name }}
                            </router-link>
                          </li>
                        </ul>
                      </div>
                    </li>
                  </ul>
                </div>

                <!-- Hiển thị khi không có menu active -->
                <div
                  class="flex-shrink-0 sidebar-detail"
                  v-else
                  key="no-active-menu"
                >
                  <div class="text-center text-muted py-4">
                    <i class="ri-information-line fs-1 mb-2"></i>
                    <p>Vui lòng chọn một menu</p>
                  </div>
                </div>
              </transition>
            </div>
          </template>

          <div class="position-absolute" style="inset: 0; z-index: 0">
            <div class="flex-1 h-100 overflow-relative">
              <SimpleBar style="overflow-x: hidden" class="h-100">
                <slot> <router-view /> </slot>
              </SimpleBar>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Slide fade animation */
.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.2s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from {
  transform: translateX(-20px);
  opacity: 0;
}
.slide-fade-leave-to {
  transform: translateX(20px);
  opacity: 0;
}

/* Hoặc dùng fade animation */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Scale animation */
.scale-enter-active {
  transition: all 0.3s ease;
}

.scale-leave-active {
  transition: all 0.2s ease;
}

.scale-enter-from {
  transform: scale(0.9);
  opacity: 0;
}

.scale-leave-to {
  transform: scale(0.9);
  opacity: 0;
}

/* Đảm bảo sidebar chi tiết có chiều cao cố định */
.sidebar-detail {
  min-height: 200px;
  display: flex;
  flex-direction: column;
}

.bg__active {
  background-color: rgb(214 214 214 / 60%);
}

.hover__bg__active:hover {
  background-color: rgb(214 214 214 / 60%);
}
</style>
