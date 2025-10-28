const ARRROUTER = [
  {
    path: "/",
    name: "SystemConfigTina",
    meta: {
      title: "Cấu hình trang chủ",
      icon: "bx bx-bell",
      name: "Cấu hình trang chủ",
      showMenu: true,
      showNavSubMenu: true,
      requiresAuth: true,
      cpuiaPermission: true,
    },
    component: () => import("./pages/ManageSlideShow.vue"),
  },
];

export default function (path) {
  return ARRROUTER.map((item) => {
    if (path) item.path = "/" + path + item.path;
    return item;
  });
}
