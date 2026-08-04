Component({
  properties: {
    suggestion: {
      type: Object,
      value: {}
    }
  },

  methods: {
    onAction(event) {
      this.triggerEvent("action", {
        key: event.currentTarget.dataset.key,
        suggestion: this.data.suggestion
      });
    }
  }
});
