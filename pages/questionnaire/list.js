const questionnaireService = require("../../services/domain/questionnaire");
const router = require("../../utils/router");

Page({
  data: {
    list: []
  },

  onShow() {
    questionnaireService.fetchQuestionnaires().then((list) => {
      this.setData({ list });
    });
  },

  onTapItem(event) {
    router.safeNavigateTo("/pages/questionnaire/detail?id=" + event.currentTarget.dataset.id);
  }
});
