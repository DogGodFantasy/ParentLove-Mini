const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const childEditPagePath = require.resolve("../pages/child/edit");
const childDomainPath = require.resolve("../services/domain/child");
const routerPath = require.resolve("../utils/router");
const sessionStorePath = require.resolve("../store/session");

const childEditWxml = fs.readFileSync(path.join(__dirname, "..", "pages", "child", "edit.wxml"), "utf8");

function loadChildEditPage({ saveChild, options, children }) {
  delete require.cache[childEditPagePath];
  delete require.cache[childDomainPath];
  delete require.cache[routerPath];
  delete require.cache[sessionStorePath];

  const childDomain = require(childDomainPath);
  const router = require(routerPath);
  const sessionStore = require(sessionStorePath);
  const routerCalls = [];
  const toastCalls = [];
  const timeoutCalls = [];

  childDomain.saveChild = saveChild;
  sessionStore.resetSession();
  sessionStore.setChildren(children || []);
  router.safeNavigateBack = (url) => {
    routerCalls.push(url);
  };

  global.wx = {
    showToast(options) {
      toastCalls.push(options);
    }
  };

  global.setTimeout = (fn, delay) => {
    timeoutCalls.push(delay);
    fn();
    return 1;
  };

  let pageConfig = null;
  global.Page = function registerPage(options) {
    pageConfig = options;
    return options;
  };

  require(childEditPagePath);

  const instance = {
    data: JSON.parse(JSON.stringify(pageConfig.data)),
    setData(update) {
      Object.keys(update).forEach((key) => {
        if (key.indexOf(".") > -1) {
          const parts = key.split(".");
          let target = this.data;
          while (parts.length > 1) {
            const part = parts.shift();
            target = target[part];
          }
          target[parts[0]] = update[key];
        } else {
          this.data[key] = update[key];
        }
      });
    }
  };

  Object.keys(pageConfig).forEach((key) => {
    if (typeof pageConfig[key] === "function") {
      instance[key] = pageConfig[key];
    }
  });

  if (typeof instance.onLoad === "function") {
    instance.onLoad(options || {});
  }

  return { page: instance, routerCalls, toastCalls, timeoutCalls };
}

function cleanupGlobals() {
  delete global.Page;
  delete global.wx;
  delete global.setTimeout;
}

test("child edit page provides direct text inputs and permanent native pickers", () => {
  assert.match(childEditWxml, /<input class="form-input" maxlength="4"[\s\S]*value="\{\{form\.name\}\}" bindinput="onNameInput" bindblur="onNameInput"/);
  assert.match(childEditWxml, /<textarea class="form-textarea"[\s\S]*data-key="currentFocus" value="\{\{form\.currentFocus\}\}" bindinput="onInput"/);
  assert.match(childEditWxml, /<textarea class="form-textarea form-textarea-notes"[\s\S]*data-key="notes" value="\{\{form\.notes\}\}" bindinput="onInput"/);
  assert.match(childEditWxml, /<picker mode="date" value="\{\{pickerBirthdayValue\}\}" bindchange="onBirthdayChange">/);
  assert.match(childEditWxml, /<picker mode="selector" range="\{\{gradeOptions\}\}" value="\{\{gradeIndex\}\}" bindchange="onGradeChange">/);
  assert.doesNotMatch(childEditWxml, /editor-mask/);
  assert.doesNotMatch(childEditWxml, /wx:for="\{\{genderOptions\}\}"/);
  assert.match(childEditWxml, /data-value="0"[\s\S]*女孩/);
  assert.match(childEditWxml, /data-value="1"[\s\S]*男孩/);
  assert.doesNotMatch(childEditWxml, /gender = 0/);
  assert.doesNotMatch(childEditWxml, /gender = 1/);
});

test("child edit page initializes native grade selector safely", () => {
  const { page } = loadChildEditPage({
    saveChild() {
      return Promise.resolve({});
    }
  });

  assert.deepEqual(page.data.gradeOptions, ["幼儿园", "一年级", "二年级", "三年级", "四年级", "五年级", "六年级"]);
  assert.equal(page.data.gradeIndex, 0);

  cleanupGlobals();
});

