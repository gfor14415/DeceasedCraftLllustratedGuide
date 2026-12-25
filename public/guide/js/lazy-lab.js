/* 3D 模型 / 生物观察室 / 武备展示台 / 配方：按需加载，不减少内容。 */
(function () {
  "use strict";
  var GROUPS = {
    lab: [
      "./js/machine-book.js",
      "./data/specimen-index.js",
      "./data/lab-audio.js",
      "./data/lab-strikes.js",
      "./js/fauna.js",
      "./js/armory.js"
    ],
    craft: [
      "./data/craft.js",
      "./data/vehicle-build.js"
    ]
  };
  var state = {};
  function load(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error("载入失败: " + src)); };
      document.head.appendChild(s);
    });
  }
  function ensure(name) {
    if (state[name] && state[name].done) return Promise.resolve();
    if (!state[name]) {
      state[name] = { done: false, promise: (async function () {
        var files = GROUPS[name] || [];
        if (window.WZ_LOAD_SCRIPT_GROUP) await window.WZ_LOAD_SCRIPT_GROUP(files);
        else for (var i = 0; i < files.length; i++) await load(files[i]);
        state[name].done = true;
        window.dispatchEvent(new Event("wz-" + name + "-ready"));
      })() };
    }
    return state[name].promise;
  }
  window.WZ_ENSURE_LAB = function () { return ensure("lab"); };
  window.WZ_ENSURE_CRAFT = function () { return ensure("craft"); };
})();
