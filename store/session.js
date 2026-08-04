const state = {
  token: "",
  user: null,
  currentChild: null,
  children: []
};

function setToken(token) {
  state.token = token || "";
}

function getToken() {
  return state.token;
}

function setUser(user) {
  state.user = user || null;
}

function getUser() {
  return state.user;
}

function setCurrentChild(child) {
  state.currentChild = child || null;
}

function getCurrentChild() {
  return state.currentChild;
}

function setChildren(children) {
  state.children = Array.isArray(children) ? children.slice() : [];
}

function getChildren() {
  return state.children.slice();
}

function hydrateSession(payload) {
  if (!payload || typeof payload !== "object") {
    return;
  }
  setToken(payload.token);
  setUser(payload.user);
  setCurrentChild(payload.currentChild);
  setChildren(payload.children);
}

function resetSession() {
  state.token = "";
  state.user = null;
  state.currentChild = null;
  state.children = [];
}

module.exports = {
  setToken,
  getToken,
  setUser,
  getUser,
  setCurrentChild,
  getCurrentChild,
  setChildren,
  getChildren,
  hydrateSession,
  resetSession
};
