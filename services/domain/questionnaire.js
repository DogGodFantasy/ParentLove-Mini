const { get, post, hasWechatRuntime } = require("../api/request");
const { API_ROUTES } = require("../../config/api");
const fallback = require("../../mocks/fallback");

function fetchQuestionnaires() {
  if (!hasWechatRuntime()) {
    return Promise.resolve(fallback.getQuestionnaireFallback());
  }
  return get(API_ROUTES.questionnaire.list).catch(() => fallback.getQuestionnaireFallback());
}

function fetchQuestionnaireDetail(id) {
  return fetchQuestionnaires().then((list) => {
    const found = list.find((item) => String(item.id) === String(id));
    if (found) {
      return Object.assign({}, found, {
        questions: [
          { key: "q1", title: "这周你最想改善的亲子场景是什么？", type: "textarea" },
          { key: "q2", title: "孩子最近最常出现的情绪是？", type: "input" }
        ]
      });
    }
    return null;
  });
}

function submitQuestionnaire(id, payload) {
  if (!hasWechatRuntime()) {
    return Promise.resolve({ id, payload });
  }
  return post(API_ROUTES.questionnaire.submit(id), payload);
}

module.exports = {
  fetchQuestionnaires,
  fetchQuestionnaireDetail,
  submitQuestionnaire
};
