const homeService = require("../../services/domain/home");
const childService = require("../../services/domain/child");
const goalService = require("../../services/domain/goal");
const router = require("../../utils/router");

Page({
  data: {
    userName: "",
    greetingText: "",
    heroImage: "",
    bannerImage: "",
    children: [],
    currentChildId: "",
    currentChild: null,
    quickActions: [],
    goalCards: [],
    questionnaireSummary: null,
    punchModalVisible: false,
    selectedPunchGoal: null,
    punchNote: "",
    punchSubmitting: false,
    loading: true,
    startupError: ""
  },

  onShow() {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 });
    }
    this.loadPage();
  },

  loadPage() {
    const app = typeof getApp === "function" ? getApp() : null;
    const ensureReady = app && typeof app.ensureLoginReady === "function"
      ? app.ensureLoginReady()
      : Promise.resolve();

    this.setData({ loading: true, startupError: "" });
    return ensureReady
      .then(() => homeService.fetchHome())
      .then((data) => {
        if (data && data.user && data.user.onboard) {
          router.safeReLaunch("/pages/onboarding/index");
          return;
        }
        const currentChild = data.currentChild || null;
        this.setData({
          userName: data.userName,
          greetingText: data.greetingText,
          heroImage: data.heroImage,
          bannerImage: data.bannerImage,
          children: data.children,
          currentChild,
          currentChildId: currentChild ? String(currentChild.id) : "",
          quickActions: data.quickActions,
          goalCards: [],
          questionnaireSummary: data.questionnaireSummary,
          loading: false,
          startupError: ""
        });
        return this.loadGoalCards(currentChild ? currentChild.id : "");
      })
      .catch((error) => {
        const message = error && error.message ? error.message : "服务连接失败";
        this.setData({
          loading: false,
          startupError: message
        });
        router.safeReLaunch("/pages/startup-error/index?message=" + encodeURIComponent(message));
      });
  },

  loadGoalCards(childId) {
    if (!childId) {
      this.setData({ goalCards: [] });
      return Promise.resolve([]);
    }

    return goalService.fetchWeeklyGoalCards(childId).then((goalCards) => {
      this.setData({ goalCards });
      return goalCards;
    });
  },

  onSelectChild(event) {
    const childId = event.detail.id;
    childService.switchCurrentChild(childId).then((currentChild) => {
      this.setData({
        currentChild: currentChild || this.data.currentChild,
        currentChildId: String(childId)
      });
      return this.loadGoalCards(childId);
    });
  },

  onAddChild() {
    router.safeNavigateTo("/pages/child/edit");
  },

  onManageChildren() {
    router.safeNavigateTo("/pages/child/list");
  },

  onTapQuickAction(event) {
    const item = event.detail;
    if (!item || !item.url) {
      return;
    }

    if (item.url.indexOf("/pages/") === 0 && item.url.indexOf("/index") > -1) {
      if (item.url === "/pages/ai/index" || item.url === "/pages/community/index") {
        router.safeSwitchTab(item.url);
        return;
      }
    }
    router.safeNavigateTo(item.url);
  },

  onTapGoal(event) {
    const item = event.detail;
    router.safeNavigateTo("/pages/goal/list?focusId=" + item.id);
  },

  onManageGoals() {
    const childId = this.data.currentChildId || (this.data.currentChild ? this.data.currentChild.id : "");
    router.safeNavigateTo("/pages/goal/list" + (childId ? "?childId=" + childId : ""));
  },

  onAddGoal(event) {
    const detail = event && event.detail ? event.detail : {};
    const childId = detail.childId || this.data.currentChildId || (this.data.currentChild ? this.data.currentChild.id : "");
    if (!childId) {
      wx.showToast({
        title: "请先选择孩子",
        icon: "none"
      });
      return;
    }
    router.safeNavigateTo("/pages/goal/edit?childId=" + childId);
  },

  onOpenGoalPunch(event) {
    const item = event.detail || {};
    if (!item.id || item.loggedToday) {
      return;
    }

    this.setData({
      punchModalVisible: true,
      selectedPunchGoal: item,
      punchNote: ""
    });
  },

  onCloseGoalPunch() {
    this.setData({
      punchModalVisible: false,
      selectedPunchGoal: null,
      punchNote: "",
      punchSubmitting: false
    });
  },

  onPunchNoteInput(event) {
    this.setData({
      punchNote: event.detail.value || ""
    });
  },

  noop() {},

  onSubmitGoalPunch() {
    if (!this.data.selectedPunchGoal || this.data.punchSubmitting) {
      return Promise.resolve();
    }

    this.setData({ punchSubmitting: true });
    return goalService
      .addGoalProgress(this.data.selectedPunchGoal.id, {
        progress_value: 1,
        note: this.data.punchNote || ""
      })
      .then(() => {
        wx.showToast({
          title: "打卡成功",
          icon: "none"
        });
        this.onCloseGoalPunch();
        return this.loadPage();
      })
      .catch(() => {
        wx.showToast({
          title: "打卡失败",
          icon: "none"
        });
        this.onCloseGoalPunch();
      });
  },

  onTapQuestionnaire() {
    router.safeNavigateTo("/pages/questionnaire/list");
  }
});
