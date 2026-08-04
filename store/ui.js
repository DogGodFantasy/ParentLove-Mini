const state = {
  pageLoadingMap: {},
  pageErrorMap: {}
};

function setPageLoading(pageKey, loading) {
  state.pageLoadingMap[pageKey] = !!loading;
}

function getPageLoading(pageKey) {
  return !!state.pageLoadingMap[pageKey];
}

function setPageError(pageKey, error) {
  state.pageErrorMap[pageKey] = error || "";
}

function getPageError(pageKey) {
  return state.pageErrorMap[pageKey] || "";
}

function clearPageState(pageKey) {
  delete state.pageLoadingMap[pageKey];
  delete state.pageErrorMap[pageKey];
}

module.exports = {
  setPageLoading,
  getPageLoading,
  setPageError,
  getPageError,
  clearPageState
};
