function buildAiReply(userText) {
  const topic = userText || "最近的小事";

  return {
    id: "assistant-" + Date.now(),
    role: "assistant",
    text:
      "听起来你已经在认真照顾孩子了。关于“" +
      topic +
      "”，我们可以先不急着一下子解决全部问题，先挑一个最容易开始的小步骤，今晚只陪孩子完成第一步就好。"
  };
}

module.exports = {
  buildAiReply
};
