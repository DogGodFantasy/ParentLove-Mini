const userService = require("../../services/domain/user");
const reportService = require("../../services/domain/report");
const router = require("../../utils/router");

Page({
  data: {
    user: null,
    report: {
      rangeLabel: "",
      metrics: []
    },
    menuGroups: []
  },

  onShow() {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 3 });
    }
    this.loadPage();
  },

  loadPage() {
    Promise.all([userService.fetchUserProfile(), reportService.fetchWeeklyReport()]).then((results) => {
      this.setData({
        user: results[0],
        report: results[1],
        menuGroups: this.buildMenuGroups()
      });
    });
  },

  buildMenuGroups() {
    return [
      {
        title: "家庭与孩子",
        items: [
          { title: "我的孩子", desc: "管理孩子资料", url: "/pages/child/list" },
          { title: "目标设置", desc: "查看本周目标", url: "/pages/goal/list" },
          { title: "数据偏好", desc: "调整提醒偏好", url: "/pages/settings/index" }
        ]
      },
      {
        title: "我的记录",
        items: [
          { title: "我的报告", desc: "查看周报与历史", url: "/pages/report/list" },
          { title: "问卷记录", desc: "进入问卷列表", url: "/pages/questionnaire/list" },
          { title: "打卡记录", desc: "查看目标进展", url: "/pages/report/weekly" }
        ]
      },
      {
        title: "系统",
        items: [
          { title: "设置", desc: "通知与展示偏好", url: "/pages/settings/index" },
          { title: "帮助与反馈", desc: "告诉我们你的想法", url: "/pages/feedback/index" }
        ]
      }
    ];
  },

  onTapReport() {
    router.safeNavigateTo("/pages/report/weekly");
  },

  onTapMenu(event) {
    router.safeNavigateTo(event.currentTarget.dataset.url);
  }
});
