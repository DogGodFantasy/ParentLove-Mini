const test = require("node:test");
const assert = require("node:assert/strict");

const launchPagePath = require.resolve("../pages/launch/index");
const routerPath = require.resolve("../utils/router");

function loadLaunchPage({ ensureLoginReady, globalData }) {
  delete require.cache[launchPagePath];
  delete require.cache[routerPath];

  const router = require(routerPath);
  const routerCalls = [];

  router.safeReLaunch = (url) => {
    routerCalls.push(url);
  };

  global.getApp = () => ({
    ensureLoginReady,
    globalData: globalData || {}
  });

  let pageConfig = null;
  global.Page = function registerPage(options) {
    pageConfig = options;
    return options;
  };

  require(launchPagePath);

  const instance = {
    data: JSON.parse(JSON.stringify(pageConfig.data)),
    setData(update) {
      this.data = Object.assign({}, this.data, update);
    }
  };

  Object.keys(pageConfig).forEach((key) => {
    if (typeof pageConfig[key] === "function") {
      instance[key] = pageConfig[key];
    }
  });

  return { page: instance, routerCalls };
}

test("launch page routes to home after login bootstrap succeeds", async () => {
  const { page, routerCalls } = loadLaunchPage({
    ensureLoginReady() {
      return Promise.resolve();
    },
    globalData: {
      bootstrapped: true,
      requiresOnboarding: false
    }
  });

  await page.onShow();

  assert.equal(routerCalls[0], "/pages/home/index");

  delete global.Page;
  delete global.getApp;
});

test("launch page routes to onboarding when profile completion is required", async () => {
  const { page, routerCalls } = loadLaunchPage({
    ensureLoginReady() {
      return Promise.resolve();
    },
    globalData: {
      bootstrapped: false,
      requiresOnboarding: true
    }
  });

  await page.onShow();

  assert.equal(routerCalls[0], "/pages/onboarding/index");

  delete global.Page;
  delete global.getApp;
});

test("launch page routes to startup error when bootstrap fails", async () => {
  const { page, routerCalls } = loadLaunchPage({
    ensureLoginReady() {
      return Promise.reject(new Error("backend offline"));
    },
    globalData: {}
  });

  await page.onShow();

  assert.match(routerCalls[0], /\/pages\/startup-error\/index\?message=/);
  assert.match(decodeURIComponent(routerCalls[0]), /backend offline/);

  delete global.Page;
  delete global.getApp;
});
