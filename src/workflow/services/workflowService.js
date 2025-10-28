// services/workflowService.js
import { useFetch } from "@/helpers/api/api";
import API from "@/helpers/api/useAxios";
import { BASE_URL } from "@/helpers/api/axiosHttp";
import Swal from "sweetalert2";
import { errorToast } from "@/helpers/api/toastStyle";

export const getWorkflowInfo = async (appPath) => {
  const url = `${BASE_URL}/api/workflow/app-extend/get-workflow/?app=${appPath}`;
  return await useFetch(url);
};

export const getMyTask = async (appPath, rejected = false) => {
  const url = `${BASE_URL}/api/workflow/w/my-tasks-by-path/?app=${appPath}&rejected=${rejected}`;
  return await useFetch(url);
};

export const getDetailInstance = async (instanceId) => {
  const url = `${BASE_URL}/api/workflow/instances/${instanceId}/`;
  return await useFetch(url);
};

export const ApproveAction = async (instanceId, stepType, data, note) => {
  const url = `/workflow/instances/${instanceId}/approve/`;
  const preload = {
    data: data,
    note: note,
  }
  const isConfirm = await Swal.fire({
    title: `Bạn có chắc chắn ${stepType === "approval" ? "phê duyệt" : "chuyển tiếp"} bài viết này?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Đồng ý",
    cancelButtonText: "Không",
  });
  if (!isConfirm.isConfirmed) return;
  const response = await API().post(
    url,
    preload,
    `${stepType === "approval" ? "Phê duyệt" : "Chuyển tiếp"} thành công`,
    `${stepType === "approval" ? "Phê duyệt" : "Chuyển tiếp"} thất bại`
  );
  return response;
};

export const FeedbackAction = async (instanceId, stepType, data, note) => {
  if (!note) {
    errorToast("Vui lòng nhập nội dung phản hồi!", "top-right");
    return false;
  }
  const url = `/workflow/instances/${instanceId}/feedback/`;
  const formData = new FormData();
  // formData.append("data", JSON.stringify(data));
  formData.append("note", note);
  const isConfirm = await Swal.fire({
    title: "Bạn có chắc chắn phản hồi bài viết này?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Đồng ý",
    cancelButtonText: "Không",
  });
  if (!isConfirm.isConfirmed) return false;
  const response = await API().post(
    url,
    formData,
    "Gửi phản hồi thành công",
    "Gửi phản hồi thất bại"
  );
  return response;
};

export const RejectAction = async (instanceId, stepType, data, note) => {
  if (!note) {
    errorToast("Vui lòng nhập lý do từ chối!", "top-right");
    return false;
  }
  const url = `/workflow/instances/${instanceId}/reject/`;
  const formData = new FormData();
  // formData.append("data", JSON.stringify(data));
  formData.append("note", note);
  const isConfirm = await Swal.fire({
    title: "Bạn có chắc chắn từ chối bài viết này?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Đồng ý",
    cancelButtonText: "Không",
  });
  if (!isConfirm.isConfirmed) return;
  const response = await API().post(
    url,
    formData,
    "Từ chối thành công",
    "Từ chối thất bại"
  );
  return response;
};
