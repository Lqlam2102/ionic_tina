import { reactive } from "vue";
import { base64Encode } from "@/base/common/common.js";
import API from "@/helpers/api/useAxios.js";

export const newsStore = reactive({
    hot: [],
    featured: [],
    latest: [],
    video: [],
    audio: [],
    recent: [],
    category: [],

    loadingHot: false,
    loadingFeatured: false,
    loadingLatest: false,
    loadingVideo: false,
    loadingAudio: false,
    loadingRecent: false,
    loadingCategory: false,

    async fetchHot() {
        this.loadingHot = true;
        try {
            const res = await API().get(`posts/?filter=${base64Encode('[["is_hot", "exact", true]]')}`);
            this.hot = res.results || [];
        } catch (err) {
            console.error("Lỗi khi lấy tin nóng:", err);
        } finally {
            this.loadingHot = false;
        }
    },

    async fetchFeatured() {
        this.loadingFeatured = true;
        try {
            const res = await API().get("posts/?featured=1&comment_count=1&per_page=27");
            this.featured = res.results || [];
        } catch (err) {
            console.error("Lỗi khi lấy tin nổi bật:", err);
        } finally {
            this.loadingFeatured = false;
        }
    },

    async fetchLatest() {
        this.loadingLatest = true;
        try {
            const res = await API().get("posts?per_page=27");
            this.latest = res.results || [];
        } catch (err) {
            console.error("Lỗi khi lấy tin mới nhất:", err);
        } finally {
            this.loadingLatest = false;
        }
    },

    async fetchVideo() {
        this.loadingVideo = true;
        try {
            const res = await API().get(`posts/?filter=${base64Encode('[["type", "exact", 1]]')}`);
            this.video = res.results || [];
        } catch (err) {
            console.error("Lỗi khi lấy video:", err);
        } finally {
            this.loadingVideo = false;
        }
    },

    async fetchAudio() {
        this.loadingAudio = true;
        try {
            const res = await API().get(`posts/?filter=${base64Encode('[["type", "exact", 0]]')}`);
            this.audio = res.results || [];
        } catch (err) {
            console.error("Lỗi khi lấy audio:", err);
        } finally {
            this.loadingAudio = false;
        }
    },

    async fetchRecentViewed() {
        this.loadingRecent = true;
        try {
            const res = await API().get("posts/");
            this.recent = res.results || [];
        } catch (err) {
            console.error("Lỗi khi lấy tin đã xem:", err);
        } finally {
            this.loadingRecent = false;
        }
    },

    async fetchCategoryViewed(slug = "") {
        this.loadingCategory = true;
        try {
            let url = "posts/";
            if (slug) {
                const filterParam = base64Encode(`[["category__slug", "icontains", "${slug}"]]`);
                url += `?filter=${filterParam}`;
            }
            const res = await API().get(url);
            this.category = res.results || [];
        } catch (err) {
            console.error("Lỗi khi lấy tin đã xem:", err);
        } finally {
            this.loadingCategory = false;
        }
    },

    async initAll() {
        await Promise.all([
            this.fetchHot(),
            this.fetchFeatured(),
            this.fetchLatest(),
            this.fetchVideo(),
            this.fetchAudio(),
            this.fetchRecentViewed(),
            this.fetchCategoryViewed()
        ]);
    }
});
