const test = require("node:test");
const assert = require("node:assert/strict");

const homePagePath = require.resolve("../pages/home/index");
const homeServicePath = require.resolve("../services/domain/home");
const childServicePath = require.resolve("../services/domain/child");
const goalServicePath = require.resolve("../services/domain/goal");
const routerPath = require.resolve("../utils/router");

function loadHomePage({ ensureLoginReady, fetchHome, fetchWeeklyGoalCards, addGoalProgress, switchCurrentChild }) {
  delete require.cache[homePagePath];
  delete require.cache[homeServicePath];
  delete require.cache[childServicePath];
  delete require.cache[goalServicePath];
  delete require.cache[routerPath];

  const homeService = require(homeServicePath);
  const childService = require(childServicePath);
  const goalService = require(goalServicePath);
  const router = require(routerPath);
  const routerCalls = [];
  const toastCalls = [];

  homeService.fetchHome = fetchHome;
  childService.switchCurrentChild = switchCurrentChild || (() => Promise.resolve());
  goalService.fetchWeeklyGoalCards = fetchWeeklyGoalCards || (() => Promise.resolve([]));
  goalService.addGoalProgress = addGoalProgress || (() => Promise.resolve({}));
  router.safeNavigateTo = (url) => {
    routerCalls.push(url);
  };
  router.safeSwitchTab = () => {};
  router.safeReLaunch = (url) => {
    routerCalls.push(url);
  };

  global.getApp = () => ({
    ensureLoginReady,
    globalData: {}
  });
  global.wx = {
    showToast(options) {
      toastCalls.push(options);
    }
  };

  let pageConfig = null;
  global.Page = function registerPage(options) {
    pageConfig = options;
    return options;
  };

  require(homePagePath);

  const instance = {
    data: JSON.parse(JSON.stringify(pageConfig.data)),
    setData(update) {
      this.data = Object.assign({}, this.data, update);
    },
    getTabBar() {
      return null;
    }
  };

  Object.keys(pageConfig).forEach((key) => {
    if (typeof pageConfig[key] === "function") {
      instance[key] = pageConfig[key];
    }
  });

  return { page: instance, routerCalls, toastCalls };
}

test("home page relaunches to standalone startup error page when backend bootstrap fails", async () => {
  const { page, routerCalls } = loadHomePage({
    ensureLoginReady() {
      return Promise.reject(new Error("backend offline"));
    },
    fetchHome() {
      return Promise.resolve({});
    }
  });

  await page.loadPage();

  assert.equal(page.data.loading, false);
  assert.equal(routerCalls.length, 1);
  assert.match(routerCalls[0], /\/pages\/startup-error\/index\?message=/);
  assert.match(decodeURIComponent(routerCalls[0]), /backend offline/);

  delete global.Page;
  delete global.getApp;
  delete global.wx;
});

test("home page relaunches to onboarding when home payload says user onboard is true", async () => {
  const { page, routerCalls } = loadHomePage({
    ensureLoginReady() {
      return Promise.resolve();
    },
    fetchHome() {
      return Promise.resolve({
        user: {
          onboard: true
        },
        userName: "微信用户",
        heroImage: "",
        bannerImage: "",
        children: [],
        currentChild: null,
        quickActions: [],
        goalCards: [],
        questionnaireSummary: null
      });
    }
  });

  await page.loadPage();

  assert.equal(routerCalls[0], "/pages/onboarding/index");

  delete global.Page;
  delete global.getApp;
  delete global.wx;
});

test("home page opens child list for manage and child edit for add", () => {
  const { page, routerCalls } = loadHomePage({
    ensureLoginReady() {
      return Promise.resolve();
    },
    fetchHome() {
      return Promise.resolve({});
    }
  });

  page.onManageChildren();
  page.onAddChild();

  assert.equal(routerCalls[0], "/pages/child/list");
  assert.equal(routerCalls[1], "/pages/child/edit");

  delete global.Page;
  delete global.getApp;
  delete global.wx;
});

test("home page opens goal management from weekly goal action", () => {
  const { page, routerCalls } = loadHomePage({
    ensureLoginReady() {
      return Promise.resolve();
    },
    fetchHome() {
      return Promise.resolve({});
    }
  });

  page.setData({
    currentChildId: 101
  });
  page.onManageGoals();

  assert.equal(routerCalls[0], "/pages/goal/list?childId=101");

  delete global.Page;
  delete global.getApp;
  delete global.wx;
});

test("home page opens goal edit with child id from add card detail", () => {
  const { page, routerCalls } = loadHomePage({
    ensureLoginReady() {
      return Promise.resolve();
    },
    fetchHome() {
      return Promise.resolve({});
    }
  });

  page.onAddGoal({
    detail: {
      childId: 202
    }
  });

  assert.equal(routerCalls[0], "/pages/goal/edit?childId=202");

  delete global.Page;
  delete global.getApp;
  delete global.wx;
});

test("home page loads weekly goal cards for current child", async () => {
  const requestedChildIds = [];
  const { page } = loadHomePage({
    ensureLoginReady() {
      return Promise.resolve();
    },
    fetchHome() {
      return Promise.resolve({
        user: {},
        userName: "Lily",
        heroImage: "",
        bannerImage: "",
        children: [{ id: 101, name: "小宇" }],
        currentChild: { id: 101, name: "小宇" },
        quickActions: [],
        goalCards: [],
        questionnaireSummary: null
      });
    },
    fetchWeeklyGoalCards(childId) {
      requestedChildIds.push(childId);
      return Promise.resolve([
        { id: 10, title: "阅读", percent: 43, loggedToday: false }
      ]);
    }
  });

  await page.loadPage();

  assert.deepEqual(requestedChildIds, [101]);
  assert.equal(page.data.goalCards[0].title, "阅读");

  delete global.Page;
  delete global.getApp;
  delete global.wx;
});

test("home page opens punch modal and submits progress note", async () => {
  let progressPayload = null;
  let loadCalls = 0;
  const { page, toastCalls } = loadHomePage({
    ensureLoginReady() {
      return Promise.resolve();
    },
    fetchHome() {
      loadCalls += 1;
      return Promise.resolve({
        user: {},
        userName: "Lily",
        heroImage: "",
        bannerImage: "",
        children: [{ id: 101, name: "小宇", avatarSrc: "/boy.png" }],
        currentChild: { id: 101, name: "小宇", avatarSrc: "/boy.png" },
        quickActions: [],
        goalCards: [],
        questionnaireSummary: null
      });
    },
    fetchWeeklyGoalCards() {
      return Promise.resolve([
        { id: 10, title: "阅读", percent: 43, loggedToday: false }
      ]);
    },
    addGoalProgress(id, payload) {
      progressPayload = { id, payload };
      return Promise.resolve({});
    }
  });

  await page.loadPage();
  page.onOpenGoalPunch({
    detail: {
      id: 10,
      title: "阅读",
      loggedToday: false
    }
  });
  page.onPunchNoteInput({ detail: { value: "今天很顺利" } });
  await page.onSubmitGoalPunch();

  assert.equal(page.data.punchModalVisible, false);
  assert.deepEqual(progressPayload, {
    id: 10,
    payload: {
      progress_value: 1,
      note: "今天很顺利"
    }
  });
  assert.equal(toastCalls[0].title, "打卡成功");
  assert.equal(loadCalls, 2);

  delete global.Page;
  delete global.getApp;
  delete global.wx;
});
