Component({
  properties: {
    report: {
      type: Object,
      value: {}
    }
  },

  methods: {
    onTap() {
      this.triggerEvent("tap");
    }
  }
});
