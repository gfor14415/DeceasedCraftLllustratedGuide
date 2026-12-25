/* 3D 模型 / 生物观察室 / 武备展示台：按需加载，不减少内容。 */
(function () {
  "use strict";
  var FILES = [
    "./js/machine-book.js",
    "./data/specimen-index.js",
    "./data/lab-audio.js",
    "./data/lab-strikes.js",
    "./js/fauna.js",
    "./js/armory.js"
  ];
  var promise = null, loaded = false;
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
  window.WZ_ENSURE_LAB = function () {
    if (loaded) return Promise.resolve();
    if (!promise) {
      promise = (async function () {
        for (var i = 0; i < FILES.length; i++) await load(FILES[i]);
        loaded = true;
        window.dispatchEvent(new Event("wz-lab-ready"));
      })();
    }
    return promise;
  };
})();
