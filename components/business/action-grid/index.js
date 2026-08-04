Component({
  properties: {
    items: {
      type: Array,
      value: []
    }
  },

  methods: {
    onTap(event) {
      this.triggerEvent("tap", event.currentTarget.dataset.item);
    }
  }
});
