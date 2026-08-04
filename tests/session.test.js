const test = require("node:test");
const assert = require("node:assert/strict");
const session = require("../store/session");

test("session store persists token and current child in memory", () => {
  session.resetSession();
  session.setToken("demo-token");
  session.setCurrentChild({ id: 12, name: "Mia" });

  assert.equal(session.getToken(), "demo-token");
  assert.deepEqual(session.getCurrentChild(), { id: 12, name: "Mia" });
});
