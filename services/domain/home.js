const { get, hasWechatRuntime } = require("../api/request");
const { API_ROUTES } = require("../../config/api");
const fallback = require("../../mocks/fallback");
const sessionStore = require("../../store/session");
const childService = require("./child");

const PREDEFINED_QUICK_ACTIONS = [
  {
    key: "ai",
    title: "和 AI 聊聊",
    desc: "说说最近的困扰",
    iconText: "AI",
    iconImage: "/assets/images/icons/robot-card.png",
    url: "/pages/ai/index"
  },
  {
    key: "article",
    title: "看看案例/文章",
    desc: "学习温和的方法",
    iconText: "文",
    iconImage: "/assets/images/icons/book-card.png",
    url: "/pages/community/index"
  },
  {
    key: "report",
    title: "本周进度回顾",
    desc: "查看最近记录",
    iconText: "报",
    iconImage: "/assets/images/icons/calendar-card.png",
    url: "/pages/report/weekly"
  },
  {
    key: "questionnaire",
    title: "不知道从哪开始",
    desc: "从问卷找到起点",
    iconText: "问",
    iconImage: "/assets/images/icons/compass-card.png",
    url: "/pages/questionnaire/list"
  }
];

function normalizeQuickActions() {
  return PREDEFINED_QUICK_ACTIONS.map((item) => Object.assign({}, item));
}

function getGreetingText(now = new Date()) {
  const hour = now.getHours();
  if (hour >= 5 && hour < 11) {
    return "早上好";
  }
  if (hour >= 11 && hour < 13) {
    return "中午好";
  }
  if (hour >= 13 && hour < 18) {
    return "下午好";
  }
  return "晚上好";
}

function normalizeHomeResponse(payload) {
  const source = payload || fallback.getHomeFallback();
  const user = source.user || {};
  const children = (Array.isArray(source.children) ? source.children : []).map((child) => childService.normalizeChild(child));
  const currentChildSource = source.currentChild || children[0] || null;
  const currentChild = currentChildSource ? childService.normalizeChild(currentChildSource) : null;
  const dashboard = source.weeklyDashboard || {};

  return {
    userName: user.nickname || "家长",
    greetingText: getGreetingText(),
    heroImage: "/assets/images/home/hero-family.png",
    bannerImage: "/assets/images/home/banner-care.png",
    user,
    children,
    currentChild,
    quickActions: normalizeQuickActions(),
    goalCards: Array.isArray(dashboard.goals) ? dashboard.goals : [],
    questionnaireSummary: dashboard.questionnaireSummary || null
  };
}

function syncSessionFromHome(homeData) {
  sessionStore.setUser(homeData.user);
  sessionStore.setChildren(homeData.children);
  sessionStore.setCurrentChild(homeData.currentChild);
}

function fetchHome() {
  if (!hasWechatRuntime()) {
    const normalized = normalizeHomeResponse(fallback.getHomeFallback());
    syncSessionFromHome(normalized);
    return Promise.resolve(normalized);
  }

  return get(API_ROUTES.home.index)
    .then((data) => normalizeHomeResponse(data))
    .then((normalized) => {
      syncSessionFromHome(normalized);
      return normalized;
    });
}

module.exports = {
  normalizeQuickActions,
  getGreetingText,
  normalizeHomeResponse,
  fetchHome
};
