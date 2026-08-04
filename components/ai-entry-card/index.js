Component({
  properties: {
    childName: String,
    title: String,
    desc: String,
    buttonText: String
  },
  methods: {
    onStart() {
      this.triggerEvent("start");
    }
  }
});
