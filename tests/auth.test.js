const test = require("node:test");
const assert = require("node:assert/strict");

const authPath = require.resolve("../services/api/auth");
const requestPath = require.resolve("../services/api/request");
const sessionPath = require.resolve("../store/session");

function loadAuthWithGlobals(wxStub, requestStub) {
  delete require.cache[authPath];
  delete require.cache[requestPath];
  delete require.cache[sessionPath];

  global.wx = wxStub;

  const requestModule = require(requestPath);
  requestModule.request = requestStub;
  requestModule.post = (url, data) => requestStub({
    url,
    method: "POST",
    data
  });

  const session = require(sessionPath);
  session.resetSession();

  const auth = require(authPath);
  return { auth, session };
}

test("loginWithWechatCode stores token and user from backend response", async () => {
  const stored = {};
  const wxStub = {
    request: true,
    login({ success }) {
      success({ code: "wx-code-1" });
    },
    setStorageSync(key, value) {
      stored[key] = value;
    }
  };

  const { auth, session } = loadAuthWithGlobals(wxStub, ({ url, method, data }) => {
    assert.equal(url, "/api/auth/wx-login");
    assert.equal(method, "POST");
    assert.deepEqual(data, { code: "wx-code-1" });
    return Promise.resolve({
      token: "jwt-123",
      user: {
        id: 7,
        nickname: "Lily"
      }
    });
  });

  const payload = await auth.loginWithWechatCode();

  assert.equal(payload.token, "jwt-123");
  assert.equal(session.getToken(), "jwt-123");
  assert.deepEqual(session.getUser(), { id: 7, nickname: "Lily" });
  assert.equal(stored.token, "jwt-123");

  delete global.wx;
});

test("loginWithWechatCode preserves onboard flag from backend response", async () => {
  const stored = {};
  const wxStub = {
    request: true,
    login({ success }) {
      success({ code: "wx-code-2" });
    },
    setStorageSync(key, value) {
      stored[key] = value;
    }
  };

  const { auth, session } = loadAuthWithGlobals(wxStub, () => Promise.resolve({
    token: "jwt-onboard",
    user: {
      id: 8,
      nickname: "微信用户"
    },
    onboard: true
  }));

  const payload = await auth.loginWithWechatCode();

  assert.equal(payload.onboard, true);
  assert.equal(session.getToken(), "jwt-onboard");
  assert.equal(stored.token, "jwt-onboard");

  delete global.wx;
});

test("restoreToken hydrates token from local storage", () => {
  const wxStub = {
    request: true,
    getStorageSync(key) {
      assert.equal(key, "token");
      return "restored-token";
    }
  };

  const { auth, session } = loadAuthWithGlobals(wxStub, () => Promise.resolve({}));

  const token = auth.restoreToken();

  assert.equal(token, "restored-token");
  assert.equal(session.getToken(), "restored-token");

  delete global.wx;
});
