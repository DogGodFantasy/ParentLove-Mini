const goalService = require("../../services/domain/goal");
const router = require("../../utils/router");
const sessionStore = require("../../store/session");

const TARGET_OPTIONS = [2, 3, 4, 5, 6, 7];

function findChild(childId) {
  const children = sessionStore.getChildren();
  return children.find((item) => String(item.id) === String(childId)) || sessionStore.getCurrentChild() || null;
}

Page({
  data: {
    goalId: "",
    childId: "",
    childInfo: null,
    targetOptions: TARGET_OPTIONS,
    targetIndex: 1,
    form: {
      title: "",
      targetValue: 3
    }
  },

  onLoad(options) {
    const currentChild = sessionStore.getCurrentChild();
    const childId = (options && options.childId) || (currentChild ? currentChild.id : "");
    const goalId = options && options.id ? options.id : "";
    const childInfo = findChild(childId);

    this.setData({
      goalId,
      childId,
      childInfo,
      "form.childId": childId
    });

    if (goalId) {
      goalService.fetchGoalDetail(goalId).then((goal) => {
        if (!goal) {
          return;
        }
        const targetValue = Number(goal.targetValue || 3);
        const targetIndex = Math.max(0, TARGET_OPTIONS.indexOf(targetValue));
        const nextChildId = goal.childId || childId;
        this.setData({
          childId: nextChildId,
          childInfo: findChild(nextChildId),
          targetIndex,
          form: {
            childId: nextChildId,
            title: goal.title || "",
            targetValue: targetValue
          }
        });
      });
    }
  },

  onInput(event) {
    const key = event.currentTarget.dataset.key;
    this.setData({
      ["form." + key]: event.detail.value
    });
  },

  onTargetChange(event) {
    const index = Number(event.detail.value || 0);
    this.setData({
      targetIndex: index,
      "form.targetValue": this.data.targetOptions[index]
    });
  },

  onSubmit() {
    const childId = Number(this.data.childId);
    if (!this.data.childId || !Number.isFinite(childId) || childId <= 0) {
      wx.showToast({
        title: "请先选择孩子",
        icon: "none"
      });
      return Promise.resolve();
    }

    if (!this.data.form.title || !this.data.form.title.trim()) {
      wx.showToast({
        title: "请先填写目标标题",
        icon: "none"
      });
      return Promise.resolve();
    }

    const payload = {
      child_id: childId,
      title: this.data.form.title,
      target_value: this.data.form.targetValue
    };

    return goalService.saveGoal(payload, this.data.goalId).then(() => {
      wx.showToast({
        title: "目标已保存",
        icon: "none"
      });
      setTimeout(() => {
        router.safeNavigateBack("/pages/goal/list?childId=" + this.data.childId);
      }, 400);
    });
  }
});
