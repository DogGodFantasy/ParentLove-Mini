const test = require("node:test");
const assert = require("node:assert/strict");
const fallback = require("../mocks/fallback");

test("fallback returns ai session payload when chat api is unavailable", () => {
  const result = fallback.getAiConversationFallback();

  assert.equal(Array.isArray(result.messages), true);
  assert.equal(result.messages[0].role, "assistant");
  assert.equal(Array.isArray(result.quickPrompts), true);
});
