const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const wxml = fs.readFileSync(path.join(__dirname, "..", "pages", "child", "list.wxml"), "utf8");
const wxss = fs.readFileSync(path.join(__dirname, "..", "pages", "child", "list.wxss"), "utf8");
const childListJs = fs.readFileSync(path.join(__dirname, "..", "pages", "child", "list.js"), "utf8");
const appJson = fs.readFileSync(path.join(__dirname, "..", "app.json"), "utf8");

test("child list page uses detailed vertical cards", () => {
  assert.match(wxml, /child-list-card/);
  assert.match(wxml, /child-detail-grid/);
  assert.match(wxml, /item\.genderLabel/);
  assert.match(wxml, /item\.birthdayLabel/);
  assert.match(wxml, /item\.ageLabel/);
  assert.match(wxml, /item\.grade/);
  assert.match(wxml, /item\.currentFocus/);
  assert.match(wxml, /item\.notes/);
  assert.match(wxss, /\.child-detail-grid/);
  assert.match(wxss, /\.child-detail-item/);
});

test("child edit page route is restored for redesigned child profile form", () => {
  assert.match(appJson, /pages\/child\/edit/);
  assert.match(childListJs, /pages\/child\/edit/);
  assert.doesNotMatch(childListJs, /重新设计中/);
});

test("child list requires the child name before a delete request", () => {
  assert.match(wxml, /bindtap="onDelete"/);
  assert.match(wxml, /wx:if="\{\{showDeleteModal\}\}"/);
  assert.match(wxml, /bindinput="onDeleteNameInput"/);
  assert.match(wxml, /bindtap="onConfirmDelete"/);
  assert.match(childListJs, /childService\.deleteChild/);
  assert.match(childListJs, /删除确认姓名不一致/);
  assert.match(wxss, /\.delete-modal-mask/);
});
