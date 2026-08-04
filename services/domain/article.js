const { get, hasWechatRuntime } = require("../api/request");
const { API_ROUTES } = require("../../config/api");
const fallback = require("../../mocks/fallback");
const assetMap = require("../../utils/asset-map");

function normalizeCategories(categories) {
  return (Array.isArray(categories) ? categories : []).map((item) => ({
    id: item.id,
    label: item.name || item.label || ""
  }));
}

function normalizeArticles(list) {
  return (Array.isArray(list) ? list : []).map((item, index) => ({
    id: item.id,
    title: item.title || "",
    summary: item.summary || item.desc || "",
    categoryName: item.categoryName || item.tag || "",
    viewCount: item.viewCount || item.readCount || 0,
    coverColor: item.coverColor || "#E7F3EF",
    coverImage: item.coverImage || item.coverUrl || assetMap.getArticleCoverByIndex(index),
    content: item.content || item.summary || item.desc || ""
  }));
}

function fetchCategories() {
  if (!hasWechatRuntime()) {
    return Promise.resolve(normalizeCategories(fallback.getArticleFallback().categories));
  }
  return get(API_ROUTES.article.categories)
    .then(normalizeCategories)
    .catch(() => normalizeCategories(fallback.getArticleFallback().categories));
}

function fetchArticles(query) {
  if (!hasWechatRuntime()) {
    return Promise.resolve(normalizeArticles(fallback.getArticleFallback().list));
  }
  return get(API_ROUTES.article.list, query || {})
    .then(normalizeArticles)
    .catch(() => normalizeArticles(fallback.getArticleFallback().list));
}

function fetchArticleDetail(id) {
  if (!hasWechatRuntime()) {
    const item = normalizeArticles(fallback.getArticleFallback().list).find((entry) => String(entry.id) === String(id));
    return Promise.resolve(item || null);
  }
  return get(API_ROUTES.article.detail(id)).catch(() => {
    const item = normalizeArticles(fallback.getArticleFallback().list).find((entry) => String(entry.id) === String(id));
    return item || null;
  });
}

module.exports = {
  normalizeCategories,
  normalizeArticles,
  fetchCategories,
  fetchArticles,
  fetchArticleDetail
};
