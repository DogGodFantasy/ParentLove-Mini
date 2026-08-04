const test = require("node:test");
const assert = require("node:assert/strict");

const requestPath = require.resolve("../services/api/request");
const sessionPath = require.resolve("../store/session");

function loadRequestModule(wxStub, token, appOverrides) {
  delete require.cache[requestPath];
  delete require.cache[sessionPath];

  global.wx = wxStub;
  global.getApp = () => Object.assign({
    globalData: {
      baseUrl: "https://api.example.com"
    }
  }, appOverrides || {});

  const session = require(sessionPath);
  session.resetSession();
  if (token) {
    session.setToken(token);
  }

  return require(requestPath);
}

test("request.get appends base url and authorization header", async () => {
  const calls = [];
  const requestApi = loadRequestModule({
    request(options) {
      calls.push(options);
      options.success({
        data: {
          code: 0,
          message: "OK",
          data: { ok: true }
        }
      });
    }
  }, "jwt-1");

  const result = await requestApi.get("/api/home");

  assert.deepEqual(result, { ok: true });
  assert.equal(calls[0].method, "GET");
  assert.equal(calls[0].url, "https://api.example.com/api/home");
  assert.equal(calls[0].header.Authorization, "Bearer jwt-1");

  delete global.wx;
  delete global.getApp;
});

test("request.post forwards payload with explicit method helper", async () => {
  const calls = [];
  const requestApi = loadRequestModule({
    request(options) {
      calls.push(options);
      options.success({
        data: {
          code: 0,
          message: "OK",
          data: { id: 12 }
        }
      });
    }
  });

  const result = await requestApi.post("/api/user/me", { nickname: "Lily" });

  assert.deepEqual(result, { id: 12 });
  assert.equal(calls[0].method, "POST");
  assert.deepEqual(calls[0].data, { nickname: "Lily" });

  delete global.wx;
  delete global.getApp;
});

test("request unwraps backend success data wrapper", async () => {
  const requestApi = loadRequestModule({
    request(options) {
      options.success({
        data: {
          success: true,
          data: [{ id: 1 }]
        }
      });
    }
  });

  const result = await requestApi.get("/api/goal");

  assert.deepEqual(result, [{ id: 1 }]);

  delete global.wx;
  delete global.getApp;
});

test("request retries once after 401 by triggering re-login", async () => {
  const calls = [];
  let reLoginCalls = 0;
  const requestApi = loadRequestModule({
    request(options) {
      calls.push(options);
      if (calls.length === 1) {
        options.success({
          data: {
            code: 40100,
            message: "Unauthorized",
            data: null
          }
        });
        return;
      }

      options.success({
        data: {
          code: 0,
          message: "OK",
          data: { ok: true }
        }
      });
    },
    removeStorageSync() {}
  }, "jwt-old", {
    reLogin() {
      reLoginCalls += 1;
      const session = require(sessionPath);
      session.setToken("jwt-new");
      return Promise.resolve({ token: "jwt-new" });
    }
  });

  const result = await requestApi.get("/api/home");

  assert.deepEqual(result, { ok: true });
  assert.equal(reLoginCalls, 1);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].header.Authorization, "Bearer jwt-old");
  assert.equal(calls[1].header.Authorization, "Bearer jwt-new");

  delete global.wx;
  delete global.getApp;
});

test("request applies timeout and normalizes timeout failures", async () => {
  const calls = [];
  const requestApi = loadRequestModule({
    request(options) {
      calls.push(options);
      options.fail({
        errMsg: "request:fail timeout"
      });
    },
    showToast() {}
  });

  await assert.rejects(
    requestApi.get("/api/home", {}, { showError: false }),
    /无法连接到服务器/
  );

  assert.equal(calls[0].timeout, 8000);

  delete global.wx;
  delete global.getApp;
});
