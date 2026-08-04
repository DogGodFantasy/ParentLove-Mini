Component({
  options: {
    multipleSlots: true
  },

  properties: {
    list: {
      type: Array,
      value: []
    },
    currentId: {
      type: String,
      value: ""
    }
  },

  methods: {
    onSelect(event) {
      this.triggerEvent("select", {
        id: event.currentTarget.dataset.id
      });
    }
  }
});
