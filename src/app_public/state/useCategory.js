// useCategory.js
import { ref } from "vue";
import API from "@/helpers/api/useAxios.js";

const categories = ref([]);
const sidebarItems = ref([]);
const isInitialized = ref(false); // ✅ biến kiểm tra đã khởi tạo chưa

function buildSidebarFromTreePath(data) {
    const tree = {};
    data.forEach((item) => {
        item.children = [];
        tree[item.id] = item;
    });

    data.forEach((item) => {
        const pathParts = item.tree_path.split("/").filter(Boolean);
        if (pathParts.length > 1) {
            const parentId = pathParts[pathParts.length - 2];
            if (tree[parentId]) {
                tree[parentId].children.push(item);
            }
        }
    });

    const sidebar = [
        {
            // title: "Trang chủ",
            icon: "ri-home-3-line mx-2",
            badge: null,
            link: "/",
        },
    ];

    data.forEach((item) => {
        const pathParts = item.tree_path.split("/").filter(Boolean);
        if (pathParts.length === 1) {
            sidebar.push({
                title: item.name,
                icon: "",
                badge: null,
                show: false,
                link: {
                    name: "CategoryPosts",
                    params: { categorySlug: item.slug },
                },
                children: item.children.map((child) => ({
                    title: child.name,
                    link: {
                        name: "CategoryPosts",
                        params: { categorySlug: child.slug },
                    },
                })),
            });
        }
    });

    return sidebar;
}

async function fetchCategories() {
    if (isInitialized.value) return; // ✅ nếu đã khởi tạo thì bỏ qua
    try {
        const res = await API().get("categories/category?all=true");
        categories.value = res.results || [];
        sidebarItems.value = buildSidebarFromTreePath(categories.value);
        isInitialized.value = true; // ✅ đánh dấu đã khởi tạo
    } catch (err) {
        console.error("Lỗi khi lấy danh mục:", err);
    }
}

function getCategoryBySlug(slug) {
    return categories.value.find((item) => item.slug === slug) || null;
}

export const useCategory = () => {
    return {
        categories,
        sidebarItems,
        fetchCategories,
        getCategoryBySlug,
        isInitialized,
    };
};
