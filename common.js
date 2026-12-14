/* Ghawy Games — shared helpers: Arabic digits, swipe input, canvas fitting.
   Anything that is remembered about a player lives in store.js, not here. */
(function () {
  var AR = '٠١٢٣٤٥٦٧٨٩';

  /* الأعداد في العربية: ١ مفرد، ٢ مثنى، ٣–١٠ جمع، ١١ فأكثر مفرد.
     الضمير acc بيطلب المفرد المنصوب (حاجزاً) في الجمل اللي محتاجة كده. */
  var COUNTS = {
    'محاولة': ['محاولة', 'محاولتين', 'محاولات'],
    'حركة': ['حركة', 'حركتين', 'حركات'],
    'نقطة': ['نقطة', 'نقطتين', 'نقاط'],
    'ثانية': ['ثانية', 'ثانيتين', 'ثواني'],
    'دقيقة': ['دقيقة', 'دقيقتين', 'دقائق'],
    'ضغطة': ['ضغطة', 'ضغطتين', 'ضغطات'],
    'ضربة': ['ضربة', 'ضربتين', 'ضربات'],
    'خطوة': ['خطوة', 'خطوتين', 'خطوات'],
    'كلمة': ['كلمة', 'كلمتين', 'كلمات'],
    'جولة': ['جولة', 'جولتين', 'جولات'],
    'مرة': ['مرة', 'مرتين', 'مرات'],
    'هدف': ['هدف', 'هدفين', 'أهداف'],
    'إجابة': ['إجابة', 'إجابتين', 'إجابات'],
    'بالون': ['بالون', 'بالونين', 'بالونات'],
    'لوح': ['لوح', 'لوحين', 'ألواح', 'لوحاً'],
    'قطعة': ['قطعة', 'قطعتين', 'قطع'],
    'ثمرة': ['ثمرة', 'ثمرتين', 'ثمار'],
    'حاجز': ['حاجز', 'حاجزين', 'حواجز', 'حاجزاً'],
    'متاهة': ['متاهة', 'متاهتين', 'متاهات'],
    'تبادل': ['تبادل', 'تبادلين', 'تبادلات'],
    'سلة': ['سلة', 'سلتين', 'سلال'],
    'مفتاح': ['مفتاح', 'مفتاحين', 'مفاتيح', 'مفتاحاً'],
    'أنبوب': ['أنبوب', 'أنبوبين', 'أنابيب', 'أنبوباً'],
    'فوز': ['فوز', 'فوزين', 'فوزات'],
    'متر': ['متر', 'مترين', 'أمتار'],
    'جزء من الثانية': ['جزء من الثانية', 'جزأين من الثانية', 'أجزاء من الثانية']
  };

  var GG = {
    /* 2048 -> ٢٠٤٨ */
    ar: function (n) {
      return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; });
    },

    /* plural(8, 'محاولة') -> محاولات · plural(12, 'محاولة') -> محاولة */
    plural: function (n, unit, acc) {
      var forms = COUNTS[unit];
      if (!forms) return unit;
      n = +n;
      if (n === 2) return forms[1];
      if (n >= 3 && n <= 10) return forms[2];
      return (acc && forms[3]) ? forms[3] : forms[0];
    },

    onSwipe: function (el, cb) {
      var sx = 0, sy = 0, tracking = false;
      el.addEventListener('touchstart', function (e) {
        if (e.touches.length !== 1) return;
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
        tracking = true;
      }, { passive: true });
      el.addEventListener('touchmove', function (e) {
        if (tracking && e.cancelable) e.preventDefault();
      }, { passive: false });
      el.addEventListener('touchend', function (e) {
        if (!tracking) return;
        tracking = false;
        var t = e.changedTouches[0];
        var dx = t.clientX - sx, dy = t.clientY - sy;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
        cb(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
      }, { passive: true });
      el.addEventListener('touchcancel', function () { tracking = false; }, { passive: true });
    },

    /* Sizes a canvas to its box in CSS pixels with a device-pixel-ratio buffer. */
    fitCanvas: function (canvas, maxW, maxH) {
      var box = canvas.parentElement.getBoundingClientRect();
      var w = Math.min(box.width || maxW, maxW);
      var h = Math.min(box.height || maxH, maxH);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      var ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w: w, h: h, ctx: ctx };
    },

    /* Fires cb on window resize, debounced by a frame. */
    onResize: function (cb) {
      var t = null;
      window.addEventListener('resize', function () {
        if (t) cancelAnimationFrame(t);
        t = requestAnimationFrame(cb);
      });
    }
  };

  /* عدادات النتيجة بأرقام لاتينية: أوضح على الشاشات الصغيرة من الأرقام العربية
     اللي بتتلخبط في القراءة. النصوص العربية التانية تفضل بأرقامها العربية. */
  function latinCounters() {
    var map = {};
    '٠١٢٣٤٥٦٧٨٩'.split('').forEach(function (c, i) { map[c] = String(i); });
    function fix(el) {
      if (!el || !/[٠-٩]/.test(el.textContent)) return;
      el.textContent = el.textContent.replace(/[٠-٩]/g, function (c) { return map[c]; });
    }
    function sweep() {
      Array.prototype.forEach.call(document.querySelectorAll('.statcard__v, .panel__score, .panel__score b, #seoBest, .clock'), fix);
    }
    if (document.readyState !== 'loading') sweep();
    document.addEventListener('DOMContentLoaded', sweep);
    try { new MutationObserver(sweep).observe(document.body, { childList: true, subtree: true, characterData: true }); } catch (e) {}
  }
  latinCounters();
  window.GG = GG;
})();
