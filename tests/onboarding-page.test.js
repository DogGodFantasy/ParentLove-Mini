const test = require("node:test");
const assert = require("node:assert/strict");

const onboardingPagePath = require.resolve("../pages/onboarding/index");
const userDomainPath = require.resolve("../services/domain/user");
const routerPath = require.resolve("../utils/router");
const sessionPath = require.resolve("../store/session");

function loadOnboardingPage({ saveOnboardingProfile }) {
  delete require.cache[onboardingPagePath];
  delete require.cache[userDomainPath];
  delete require.cache[routerPath];
  delete require.cache[sessionPath];

  const userDomain = require(userDomainPath);
  const router = require(routerPath);
  const session = require(sessionPath);
  const routerCalls = [];
  const toastCalls = [];

  session.resetSession();
  session.setUser({
    nickname: "微信用户"
  });

  userDomain.saveOnboardingProfile = saveOnboardingProfile;
  router.safeReLaunch = (url) => {
    routerCalls.push(url);
  };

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

  require(onboardingPagePath);

  const instance = {
    data: JSON.parse(JSON.stringify(pageConfig.data)),
    setData(update) {
      Object.keys(update).forEach((key) => {
        if (key.indexOf(".") > -1) {
          const parts = key.split(".");
          let target = this.data;
          while (parts.length > 1) {
            const part = parts.shift();
            target = target[part];
          }
          target[parts[0]] = update[key];
        } else {
          this.data[key] = update[key];
        }
      });
    }
  };

  Object.keys(pageConfig).forEach((key) => {
    if (typeof pageConfig[key] === "function") {
      instance[key] = pageConfig[key];
    }
  });

  if (typeof instance.onLoad === "function") {
    instance.onLoad({});
  }

  return { page: instance, routerCalls, toastCalls, session };
}

test("onboarding page rejects nicknames shorter than two characters", async () => {
  const { page, toastCalls } = loadOnboardingPage({
    saveOnboardingProfile() {
      return Promise.resolve({});
    }
  });

  page.setData({
    "form.nickname": "A"
  });

  await page.onSubmit();

  assert.equal(toastCalls.length, 1);
  assert.match(toastCalls[0].title, /昵称/);

  delete global.Page;
  delete global.wx;
});

test("onboarding page accepts default nickname once a parent role is selected", async () => {
  const { page, toastCalls, routerCalls } = loadOnboardingPage({
    saveOnboardingProfile(payload) {
      assert.deepEqual(payload, {
        nickname: "微信用户",
        gender: 0
      });
      return Promise.resolve({
        nickname: "微信用户",
        gender: 0
      });
    }
  });

  page.setData({
    "form.gender": "female"
  });

  await page.onSubmit();

  assert.equal(toastCalls.length, 0);
  assert.equal(routerCalls[0], "/pages/home/index");

  delete global.Page;
  delete global.wx;
});

test("onboarding page submits /onboard payload and returns to home", async () => {
  const { page, routerCalls, session } = loadOnboardingPage({
    saveOnboardingProfile(payload) {
      assert.deepEqual(payload, {
        nickname: "小雨",
        gender: 0
      });
      return Promise.resolve({
        id: 9,
        nickname: "小雨",
        gender: 0
      });
    }
  });

  page.setData({
    "form.nickname": "小雨",
    "form.gender": "female"
  });

  await page.onSubmit();

  assert.equal(session.getUser().nickname, "小雨");
  assert.equal(routerCalls[0], "/pages/home/index");

  delete global.Page;
  delete global.wx;
});
