const childService = require("../../services/domain/child");
const router = require("../../utils/router");
const sessionStore = require("../../store/session");

Page({
  data: {
    list: [],
    currentChildId: "",
    showDeleteModal: false,
    deleteTarget: null,
    deleteName: "",
    deleting: false
  },

  onShow() {
    this.loadPage();
  },

  loadPage() {
    childService.fetchChildren().then((list) => {
      const currentChild = sessionStore.getCurrentChild();
      this.setData({
        list,
        currentChildId: currentChild ? currentChild.id : ""
      });
    });
  },

  onAdd() {
    router.safeNavigateTo("/pages/child/edit");
  },

  onEdit(event) {
    router.safeNavigateTo("/pages/child/edit?id=" + event.currentTarget.dataset.id);
  },

  onDelete(event) {
    const id = event.currentTarget.dataset.id;
    const deleteTarget = this.data.list.find((item) => String(item.id) === String(id));

    if (!deleteTarget) {
      return;
    }

    this.setData({
      showDeleteModal: true,
      deleteTarget,
      deleteName: "",
      deleting: false
    });
  },

  onDeleteNameInput(event) {
    const value = event && event.detail ? event.detail.value || "" : "";
    this.setData({
      deleteName: value
    });
  },

  onCancelDelete() {
    if (this.data.deleting) {
      return;
    }

    this.setData({
      showDeleteModal: false,
      deleteTarget: null,
      deleteName: ""
    });
  },

  onStopPropagation() {},

  onConfirmDelete() {
    const deleteTarget = this.data.deleteTarget;
    if (this.data.deleting || !deleteTarget) {
      return Promise.resolve();
    }

    const typedName = String(this.data.deleteName || "").trim();
    const childName = String(deleteTarget.name || "").trim();
    if (typedName !== childName) {
      wx.showToast({
        title: "删除确认姓名不一致",
        icon: "none"
      });
      return Promise.resolve();
    }

    this.setData({
      deleting: true
    });

    return childService.deleteChild(deleteTarget.id)
      .then(() => {
        this.setData({
          showDeleteModal: false,
          deleteTarget: null,
          deleteName: "",
          deleting: false
        });
        wx.showToast({
          title: "孩子已删除",
          icon: "none"
        });
        this.loadPage();
      })
      .catch((error) => {
        this.setData({
          deleting: false
        });
        wx.showToast({
          title: (error && error.message) || "删除失败",
          icon: "none"
        });
      });
  },

  onUse(event) {
    const id = event.currentTarget.dataset.id;
    childService.switchCurrentChild(id).then(() => {
      this.loadPage();
      wx.showToast({
        title: "已切换当前孩子",
        icon: "none"
      });
    });
  }
});
