const articleService = require("../../services/domain/article");

Page({
  data: {
    article: null
  },

  onLoad(options) {
    articleService.fetchArticleDetail(options.id).then((article) => {
      this.setData({ article });
    });
  },

  onFavorite() {
    wx.showToast({
      title: "已加入收藏",
      icon: "none"
    });
  }
});
