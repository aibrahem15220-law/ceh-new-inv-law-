(function () {
  try {
    var desc = Object.getOwnPropertyDescriptor(window, 'fetch');
    if (desc && desc.get && !desc.set && desc.configurable) {
      var origGet = desc.get;
      var customFetch = null;
      Object.defineProperty(window, 'fetch', {
        configurable: true,
        enumerable: desc.enumerable,
        get: function () {
          return customFetch || origGet.call(window);
        },
        set: function (fn) {
          if (typeof fn === 'function') customFetch = fn;
        },
      });
    }
  } catch (_) {}

  window.addEventListener(
    'error',
    function (e) {
      if (
        e &&
        typeof e.filename === 'string' &&
        e.filename.indexOf('chrome-extension://') === 0
      ) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    },
    true
  );
})();
