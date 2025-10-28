<script>
import { errorToast } from "@/helpers/api/toastStyle";
import { usePost } from "@/helpers/api/api.js";
import VerifyEmailComponent from "../VerifyEmailComponent.vue";
import Token from "../../helpers/user/user.js";
import { ConfigSystem } from "@/base/store/api/server_api";
import { SERVER_URL } from "@/helpers/utils/config_system.js";
import { GoogleLogin } from "vue3-google-login";
import axios from "axios";
import Image from "@/base/components/image/Image.vue";
import BackgrounImage from "@/assets/auth/digital-world-map-pixe.png";
import Logo80Years from "@/assets/auth/Logo_80_year.png";
import { 
  IonPage, IonContent
} from "@ionic/vue";

export default {
  components: {
    "verify-email": VerifyEmailComponent,
    GoogleLogin,
    Image,
    IonPage,
    IonContent
  },
  data() {
    return {
      ConfigSystem: ConfigSystem,
      form: {
        account: "",
        password: "",
      },
      attemptSubmit: false,
      UserID: "",
      isVerify: false,
      stateVerify: false,
      checkNextPage: "/",
      passToogle: false,
      isSubmit: false,
      BackgrounImage,
      Logo80Years,
      // clientId: "28313156361-u55bfbp6cr876830sr3q693vo6b35o87.apps.googleusercontent.com", // Thay bằng Client ID của bạn
    };
  },
  computed: {
    missingUname: function () {
      return this.form.account === "";
    },
    missingPass: function () {
      return this.form.password === "";
    },
  },
  methods: {
    async callback(response) {
      const vm = this;
      let pramsAll = undefined;
      if (this.$route.query.redirect) {
        vm.checkNextPage = this.$route.query.redirect;

        if (this.$route.query) {
          pramsAll = this.$route.query;
        }
      }
      console.log("Google Login Callback:", response);
      //  Gửi token Google đến máy chủ Django để xác minh
      try {
        // Gửi token lên backend Django để xác thực
        const res = await axios.post(`${SERVER_URL}/oauth/google/`, {
          token: response.credential,
        });

        // Set user token vào localStorage
        if (res.data?.access_token) {
          Token()
            .setUser(res.data.access_token)
            .then(() => {
              vm.$router.push({
                path: vm.checkNextPage,
                params: { ...pramsAll },
              });
            });
        } else {
          errorToast("Đăng nhập thất bại!");
        }
      } catch (error) {
        console.error("Login failed:", error);
      }
    },
    handleSubmit: async function (event) {
      const vm = this;
      let pramsAll = undefined;
      if (this.$route.query.redirect) {
        vm.checkNextPage = this.$route.query.redirect;

        if (this.$route.query) {
          pramsAll = this.$route.query;
        }
      }
      this.isSubmit = true; // Bắt đầu trạng thái loading
      if (vm.missingUname || vm.missingPass) {
        event.preventDefault();
        this.isSubmit = false; // Dừng loading nếu không hợp lệ
      } else {
        vm.attemptSubmit = true;
        let status = 0;
        let formSubmit = new FormData();
        formSubmit.append("username", vm.form.account);
        formSubmit.append("password", vm.form.password);
        try {
          await usePost("login", formSubmit)
            .then((data) => {
              status = data.status;
              return data.json();
            })
            .then((res) => {
              this.isSubmit = false; // Kết thúc loading sau khi xử lý xong
              if (!res) {
                errorToast("Hệ thống đang bảo trì, vui lòng thử lại sau!");
                return;
              }
              if (
                status === 400 &&
                Object.values(res)[0]?.includes(`User not authenticate`)
              ) {
                vm.UserID = res.user_id;
                vm.isVerify = true;
                return;
              }
              if (res?.access_token) {
                Token()
                  .setUser(res.access_token)
                  .then(() => {
                    vm.$router.push({
                      path: vm.checkNextPage,
                      params: { ...pramsAll },
                    });
                  });
              } else {
                errorToast("Tài khoản hoặc mật khẩu không chính xác!");
              }
            });
        } catch (error) {
          console.error("Login failed:", error);
          this.isSubmit = false; // Dừng loading trong trường hợp lỗi
        }
      }
    },

    async handleResendVerify() {
      const vm = this;
      let item = new FormData();
      await usePost(`user/${vm.UserID}/send-new-authentication-code/`, item)
        .then((data) => data.json())
        .then(() => {
          vm.stateVerify = true;
        });
    },
  },
  watch: {
    "form.account": function () {
      this.attemptSubmit = false;
    },
    "form.password": function () {
      this.attemptSubmit = false;
    },
  },
};
</script>

