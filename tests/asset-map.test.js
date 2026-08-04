const test = require("node:test");
const assert = require("node:assert/strict");

const assetMap = require("../utils/asset-map");

test("asset map returns gender-specific child avatar fallbacks", () => {
  assert.match(assetMap.getChildAvatarByGender("male"), /boy-default\.png$/);
  assert.match(assetMap.getChildAvatarByGender("female"), /girl-default\.png$/);
  assert.match(assetMap.getChildAvatarByGender(1), /boy-default\.png$/);
  assert.match(assetMap.getChildAvatarByGender(0), /girl-default\.png$/);
  assert.match(assetMap.getChildAvatarByGender(""), /profile-default\.png$/);
});

test("asset map returns gender-specific parent avatar fallbacks", () => {
  assert.match(assetMap.getParentAvatarByGender(0), /mother\.png$/);
  assert.match(assetMap.getParentAvatarByGender(1), /father\.png$/);
  assert.match(assetMap.getParentAvatarByGender("female"), /mother\.png$/);
  assert.match(assetMap.getParentAvatarByGender("male"), /father\.png$/);
  assert.match(assetMap.getParentAvatarByGender(""), /profile-default\.png$/);
});

test("asset map returns local article cover fallback", () => {
  assert.match(assetMap.getArticleCoverByIndex(0), /article-cover-1\.png$/);
  assert.match(assetMap.getArticleCoverByIndex(1), /article-cover-2\.png$/);
});
