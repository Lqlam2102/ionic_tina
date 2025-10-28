<template>
  <div class="dropdown topbar-head-dropdown">
    <button
      type="button"
      class="btn btn-icon btn-topbar btn-ghost-primary rounded-circle border"
      id="page-header-notifications-dropdown"
      data-bs-toggle="dropdown"
      data-bs-auto-close="outside"
      aria-expanded="true"
    >
      <i class="bx bx-bell fs-22"></i>
      <span
        class="position-absolute translate-middle fs-11 bg-primary shadow text-white fw-bold dot-new-notifications"
        v-if="notifications?.length > 0"
      >
        {{ notifications.length }}
      </span>
    </button>
    <div
      class="dropdown-menu dropdown-menu-lg dropdown-menu-end p-0"
      aria-labelledby="page-header-notifications-dropdown"
    >
      <div class="dropdown-head rounded-top bg-ccc">
        <div class="p-3">
          <b-row class="align-items-center">
            <b-col>
              <h6 class="m-0 text-uppercase fw-bold">Thông báo</h6>
            </b-col>
          </b-row>
        </div>
        <div class="">
          <BTabs
            nav-class="nav nav-tabs dropdown-tabs"
            content-class="tab-content"
            v-model="activeTab"
          >
            <BTab
              v-for="(tab, index) in tabs"
              :key="index"
              :title="tab.label"
              :active="tab.active"
            >
              <template #title>
                {{ tab.label }}
                <span
                  class="position-absolute topbar-badge fs-10 translate-middle badge rounded-pill bg-danger"
                  v-if="getUnReadNotifications(tab.belong_to).length"
                >
                  {{ getUnReadNotifications(tab.belong_to).length }}
                </span>
              </template>
            </BTab>
          </BTabs>
        </div>
      </div>

      <div class="position-relative">
        <div class="tab-content" id="notificationItemsTabContent">
          <div
            class="tab-pane py-2 ps-2 px-2"
            :class="{ active: activeTab === index }"
            v-for="(tab, index) in tabs"
            :key="index"
          >
            <SimpleBar data-simplebar style="max-height: 300px" class="pe-2">
              <!-- Hiển thị thông báo nếu có -->
              <template
                v-if="getNumberOfNotifications(tab.belong_to).length > 0"
              >
                <div
                  class="text-reset notification-item d-block dropdown-item position-relative"
                  v-for="(notify, notifyIndex) in getNotificationsByTab(
                    tab.belong_to
                  )"
                  :key="notifyIndex"
                >
                  <div class="d-flex">
                    <div class="avatar-xs me-3">
                      <span
                        :class="{
                          'avatar-title rounded-circle fs-16': true,
                          'text-info bg-soft-info': notify.type.id == 'INFO',
                          'text-warning bg-soft-warning':
                            notify.type.id == 'WARNING',
                        }"
                      >
                        <i
                          :class="{
                            bx: true,
                            'bx-info-circle': notify.type.id == 'INFO',
                            'bx-error': notify.type.id == 'WARNING',
                          }"
                        ></i>
                      </span>
                    </div>
                    <div class="flex-1">
                      <b-link href="#!" class="stretched-link">
                        <h6
                          class="mt-0 mb-2 fs-13 lh-base"
                          v-html="notify.title"
                        ></h6>
                      </b-link>
                      <p class="mb-0 fs-11 fw-medium text-uppercase text-muted">
                        <span
                          ><i class="mdi mdi-clock-outline"></i>
                          {{ timeAgo(notify.created_at) }}</span
                        >
                      </p>
                    </div>
                    <div class="px-2 fs-15">
                      <input class="form-check-input" type="checkbox" />
                    </div>
                  </div>
                </div>
              </template>

              <!-- Hiển thị khi không có thông báo -->
              <div
                v-else
                class="p-4 d-flex justify-content-center align-items-center"
              >
                <div class="empty-notification-elem">
                  <div class="w-25 pt-3 mx-auto">
                    <img
                      src="@/assets/images/bell.svg"
                      class="img-fluid"
                      height="48"
                      width="48"
                      alt="user-pic"
                    />
                  </div>
                  <div class="text-center mt-2">
                    <h6 class="fs-13 lh-base opacity-75">
                      Không có thông báo mới
                      <span
                        v-show="
                          tab.id != 'systems-tab' && tab.id != 'personals-tab'
                        "
                        >nào</span
                      >
                      !
                    </h6>
                  </div>
                </div>
              </div>

              <!-- Nút xem tất cả (chỉ hiển thị khi có thông báo) -->
              <div
                class="my-3 text-center"
                v-if="getNumberOfNotifications(tab.belong_to).length > 0"
              >
                <b-button type="button" variant="soft-primary">
                  Xem tất cả
                  <i class="ri-arrow-right-line align-middle"></i>
                </b-button>
              </div>
            </SimpleBar>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { getAccessToken } from "@/helpers/api/token";