<template>
    <ion-page>
      <ion-content :fullscreen="true" class="ion-padding">
  <div
    class="auth-page-wrapper auth-bg-cover py-5 d-flex justify-content-center align-items-center min-vh-100"
  >
    <div class="bg-overlay"></div>
    <div class="auth-page-content overflow-hidden pt-lg-5">
      <b-container>
        <b-row>
          <b-col lg="12">
            <b-card no-body class="overflow-hidden">
              <b-row class="g-0">
                <b-col lg="6">
                  <div class="p-lg-5 p-4 h-100">
                    <div class="d-none d-lg-block">
                      <div
                        class="bg-overlay bg-center d-flex align-items-center"
                      >
                        <img :src="BackgrounImage" alt="" style="width: 100%" />
                      </div>
                    </div>
                    <div class="bg-overlay bg-auth"></div>
                    <div class="d-none d-lg-block">
                      <div
                        class="bg-overlay bg-center d-flex align-items-center justify-content-center bg-auth-logo"
                      >
                        <img :src="Logo80Years" alt="" style="width: 50%" />
                      </div>
                    </div>
                    <div class="position-relative h-100 d-flex flex-column">
                      <div class="mb-0 mb-lg-4 d-flex">
                        <router-link :to="{ path: '/' }" class="d-block">
                          <Image
                            :src="ConfigSystem.logo"
                            fallback="logo"
                            alt=""
                            height="40"
                          />
                        </router-link>
                        <h2
                          class="d-flex flex-column align-items-center justify-content-center mx-auto title-login"
                        >
                          <span class="text-uppercase"
                            >Bộ Ngoại Giao Việt Nam
                          </span>
                          <span class="fs-18 sub-title-mofa"
                            >Ministry of foreign afairs of Viet Nam</span
                          >
                        </h2>
                      </div>
                      <div class="mt-auto">
                        <!-- <div class="mb-3">
                          <i
                            class="ri-double-quotes-l display-4 text-success"
                          ></i>
                        </div> -->
                        <!-- 
                        <div
                          id="qoutescarouselIndicators"
                          class="carousel slide"
                          data-bs-ride="carousel"
                        >
                          <div class="carousel-indicators">
                            <button
                              type="button"
                              data-bs-target="#qoutescarouselIndicators"
                              data-bs-slide-to="0"
                              class="active"
                              aria-current="true"
                              aria-label="Slide 1"
                            ></button>
                            <button
                              type="button"
                              data-bs-target="#qoutescarouselIndicators"
                              data-bs-slide-to="1"
                              aria-label="Slide 2"
                            ></button>
                            <button
                              type="button"
                              data-bs-target="#qoutescarouselIndicators"
                              data-bs-slide-to="2"
                              aria-label="Slide 3"
                            ></button>
                          </div>
                        </div> -->
                      </div>
                    </div>
                  </div>
                </b-col>

                <b-col lg="6">
                  <div class="p-lg-5 p-4" v-if="!stateVerify">
                    <div>
                      <h5 class="text-primary">Chào mừng bạn quay trở lại!</h5>
                      <p class="text-muted">
                        Vui lòng nhập thông tin đăng nhập để tiếp tục.
                      </p>
                    </div>

                    <div class="mt-4">
                      <form>
                        <div class="mb-3">
                          <label for="username" class="form-label"
                            >Tài khoản</label
                          >
                          <input
                            type="text"
                            class="form-control"
                            tabindex="1"
                            :class="{
                              'is-invalid': attemptSubmit && missingUname,
                            }"
                            id="username"
                            placeholder="Nhập thông tin tài khoản"
                            v-model="form.account"
                          />
                          <div
                            class="invalid-feedback d-block"
                            v-if="attemptSubmit && missingUname"
                          >
                            Vui lòng nhập tài khoản
                          </div>
                        </div>

                        <div class="mb-3">
                          <div class="float-end">
                            <router-link
                              :to="{ name: 'Forgot' }"
                              class="text-muted"
                              >Quên mật khẩu?
                            </router-link>
                          </div>
                          <label class="form-label" for="password-input"
                            >Mật khẩu</label
                          >
                          <div
                            class="position-relative auth-pass-inputgroup mb-3"
                          >
                            <input
                              :type="passToogle ? 'text' : 'password'"
                              class="form-control pe-5 password-input"
                              :class="{
                                'is-invalid': attemptSubmit && missingPass,
                              }"
                              placeholder="Nhập mật khẩu"
                              id="password-input"
                              v-model="form.password"
                              @keyup.enter="handleSubmit"
                              tabindex="2"
                            />
                            <button
                              @click="passToogle = !passToogle"
                              type="button"
                              id="password-addon"
                              tabindex="4"
                              class="btn btn-link position-absolute end-0 top-0 text-decoration-none text-muted password-addon"
                              :class="{ 'me-3': attemptSubmit && missingPass }"
                            >
                              <i
                                class="align-middle"
                                :class="
                                  passToogle ? 'ri-eye-off-fill' : 'ri-eye-fill'
                                "
                              ></i>
                            </button>
                            <div
                              class="invalid-feedback d-block"
                              v-if="attemptSubmit && missingPass"
                            >
                              Vui lòng nhập mật khẩu
                            </div>
                          </div>
                        </div>
                        <p v-if="isVerify" class="text-danger fw-semibold mt-3">
                          Tài khoản của bạn cần xác thực Email để đăng nhập!<br />
                          <span
                            class="fw-semibold text-primary text-decoration-underline cursor-pointer"
                            @click="handleResendVerify"
                            >Xác thực tài khoản</span
                          >
                          hoặc đăng nhập với tài khoản khác
                        </p>
                        <div class="mt-4">
                          <b-button
                            :disabled="isSubmit"
                            variant="success"
                            class="w-100 d-flex justify-content-center align-items-center"
                            @click.prevent="handleSubmit"
                            tabindex="3"
                          >
                            <span
                              v-if="isSubmit"
                              class="spinner-border spinner-border-sm me-2"
                              role="status"
                            ></span>
                            <span>{{
                              isSubmit ? "Đang xử lý..." : "Đăng nhập"
                            }}</span>
                          </b-button>
                        </div>
                      </form>
                      <div class="d-flex justify-content-center mt-3">
                        <GoogleLogin :redirect="true" :callback="callback" />
                      </div>
                    </div>

                    <div class="mt-5 text-center">
                      <p class="mb-0">
                        Bạn chưa có tài khoản ?
                        <router-link
                          :to="{ name: 'Register' }"
                          tabindex="5"
                          class="fw-semibold text-primary text-decoration-underline"
                        >
                          Đăng ký
                        </router-link>
                      </p>
                    </div>
                  </div>
                  <div class="p-lg-5 p-4" v-else>
                    <div class="mb-4">
                      <h5 class="text-primary">Chào mừng bạn quay trở lại!</h5>
                      <p class="text-muted">
                        Vui lòng xác thực tài khoản để tiếp tục.
                      </p>
                    </div>
                    <verify-email :idUser="UserID"></verify-email>
                  </div>
                </b-col>
              </b-row>
            </b-card>
          </b-col>
        </b-row>
      </b-container>
    </div>

    <!-- <footer class="footer">
      <b-container>
        <b-row>
          <b-col lg="12">
            <div class="text-center">
              <p class="mb-0">
                &copy; {{ new Date().getFullYear() }} DTwin Team. Design &
                Develop by DTwin Team
              </p>
            </div>
          </b-col>
        </b-row>
      </b-container>
    </footer> -->
  </div>
</ion-content>
</ion-page>
</template>

<style scoped>
.bg-auth {
  /* background-image: url("../assets/bg_login3.jpg"); */
  background: linear-gradient(to bottom, #94b5de, #4b71b7);
}
.bg-center {
  background-color: transparent;
}
.bg-auth-logo {
  opacity: 1;
}
.auth-bg-cover {
  background: transparent;
}
.title-login {
  color: #fff;
  text-align: center;
  text-transform: uppercase;
  font-weight: 900;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.75);
  z-index: 1;
}
@media (max-width: 1199.98px) {
  .sub-title-mofa {
    font-size: 15px !important;
  }
}
</style>