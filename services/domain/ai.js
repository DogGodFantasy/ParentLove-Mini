const { get, post, hasWechatRuntime } = require("../api/request");
const { API_ROUTES } = require("../../config/api");
const fallback = require("../../mocks/fallback");
const mockAi = require("../../mocks/ai");

function buildMockReply(text) {
  return Promise.resolve(mockAi.buildAiReply(text));
}

function fetchAiBootData() {
  const base = fallback.getAiConversationFallback();

  if (!hasWechatRuntime()) {
    return Promise.resolve(
      Object.assign({}, base, {
        chatStatus: "mock",
        llmStatus: "mock"
      })
    );
  }

  return Promise.allSettled([
    get(API_ROUTES.ai.chatPing, {}, {
      showError: false
    }),
    get(API_ROUTES.ai.llmPing, {}, {
      showError: false
    })
  ]).then((results) =>
    Object.assign({}, base, {
      chatStatus: results[0].status === "fulfilled" ? "ready" : "fallback",
      llmStatus: results[1].status === "fulfilled" ? "ready" : "fallback"
    })
  );
}

function saveAsChildEvent(payload) {
  if (!hasWechatRuntime()) {
    return Promise.resolve(payload);
  }
  return post(API_ROUTES.ai.childEvent, payload);
}

module.exports = {
  buildMockReply,
  fetchAiBootData,
  saveAsChildEvent
};
