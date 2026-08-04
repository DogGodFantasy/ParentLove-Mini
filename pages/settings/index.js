const userService = require("../../services/domain/user");

Page({
  data: {
    list: []
  },

  onShow() {
    userService.fetchUserSettings().then((list) => {
      this.setData({ list });
    });
  },

  onToggle(event) {
    const index = event.currentTarget.dataset.index;
    const nextList = this.data.list.slice();
    nextList[index].enabled = !nextList[index].enabled;
    this.setData({ list: nextList });
    userService.saveUserSettings(nextList);
  }
});
