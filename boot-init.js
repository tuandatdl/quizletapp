// Cơ chế tự động dọn sạch Service Worker cũ & cache rác
(function () {
  var meta = typeof document !== 'undefined'
    ? document.querySelector('meta[name="lexis-build-hash"]')
    : null;
  var CURRENT_SW_VERSION = (meta && meta.getAttribute('content')) || 'v2.9.54';
  var LS_KEY = 'lexis_sw_cleanup_version';
  var PRESERVED_CACHES = new Set([
    'piper-voices-v1',
    'tutrinh-local-tts-models-v1',
    'lexis-audio-cache-v1',
    'lexis-dictionary-audio-v1',
    'lexis-toeic-exams-v1',
    'lexis-content-offline-v1',
    'lexis-external-assets-v1',
    'lexis-wasm-runtime-v1',
    'transformers-cache',
  ]);

  try {
    if (!localStorage.getItem(LS_KEY) || localStorage.getItem(LS_KEY) !== CURRENT_SW_VERSION) {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then(function (registrations) {
          for (var i = 0; i < registrations.length; i += 1) {
            registrations[i].update();
          }
        });
      }
      if ('caches' in window) {
        caches.keys().then(function (keys) {
          for (var j = 0; j < keys.length; j += 1) {
            var key = keys[j];
            if (
              !PRESERVED_CACHES.has(key) &&
              /^(?:lexis-static-|lexis-data-|lexis-sync-|tutrinh-)/i.test(key)
            ) {
              caches.delete(key);
            }
          }
        });
      }
      localStorage.setItem(LS_KEY, CURRENT_SW_VERSION);
    }
  } catch (e) {}
})();

// Cơ chế phục hồi chống kẹt Service Worker / skeleton tĩnh (1 lần/phiên, chỉ khi online)
(function () {
  var RECOVERY_KEY = 'lexis_sw_boot_recovery_v1';
  var RECOVERY_TIMEOUT_MS = 10000;
  var recovering = false;

  function recoverStaleBoot() {
    if (recovering) return;
    if (window.__LEXIS_APP_MOUNTED__) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    try {
      if (window.sessionStorage.getItem(RECOVERY_KEY) === '1') return;
      window.sessionStorage.setItem(RECOVERY_KEY, '1');
    } catch (e) {
      return;
    }
    recovering = true;
    var doReload = function () {
      try {
        window.location.reload();
      } catch (e) {}
    };
    if (
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      navigator.serviceWorker &&
      typeof navigator.serviceWorker.getRegistrations === 'function'
    ) {
      navigator.serviceWorker
        .getRegistrations()
        .then(function (regs) {
          return Promise.allSettled(
            regs.map(function (reg) {
              return reg.unregister();
            })
          );
        })
        .catch(function () {})
        .finally(doReload);
    } else {
      doReload();
    }
  }

  window.addEventListener(
    'error',
    function (event) {
      var target = event && event.target;
      if (target && target.tagName === 'SCRIPT') {
        var src = target.getAttribute ? target.getAttribute('src') || '' : target.src || '';
        if (src.indexOf('/assets/') !== -1) {
          recoverStaleBoot();
        }
      }
    },
    true
  );

  window.setTimeout(function () {
    if (!window.__LEXIS_APP_MOUNTED__ && document.querySelector('.skeleton-wrapper')) {
      recoverStaleBoot();
    }
  }, RECOVERY_TIMEOUT_MS);
})();

// Ngăn chặn lỗi uncaught promise do Extension trình duyệt chèn vào (như M_ID, onboarding.js)
window.addEventListener('unhandledrejection', function (event) {
  try {
    var reason = (event && event.reason ? String(event.reason.stack || event.reason.message || event.reason) : '').toLowerCase();
    if (
      reason.indexOf('onboarding.js') !== -1 ||
      reason.indexOf('chrome-extension://') !== -1 ||
      reason.indexOf('moz-extension://') !== -1 ||
      reason.indexOf('safari-extension://') !== -1 ||
      reason.indexOf('eppiocemhmnlbhjplcgkofciiegomcon') !== -1 ||
      reason.indexOf('contentscript.js') !== -1 ||
      reason.indexOf("reading 'm_id'") !== -1 ||
      reason.indexOf('m_id') !== -1
    ) {
      event.preventDefault();
    }
  } catch (e) {}
});

// GitHub Pages Single Page App Redirect Receiver
(function (l) {
  if (l && l.search && l.search[1] === '/') {
    var decoded = l.search.slice(1).split('&').map(function (s) {
      return s.replace(/~and~/g, '&');
    }).join('?');
    window.history.replaceState(
      null,
      null,
      l.pathname.slice(0, -1) + decoded + l.hash
    );
  }
})(window.location);

// Anti-FOUC Theme Bootstrap
(function () {
  try {
    var raw = localStorage.getItem('lexis_theme') || localStorage.getItem('tutrinh_theme');
    var theme = (raw === 'light' || raw === 'dark' || raw === 'system') ? raw : 'dark';
    var isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  } catch (e) {}
})();

// Async CSS Loader (CSP-safe replacement for inline onload handler)
(function () {
  function promote(link) {
    if (link && link.rel === 'preload') {
      link.rel = 'stylesheet';
    }
  }
  if (typeof document !== 'undefined') {
    document.addEventListener(
      'load',
      function (event) {
        var target = event && event.target;
        if (target && target.tagName === 'LINK' && target.getAttribute && target.getAttribute('data-async-css') === 'true') {
          promote(target);
        }
      },
      true
    );
    var activateAll = function () {
      var links = document.querySelectorAll('link[rel="preload"][as="style"][data-async-css="true"]');
      for (var i = 0; i < links.length; i += 1) {
        promote(links[i]);
      }
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', activateAll, { once: true });
    } else {
      activateAll();
    }
  }
})();
