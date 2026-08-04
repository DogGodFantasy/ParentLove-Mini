const childService = require("../../services/domain/child");
const router = require("../../utils/router");
const formatUtil = require("../../utils/format");
const sessionStore = require("../../store/session");

const GRADE_OPTIONS = ["幼儿园", "一年级", "二年级", "三年级", "四年级", "五年级", "六年级"];
const DEFAULT_PICKER_BIRTHDAY = "2018-01-01";
const DEFAULT_GRADE = GRADE_OPTIONS[0];

function normalizeNameInput(value) {
  const raw = typeof value === "string" ? value : "";
  return Array.from(raw.replace(/\s+/g, "")).slice(0, 4).join("");
}

function getInputKey(event) {
  const currentDataset = event && event.currentTarget ? event.currentTarget.dataset : null;
  const targetDataset = event && event.target ? event.target.dataset : null;
  return (currentDataset && currentDataset.key) || (targetDataset && targetDataset.key) || "";
}

Page({
  data: {
    childId: "",
    gradeOptions: GRADE_OPTIONS,
    gradeIndex: 0,
    form: {
      name: "",
      gender: 0,
      birthday: DEFAULT_PICKER_BIRTHDAY,
      grade: DEFAULT_GRADE,
      currentFocus: "",
      notes: ""
    },
    pickerBirthdayValue: DEFAULT_PICKER_BIRTHDAY,
    displayedBirthday: formatUtil.formatDateCn(DEFAULT_PICKER_BIRTHDAY)
  },

  onLoad(options) {
    if (options && options.id) {
      this.setData({
        childId: options.id
      });
      this.prefillForm(options.id);
    }
  },

  prefillForm(childId) {
    const matchedChild = sessionStore
      .getChildren()
      .find((item) => String(item.id) === String(childId));

    if (!matchedChild) {
      return;
    }

    const birthday = matchedChild.birthday || DEFAULT_PICKER_BIRTHDAY;
    const grade = matchedChild.grade || DEFAULT_GRADE;
    const gradeIndex = Math.max(0, GRADE_OPTIONS.indexOf(grade));

    this.setData({
      form: {
        name: matchedChild.name || "",
        gender: typeof matchedChild.gender === "number" ? matchedChild.gender : Number(matchedChild.gender || 0),
        birthday,
        grade,
        currentFocus: matchedChild.currentFocus || matchedChild.tag || "",
        notes: matchedChild.notes || ""
      },
      displayedBirthday: formatUtil.formatDateCn(birthday),
      pickerBirthdayValue: birthday,
      gradeIndex
    });
  },

  onInput(event) {
    const key = getInputKey(event);
    if (!key) {
      return;
    }

    const value = event.detail.value || "";
    this.setData({
      ["form." + key]: key === "name" ? normalizeNameInput(value) : value
    });
  },

  onNameInput(event) {
    const value = event && event.detail ? event.detail.value || "" : "";
    this.setData({
      "form.name": normalizeNameInput(value)
    });
  },

  onSelectGender(event) {
    this.setData({
      "form.gender": Number(event.currentTarget.dataset.value)
    });
  },

  onBirthdayChange(event) {
    const birthday = event.detail.value || DEFAULT_PICKER_BIRTHDAY;
    this.setData({
      "form.birthday": birthday,
      pickerBirthdayValue: birthday,
      displayedBirthday: formatUtil.formatDateCn(birthday)
    });
  },

  onSelectGrade(event) {
    this.setData({
      "form.grade": event.currentTarget.dataset.grade || ""
    });
  },

  onGradeChange(event) {
    const gradeIndex = Number(event.detail.value || 0);
    const safeIndex = Number.isFinite(gradeIndex) ? gradeIndex : 0;
    this.setData({
      gradeIndex: safeIndex,
      "form.grade": GRADE_OPTIONS[safeIndex] || ""
    });
  },

  getValidatedName() {
    const name = (this.data.form.name || "").trim();
    const length = Array.from(name).length;

    if (length < 2 || length > 4) {
      wx.showToast({
        title: "姓名需为2到4个字符",
        icon: "none"
      });
      return null;
    }

    return name;
  },

  buildPayload() {
    const name = this.getValidatedName();
    if (!name) {
      return null;
    }

    if (!this.data.form.birthday) {
      wx.showToast({
        title: "请选择生日",
        icon: "none"
      });
      return null;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(this.data.form.birthday)) {
      wx.showToast({
        title: "生日格式为YYYY-MM-DD",
        icon: "none"
      });
      return null;
    }

    return {
      name,
      gender: this.data.form.gender,
      birthday: this.data.form.birthday,
      grade: this.data.form.grade,
      currentFocus: this.data.form.currentFocus,
      notes: this.data.form.notes
    };
  },

  onSubmit() {
    const payload = this.buildPayload();
    if (!payload) {
      return Promise.resolve();
    }

    return childService.saveChild(payload, this.data.childId)
      .then(() => {
        wx.showToast({
          title: "孩子资料已保存",
          icon: "none"
        });
        setTimeout(() => {
          router.safeNavigateBack("/pages/child/list");
        }, 400);
      })
      .catch((error) => {
        wx.showToast({
          title: error && error.message ? error.message : "保存失败",
          icon: "none"
        });
      });
  }
});
