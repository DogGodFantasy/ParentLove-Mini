const children = [
  {
    id: "child-1",
    name: "小宇",
    age: "7岁",
    grade: "一年级",
    tag: "写作业拖延",
    avatar: "/assets/images/avatars/child-boy.png",
    active: true
  },
  {
    id: "child-2",
    name: "安安",
    age: "3岁",
    grade: "幼儿园",
    tag: "情绪表达",
    avatar: "/assets/images/avatars/child-girl.png",
    active: false
  }
];

const quickProblems = ["孩子发脾气", "写作业拖延", "不愿上学", "睡前困难", "亲子冲突", "我忍不住吼孩子"];

const parentMoods = [
  { key: "calm", text: "平静", icon: "🍃" },
  { key: "tired", text: "疲惫", icon: "🪫" },
  { key: "anxious", text: "焦虑", icon: "🌧️" },
  { key: "guilty", text: "内疚", icon: "🧡" },
  { key: "angry", text: "生气", icon: "🔥" }
];

const articleCategories = ["推荐", "情绪管理", "学习与习惯", "亲子沟通", "成长发展"];

const articles = [
  {
    id: "article-1",
    title: "孩子写作业拖延：先了解背后的原因",
    desc: "拖延不一定是懒，很多时候是开始太难。",
    tag: "学习与习惯",
    readCount: "5.2k",
    cover: "/assets/images/home/article-homework.png"
  },
  {
    id: "article-2",
    title: "3个方法，帮助孩子更好表达情绪",
    desc: "先接住情绪，再引导表达，关系会更稳。",
    tag: "情绪管理",
    readCount: "3.8k",
    cover: "/assets/images/home/article-emotion.png"
  },
  {
    id: "article-3",
    title: "睡前困难怎么办？建立温柔而有效的睡前仪式",
    desc: "稳定的小仪式，能帮孩子更安心入睡。",
    tag: "成长发展",
    readCount: "4.1k",
    cover: "/assets/images/home/article-sleep.png"
  }
];

const chatQuickPrompts = [
  "小宇最近写作业总是拖延，怎么办？",
  "他一写作业就发脾气，我该怎么做？",
  "我和小宇沟通总有冲突，怎么办？",
  "换个话题聊聊"
];

module.exports = {
  children,
  quickProblems,
  parentMoods,
  articleCategories,
  articles,
  chatQuickPrompts
};
