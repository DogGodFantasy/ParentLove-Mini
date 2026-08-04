const aiService = require("../../services/domain/ai");
const goalService = require("../../services/domain/goal");
const router = require("../../utils/router");
const sessionStore = require("../../store/session");

Page({
  data: {
    childLabel: "",
    assistantAvatar: "/assets/images/ai/assistant-avatar.png",
    quickTabs: [],
    activeQuickTab: "日常咨询",
    messages: [],
    quickPrompts: [],
    inputValue: "",
    suggestion: null,
    statusText: ""
  },

  onShow() {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }
    this.loadPage();
  },

  loadPage() {
    const child = sessionStore.getCurrentChild();
    this.setData({
      childLabel: child ? child.name + "（" + (child.ageLabel || "") + " · " + (child.grade || "") + "）" : "当前未选择孩子",
      quickTabs: ["日常咨询", "记录事件", "目标跟进"],
      assistantAvatar: "/assets/images/ai/assistant-avatar.png"
    });

    aiService.fetchAiBootData().then((data) => {
      this.setData({
        messages: data.messages,
        quickPrompts: data.quickPrompts,
        statusText: "聊天服务：" + data.chatStatus + " · LLM：" + data.llmStatus
      });
    });
  },

  onInput(event) {
    this.setData({
      inputValue: event.detail.value
    });
  },

  onTapPrompt(event) {
    this.appendConversation(event.currentTarget.dataset.text);
  },

  onTapQuickTab(event) {
    this.setData({
      activeQuickTab: event.currentTarget.dataset.tab
    });
  },

  onSend() {
    const text = (this.data.inputValue || "").trim();
    if (!text) {
      wx.showToast({
        title: "请输入你想说的话",
        icon: "none"
      });
      return;
    }
    this.setData({ inputValue: "" });
    this.appendConversation(text);
  },

  appendConversation(text) {
    const messages = this.data.messages.slice();
    messages.push({
      id: "user-" + Date.now(),
      role: "user",
      text: text
    });

    aiService.buildMockReply(text).then((reply) => {
      messages.push(reply);
      this.setData({
        messages,
        suggestion: {
          title: "AI 给出的建议",
          text: reply.text
        }
      });
    });
  },

  onSuggestionAction(event) {
    const key = event.detail.key;
    const suggestion = event.detail.suggestion;

    if (key === "save") {
      aiService
        .saveAsChildEvent({
          title: "AI 对话记录",
          content: suggestion.text
        })
        .then(() => {
          wx.showToast({
            title: "已保存为记录",
            icon: "none"
          });
        });
      return;
    }

    if (key === "goal") {
      goalService
        .saveGoal({
          title: "从 AI 对话生成的小目标",
          description: suggestion.text,
          targetValue: 3,
          currentValue: 0,
          unit: "次"
        })
        .then(() => {
          wx.showToast({
            title: "已加入目标草稿",
            icon: "none"
          });
        });
      return;
    }

    router.safeSwitchTab("/pages/community/index");
  }
});
