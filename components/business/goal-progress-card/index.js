Component({
  properties: {
    item: {
      type: Object,
      value: {}
    }
  },

  methods: {
    onPunch() {
      if (this.data.item && !this.data.item.loggedToday) {
        this.triggerEvent("punch", this.data.item);
      }
    },

    onAdd() {
      this.triggerEvent("add", this.data.item);
    }
  }
});
