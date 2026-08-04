const authService = require("./services/api/auth");
const homeService = require("./services/domain/home");
const sessionStore = require("./store/session");
const router = require("./utils/router");

App({
  globalData: {
    baseUrl: "",
    bootstrapped: false,
    loginReadyPromise: null,
    startupError: "",
    requiresOnboarding: false
  },

  authRefreshPromise: null,

  onLaunch() {
    this.globalData.loginReadyPromise = this.bootstrapSession();
    this.globalData.loginReadyPromise.catch(() => {});
  },

  ensureLoginReady() {
    if (!this.globalData.loginReadyPromise) {
      this.globalData.loginReadyPromise = this.bootstrapSession();
    }
    return this.globalData.loginReadyPromise;
  },

  reLogin() {
    if (this.authRefreshPromise) {
      return this.authRefreshPromise;
    }

    sessionStore.resetSession();
    if (typeof wx !== "undefined" && wx.removeStorageSync) {
      wx.removeStorageSync("token");
    }

    this.globalData.bootstrapped = false;
    this.globalData.startupError = "";
    this.globalData.requiresOnboarding = false;

    this.authRefreshPromise = authService.loginWithWechatCode()
      .then((loginResult) => {
        this.globalData.loginReadyPromise = Promise.resolve(loginResult);
        if (loginResult && loginResult.onboard) {
          this.globalData.requiresOnboarding = true;
          router.safeReLaunch("/pages/onboarding/index");
        } else {
          this.globalData.bootstrapped = true;
        }
        return loginResult;
      })
      .catch((error) => {
        this.globalData.startupError = error && error.message ? error.message : "startup failed";
        this.globalData.loginReadyPromise = null;
        this.globalData.bootstrapped = false;
        throw error;
      })
      .finally(() => {
        this.authRefreshPromise = null;
      });

    this.globalData.loginReadyPromise = this.authRefreshPromise;
    return this.authRefreshPromise;
  },

  bootstrapSession() {
    this.globalData.bootstrapped = false;
    this.globalData.startupError = "";
    this.globalData.requiresOnboarding = false;

    const token = authService.restoreToken();
    const loginFlow = token ? Promise.resolve() : authService.loginWithWechatCode();

    return loginFlow
      .then((loginResult) => {
        if (loginResult && loginResult.onboard) {
          this.globalData.requiresOnboarding = true;
          return null;
        }
        return homeService.fetchHome();
      })
      .then((result) => {
        if (result === null) {
          return null;
        }
        if (result && result.user && result.user.onboard) {
          this.globalData.requiresOnboarding = true;
          this.globalData.bootstrapped = false;
          return null;
        }
        this.globalData.bootstrapped = true;
        return sessionStore.getCurrentChild();
      })
      .catch((error) => {
        this.globalData.startupError = error && error.message ? error.message : "startup failed";
        this.globalData.loginReadyPromise = null;
        this.globalData.bootstrapped = false;
        throw error;
      });
  }
});
