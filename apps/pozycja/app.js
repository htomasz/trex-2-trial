App({
  globalData: { param: null },
  onCreate(param) {
    this.globalData.param = param // what the face passed when it opened the app (page/ui.js reads it)
  },
  onDestroy() {}
})
