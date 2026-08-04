const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const wxml = fs.readFileSync(path.join(__dirname, "..", "components", "business", "action-grid", "index.wxml"), "utf8");
const wxss = fs.readFileSync(path.join(__dirname, "..", "components", "business", "action-grid", "index.wxss"), "utf8");

test("action grid uses banner-like visual-and-copy card layout", () => {
  assert.match(wxml, /action-card-main/);
  assert.match(wxml, /action-visual/);
  assert.match(wxml, /action-visual-image/);
  assert.doesNotMatch(wxml, /action-icon-shell/);
  assert.match(wxml, /<image wx:if="\{\{item\.iconImage\}\}" class="action-visual-image" src="\{\{item\.iconImage\}\}" mode="aspectFit"><\/image>/);
  assert.match(wxml, /<view wx:else class="action-visual action-visual-fallback">\{\{item\.iconText\}\}<\/view>/);
  assert.match(wxss, /\.action-card-main/);
  assert.match(wxss, /justify-content:\s*space-between/);
  assert.match(wxss, /\.action-visual-image/);
  assert.match(wxss, /\.action-copy/);
});
