const goalService = require("../../services/domain/goal");
const router = require("../../utils/router");
const sessionStore = require("../../store/session");

function findChild(childId) {
  const children = sessionStore.getChildren();
  return children.find((item) => String(item.id) === String(childId)) || sessionStore.getCurrentChild() || null;
}

Page({
  data: {
    childId: "",
    childInfo: null,
    list: []
  },

  onLoad(options) {
    const currentChild = sessionStore.getCurrentChild();
    const childId = (options && options.childId) || (currentChild ? currentChild.id : "");
    this.setData({
      childId,
      childInfo: findChild(childId)
    });
  },

  onShow() {
    const childId = this.data.childId || (this.data.childInfo ? this.data.childInfo.id : "");
    goalService.fetchGoalList(childId).then((list) => {
      this.setData({ list });
    });
  },

  onAdd() {
    router.safeNavigateTo("/pages/goal/edit?childId=" + this.data.childId);
  },

  onEdit(event) {
    router.safeNavigateTo("/pages/goal/edit?id=" + event.currentTarget.dataset.id + "&childId=" + this.data.childId);
  },

  onProgress(event) {
    return goalService
      .addGoalProgress(event.currentTarget.dataset.id, { progress_value: 1, note: "" })
      .then(() => {
        wx.showToast({
          title: "已记录一次进展",
          icon: "none"
        });
        return this.onShow();
      })
      .catch((error) => {
        const message = error && error.message ? error.message : "打卡失败";
        wx.showToast({
          title: message === "Goal already checked in today" ? "今天已打卡" : message,
          icon: "none"
        });
        return this.onShow();
      });
  }
});
