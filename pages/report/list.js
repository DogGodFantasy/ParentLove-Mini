const reportService = require("../../services/domain/report");
const router = require("../../utils/router");

Page({
  data: {
    list: []
  },

  onShow() {
    reportService.fetchReportList().then((list) => {
      this.setData({ list });
    });
  },

  onTapItem() {
    router.safeNavigateTo("/pages/report/weekly");
  }
});
