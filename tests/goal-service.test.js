const test = require("node:test");
const assert = require("node:assert/strict");

const goalService = require("../services/domain/goal");

test("normalizeGoalList keeps loggedToday and calculates progress percent", () => {
  const list = goalService.normalizeGoalList([
    {
      id: 10,
      childId: 1,
      title: "阅读绘本",
      targetValue: 7,
      currentValue: 3,
      loggedToday: true
    }
  ]);

  assert.equal(list[0].percent, 43);
  assert.equal(list[0].progressPercent, 43);
  assert.equal(list[0].loggedToday, true);
  assert.equal(list[0].unit, "次");
});

test("normalizeGoalList accepts snake case weekly goal response", () => {
  const list = goalService.normalizeGoalList([
    {
      id: 10,
      child_id: 1,
      title: "阅读绘本",
      target_value: 7,
      current_value: 3,
      progress_percent: 43,
      logged_today: true
    }
  ]);

  assert.equal(list[0].childId, 1);
  assert.equal(list[0].targetValue, 7);
  assert.equal(list[0].currentValue, 3);
  assert.equal(list[0].progressPercent, 43);
  assert.equal(list[0].percent, 43);
  assert.equal(list[0].loggedToday, true);
  assert.equal(list[0].ringRightDegree, 155);
  assert.equal(list[0].ringLeftDegree, 0);
});

test("buildHomeGoalCards limits to three goals and appends add card when under limit", () => {
  const cards = goalService.buildHomeGoalCards([
    { id: 1, title: "阅读", targetValue: 7, currentValue: 2 },
    { id: 2, title: "运动", targetValue: 5, currentValue: 1 }
  ], 101);

  assert.equal(cards.length, 3);
  assert.equal(cards[2].isAddCard, true);
  assert.equal(cards[2].childId, 101);
});

test("buildGoalPayload follows backend goal api shape", () => {
  assert.deepEqual(goalService.buildGoalPayload({
    childId: "101",
    title: " 阅读绘本 ",
    targetValue: "5",
    description: "ignored",
    unit: "ignored"
  }), {
    child_id: 101,
    title: "阅读绘本",
    target_value: 5
  });
});

test("buildGoalProgressPayload follows backend snake case api shape", () => {
  assert.deepEqual(goalService.buildGoalProgressPayload({
    progressValue: "1",
    note: "完成一次"
  }), {
    progress_value: 1,
    note: "完成一次"
  });
});
