const { buildAiReply } = require("./ai");
const assetMap = require("../utils/asset-map");

function enrichChild(child) {
  return {
    ...child,
    avatarSrc: child.avatarUrl || assetMap.getChildAvatarByGender(child.gender)
  };
}

function enrichArticle(item, index) {
  return {
    ...item,
    coverImage: item.coverUrl || assetMap.getArticleCoverByIndex(index)
  };
}

function enrichUser(user) {
  return {
    ...user,
    avatarSrc: user.avatarUrl || assetMap.getParentAvatarByGender(user.gender)
  };
}

function getAiConversationFallback() {
  return {
    messages: [
      {
        id: "assistant-welcome",
        role: "assistant",
        text: "你好，Lily。我会先陪你把眼前的育儿困扰说清楚，再一起找一个温和、可执行的下一步。"
      }
    ],
    quickPrompts: [
      "孩子最近写作业很拖延，我该怎么开始陪他？",
      "他一写作业就生气，我怎么回应更稳妥？",
      "亲子沟通总容易顶起来，怎么缓和一点？",
      "我最近很疲惫，怎么先照顾好自己？"
    ],
    suggestReply: buildAiReply
  };
}

function getHomeFallback() {
  return {
    user: enrichUser({
      id: 1,
      nickname: "Lily",
      avatarUrl: "",
      slogan: "陪伴孩子，也照顾自己"
    }),
    children: [
      enrichChild({
        id: 101,
        name: "小宇",
        gender: "male",
        ageLabel: "7岁",
        grade: "一年级",
        currentFocus: "作业拖延",
        avatarText: "宇"
      }),
      enrichChild({
        id: 102,
        name: "安安",
        gender: "female",
        ageLabel: "3岁",
        grade: "幼儿园",
        currentFocus: "情绪表达",
        avatarText: "安"
      })
    ],
    currentChild: enrichChild({
      id: 101,
      name: "小宇",
      gender: "male",
      ageLabel: "7岁",
      grade: "一年级",
      currentFocus: "作业拖延",
      avatarText: "宇"
    }),
    weeklyDashboard: {
      goals: [
        { id: 1, title: "作业启发", currentValue: 4, targetValue: 7, unit: "次", percent: 57, tip: "本周还差 3 次" },
        { id: 2, title: "情绪表达", currentValue: 3, targetValue: 5, unit: "次", percent: 60, tip: "本周还差 2 次" },
        { id: 3, title: "亲子沟通", currentValue: 2, targetValue: 3, unit: "次", percent: 68, tip: "继续保持回应节奏" }
      ],
      questionnaireSummary: {
        title: "家长问卷",
        statusText: "2 份待完成"
      }
    },
    quickActions: [
      { key: "ai", title: "和 AI 聊聊", desc: "说说最近的困扰", iconText: "AI", iconImage: "/assets/images/icons/robot-card.png", url: "/pages/ai/index" },
      { key: "article", title: "看看案例/文章", desc: "学习温和的方法", iconText: "文", iconImage: "/assets/images/icons/book-card.png", url: "/pages/community/index" },
      { key: "report", title: "本周进度回顾", desc: "查看最近记录", iconText: "报", iconImage: "/assets/images/icons/calendar-card.png", url: "/pages/report/weekly" },
      { key: "questionnaire", title: "不知道从哪开始", desc: "从问卷找到起点", iconText: "问", iconImage: "/assets/images/icons/compass-card.png", url: "/pages/questionnaire/list" }
    ]
  };
}

function getArticleFallback() {
  return {
    categories: [
      { id: 0, name: "推荐" },
      { id: 1, name: "情绪管理" },
      { id: 2, name: "学习与习惯" },
      { id: 3, name: "亲子沟通" },
      { id: 4, name: "成长发展" }
    ],
    list: [
      enrichArticle({
        id: 1001,
        title: "孩子写作业拖延？先别急着催",
        summary: "很多时候不是孩子不配合，而是开始这件事太难了。",
        categoryName: "学习与习惯",
        viewCount: 5200,
        coverColor: "#F4D9AF"
      }, 0),
      enrichArticle({
        id: 1002,
        title: "帮助孩子表达情绪，比压住情绪更重要",
        summary: "先接住情绪，再教孩子怎么说出来。",
        categoryName: "情绪管理",
        viewCount: 3800,
        coverColor: "#F5C6B5"
      }, 1),
      enrichArticle({
        id: 1003,
        title: "亲子冲突之后，怎么把关系慢慢拉回来",
        summary: "冲突不是关系结束，修复才是关系变深的机会。",
        categoryName: "亲子沟通",
        viewCount: 3300,
        coverColor: "#CFE5D7"
      }, 2)
    ]
  };
}

function getProfileFallback() {
  return {
    user: enrichUser({
      id: 1,
      nickname: "Lily",
      avatarUrl: "",
      slogan: "陪伴孩子，也照顾自己"
    }),
    weeklyReport: {
      rangeLabel: "6/03 - 6/09",
      metrics: [
        { key: "homework", label: "作业启发", score: 57, trendText: "进步中" },
        { key: "emotion", label: "情绪表达", score: 72, trendText: "很稳中" },
        { key: "communication", label: "亲子沟通", score: 68, trendText: "良好" }
      ]
    }
  };
}

function getQuestionnaireFallback() {
  return [
    { id: 3001, title: "本周家庭沟通小问卷", statusText: "待完成", questionCount: 6 },
    { id: 3002, title: "孩子情绪表达观察", statusText: "已完成", questionCount: 8 }
  ];
}

module.exports = {
  getAiConversationFallback,
  getHomeFallback,
  getArticleFallback,
  getProfileFallback,
  getQuestionnaireFallback
};
