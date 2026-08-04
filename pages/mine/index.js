Page({
  data: {
    menuList: [
      "我的孩子",
      "对话历史",
      "收藏的文章",
      "我的笔记",
      "打卡记录",
      "设置",
      "帮助与反馈",
      "关于我们"
    ]
  },

  onShow() {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 3 });
    }
  },

  onTapMenu(e) {
    const { text } = e.currentTarget.dataset;
    wx.showToast({ title: `${text}开发中`, icon: "none" });
  }
});
