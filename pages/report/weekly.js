const reportService = require("../../services/domain/report");

Page({
  data: {
    report: {
      rangeLabel: "",
      metrics: []
    }
  },

  onShow() {
    reportService.fetchWeeklyReport().then((report) => {
      this.setData({ report });
    });
  }
});
