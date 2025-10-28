<script setup>
import Swal from "sweetalert2";
import { ref, nextTick, inject, watch, defineProps, computed } from "vue";
import API from "@/helpers/api/useAxios.js";
import CommentItem from "./CommentItem.vue";

const props = defineProps({
  articleId: {
    type: String,
    required: true,
  },
});

// ID bài viết
const articleId = computed(() => props.articleId ? props.articleId : inject("articleId"));

const commentInputRef = ref(null);
const commentContent = ref("");

// Dữ liệu bình luận
const comments = ref([]);
const isSubmitting = ref(false);
const replyTo = ref(null); // lưu thông tin bình luận đang được trả lời

function buildCommentTree(comments) {
  const map = Object.fromEntries(
    comments.map((c) => [c.id, { ...c, children: [] }])
  );
  const roots = [];

  comments.forEach((c) => {
    const pathParts = c.tree_path.split("/").filter(Boolean);
    if (pathParts.length > 1) {
      const parentId = pathParts[pathParts.length - 2];
      if (map[parentId]) {
        map[parentId].children.push(map[c.id]);
      }
    } else {
      roots.push(map[c.id]);
    }
  });

  return roots;
}
const fetchComments = async () => {
  try {
    const response = await API().get(`comments/post/${articleId.value}/`);
    comments.value = buildCommentTree(response.results || []);
  } catch (error) {
    console.error("Lỗi khi lấy bình luận:", error);
  }
};
fetchComments();
const editingComment = ref(null);
const handleEdit = (comment) => {
  editingComment.value = comment;
  commentContent.value = comment.content;
  nextTick(() => {
    commentInputRef.value?.focus();
    commentInputRef.value?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  });
};

const submitComment = async () => {
  if (!commentContent.value.trim()) return;

  isSubmitting.value = true;
  try {
    if (editingComment.value) {
      // Chỉnh sửa bình luận
      await API().patch(`comments/${editingComment.value.id}/`, {
        post_id: articleId.value,
        content: commentContent.value.trim(),
      });
    } else {
      // Tạo mới hoặc trả lời
      await API().post("comments", {
        post_id: articleId.value,
        content: commentContent.value.trim(),
        parent_id: replyTo.value?.id || null,
      });
    }

    commentContent.value = "";
    replyTo.value = null;
    editingComment.value = null;
    await fetchComments();
  } catch (error) {
    console.error("Lỗi khi gửi/chỉnh sửa bình luận:", error);
  } finally {
    isSubmitting.value = false;
  }
};

const deleteComment = (comment) => {
  Swal.fire({
    title: "Bạn có chắc chắn?",
    text: "Thao tác này sẽ xóa bình luận này!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Xóa",
    cancelButtonText: "Huỷ",
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
  }).then((result) => {
    if (result.isConfirmed) {
      API()
        .remove(`comments/${comment}/`)
        .then(() => {
          fetchComments();
        });
    }
  });
};

const handleReply = (comment) => {
  replyTo.value = comment;
  commentContent.value = `@${comment.user?.name || "Ẩn danh"} `; // gợi ý tên người được trả lời
  nextTick(() => {
    commentInputRef.value?.focus();
    commentInputRef.value?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  });
};

const resetCommentForm = () => {
  commentContent.value = "";
  replyTo.value = null;
  editingComment.value = null;
};

watch(
  () => articleId.value,
  (newId) => {
    if (newId) {
      fetchComments();
    }
  },
  { immediate: true }
);
</script>
<template>
  <div class="card-header">
    <div class="align-items-center d-flex">
      <h4 class="card-title mb-0 flex-grow-1">BÌNH LUẬN</h4>
      <div class="flex-shrink-0"></div>
    </div>
    <form class="mt-3" @submit.prevent="submitComment">
      <div class="row g-3">
        <div class="col-12">
          <textarea
            ref="commentInputRef"
            v-model="commentContent"
            class="form-control bg-light border-light"
            rows="5"
            placeholder="Nhập ý kiến của bạn..."
          ></textarea>
        </div>
        <div class="col-12 text-end d-flex justify-content-between">
          <button
            type="button"
            class="btn btn-danger"
            @click="resetCommentForm"
            v-show="commentContent.trim()"
            :disabled="isSubmitting"
          >
            Huỷ
          </button>
          <div></div>
          <button
            type="submit"
            class="btn btn-success"
            :disabled="!commentContent.trim() || isSubmitting"
          >
            Gửi
          </button>
        </div>
      </div>
    </form>
  </div>
  <!-- end card header -->

  <div class="card-body">
    <div class="align-items-center d-flex">
      <h4 class="card-title mb-0 flex-grow-1">
        Tất cả ({{ comments?.length }})
      </h4>

      <div class="flex-shrink-0"></div>
    </div>
  </div>
  <div class="card-footer">
    <div v-if="comments.length > 0">
      <CommentItem
        v-for="comment in comments"
        :key="comment.id"
        :comment="comment"
        @reply="handleReply"
        @delete="deleteComment"
        @edit="handleEdit"
      />

      <div class="mt-3">
        <button class="btn btn-soft-primary w-100">Xem thêm bình luận</button>
      </div>
    </div>
    <div v-else class="text-center text-muted py-4">
      Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
    </div>
  </div>
</template>
