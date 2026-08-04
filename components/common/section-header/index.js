Component({
  properties: {
    title: String,
    actionText: String
  },

  methods: {
    onTapAction() {
      this.triggerEvent("action");
    }
  }
});
