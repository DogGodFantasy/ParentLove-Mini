const test = require("node:test");
const assert = require("node:assert/strict");

const appPath = require.resolve("../app");
const authPath = require.resolve("../services/api/auth");
const homePath = require.resolve("../services/domain/home");
const sessionPath = require.resolve("../store/session");
const routerPath = require.resolve("../utils/router");

function loadAppWithDeps({ restoreToken, loginWithWechatCode, fetchHome }) {
  delete require.cache[appPath];
  delete require.cache[authPath];
  delete require.cache[homePath];
  delete require.cache[sessionPath];
  delete require.cache[routerPath];

  const auth = require(authPath);
  const home = require(homePath);
  const session = require(sessionPath);
  const router = require(routerPath);
  const routerCalls = [];

  session.resetSession();
  auth.restoreToken = restoreToken;
  auth.loginWithWechatCode = loginWithWechatCode;
  home.fetchHome = fetchHome;
  router.safeReLaunch = (url) => {
    routerCalls.push(url);
  };

  let config = null;
  global.App = function registerApp(options) {
    config = options;
    return options;
  };

  require(appPath);

  return { app: config, session, routerCalls };
}

test("onLaunch creates a reusable loginReadyPromise and bootstraps home after login", async () => {
  const calls = [];
  const { app } = loadAppWithDeps({
    restoreToken() {
      calls.push("restore");
      return "";
    },
    loginWithWechatCode() {
      calls.push("login");
      return Promise.resolve({ token: "jwt-boot" });
    },
    fetchHome() {
      calls.push("home");
      return Promise.resolve({ children: [] });
    }
  });

  app.onLaunch();

  assert.ok(app.globalData.loginReadyPromise instanceof Promise);
  assert.strictEqual(app.ensureLoginReady(), app.globalData.loginReadyPromise);

  await app.globalData.loginReadyPromise;

  assert.deepEqual(calls, ["restore", "login", "home"]);
  assert.equal(app.globalData.bootstrapped, true);

  delete global.App;
});

test("onLaunch and later ensureLoginReady share the same login flow and send code only once", async () => {
  let loginCalls = 0;
  let resolveLogin = null;
  const { app } = loadAppWithDeps({
    restoreToken() {
      return "";
    },
    loginWithWechatCode() {
      loginCalls += 1;
      return new Promise((resolve) => {
        resolveLogin = resolve;
      });
    },
    fetchHome() {
      return Promise.resolve({ children: [] });
    }
  });

  app.onLaunch();
  const pendingA = app.globalData.loginReadyPromise;
  const pendingB = app.ensureLoginReady();
  const pendingC = app.ensureLoginReady();

  assert.strictEqual(pendingA, pendingB);
  assert.strictEqual(pendingB, pendingC);
  assert.equal(loginCalls, 1);

  resolveLogin({ token: "jwt-once" });
  await pendingC;

  assert.equal(loginCalls, 1);

  delete global.App;
});

test("onLaunch observes bootstrap failures so standalone child pages do not emit unhandled timeout", async () => {
  const unhandledReasons = [];
  const onUnhandled = (reason) => {
    unhandledReasons.push(reason);
  };
  process.on("unhandledRejection", onUnhandled);

  const { app } = loadAppWithDeps({
    restoreToken() {
      return "";
    },
    loginWithWechatCode() {
      return Promise.reject(new Error("backend timeout"));
    },
    fetchHome() {
      return Promise.resolve({ children: [] });
    }
  });

  try {
    app.onLaunch();
    await new Promise((resolve) => setImmediate(resolve));

    assert.equal(unhandledReasons.length, 0);
    assert.equal(app.globalData.startupError, "backend timeout");
    assert.equal(app.globalData.loginReadyPromise, null);
  } finally {
    process.off("unhandledRejection", onUnhandled);
    delete global.App;
  }
});

test("ensureLoginReady reuses restored session without calling login twice", async () => {
  const calls = [];
  const { app } = loadAppWithDeps({
    restoreToken() {
      calls.push("restore");
      return "existing-token";
    },
    loginWithWechatCode() {
      calls.push("login");
      return Promise.resolve({ token: "should-not-run" });
    },
    fetchHome() {
      calls.push("home");
      return Promise.resolve({ children: [] });
    }
  });

  const first = app.ensureLoginReady();
  const second = app.ensureLoginReady();

  await first;
  await second;

  assert.strictEqual(first, second);
  assert.deepEqual(calls, ["restore", "home"]);

  delete global.App;
});

test("ensureLoginReady rejects and records startup error when login bootstrap fails", async () => {
  const { app } = loadAppWithDeps({
    restoreToken() {
      return "";
    },
    loginWithWechatCode() {
      return Promise.reject(new Error("backend offline"));
    },
    fetchHome() {
      return Promise.resolve({ children: [] });
    }
  });

  await assert.rejects(app.ensureLoginReady(), /backend offline/);

  assert.equal(app.globalData.bootstrapped, false);
  assert.equal(app.globalData.startupError, "backend offline");

  delete global.App;
});

test("bootstrapSession marks onboarding required when backend says onboard is true", async () => {
  const calls = [];
  const { app, routerCalls } = loadAppWithDeps({
    restoreToken() {
      calls.push("restore");
      return "";
    },
    loginWithWechatCode() {
      calls.push("login");
      return Promise.resolve({
        token: "jwt-onboard",
        user: { id: 10, nickname: "微信用户" },
        onboard: true
      });
    },
    fetchHome() {
      calls.push("home");
      return Promise.resolve({ children: [] });
    }
  });

  await app.ensureLoginReady();

  assert.deepEqual(calls, ["restore", "login"]);
  assert.equal(app.globalData.requiresOnboarding, true);
  assert.equal(app.globalData.bootstrapped, false);
  assert.equal(routerCalls.length, 0);

  delete global.App;
});

test("bootstrapSession marks onboarding required when home payload user says onboard is true", async () => {
  const calls = [];
  const { app } = loadAppWithDeps({
    restoreToken() {
      calls.push("restore");
      return "";
    },
    loginWithWechatCode() {
      calls.push("login");
      return Promise.resolve({
        token: "jwt-home-onboard",
        user: { id: 10, nickname: "微信用户" },
        onboard: false
      });
    },
    fetchHome() {
      calls.push("home");
      return Promise.resolve({
        user: {
          id: 10,
          nickname: "微信用户",
          onboard: true
        },
        children: []
      });
    }
  });

  await app.ensureLoginReady();

  assert.deepEqual(calls, ["restore", "login", "home"]);
  assert.equal(app.globalData.requiresOnboarding, true);
  assert.equal(app.globalData.bootstrapped, false);

  delete global.App;
});
