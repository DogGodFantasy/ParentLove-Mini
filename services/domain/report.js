const { get, hasWechatRuntime } = require("../api/request");
const { API_ROUTES } = require("../../config/api");
const fallback = require("../../mocks/fallback");

function normalizeWeeklyReport(payload) {
  const source = payload || fallback.getProfileFallback().weeklyReport;
  return {
    rangeLabel: source.rangeLabel || "",
    metrics: Array.isArray(source.metrics) ? source.metrics.slice(0, 3) : []
  };
}

function fetchWeeklyReport() {
  if (!hasWechatRuntime()) {
    return Promise.resolve(normalizeWeeklyReport());
  }
  return get(API_ROUTES.report.weekly)
    .then(normalizeWeeklyReport)
    .catch(() => normalizeWeeklyReport());
}

function fetchReportList() {
  if (!hasWechatRuntime()) {
    return Promise.resolve([
      { id: 1, title: "第 23 周报告", rangeLabel: "6/03 - 6/09" },
      { id: 2, title: "第 22 周报告", rangeLabel: "5/27 - 6/02" }
    ]);
  }
  return get(API_ROUTES.report.list).catch(() => [
    { id: 1, title: "第 23 周报告", rangeLabel: "6/03 - 6/09" },
    { id: 2, title: "第 22 周报告", rangeLabel: "5/27 - 6/02" }
  ]);
}

module.exports = {
  normalizeWeeklyReport,
  fetchWeeklyReport,
  fetchReportList
};
