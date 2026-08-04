const test = require("node:test");
const assert = require("node:assert/strict");

const apiConfig = require("../config/api");

test("api config exposes base url and core routes", () => {
  assert.equal(typeof apiConfig.API_BASE_URL, "string");
  assert.equal(apiConfig.API_ROUTES.auth.wxLogin, "/api/auth/wx-login");
  assert.equal(apiConfig.API_ROUTES.user.me, "/api/user/me");
  assert.equal(apiConfig.API_ROUTES.user.onboard, "/api/user/onboard");
  assert.equal(apiConfig.API_ROUTES.home.index, "/api/home");
  assert.equal(apiConfig.API_ROUTES.goal.list, "/api/goal");
  assert.equal(apiConfig.API_ROUTES.goal.week, "/api/goal/week");
  assert.equal(apiConfig.API_ROUTES.goal.detail(10), "/api/goal/10");
  assert.equal(apiConfig.API_ROUTES.goal.progress(10), "/api/goal/10/progress");
});
