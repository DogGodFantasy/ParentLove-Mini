Component({
  data: {
    selected: 0,
    list: [
      {
        pagePath: "/pages/home/index",
        text: "首页",
        iconPath: "/assets/icons/tab-home.svg",
        selectedIconPath: "/assets/icons/tab-home-active.svg"
      },
      {
        pagePath: "/pages/ai/index",
        text: "AI",
        iconPath: "/assets/icons/tab-ai.svg",
        selectedIconPath: "/assets/icons/tab-ai-active.svg"
      },
      {
        pagePath: "/pages/community/index",
        text: "社区",
        iconPath: "/assets/icons/tab-community.svg",
        selectedIconPath: "/assets/icons/tab-community-active.svg"
      },
      {
        pagePath: "/pages/profile/index",
        text: "我的",
        iconPath: "/assets/icons/tab-profile.svg",
        selectedIconPath: "/assets/icons/tab-profile-active.svg"
      }
    ]
  },

  methods: {
    switchTab(event) {
      const path = event.currentTarget.dataset.path;
      const index = event.currentTarget.dataset.index;
      wx.switchTab({
        url: path
      });
      this.setData({
        selected: index
      });
    }
  }
});
