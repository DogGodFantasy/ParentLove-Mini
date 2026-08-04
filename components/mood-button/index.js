Component({
  properties: {
    icon: String,
    text: String,
    active: Boolean
  },
  methods: {
    onTap() {
      this.triggerEvent("tap");
    }
  }
});
