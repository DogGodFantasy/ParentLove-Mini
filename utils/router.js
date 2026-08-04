function safeNavigateTo(url) {
  if (typeof wx === "undefined" || !wx.navigateTo) {
    return;
  }
  wx.navigateTo({ url });
}

function safeSwitchTab(url) {
  if (typeof wx === "undefined" || !wx.switchTab) {
    return;
  }
  wx.switchTab({ url });
}

function safeNavigateBack(fallbackUrl) {
  if (typeof wx === "undefined") {
    return;
  }

  const pages = typeof getCurrentPages === "function" ? getCurrentPages() : [];
  if (pages && pages.length > 1 && wx.navigateBack) {
    wx.navigateBack({
      delta: 1
    });
    return;
  }

  if (!fallbackUrl) {
    return;
  }

  if (fallbackUrl.indexOf("/pages/home/index") === 0 ||
    fallbackUrl.indexOf("/pages/ai/index") === 0 ||
    fallbackUrl.indexOf("/pages/community/index") === 0 ||
    fallbackUrl.indexOf("/pages/profile/index") === 0) {
    safeSwitchTab(fallbackUrl);
    return;
  }

  if (wx.redirectTo) {
    wx.redirectTo({
      url: fallbackUrl
    });
  }
}

function safeReLaunch(url) {
  if (typeof wx === "undefined" || !wx.reLaunch) {
    return;
  }
  wx.reLaunch({ url });
}

module.exports = {
  safeNavigateTo,
  safeSwitchTab,
  safeNavigateBack,
  safeReLaunch
};
