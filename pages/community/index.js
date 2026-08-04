const articleService = require("../../services/domain/article");
const router = require("../../utils/router");

Page({
  data: {
    categories: [],
    activeCategoryId: 0,
    articles: [],
    keyword: ""
  },

  onShow() {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2 });
    }
    this.loadPage();
  },

  loadPage() {
    Promise.all([articleService.fetchCategories(), articleService.fetchArticles()]).then((results) => {
      this.setData({
        categories: results[0],
        articles: results[1]
      });
    });
  },

  onCategoryTap(event) {
    const categoryId = event.currentTarget.dataset.id;
    const label = event.currentTarget.dataset.label;
    articleService.fetchArticles(categoryId ? { category_id: categoryId } : {}).then((list) => {
      const filtered = label && label !== "推荐" ? list.filter((item) => item.categoryName === label) : list;
      this.setData({
        activeCategoryId: categoryId,
        articles: filtered
      });
    });
  },

  onInput(event) {
    this.setData({
      keyword: event.detail.value
    });
  },

  onSearch() {
    const keyword = (this.data.keyword || "").trim();
    articleService.fetchArticles(keyword ? { keyword } : {}).then((list) => {
      const filtered = keyword ? list.filter((item) => item.title.indexOf(keyword) > -1 || item.summary.indexOf(keyword) > -1) : list;
      this.setData({
        articles: filtered
      });
    });
  },

  onTapArticle(event) {
    router.safeNavigateTo("/pages/article/detail?id=" + event.detail.id);
  }
});
