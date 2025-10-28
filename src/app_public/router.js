const ARRROUTER = [
  {
    path: "/",
    name: "HomePortalTina",
    meta: { title: "Trang chủ" },
    component: () => import("./pages/HomePortal.vue"),
  },
  {
    path: "/tin-tuc/:slug",
    name: "HomePortalTinaDetail",
    meta: { title: "Chi tiết tin" },
    component: () => import("./pages/HomePortalDetail.vue"),
  },
  {
    path: "/chuyen-muc/:categorySlug",
    name: "CategoryPosts",
    meta: { title: "Bài viết theo chuyên mục" },
    component: () => import("./pages/CategoryPosts.vue"),
  },
  {
    path: "/chu-de/:topicSlug",
    name: "TopicPosts",
    meta: { title: "Bài viết theo chủ đề" },
    component: () => import("./pages/TopicPosts.vue"),
  },
  {
    path: "/tag/:tagSlug",
    name: "TagPosts",
    meta: { title: "Bài viết theo thẻ" },
    component: () => import("./pages/TagPosts.vue"),
  },
];

export default function (path) {
  return ARRROUTER.map((item) => {
    if (path) item.path = "/" + path + item.path;
    return item;
  });
}
