const API_BASE_URL = "http://localhost:8080";
const REQUEST_TIMEOUT_MS = 8000;

const API_ROUTES = {
  auth: {
    wxLogin: "/api/auth/wx-login"
  },
  home: {
    index: "/api/home"
  },
  ai: {
    chatPing: "/api/chat/ping",
    llmPing: "/api/llm/ping",
    childEvent: "/api/child-event"
  },
  article: {
    categories: "/api/article-category",
    list: "/api/article",
    detail(id) {
      return "/api/article/" + id;
    }
  },
  child: {
    list: "/api/child",
    detail(id) {
      return "/api/child/" + id;
    }
  },
  goal: {
    list: "/api/goal",
    week: "/api/goal/week",
    detail(id) {
      return "/api/goal/" + id;
    },
    progress(id) {
      return "/api/goal/" + id + "/progress";
    }
  },
  questionnaire: {
    list: "/api/questionnaire",
    submit(id) {
      return "/api/questionnaire/" + id + "/submit";
    }
  },
  report: {
    weekly: "/api/report/weekly",
    list: "/api/report"
  },
  user: {
    me: "/api/user/me",
    onboard: "/api/user/onboard",
    currentChild: "/api/user/current-child",
    settings: "/api/user-setting"
  },
  feedback: {
    create: "/api/feedback"
  }
};

module.exports = {
  API_BASE_URL,
  REQUEST_TIMEOUT_MS,
  API_ROUTES
};
