const test = require("node:test");
const assert = require("node:assert/strict");

const childService = require("../services/domain/child");
const sessionStore = require("../store/session");

test("normalizeChild builds detailed fields for child cards", () => {
  const child = childService.normalizeChild({
    id: 5,
    name: "Tom",
    gender: 1,
    birthday: "2018-05-01",
    grade: "一年级",
    currentFocus: "阅读",
    notes: "喜欢恐龙"
  });

  assert.match(child.avatarSrc, /boy-default\.png$/);
  assert.equal(child.genderLabel, "男孩");
  assert.equal(child.birthdayLabel, "2018年05月01日");
  assert.match(child.ageLabel, /\d+岁/);
  assert.equal(child.currentFocus, "阅读");
  assert.equal(child.notes, "喜欢恐龙");
});

test("fetchChildren returns card-ready detailed children", async () => {
  const list = await childService.fetchChildren();

  assert.equal(Array.isArray(list), true);
  assert.ok(list.length > 0);
  assert.ok(list.every((item) => typeof item.avatarSrc === "string" && item.avatarSrc.length > 0));
  assert.ok(list.every((item) => typeof item.genderLabel === "string"));
  assert.ok(list.every((item) => typeof item.birthdayLabel === "string"));
});

test("switchCurrentChild updates local session without calling the removed backend route", async () => {
  const requestCalls = [];
  global.wx = {
    request(options) {
      requestCalls.push(options);
      options.success({
        data: {
          code: 0,
          data: {}
        }
      });
    }
  };

  sessionStore.resetSession();
  sessionStore.setChildren([
    { id: 1, name: "小南" },
    { id: 2, name: "小北" }
  ]);

  const currentChild = await childService.switchCurrentChild(2);

  assert.equal(currentChild.id, 2);
  assert.equal(sessionStore.getCurrentChild().id, 2);
  assert.equal(requestCalls.length, 0);

  delete global.wx;
});

test("deleteChild sends the child delete request and clears deleted session data", async () => {
  const requestCalls = [];
  global.wx = {
    request(options) {
      requestCalls.push(options);
      options.success({
        data: {
          code: 0,
          data: null
        }
      });
    }
  };

  sessionStore.resetSession();
  sessionStore.setChildren([
    { id: 1, name: "小南" },
    { id: 2, name: "小北" }
  ]);
  sessionStore.setCurrentChild({ id: 1, name: "小南" });

  await childService.deleteChild(1);

  assert.equal(requestCalls.length, 1);
  assert.equal(requestCalls[0].method, "DELETE");
  assert.equal(requestCalls[0].url, "http://localhost:8080/api/child/1");
  assert.deepEqual(sessionStore.getChildren(), [{ id: 2, name: "小北" }]);
  assert.equal(sessionStore.getCurrentChild(), null);

  delete global.wx;
});
