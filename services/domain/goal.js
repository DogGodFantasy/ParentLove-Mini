const { get, post, put, hasWechatRuntime } = require("../api/request");
const { API_ROUTES } = require("../../config/api");
const fallback = require("../../mocks/fallback");

const MAX_HOME_GOALS = 3;

function getFallbackGoals() {
  return fallback.getHomeFallback().weeklyDashboard.goals;
}

function calculatePercent(item) {
  const targetValue = Number(item.targetValue || item.target_value || 0);
  const currentValue = Number(item.currentValue || item.current_value || 0);
  if (!targetValue) {
    return 0;
  }
  return Math.min(100, Math.round((currentValue / targetValue) * 100));
}

function normalizeGoalList(list) {
  return (Array.isArray(list) ? list : []).map((item) => {
    const childId = item.childId || item.child_id || "";
    const currentValue = Number(item.currentValue || item.current_value || 0);
    const targetValue = Number(item.targetValue || item.target_value || 0);
    const rawPercent = item.progressPercent || item.progress_percent || item.percent || calculatePercent(item);
    const percent = Math.max(0, Math.min(100, Number(rawPercent || 0)));
    const ringDegree = Math.round(percent * 3.6);
    return Object.assign({}, item, {
      childId,
      currentValue,
      targetValue,
      percent,
      progressPercent: percent,
      ringRightDegree: Math.min(180, ringDegree),
      ringLeftDegree: Math.max(0, ringDegree - 180),
      ringOverHalf: percent > 50,
      loggedToday: item.loggedToday === true || item.logged_today === true,
      unit: item.unit || "次"
    });
  });
}

function buildHomeGoalCards(list, childId) {
  const cards = normalizeGoalList(list).slice(0, MAX_HOME_GOALS);
  if (cards.length < MAX_HOME_GOALS) {
    cards.push({
      id: "add-goal-" + (childId || "current"),
      childId,
      title: "添加目标",
      percent: 0,
      progressPercent: 0,
      currentValue: 0,
      targetValue: 0,
      unit: "次",
      isAddCard: true
    });
  }
  return cards;
}

function buildGoalPayload(payload) {
  const source = payload || {};
  return {
    child_id: Number(source.child_id || source.childId),
    title: (source.title || "").trim(),
    target_value: Number(source.target_value || source.targetValue)
  };
}

function buildGoalProgressPayload(payload) {
  const source = payload || {};
  return {
    progress_value: Number(source.progress_value || source.progressValue || 1),
    note: source.note || ""
  };
}

function fetchGoalList(childId) {
  if (!hasWechatRuntime()) {
    return Promise.resolve(normalizeGoalList(getFallbackGoals()));
  }

  return get(API_ROUTES.goal.list, childId ? { child_id: childId } : {})
    .then(normalizeGoalList)
    .catch(() => normalizeGoalList(getFallbackGoals()));
}

function fetchWeeklyGoals(childId) {
  if (!childId) {
    return Promise.resolve([]);
  }

  if (!hasWechatRuntime()) {
    return Promise.resolve(normalizeGoalList(getFallbackGoals()));
  }

  return get(API_ROUTES.goal.week, { child_id: childId })
    .then((data) => normalizeGoalList(data && Array.isArray(data.goals) ? data.goals : []))
    .catch(() => normalizeGoalList(getFallbackGoals()));
}

function fetchWeeklyGoalCards(childId) {
  return fetchWeeklyGoals(childId).then((goals) => buildHomeGoalCards(goals, childId));
}

function fetchGoalDetail(id) {
  if (!id) {
    return Promise.resolve(null);
  }

  if (!hasWechatRuntime()) {
    const matched = getFallbackGoals().find((item) => String(item.id) === String(id));
    return Promise.resolve(matched || null);
  }

  return get(API_ROUTES.goal.detail(id)).catch(() => null);
}

function saveGoal(payload, id) {
  const requestPayload = buildGoalPayload(payload);
  if (!hasWechatRuntime()) {
    return Promise.resolve(Object.assign({ id: id || Date.now() }, requestPayload));
  }

  return id
    ? put(API_ROUTES.goal.detail(id), requestPayload)
    : post(API_ROUTES.goal.list, requestPayload);
}

function addGoalProgress(id, payload) {
  const requestPayload = buildGoalProgressPayload(payload);

  if (!hasWechatRuntime()) {
    return Promise.resolve({ id, payload: requestPayload });
  }

  return post(API_ROUTES.goal.progress(id), requestPayload);
}

module.exports = {
  normalizeGoalList,
  buildHomeGoalCards,
  buildGoalPayload,
  buildGoalProgressPayload,
  fetchGoalList,
  fetchGoalDetail,
  fetchWeeklyGoals,
  fetchWeeklyGoalCards,
  saveGoal,
  addGoalProgress
};
