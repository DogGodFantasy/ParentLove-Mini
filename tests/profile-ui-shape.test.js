const test = require("node:test");
const assert = require("node:assert/strict");

const userService = require("../services/domain/user");
const reportService = require("../services/domain/report");

test("profile data exposes avatarSrc", async () => {
  const user = await userService.fetchUserProfile();

  assert.equal(typeof user.avatarSrc, "string");
  assert.ok(user.avatarSrc.length > 0);
});

test("profile data uses gender-specific default parent avatar", () => {
  const user = userService.normalizeUser({
    nickname: "Lily",
    gender: 0
  });

  assert.match(user.avatarSrc, /mother\.png$/);
});

test("weekly report exposes three dashboard metrics", async () => {
  const report = await reportService.fetchWeeklyReport();

  assert.equal(Array.isArray(report.metrics), true);
  assert.equal(report.metrics.length >= 3, true);
});
