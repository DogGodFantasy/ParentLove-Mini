Component({
  properties: {
    child: Object,
    active: Boolean
  },
  methods: {
    onTap() {
      this.triggerEvent("select", { id: this.data.child.id });
    }
  }
});
