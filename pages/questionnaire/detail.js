const questionnaireService = require("../../services/domain/questionnaire");
const router = require("../../utils/router");

Page({
  data: {
    detail: null,
    answers: {}
  },

  onLoad(options) {
    questionnaireService.fetchQuestionnaireDetail(options.id).then((detail) => {
      this.setData({ detail });
    });
  },

  onInput(event) {
    const key = event.currentTarget.dataset.key;
    this.setData({
      ["answers." + key]: event.detail.value
    });
  },

  onSubmit() {
    const detail = this.data.detail;
    questionnaireService.submitQuestionnaire(detail.id, this.data.answers).then(() => {
      wx.showToast({
        title: "问卷已提交",
        icon: "none"
      });
      setTimeout(() => {
        router.safeNavigateBack("/pages/questionnaire/list");
      }, 400);
    });
  }
});