import SimpleBar from "simplebar-vue";
import { WS } from "@/helpers/utils/config_system";
import { applications } from "@/helpers/user/applications.js";

// Reactive data
const tabs = ref([
  {
    id: "systems-tab",
    label: "Hệ thống",
    active: true,
    belong_to: "system",
  },
  {
    id: "departments-tab",
    label: "Công việc",
    active: false,
    belong_to: "department",
  },
  {
    id: "personals-tab",
    label: "Cá nhân",
    active: false,
    belong_to: "personal",
  },
]);

const notifications = ref([]);
const socket = ref(null);
const socketOpen = ref(false);
const timer = ref(null);
const activeTab = ref(0);
// const statusFilter = ref("all");
// const typeFilter = ref("all");

// Computed properties
const filteredNotifications = computed(() => {
  return [...notifications.value].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );
});

const getNotificationsByTab = (belong_to) => {
  return filteredNotifications.value.filter(
    (notify) => notify.belong_to === belong_to
  );
};

// // Methods
// const setStatusFilter = (status) => {
//   statusFilter.value = status;
// };

// const setTypeFilter = (type) => {
//   typeFilter.value = type;
// };

const connectWebSocket = () => {
  socket.value = new WebSocket(
    `${WS}/ws/notify/?token=${getAccessToken().replace("Bearer ", "")}`
  );

  socket.value.onopen = () => {
    socketOpen.value = true;
  };

  socket.value.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.del) {
      const index = notifications.value.findIndex((notify) => {
        return notify.id == data.id;
      });

      if (index !== -1) {
        notifications.value.splice(index, 1);
      }
    } else {
      const index = notifications.value.findIndex((notify) => {
        return notify.id == data.id;
      });
      if (index == -1) notifications.value.unshift(data);
    }
  };

  socket.value.onerror = (event) => {
    console.error("WebSocket error: ", event);
  };
};

const timeAgo = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  const intervals = [
    { label: "năm", seconds: 31536000 },
    { label: "tháng", seconds: 2592000 },
    { label: "ngày", seconds: 86400 },
    { label: "giờ", seconds: 3600 },
    { label: "phút", seconds: 60 },
    { label: "giây", seconds: 1 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1) {
      return `${count} ${interval.label} trước`;
    }
  }
  return "Vừa xong";
};

const getNumberOfNotifications = (belong_to) => {
  return notifications.value.filter((notify) => {
    return notify.belong_to == belong_to;
  });
};

const getUnReadNotifications = (belong_to) => {
  if (belong_to) {
    return notifications.value.filter((notify) => {
      return notify.belong_to == belong_to && notify.is_read == false;
    });
  } else {
    return notifications.value.filter((notify) => {
      return notify.is_read == false;
    });
  }
};

const startTimer = () => {
  timer.value = setInterval(() => {
    // Force re-render to update time ago
  }, 60000);
};

// Lifecycle
onMounted(() => {
  if (!socketOpen.value) {
    connectWebSocket();
  }
  startTimer();
  console.log(applications);
});

onBeforeUnmount(() => {
  if (socket.value) {
    socket.value.close();
  }
  if (timer.value) {
    clearInterval(timer.value);
  }
});
</script>

<style scoped>
.dot-new-notifications {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  top: 0px;
  right: -7px;
}
.topbar-badge {
  z-index: 10;
  right: -15px !important;
  top: 3px !important;
}

.bg-ccc {
  background-color: #e9e9e9;
}

@media (min-width: 600px) {
  .dropdown-menu-lg {
    width: 380px;
  }
}

</style>
