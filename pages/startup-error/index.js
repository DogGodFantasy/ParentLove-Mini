Page({
  data: {
    message: "无法连接到服务器"
  },

  onLoad(options) {
    this.setData({
      message: options && options.message ? decodeURIComponent(options.message) : "无法连接到服务器"
    });
  }
});
