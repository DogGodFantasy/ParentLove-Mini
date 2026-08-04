const { articles, articleCategories } = require("../utils/constants");

function getArticles() {
  return articles;
}

function getCategories() {
  return articleCategories;
}

module.exports = { getArticles, getCategories };
