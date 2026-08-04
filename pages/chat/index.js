const { chatQuickPrompts } = require("../../utils/constants");
const { mockReply } = require("../../services/chat");

Page({
  data: {
    childText: "当前孩子：小宇（7岁 · 一年级）",
    messages: [
      {
        id: "m1",
        role: "ai",
        text: "欢迎你来聊聊。你可以先说说最近最困扰的一件小事，我们一起找一个温和可执行的第一步。"
      }
    ],
    quickPrompts: chatQuickPrompts,
    inputValue: ""
  },

  onShow() {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }
  },

  onInput(e) {
    this.setData({ inputValue: e.detail.value });
  },

  onTapPrompt(e) {
    const { text } = e.currentTarget.dataset;
    this.appendConversation(text);
  },

  onSend() {
    const content = (this.data.inputValue || "").trim();
    if (!content) {
      wx.showToast({ title: "请输入你想说的话", icon: "none" });
      return;
    }
    this.setData({ inputValue: "" });
    this.appendConversation(content);
  },

  appendConversation(userText) {
    const messages = this.data.messages.slice();
    messages.push({ id: `u-${Date.now()}`, role: "user", text: userText });
    messages.push({ id: `a-${Date.now()}-1`, role: "ai", text: mockReply() });
    this.setData({ messages });
  }
});
