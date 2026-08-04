const userService = require("../../services/domain/user");

Page({
  data: {
    content: ""
  },

  onInput(event) {
    this.setData({
      content: event.detail.value
    });
  },

  onSubmit() {
    const content = (this.data.content || "").trim();
    if (!content) {
      wx.showToast({
        title: "请先写下你的反馈",
        icon: "none"
      });
      return;
    }

    userService.submitFeedback({ content }).then(() => {
      wx.showToast({
        title: "感谢你的反馈",
        icon: "none"
      });
      this.setData({ content: "" });
    });
  }
});
