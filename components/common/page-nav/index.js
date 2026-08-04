const router = require("../../../utils/router");

Component({
  properties: {
    title: {
      type: String,
      value: ""
    },
    subtitle: {
      type: String,
      value: ""
    },
    fallbackUrl: {
      type: String,
      value: "/pages/profile/index"
    }
  },

  methods: {
    onBack() {
      router.safeNavigateBack(this.data.fallbackUrl);
    }
  }
});
