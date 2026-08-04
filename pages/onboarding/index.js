const userService = require("../../services/domain/user");
const sessionStore = require("../../store/session");
const router = require("../../utils/router");

Page({
  data: {
    avatarOptions: [
      {
        label: "妈妈",
        value: "female",
        image: "/assets/images/profile/mother.png"
      },
      {
        label: "爸爸",
        value: "male",
        image: "/assets/images/profile/father.png"
      }
    ],
    form: {
      nickname: "微信用户",
      gender: ""
    },
    submitting: false,
    errorMessage: ""
  },

  onLoad() {
    const user = sessionStore.getUser() || {};
    const nickname = typeof user.nickname === "string" && user.nickname ? user.nickname : "微信用户";

    this.setData({
      "form.nickname": nickname
    });
  },

  onInput(event) {
    this.setData({
      "form.nickname": (event.detail.value || "").slice(0, 6),
      errorMessage: ""
    });
  },

  onSelectGender(event) {
    this.setData({
      "form.gender": event.currentTarget.dataset.value,
      errorMessage: ""
    });
  },

  getValidatedNickname() {
    const rawNickname = this.data.form && typeof this.data.form.nickname === "string"
      ? this.data.form.nickname
      : "";
    const nickname = (rawNickname || "微信用户").trim() || "微信用户";
    const length = Array.from(nickname).length;

    if (length < 2 || length > 6) {
      wx.showToast({
        title: "昵称需为2到6个字符",
        icon: "none"
      });
      return null;
    }

    return nickname;
  },

  validateForm() {
    const nickname = this.getValidatedNickname();
    if (!nickname) {
      return null;
    }

    if (!this.data.form.gender) {
      wx.showToast({
        title: "请选择妈妈或爸爸",
        icon: "none"
      });
      return null;
    }

    return {
      nickname,
      gender: this.data.form.gender === "female" ? 0 : 1
    };
  },

  onSubmit() {
    if (this.data.submitting) {
      return Promise.resolve();
    }

    const payload = this.validateForm();
    if (!payload) {
      return Promise.resolve();
    }

    this.setData({
      submitting: true,
      errorMessage: ""
    });

    return userService.saveOnboardingProfile(payload)
      .then((user) => {
        sessionStore.setUser(user);
        const app = typeof getApp === "function" ? getApp() : null;
        if (app && app.globalData) {
          app.globalData.requiresOnboarding = false;
          app.globalData.bootstrapped = true;
        }
        router.safeReLaunch("/pages/home/index");
      })
      .catch((error) => {
        this.setData({
          errorMessage: error && error.message ? error.message : "提交失败"
        });
      })
      .finally(() => {
        this.setData({
          submitting: false
        });
      });
  }
});
