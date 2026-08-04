const { get, put, post, hasWechatRuntime } = require("../api/request");
const { API_ROUTES } = require("../../config/api");
const fallback = require("../../mocks/fallback");
const sessionStore = require("../../store/session");
const assetMap = require("../../utils/asset-map");

function normalizeUser(user) {
  const source = user || {};
  return Object.assign({}, source, {
    avatarSrc: source.avatarSrc || source.avatarUrl || assetMap.getParentAvatarByGender(source.gender)
  });
}

function fetchUserProfile() {
  if (!hasWechatRuntime()) {
    const user = normalizeUser(fallback.getProfileFallback().user);
    sessionStore.setUser(user);
    return Promise.resolve(user);
  }
  return get(API_ROUTES.user.me)
    .then((user) => {
      const normalized = normalizeUser(user);
      sessionStore.setUser(normalized);
      return normalized;
    })
    .catch(() => {
      const user = normalizeUser(fallback.getProfileFallback().user);
      sessionStore.setUser(user);
      return user;
    });
}

function fetchUserSettings() {
  if (!hasWechatRuntime()) {
    return Promise.resolve([
      { key: "dailyReminder", label: "每日提醒", enabled: true },
      { key: "weeklySummary", label: "每周总结", enabled: true },
      { key: "gentleTone", label: "温和提示语气", enabled: true }
    ]);
  }
  return get(API_ROUTES.user.settings).catch(() => [
    { key: "dailyReminder", label: "每日提醒", enabled: true },
    { key: "weeklySummary", label: "每周总结", enabled: true },
    { key: "gentleTone", label: "温和提示语气", enabled: true }
  ]);
}

function saveUserSettings(payload) {
  if (!hasWechatRuntime()) {
    return Promise.resolve(payload);
  }
  return put(API_ROUTES.user.settings, payload);
}

function saveOnboardingProfile(payload) {
  if (!hasWechatRuntime()) {
    const normalized = normalizeUser(payload);
    sessionStore.setUser(normalized);
    return Promise.resolve(normalized);
  }

  return post(API_ROUTES.user.onboard, payload, {
    showError: false
  }).then((user) => {
    const normalized = normalizeUser(user || payload);
    sessionStore.setUser(normalized);
    return normalized;
  });
}

function submitFeedback(payload) {
  if (!hasWechatRuntime()) {
    return Promise.resolve(payload);
  }
  return post(API_ROUTES.feedback.create, payload);
}

module.exports = {
  normalizeUser,
  fetchUserProfile,
  fetchUserSettings,
  saveUserSettings,
  saveOnboardingProfile,
  submitFeedback
};
