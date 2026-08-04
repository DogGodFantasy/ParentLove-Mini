const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const homeService = require("../services/domain/home");

const homeWxml = fs.readFileSync(path.join(__dirname, "..", "pages", "home", "index.wxml"), "utf8");
const childSwitcherWxml = fs.readFileSync(path.join(__dirname, "..", "components", "business", "child-switcher", "index.wxml"), "utf8");
const goalListWxml = fs.readFileSync(path.join(__dirname, "..", "pages", "goal", "list.wxml"), "utf8");
const goalEditWxml = fs.readFileSync(path.join(__dirname, "..", "pages", "goal", "edit.wxml"), "utf8");
const goalEditWxss = fs.readFileSync(path.join(__dirname, "..", "pages", "goal", "edit.wxss"), "utf8");
const goalCardWxml = fs.readFileSync(path.join(__dirname, "..", "components", "business", "goal-progress-card", "index.wxml"), "utf8");
const goalCardWxss = fs.readFileSync(path.join(__dirname, "..", "components", "business", "goal-progress-card", "index.wxss"), "utf8");
const childSwitcherJs = fs.readFileSync(path.join(__dirname, "..", "components", "business", "child-switcher", "index.js"), "utf8");
const childSwitcherWxss = fs.readFileSync(path.join(__dirname, "..", "components", "business", "child-switcher", "index.wxss"), "utf8");
const homeWxss = fs.readFileSync(path.join(__dirname, "..", "pages", "home", "index.wxss"), "utf8");

test("home service returns child cards with avatarSrc", async () => {
  const data = await homeService.fetchHome();

  assert.equal(Array.isArray(data.children), true);
  assert.ok(data.children.length > 0);
  assert.ok(data.children.every((child) => typeof child.avatarSrc === "string" && child.avatarSrc.length > 0));
});

test("home goal cards expose punch states and punch modal", () => {
  assert.match(homeWxml, /bind:punch="onOpenGoalPunch"/);
  assert.match(homeWxml, /punch-modal/);
  assert.match(homeWxml, /selectedPunchGoal\.title/);
  assert.match(goalCardWxml, /item\.loggedToday/);
  assert.match(goalCardWxml, /已打卡/);
  assert.match(goalCardWxml, /打卡/);
});

test("home goal cards use circular progress and align add card to top", () => {
  assert.match(goalCardWxml, /goal-ring/);
  assert.match(goalCardWxml, /ringRightDegree/);
  assert.match(goalCardWxml, /ringLeftDegree/);
  assert.doesNotMatch(goalCardWxml, /conic-gradient/);
  assert.match(goalCardWxss, /\.goal-ring/);
  assert.match(goalCardWxss, /\.goal-ring-half/);
  assert.match(homeWxss, /vertical-align:\s*top/);
});

test("home goal card titles are centered", () => {
  assert.match(goalCardWxss, /\.goal-title\s*\{[^}]*text-align:\s*center/);
});

test("child switcher aligns add card with child cards", () => {
  assert.match(childSwitcherWxss, /\.child-card\s*\{[^}]*height:\s*250rpx/);
  assert.match(childSwitcherWxss, /\.child-card\s*\{[^}]*box-sizing:\s*border-box/);
  assert.match(childSwitcherWxss, /\.child-card\s*\{[^}]*vertical-align:\s*top/);
  assert.match(childSwitcherWxss, /\.child-tag\s*\{[^}]*margin-top:\s*auto/);
  assert.doesNotMatch(childSwitcherWxss, /\.add-card\s*\{[^}]*justify-content:\s*flex-start/);
});

