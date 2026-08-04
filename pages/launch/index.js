const router = require("../../utils/router");

Page({
  data: {
    message: "正在登录，请稍候..."
  },

  onShow() {
    const app = typeof getApp === "function" ? getApp() : null;
    if (!app || typeof app.ensureLoginReady !== "function") {
      router.safeReLaunch("/pages/home/index");
      return Promise.resolve();
    }

    return app.ensureLoginReady()
      .then(() => {
        if (app.globalData && app.globalData.requiresOnboarding) {
          router.safeReLaunch("/pages/onboarding/index");
          return;
        }

        router.safeReLaunch("/pages/home/index");
      })
      .catch((error) => {
        const message = error && error.message ? error.message : "无法连接到服务器";
        router.safeReLaunch("/pages/startup-error/index?message=" + encodeURIComponent(message));
      });
  }
});
