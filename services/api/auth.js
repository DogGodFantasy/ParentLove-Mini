const { post, hasWechatRuntime } = require("./request");
const { API_ROUTES } = require("../../config/api");
const sessionStore = require("../../store/session");

function loginWithWechatCode() {
  if (!hasWechatRuntime()) {
    return Promise.resolve({
      token: "",
      user: null
    });
  }

  return new Promise((resolve, reject) => {
    wx.login({
      success(loginRes) {
        post(API_ROUTES.auth.wxLogin, {
          code: loginRes.code
        })
          .then((data) => {
            const token = data && data.token ? data.token : "";
            const user = data && data.user ? data.user : null;
            sessionStore.setToken(token);
            sessionStore.setUser(user);
            if (token) {
              wx.setStorageSync("token", token);
            }
            resolve(data || {});
          })
          .catch(reject);
      },
      fail: reject
    });
  });
}

function restoreToken() {
  if (!hasWechatRuntime()) {
    return "";
  }
  const token = wx.getStorageSync("token") || "";
  sessionStore.setToken(token);
  return token;
}

module.exports = {
  loginWithWechatCode,
  restoreToken
};
