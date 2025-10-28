// constants.js (có thể tách ra file riêng)
// export const ROUTE_NAMES = {
//   CATEGORIES_LAYOUT: "CategoriesTina",
//   TOPIC: "CategoriesTopicTina", 
//   TAGS: "CategoriesTagsTina",
//   APPROVAL: "ApprovalManager"
// };

// export const META_DEFAULTS = {
//   requiresAuth: true,
//   cpuiaPermission: true,
//   showNavSubMenu: true
// };

// router.js
const ARRROUTER = [
  {
    path: "/",
    name: "CategoriesTinaLayout",
    meta: {
      title: "Quản lý danh mục",
      icon: "ri-folder-5-line",
      name: "Chuyên mục",
      showMenu: true,
      showNavSubMenu: false,
      requiresAuth: true,
      cpuiaPermission: true,
    },
    component: () => import("@/base/layouts/LayoutDtwin2025.vue"),
    children: [
      {

        path: "",
        name: "CategoriesTina",
        meta: {
          title: "Quản lý danh mục",
          icon: "ri-folder-5-line",
          name: "Chuyên mục",
          showMenu: false,
          showNavSubMenu: true,
          requiresAuth: true,
          cpuiaPermission: true,
        },
        component: () => import("./pages/ManageCategories.vue"),
      },
      {
        path: "topic",
        name: "CategoriesTopicTina",
        meta: {
          title: "Chủ đề",
          icon: "ri-folder-5-line",
          name: "Chủ đề",
          showMenu: false,
          showNavSubMenu: true,
          requiresAuth: true,
          cpuiaPermission: true,
        },
        component: () => import("./pages/ManageCategoriesTopic.vue"),
      },
      {
        path: "tags",
        name: "CategoriesTagsTina",
        meta: {
          title: "Thẻ",
          icon: "ri-folder-5-line",
          name: "Thẻ",
          showMenu: false,
          showNavSubMenu: true,
          requiresAuth: true,
          cpuiaPermission: true,
        },
        component: () => import("./pages/ManageCategoriesTags.vue"),
      },
    ],
  },
  // {
  //   path: "/approval",
  //   name: "ApprovalManager",
  //   meta: {
  //     title: "Quản lý phê duyệt",
  //     icon: "bx bx-check-circle",
  //     name: "Quản lý phê duyệt",
  //     showMenu: false,
  //     showNavSubMenu: true,
  //     requiresAuth: true,
  //     cpuiaPermission: true,
  //   },
  //   component: () => import("./pages/ApprovalManager.vue"),
  // }
];

// Phiên bản hàm export cải tiến
export default function (modulePath) {
  if (!modulePath || typeof modulePath !== 'string') {
    console.warn('Module path is required and must be a string, using default path');
    modulePath = 'categories';
  }

  const cleanPath = modulePath.replace(/^\/+|\/+$/g, '');

  return ARRROUTER.map(route => ({
    ...route,
    path: `/${cleanPath}${route.path}`
  }));
}