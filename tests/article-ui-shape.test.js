const test = require("node:test");
const assert = require("node:assert/strict");

const articleService = require("../services/domain/article");

test("article service returns cards with coverImage", async () => {
  const list = await articleService.fetchArticles();

  assert.equal(Array.isArray(list), true);
  assert.ok(list.length > 0);
  assert.ok(list.every((item) => typeof item.coverImage === "string" && item.coverImage.length > 0));
});

test("article detail returns local cover fallback when coverUrl is missing", async () => {
  const article = await articleService.fetchArticleDetail(1001);

  assert.ok(article);
  assert.equal(typeof article.coverImage, "string");
  assert.ok(article.coverImage.length > 0);
});
