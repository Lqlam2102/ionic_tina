export const portalRouter = "";
const manageRouter = 'manage'
const systemRouter = 'system'
export const dataMangeRouter = manageRouter;
export const systemMangeRouter = manageRouter + "/settings";
import APP_AUTH_ROUTER from "@/app_auth/router.js";
import APP_MYAPP_ROUTER from "@/app_myapp/router.js";
import APP_MANAGE_USER_ROUTER from "@/app_user/router.js";
import APP_MANAGE_SYSTEM_ROUTER from "@/app_system_manage/router.js";
import APP_ORGANIZATION_ROUTER from "../app_organizations/router.js";
import APP_NOTIFICATION from "../app_notification/router.js";
import app_public from "../app_public/router.js";
import APP_BACKUP_ROUTER from "../app_backup/router.js";
import APP_SYSTEM_LOGS_ROUTER from "../app_system_logs/router.js";
import APP_REPORT_ROUTER from "@/app_dashboard_reports/router.js";
import APP_MANAGE_REPORT_ROUTER from "@/app_manage_report/router.js";
import app_manager_workflow from "@/app_manager_workflow/router.js";
import app_manage_categories from "@/app_manage_categories/router.js";
import app_manage_posts from "@/app_manage_posts/router.js";
import app_system_config_tina from "@/app_system_config_tina/router.js";
import APP_DEMO_ROUTER from '@/demo/router.js'
import APP_COMMENTS_ROUTER from "@/app_comments/router.js";

export default [
  ...APP_AUTH_ROUTER(""),
  // {
  //   path: '/',
  //   redirect: '/system',
  // },
  ...app_public(),
  ...APP_MYAPP_ROUTER(systemRouter),
  ...APP_MANAGE_USER_ROUTER(manageRouter + "/user"),
  ...APP_MANAGE_SYSTEM_ROUTER(systemRouter + "/settings"),
  ...APP_ORGANIZATION_ROUTER(manageRouter + "/organizations"),
  ...APP_NOTIFICATION(manageRouter + "/notification"),
  ...APP_BACKUP_ROUTER(manageRouter + "/backup"),
  ...APP_SYSTEM_LOGS_ROUTER(systemRouter + "/logs"),
  ...APP_REPORT_ROUTER("report"),
  ...APP_MANAGE_REPORT_ROUTER(manageRouter + "/report"),
  ...app_manager_workflow(),
  ...app_manage_categories(manageRouter + "/categories"),
  ...app_manage_posts(manageRouter + "/posts"),
  ...app_system_config_tina(manageRouter + "/settings"),
  ...APP_DEMO_ROUTER("demo"),
  ...APP_COMMENTS_ROUTER(manageRouter + "/comments"),
];
