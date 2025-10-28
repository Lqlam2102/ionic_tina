
export default (url_root) => {
  const defName = "systemManage"
  const ROUTER_DATA_MANAGE = [
    {
      path: "/",
      name: "ManageSystemLogs",
      meta: {
        title: "Nhật ký hệ thống",
        icon: "ri-book-read-fill",
        name: "Nhật ký hệ thống",
        showMenu: true,
        showNavSubMenu: true,
        showListMenu: false,
        belongTo: defName,
        requiresAuth: true,
        cpuiaPermission: true,
      },
      component: () =>
        import(
          "./pages/ManageSystemLogs.vue"
        ),
    }
  ];

  ROUTER_DATA_MANAGE.map((router) => {
    router.path = url_root ? "/" + url_root + router.path : router.path;
  });
  return ROUTER_DATA_MANAGE;
};
