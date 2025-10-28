const ARRROUTER = [
  {
    path: "/",
    name: "Comments",
    meta: {
      title: "Quản lý bình luận",
      icon: "bx bx-category-alt",
      name: "Quản lý bình luận",
      showMenu: true,
      subName: "Chờ phê duyệt",
      showNavSubMenu: false,
      showListMenu: true,
      requiresAuth: true,
      cpuiaPermission: true,
    },
    component: () => import("./pages/ManageComments.vue"),
  },
];

export default function (path) {
  return ARRROUTER.map((item) => {
    if (path) item.path = "/" + path + item.path;
    return item;
  });
}
