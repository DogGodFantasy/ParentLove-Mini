const test = require("node:test");
const assert = require("node:assert/strict");

const goalListPath = require.resolve("../pages/goal/list");
const goalServicePath = require.resolve("../services/domain/goal");
const sessionStorePath = require.resolve("../store/session");
const routerPath = require.resolve("../utils/router");

function loadGoalListPage({ addGoalProgress }) {
  delete require.cache[goalListPath];
  delete require.cache[goalServicePath];
  delete require.cache[sessionStorePath];
  delete require.cache[routerPath];

  const goalService = require(goalServicePath);
  const sessionStore = require(sessionStorePath);
  goalService.addGoalProgress = addGoalProgress;
  sessionStore.resetSession();
  sessionStore.setChildren([{ id: 101, name: "小宇" }]);
  sessionStore.setCurrentChild({ id: 101, name: "小宇" });

  const toastCalls = [];
  global.wx = {
    showToast(options) {
      toastCalls.push(options);
    }
  };
  global.Page = function registerPage(options) {
    global.__goalListPageConfig = options;
  };

  require(goalListPath);
  const pageConfig = global.__goalListPageConfig;
  const page = {
    data: JSON.parse(JSON.stringify(pageConfig.data)),
    setData(update) {
      this.data = Object.assign({}, this.data, update);
    }
  };

  Object.keys(pageConfig).forEach((key) => {
    if (typeof pageConfig[key] === "function") {
      page[key] = pageConfig[key];
    }
  });
  page.onLoad({ childId: 101 });

  return { page, toastCalls };
}

function cleanupGlobals() {
  delete global.Page;
  delete global.wx;
  delete global.__goalListPageConfig;
}

test("goal list consumes already-checked progress errors", async () => {
  const { page, toastCalls } = loadGoalListPage({
    addGoalProgress() {
      return Promise.reject(new Error("Goal already checked in today"));
    }
  });
  let refreshCalls = 0;
  page.onShow = () => {
    refreshCalls += 1;
    return Promise.resolve();
  };

  await page.onProgress({
    currentTarget: { dataset: { id: 10 } }
  });

  assert.equal(toastCalls[0].title, "今天已打卡");
  assert.equal(refreshCalls, 1);

  cleanupGlobals();
});
