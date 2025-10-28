export default (url_root) => {
  const defName = "systemManage"
  const ROUTER_DATA_MANAGE = [
    {
      path: "/storage",
      name: "DemoStorage",
      meta: {
        title: "Thông tin tổ chức",
        icon: "ri-settings-3-line",
        name: "Thông tin tổ chức",
        showMenu: true,
        showNavSubMenu: true,
        belongTo: defName,
        requiresAuth: true,
        cpuiaPermission: true,
      },
      component: () =>
        import(
          "./demoStorage.vue"
        ),
    },
    {
      path: "/layout",
      name: "DemoSLayout",
      meta: {
        title: "Thông tin tổ chức",
        icon: "ri-settings-3-line",
        name: "Thông tin tổ chức",
        showMenu: true,
        showNavSubMenu: true,
        belongTo: defName,
        requiresAuth: true,
        cpuiaPermission: true,
      },
      component: () =>
        import(
          "./DemoLayoutManage.vue"
        ),
    },
    { path: '/', component: () => import('./app_search/components/NewsList.vue') },
    { path: '/editor', component: () => import('./app_search/components/EditorLayout.vue') },
    { path: '/editor/:id', component: () => import('./app_search/components/EditorLayout.vue') }

  ];

  ROUTER_DATA_MANAGE.map((router) => {
    router.path = url_root ? "/" + url_root + router.path : router.path;
  });
  return ROUTER_DATA_MANAGE;
};
