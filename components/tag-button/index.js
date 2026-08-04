Component({
  properties: {
    text: String,
    active: Boolean,
    type: {
      type: String,
      value: "default"
    }
  },
  methods: {
    onTap() {
      this.triggerEvent("tap", { text: this.data.text });
    }
  }
});
