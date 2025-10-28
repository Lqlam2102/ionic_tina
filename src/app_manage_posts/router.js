const ARRROUTER = [
  {
    path: "/",
    name: "PostsTinaLayout",
    redirect: { name: "PostsTina" },
    meta: {
      title: "Tin tức",
      name: "Quản lý tin tức",
      showMenu: true,
      showNavSubMenu: false,
      requiresAuth: true,
      cpuiaPermission: true,
    },
    component: () => import("@/base/layouts/LayoutDtwin2025.vue"),
    children: [
      {
        path: "add",
        name: "PostsTinaAdd",
        meta: {
          title: "Thêm tin tức",
          name: "Soạn tin",
          icon: 'mdi mdi-file-document-edit-outline',
          showMenu: false,
          showNavSubMenu: true,
          requiresAuth: true,
          cpuiaPermission: true,
        },
        component: () => import("./pages/CreatePost.vue"),
      },
      {
        path: "approval",
        name: "ApprovalPost",
        meta: {
          title: "Phê duyệt tin tức",
          name: "Phê duyệt",
          icon: 'mdi mdi-file-check-outline',
          showMenu: false,
          showNavSubMenu: true,
          requiresAuth: true,
          cpuiaPermission: true,
        },
        component: () => import("./pages/ApprovalPost.vue"),
      },
      {
        path: "list",
        name: "PostsTina",
        meta: {
          title: "Tin tức",
          name: "Tin tức",
          icon: "mdi mdi-newspaper-variant-multiple-outline",
          subName: "Danh sách",
          showMenu: false,
          showNavSubMenu: true,
          requiresAuth: true,
          cpuiaPermission: true,
        },
        component: () => import("./pages/ManagePost.vue"),
      },
      {
        path: "archive",
        name: "PostsTinaArchive",
        meta: {
          title: "Lưu trữ",
          name: "Lưu trữ",
          showMenu: false,
          icon: 'mdi mdi-file-table-outline',
          showNavSubMenu: true,
          requiresAuth: true,
          cpuiaPermission: true,
        },
        component: () => import("./pages/ManagePostArchive.vue"),
      },
      {
        path: "edit/:slug",
        name: "EditTinaAdd",
        meta: {
          title: "Chỉnh sửa tin tức",
          name: "Chỉnh sửa tin tức",
          showMenu: false,
          showNavSubMenu: false,
          requiresAuth: true,
          cpuiaPermission: true,
        },
        component: () => import("./pages/EditPost.vue"),
      },
    ]
  }
]

export default function (path) {
  return ARRROUTER.map((item) => {
    const newItem = { ...item };
    newItem.path = `/${path}${item.path}`;
    return newItem
  });
}