test("child switcher avoids null click payloads", () => {
  assert.doesNotMatch(childSwitcherJs, /type:\s*null/);
  assert.match(childSwitcherJs, /type:\s*String/);
  assert.match(childSwitcherJs, /multipleSlots:\s*true/);
  assert.match(childSwitcherWxml, /<slot><\/slot>/);
  assert.doesNotMatch(childSwitcherWxml, /bindtap="onAdd"/);
  assert.doesNotMatch(homeWxml, /bind:add="onAddChild"/);
  assert.match(homeWxml, /home-add-child-card/);
  assert.match(homeWxml, /bindtap="onAddChild"/);
  assert.match(homeWxml, /<child-switcher[\s\S]*home-add-child-card[\s\S]*<\/child-switcher>/);
  assert.doesNotMatch(homeWxml, /<\/child-switcher>\s*<view class="home-add-child-card/);
});

test("home add child card is inline with child cards", () => {
  assert.match(homeWxss, /\.home-add-child-card\s*\{[^}]*width:\s*210rpx/);
  assert.match(homeWxss, /\.home-add-child-card\s*\{[^}]*height:\s*250rpx/);
  assert.match(homeWxss, /\.home-add-child-card\s*\{[^}]*display:\s*inline-flex/);
  assert.match(homeWxss, /\.home-add-child-card\s*\{[^}]*vertical-align:\s*top/);
  assert.match(homeWxss, /\.home-add-tag\s*\{[^}]*margin-top:\s*auto/);
});

test("home service returns greeting text by time of day", () => {
  assert.equal(homeService.getGreetingText(new Date("2026-08-01T06:00:00")), "早上好");
  assert.equal(homeService.getGreetingText(new Date("2026-08-01T12:00:00")), "中午好");
  assert.equal(homeService.getGreetingText(new Date("2026-08-01T15:00:00")), "下午好");
  assert.equal(homeService.getGreetingText(new Date("2026-08-01T21:00:00")), "晚上好");
});

test("home hero uses dynamic greeting text", () => {
  assert.match(homeWxml, /\{\{greetingText\}\}，\{\{userName\}\}/);
  assert.doesNotMatch(homeWxml, /早上好，\{\{userName\}\}/);
});

test("home hero greeting card does not show clock text", () => {
  assert.doesNotMatch(homeWxml, /9:41/);
  assert.doesNotMatch(homeWxml, /hero-label/);
  assert.doesNotMatch(homeWxss, /\.hero-label/);
});

test("home punch modal is centered in the viewport", () => {
  assert.match(homeWxss, /\.punch-mask\s*\{[^}]*align-items:\s*center/);
  assert.match(homeWxss, /\.punch-mask\s*\{[^}]*justify-content:\s*center/);
  assert.doesNotMatch(homeWxss, /\.punch-mask\s*\{[^}]*align-items:\s*flex-end/);
});

test("goal edit page shows child info and target value picker", () => {
  assert.match(goalEditWxml, /childInfo\.avatarSrc/);
  assert.match(goalEditWxml, /childInfo\.name/);
  assert.match(goalEditWxml, /targetOptions/);
  assert.match(goalEditWxml, /onTargetChange/);
});

test("goal edit title input has enough vertical room", () => {
  assert.match(goalEditWxss, /height:\s*88rpx/);
  assert.match(goalEditWxss, /line-height:\s*88rpx/);
});

test("home service returns redesign hero assets and current child summary", async () => {
  const data = await homeService.fetchHome();

  assert.match(data.heroImage, /hero-family\.png$/);
  assert.match(data.bannerImage, /banner-care\.png$/);
  assert.ok(data.currentChild);
  assert.equal(typeof data.currentChild.avatarSrc, "string");
});

test("home service quick actions expose local icon images", async () => {
  const data = await homeService.fetchHome();

  assert.equal(Array.isArray(data.quickActions), true);
  assert.equal(data.quickActions.length, 4);
  assert.ok(data.quickActions.every((item) => typeof item.iconImage === "string" && item.iconImage.length > 0));
  assert.deepEqual(
    data.quickActions.map((item) => item.key),
    ["ai", "article", "report", "questionnaire"]
  );
  assert.deepEqual(
    data.quickActions.map((item) => item.title),
    ["和 AI 聊聊", "看看案例/文章", "本周进度回顾", "不知道从哪开始"]
  );
});

test("home service ignores backend quick actions and uses predefined cards", () => {
  const data = homeService.normalizeHomeResponse({
    user: {
      nickname: "Lily"
    },
    children: [],
    quickActions: [
      { key: "custom", title: "后端自定义", desc: "不应展示", url: "/pages/other/index" }
    ],
    weeklyDashboard: {}
  });

  assert.deepEqual(
    data.quickActions.map((item) => item.key),
    ["ai", "article", "report", "questionnaire"]
  );
});

test("home service maps numeric child gender to correct avatars", () => {
  const data = homeService.normalizeHomeResponse({
    user: {
      nickname: "Lily"
    },
    children: [
      { id: 1, name: "安安", gender: 0 },
      { id: 2, name: "小宇", gender: 1 }
    ],
    currentChild: { id: 1, name: "安安", gender: 0 },
    weeklyDashboard: {}
  });

  assert.match(data.children[0].avatarSrc, /girl-default\.png$/);
  assert.match(data.children[1].avatarSrc, /boy-default\.png$/);
  assert.match(data.currentChild.avatarSrc, /girl-default\.png$/);
});

test("home weekly goal section uses goal management entry", () => {
  assert.match(homeWxml, /actionText="目标管理"/);
  assert.match(homeWxml, /bind:action="onManageGoals"/);
  assert.doesNotMatch(homeWxml, /actionText="查看全部"/);
});

test("goal list page is labeled as goal management", () => {
  assert.match(goalListWxml, /title="目标管理"/);
});
