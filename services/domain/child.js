const { get, post, put, del, hasWechatRuntime } = require("../api/request");
const { API_ROUTES } = require("../../config/api");
const fallback = require("../../mocks/fallback");
const sessionStore = require("../../store/session");
const assetMap = require("../../utils/asset-map");
const formatUtil = require("../../utils/format");

function getGenderLabel(gender) {
  if (gender === 0 || gender === "0" || gender === "female") {
    return "女孩";
  }

  if (gender === 1 || gender === "1" || gender === "male") {
    return "男孩";
  }

  return "";
}

function normalizeChild(child) {
  const source = child || {};
  const birthdayLabel = source.birthdayLabel || formatUtil.formatDateCn(source.birthday);
  const ageLabel = source.ageLabel || source.age || formatUtil.formatAgeLabel(source.birthday);

  return Object.assign({}, source, {
    avatarSrc: source.avatarSrc || source.avatarUrl || assetMap.getChildAvatarByGender(source.gender),
    genderLabel: source.genderLabel || getGenderLabel(source.gender),
    birthdayLabel,
    ageLabel,
    age: source.age || ageLabel,
    grade: source.grade || "",
    currentFocus: source.currentFocus || source.tag || "",
    notes: source.notes || ""
  });
}

function getFallbackChildren() {
  return fallback.getHomeFallback().children.map(normalizeChild);
}

function fetchChildren() {
  if (!hasWechatRuntime()) {
    const list = getFallbackChildren();
    sessionStore.setChildren(list);
    return Promise.resolve(list);
  }

  return get(API_ROUTES.child.list)
    .then((list) => {
      const result = (Array.isArray(list) ? list : []).map(normalizeChild);
      sessionStore.setChildren(result);
      return result;
    })
    .catch(() => {
      const list = getFallbackChildren();
      sessionStore.setChildren(list);
      return list;
    });
}

function saveChild(payload, id) {
  if (!hasWechatRuntime()) {
    return Promise.resolve(
      Object.assign(
        {
          id: id || Date.now()
        },
        payload
      )
    );
  }

  return id
    ? put(API_ROUTES.child.detail(id), payload)
    : post(API_ROUTES.child.list, payload);
}

function removeChildFromSession(id) {
  const remainingChildren = sessionStore
    .getChildren()
    .filter((item) => String(item.id) !== String(id));
  const currentChild = sessionStore.getCurrentChild();

  sessionStore.setChildren(remainingChildren);
  if (currentChild && String(currentChild.id) === String(id)) {
    sessionStore.setCurrentChild(null);
  }
}

function deleteChild(id) {
  if (id === undefined || id === null || id === "") {
    return Promise.reject(new Error("Child id is required"));
  }

  if (!hasWechatRuntime()) {
    removeChildFromSession(id);
    return Promise.resolve();
  }

  return del(API_ROUTES.child.detail(id)).then((result) => {
    removeChildFromSession(id);
    return result;
  });
}

function switchCurrentChild(childId) {
  const children = sessionStore.getChildren();
  const matchedChild = children.find((item) => String(item.id) === String(childId)) || null;
  sessionStore.setCurrentChild(matchedChild);
  return Promise.resolve(matchedChild);
}

module.exports = {
  normalizeChild,
  fetchChildren,
  saveChild,
  deleteChild,
  switchCurrentChild
};
