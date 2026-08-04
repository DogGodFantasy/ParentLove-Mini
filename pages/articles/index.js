const { articleCategories, articles } = require("../../utils/constants");

Page({
  data: {
    categories: articleCategories,
    currentCategory: "推荐",
    allArticles: articles,
    list: articles
  },

  onShow() {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2 });
    }
  },

  onSelectCategory(e) {
    const { category } = e.currentTarget.dataset;
    const list = category === "推荐" ? this.data.allArticles : this.data.allArticles.filter((x) => x.tag === category);
    this.setData({ currentCategory: category, list });
  },

  onTapArticle() {
    wx.showToast({ title: "文章详情开发中", icon: "none" });
  }
});
