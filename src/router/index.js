import { createRouter, createWebHistory, createWebHashHistory } from "@ionic/vue-router";
import { Capacitor } from "@capacitor/core";
/* eslint-disable */
import routes from "./routes";
import { RouterCheck } from "./middleware/authencation";

const isNative = Capacitor.isNativePlatform();


const router = createRouter({
  history: isNative ? createWebHashHistory() : createWebHistory('/'),
  routes,
  // Use the HTML5 history API (i.e. normal-looking routes)
  // instead of routes with hashes (e.g. example.com/#/about).
  // This may require some server configuration in production:
  // https://router.vuejs.org/en/essentials/history-mode.html#example-server-configurations
  mode: "history",
  // Simulate native-like scroll behavior when navigating to a new
  // route and using back/forward buttons.
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return { top: 0, left: 0 };
    }
  },
});

router.beforeEach(async (to, from, next) => {
  if (to.meta.title) {
    document.title = to.meta.title;
  }
  await RouterCheck(to, from, next);
});

export default router;