test("child edit page defaults native picker values into the form", () => {
  const { page } = loadChildEditPage({
    saveChild() {
      return Promise.resolve({});
    }
  });

  assert.equal(page.data.form.birthday, "2018-01-01");
  assert.equal(page.data.pickerBirthdayValue, "2018-01-01");
  assert.equal(page.data.form.grade, page.data.gradeOptions[0]);
  assert.equal(page.data.gradeIndex, 0);

  cleanupGlobals();
});

test("child edit page accepts a three-character name from its direct input handler", async () => {
  let savedName = "";
  const { page } = loadChildEditPage({
    saveChild(payload) {
      savedName = payload.name;
      return Promise.resolve(payload);
    }
  });

  page.onNameInput({
    detail: { value: "小西瓜" }
  });

  await page.onSubmit();

  assert.equal(page.data.form.name, "小西瓜");
  assert.equal(savedName, "小西瓜");

  cleanupGlobals();
});

test("child edit page prefills form when editing an existing child", () => {
  const { page } = loadChildEditPage({
    saveChild() {
      return Promise.resolve({});
    },
    options: {
      id: "18"
    },
    children: [
      {
        id: 18,
        name: "小宇",
        gender: 1,
        birthday: "2018-05-01",
        grade: "一年级",
        currentFocus: "阅读",
        notes: "喜欢恐龙"
      }
    ]
  });

  assert.equal(page.data.childId, "18");
  assert.equal(page.data.form.name, "小宇");
  assert.equal(page.data.form.gender, 1);
  assert.equal(page.data.form.birthday, "2018-05-01");
  assert.equal(page.data.form.grade, "一年级");
  assert.equal(page.data.form.currentFocus, "阅读");
  assert.equal(page.data.form.notes, "喜欢恐龙");
  assert.equal(page.data.displayedBirthday, "2018年05月01日");

  cleanupGlobals();
});

test("child edit page submits required child profile payload", async () => {
  const { page, routerCalls, toastCalls, timeoutCalls } = loadChildEditPage({
    saveChild(payload, id) {
      assert.equal(id, "");
      assert.deepEqual(payload, {
        name: "小西瓜",
        gender: 0,
        birthday: "2018-05-01",
        grade: "三年级",
        currentFocus: "阅读",
        notes: "喜欢恐龙"
      });
      return Promise.resolve({
        id: 12,
        ...payload
      });
    }
  });

  page.onInput({
    currentTarget: { dataset: { key: "name" } },
    detail: { value: "小西瓜" }
  });
  page.onSelectGender({
    currentTarget: { dataset: { value: "0" } }
  });
  page.onBirthdayChange({
    detail: { value: "2018-05-01" }
  });
  page.onGradeChange({
    detail: { value: 3 }
  });
  page.onInput({
    currentTarget: { dataset: { key: "currentFocus" } },
    detail: { value: "阅读" }
  });
  page.onInput({
    currentTarget: { dataset: { key: "notes" } },
    detail: { value: "喜欢恐龙" }
  });

  await page.onSubmit();

  assert.equal(toastCalls[0].title, "孩子资料已保存");
  assert.equal(timeoutCalls[0], 400);
  assert.equal(routerCalls[0], "/pages/child/list");

  cleanupGlobals();
});

test("child edit page validates name and defensively validates missing birthday", async () => {
  const { page, toastCalls } = loadChildEditPage({
    saveChild() {
      return Promise.resolve({});
    }
  });

  page.setData({
    "form.name": "A"
  });
  await page.onSubmit();

  assert.match(toastCalls[0].title, /2到4个字符/);

  page.setData({
    "form.name": "小南",
    "form.birthday": ""
  });
  await page.onSubmit();

  assert.match(toastCalls[1].title, /生日/);

  cleanupGlobals();
});

test("child edit page keeps the editor page open when saving fails", async () => {
  const { page, routerCalls, toastCalls } = loadChildEditPage({
    saveChild() {
      return Promise.reject(new Error("无法连接到服务器"));
    }
  });

  page.setData({
    "form.name": "小南"
  });

  await page.onSubmit();

  assert.equal(routerCalls.length, 0);
  assert.equal(toastCalls.at(-1).title, "无法连接到服务器");

  cleanupGlobals();
});
