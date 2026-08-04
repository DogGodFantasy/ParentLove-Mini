const test = require("node:test");
const assert = require("node:assert/strict");

const goalEditPagePath = require.resolve("../pages/goal/edit");
const goalDomainPath = require.resolve("../services/domain/goal");
const routerPath = require.resolve("../utils/router");
const sessionStorePath = require.resolve("../store/session");

function loadGoalEditPage({ saveGoal, options, children }) {
  delete require.cache[goalEditPagePath];
  delete require.cache[goalDomainPath];
  delete require.cache[routerPath];
  delete require.cache[sessionStorePath];

  const goalDomain = require(goalDomainPath);
  const router = require(routerPath);
  const sessionStore = require(sessionStorePath);
  const routerCalls = [];
  const toastCalls = [];
  const timeoutCalls = [];

  goalDomain.saveGoal = saveGoal;
  sessionStore.resetSession();
  sessionStore.setChildren(children || []);
  sessionStore.setCurrentChild((children || [])[0] || null);
  router.safeNavigateBack = (url) => {
    routerCalls.push(url);
  };

  global.wx = {
    showToast(options) {
      toastCalls.push(options);
    }
  };
  global.setTimeout = (fn, delay) => {
    timeoutCalls.push(delay);
    fn();
    return 1;
  };

  let pageConfig = null;
  global.Page = function registerPage(options) {
    pageConfig = options;
    return options;
  };

  require(goalEditPagePath);

  const instance = {
    data: JSON.parse(JSON.stringify(pageConfig.data)),
    setData(update) {
      Object.keys(update).forEach((key) => {
        if (key.indexOf(".") > -1) {
          const parts = key.split(".");
          let target = this.data;
          while (parts.length > 1) {
            target = target[parts.shift()];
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

  instance.onLoad(options || {});
  return { page: instance, routerCalls, toastCalls, timeoutCalls };
}

test("goal edit page shows child info and submits backend payload", async () => {
  const { page, routerCalls, toastCalls } = loadGoalEditPage({
    saveGoal(payload, id) {
      assert.equal(id, "");
      assert.deepEqual(payload, {
        child_id: 101,
        title: "阅读绘本",
        target_value: 5
      });
      return Promise.resolve({ id: 10 });
    },
    options: {
      childId: "101"
    },
    children: [
      {
        id: 101,
        name: "小宇",
        avatarSrc: "/assets/images/avatar/boy-default.png",
        ageLabel: "7岁",
        grade: "一年级"
      }
    ]
  });

  page.setData({
    "form.title": "阅读绘本",
    "form.targetValue": 5
  });

  assert.equal(page.data.childInfo.name, "小宇");
  assert.deepEqual(page.data.targetOptions, [2, 3, 4, 5, 6, 7]);

  await page.onSubmit();

  assert.equal(toastCalls[0].title, "目标已保存");
  assert.equal(routerCalls[0], "/pages/goal/list?childId=101");

  delete global.Page;
  delete global.wx;
  delete global.setTimeout;
});

test("goal edit page blocks submit when child id is invalid", async () => {
  let saveCalled = false;
  const { page, toastCalls } = loadGoalEditPage({
    saveGoal() {
      saveCalled = true;
      return Promise.resolve({});
    },
    options: {
      childId: "undefined"
    },
    children: []
  });

  page.setData({
    "form.title": "阅读绘本",
    "form.targetValue": 5
  });

  await page.onSubmit();

  assert.equal(saveCalled, false);
  assert.match(toastCalls[0].title, /孩子/);

  delete global.Page;
  delete global.wx;
  delete global.setTimeout;
});
