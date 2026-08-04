const sessionStore = require("../../store/session");
const { API_BASE_URL, REQUEST_TIMEOUT_MS } = require("../../config/api");

function hasWechatRuntime() {
  return typeof wx !== "undefined" && !!wx.request;
}

function getBaseUrl() {
  if (typeof getApp === "function") {
    const app = getApp();
    if (app && app.globalData && app.globalData.baseUrl) {
      return app.globalData.baseUrl;
    }
  }
  return API_BASE_URL;
}

function normalizeResponse(responseData) {
  if (!responseData || typeof responseData !== "object") {
    return {
      ok: false,
      message: "接口返回为空",
      data: null,
      code: -1
    };
  }

  if (typeof responseData.code === "number") {
    return {
      ok: responseData.code === 0,
      message: responseData.message || "",
      data: responseData.data,
      code: responseData.code
    };
  }

  if (typeof responseData.success === "boolean") {
    return {
      ok: responseData.success,
      message: responseData.message || "",
      data: responseData.data,
      code: responseData.success ? 0 : -1
    };
  }

  return {
    ok: true,
    message: "",
    data: responseData,
    code: 0
  };
}

function normalizeRequestError(error) {
  const errMsg = error && error.errMsg ? error.errMsg : "";
  if (errMsg.indexOf("timeout") > -1 || errMsg.indexOf("fail") > -1) {
    return new Error("无法连接到服务器");
  }
  return error instanceof Error ? error : new Error("无法连接到服务器");
}

function showToast(message) {
  if (hasWechatRuntime() && message) {
    wx.showToast({
      title: message,
      icon: "none"
    });
  }
}

function clearAuthState() {
  sessionStore.resetSession();
  if (hasWechatRuntime() && wx.removeStorageSync) {
    wx.removeStorageSync("token");
  }
}

function isUnauthorizedCode(code) {
  return code === 401 || code === 40100;
}

function retryAfterReLogin(options) {
  if (options.__retriedAfterUnauthorized) {
    return Promise.reject(new Error("Unauthorized"));
  }

  if (typeof getApp !== "function") {
    return Promise.reject(new Error("Unauthorized"));
  }

  const app = getApp();
  if (!app || typeof app.reLogin !== "function") {
    return Promise.reject(new Error("Unauthorized"));
  }

  clearAuthState();

  return app.reLogin().then(() =>
    request(Object.assign({}, options, {
      __retriedAfterUnauthorized: true,
      showError: false
    }))
  );
}

function request(options) {
  if (!hasWechatRuntime()) {
    return Promise.reject(new Error("wx runtime unavailable"));
  }

  const token = sessionStore.getToken();

  return new Promise((resolve, reject) => {
    wx.request({
      method: options.method || "GET",
      url: getBaseUrl() + options.url,
      data: options.data || {},
      timeout: options.timeout || REQUEST_TIMEOUT_MS,
      header: Object.assign(
        {
          "content-type": "application/json"
        },
        token ? { Authorization: "Bearer " + token } : {},
        options.header || {}
      ),
      success(res) {
        const normalized = normalizeResponse(res.data);
        if (normalized.ok) {
          resolve(normalized.data);
          return;
        }

        if (isUnauthorizedCode(normalized.code)) {
          retryAfterReLogin(options)
            .then(resolve)
            .catch((error) => {
              if (options.showError !== false) {
                showToast(error.message || normalized.message || "登录已失效");
              }
              reject(error);
            });
          return;
        }

        if (options.showError !== false) {
          showToast(normalized.message || "请求失败");
        }
        reject(new Error(normalized.message || "request failed"));
      },
      fail(error) {
        const normalizedError = normalizeRequestError(error);
        if (options.showError !== false) {
          showToast(normalizedError.message);
        }
        reject(normalizedError);
      }
    });
  });
}

function get(url, data, options) {
  return request(Object.assign({}, options, {
    url,
    data: data || {},
    method: "GET"
  }));
}

function post(url, data, options) {
  return request(Object.assign({}, options, {
    url,
    data: data || {},
    method: "POST"
  }));
}

function put(url, data, options) {
  return request(Object.assign({}, options, {
    url,
    data: data || {},
    method: "PUT"
  }));
}

function del(url, data, options) {
  return request(Object.assign({}, options, {
    url,
    data: data || {},
    method: "DELETE"
  }));
}

module.exports = {
  request,
  get,
  post,
  put,
  del,
  normalizeResponse,
  normalizeRequestError,
  hasWechatRuntime
};
