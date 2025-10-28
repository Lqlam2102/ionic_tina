<template>
  <div class="d-flex mb-4">
    <div class="flex-shrink-0">
      <Image
        :src="comment.created_by?.photo"
        fallback="user"
        alt=""
        class="avatar-xs rounded-circle"
      />
    </div>
    <div class="flex-grow-1 ms-3">
      <div class="card bg-body mb-2" style="width: 300px">
        <div class="card-body p-2 position-relative">
          <h5 class="fs-13">
            {{ comment.created_by?.str || "Ẩn danh" }}
            <small class="text-muted ms-2">
              {{ formatDate(comment.created_date) ?? "-" }}
            </small>
          </h5>
          <p class="text-muted m-0 ps-2">{{ comment.content }}</p>
          <!-- Hiển thị cảm xúc -->
          <div
            class="d-flex gap-2 justify-content-end mt-1 position-absolute ps-2"
            style="transform: translateY(-15%); right: 0"
          >
            <template v-if="reactionSummaryByComment[comment.id]">
              <span
                v-if="reactionSummaryByComment[comment.id].like"
                class="badge text-muted"
              >
                <i class="ri-thumb-up-fill text-success"></i>
                {{ reactionSummaryByComment[comment.id].like }}
              </span>
              <span
                v-if="reactionSummaryByComment[comment.id].dislike"
                class="badge text-muted"
              >
                <i class="ri-thumb-down-fill text-danger"></i>
                {{ reactionSummaryByComment[comment.id].dislike }}
              </span>
            </template>
          </div>
        </div>
      </div>
      <div class="d-flex gap-2 ps-2">
        <div class="dropdown emotion-toolbar position-relative">
          <!-- Nút mở dropdown -->
          <a
            href="javascript:void(0);"
            class="badge bg-light"
            :class="isReaction().class"
            @mouseenter="show = true"
            @mouseleave="show = false"
            @click="selectEmotion(emotions[0])"
          >
            Thích
          </a>

          <!-- Dropdown cảm xúc -->
          <div
            class="dropdown-menu gap-2 p-1 bg-white rounded-pill"
            :class="{ show: show }"
            @mouseenter="show = true"
            @mouseleave="show = false"
          >
            <div
              v-for="emotion in emotions"
              :key="emotion.value"
              @click="selectEmotion(emotion)"
            >
              <i
                class="emotion-toolbar__icon-img fs-18"
                :class="[
                  isReaction()?.type === emotion.value
                    ? emotion.activeIcon + ' ' + emotion.class
                    : emotion.icon,
                ]"
              ></i>
            </div>
          </div>
        </div>
        <a
          href="javascript:void(0);"
          class="badge text-muted bg-light"
          @click="$emit('reply', comment)"
        >
          <i class="mdi mdi-reply"></i> Trả lời
        </a>
        <template v-if="isMyComment">
          <a
            href="javascript:void(0);"
            class="badge text-muted bg-light"
            @click="$emit('edit', props.comment)"
            >Chỉnh sửa</a
          >
          <a
            href="javascript:void(0);"
            class="badge text-muted bg-light"
            @click="$emit('delete', props.comment.id)"
          >
            Xoá
          </a>
        </template>
      </div>

      <!-- Render các bình luận con -->
      <div v-if="comment.children?.length" class="mt-4 ps-2">
        <CommentItem
          v-for="child in comment.children"
          :key="child.id"
          :comment="child"
          @reply="$emit('reply', $event)"
          @delete="$emit('delete', $event)"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, defineProps, ref, inject } from "vue";
import API from "@/helpers/api/useAxios.js";
import CommentItem from "./CommentItem.vue"; // đệ quy
import Image from "@/base/components/image/Image.vue";

const CURRENTUSER = inject("user");
const props = defineProps({ comment: Object });
// Dữ liệu cảm xúc (emotion)
const emotions = [
  {
    name: "Like",
    value: "like",
    icon: "ri-thumb-up-line",
    activeIcon: "ri-thumb-up-fill",
    class: "text-success",
  },
  {
    name: "Dislike",
    value: "dislike",
    icon: "ri-thumb-down-line",
    activeIcon: "ri-thumb-down-fill",
    class: "text-danger",
  },
];
const postReactions = ref([]);
const reactionSummaryByComment = computed(() => {
  const summary = {};

  postReactions?.value?.forEach((reaction) => {
    if (reaction.is_deleted) return;

    const commentId = reaction.comment_id;
    const type = reaction.reaction_type;

    if (!summary[commentId]) {
      summary[commentId] = {};
    }

    if (!summary[commentId][type]) {
      summary[commentId][type] = 1;
    } else {
      summary[commentId][type]++;
    }
  });

  return summary;
});
const show = ref(false);
const comment = computed(() => props.comment || {});

const isMyComment = computed(() => {
  const userId = CURRENTUSER.value?.id;
  return props.comment?.created_by?.id === userId;
});
const isReaction = () => {
  const userId = CURRENTUSER.value?.id;
  if (!userId || !postReactions.value?.length) {
    return {
      checked: false,
      type: null,
      class: " text-muted",
    };
  }
  const reaction = postReactions.value.find(
    (item) => item.updated_by === userId && !item.is_deleted
  );
  if (reaction) {
    return {
      checked: true,
      type: reaction.reaction_type,
      class: "text-secondary",
    };
  } else {
    return {
      checked: false,
      type: null,
      class: "text-muted",
    };
  }
};
const fetchPostReactions = async () => {
  try {
    const response = await API().get(
      `comment-reactions/comment/${props.comment.id}/`
    );
    postReactions.value = response.results;
  } catch (error) {
    console.error("Lỗi khi lấy cảm xúc bài viết:", error);
  }
};
fetchPostReactions();

const selectEmotion = async (emotion) => {
  show.value = false;
  try {
    await API().remove(`comment-reactions/comment/${props.comment.id}/`);
    await API().post(`comment-reactions/comment/${props.comment.id}/`, {
      reaction_type: emotion.value, // hoặc emotion.id tùy backend
    });
    await fetchPostReactions(); // cập nhật lại danh sách cảm xúc
  } catch (error) {
    console.error("Lỗi khi gửi cảm xúc:", error);
  }
};

function formatDate(dateStr) {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
</script>

<style scoped>
.dropdown-menu.show {
  display: flex;
  opacity: 1;
}
.action-bar {
  position: sticky;
  top: 58px;
  padding: 2px 35px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
  margin-right: 14px;
  z-index: 100;
  align-self: flex-start;
  height: -moz-fit-content;
  height: fit-content;
}

.emotion-toolbar__icon-img {
  width: 32px;
  height: 32px;
}

.emotion-toolbar__icon-img:hover {
  transition: scale 0.3s;
  transform: scale(1.1);
}
</style>
