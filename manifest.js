/* Preview build: five games only (generated from the full manifest). */
window.CATEGORIES = [
  {
    "id": "thinking",
    "title": "تفكير وذكاء"
  },
  {
    "id": "action",
    "title": "سرعة وحركة"
  }
];

window.GAMES = [
  {
    "id": "2048",
    "category": "thinking",
    "title": "٢٠٤٨",
    "desc": "حرّك المربعات واجمع المتشابه منها حتى تصل إلى ٢٠٤٨.",
    "path": "2048.html",
    "cat": "numbers",
    "endCondition": "board",
    "resultSentence": "حسابك مظبوط",
    "recordSentence": "كسرت رقمك!",
    "unit": "نقطة",
    "bestLabel": "أفضل نتيجة",
    "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.25\" y=\"3.25\" width=\"7.5\" height=\"7.5\" rx=\"2.2\"/><rect x=\"13.25\" y=\"3.25\" width=\"7.5\" height=\"7.5\" rx=\"2.2\"/><rect x=\"3.25\" y=\"13.25\" width=\"7.5\" height=\"7.5\" rx=\"2.2\"/><rect x=\"13.25\" y=\"13.25\" width=\"7.5\" height=\"7.5\" rx=\"2.2\" fill=\"currentColor\" stroke=\"none\"/></svg>"
  },
  {
    "id": "xo",
    "category": "thinking",
    "title": "إكس أو",
    "desc": "ثلاثة في صف واحد، مع صديق على نفس الجهاز أو ضد الكمبيوتر.",
    "path": "xo.html",
    "cat": "mind",
    "resultSentence": "كسبتها",
    "recordSentence": "كسرت رقمك!",
    "bestLabel": "أطول سلسلة فوز",
    "unit": "فوز",
    "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4.5 9 L11 15.5 M11 9 L4.5 15.5\"/><circle cx=\"16.75\" cy=\"12.25\" r=\"4.35\"/></svg>"
  },
  {
    "id": "memory",
    "category": "thinking",
    "title": "لعبة الذاكرة",
    "desc": "اقلب البطاقات وطابق كل حرفين متشابهين بأقل عدد من المحاولات.",
    "path": "memory.html",
    "cat": "memory",
    "endCondition": "board",
    "resultSentence": "عاش يا غاوي",
    "recordSentence": "كسرت رقمك!",
    "bestLabel": "أقل محاولات",
    "unit": "محاولة",
    "lower": true,
    "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.25\" y=\"4.75\" width=\"7\" height=\"14.5\" rx=\"2.2\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"13.75\" y=\"4.75\" width=\"7\" height=\"14.5\" rx=\"2.2\"/><path d=\"M17.25 9.5v5.5 M14.5 12.25h5.5\"/></svg>"
  },
  {
    "id": "snake",
    "category": "action",
    "title": "الثعبان",
    "desc": "كُل التفاح واكبر، ولا تصطدم بالحائط أو بجسمك.",
    "path": "snake.html",
    "cat": "speed",
    "resultSentence": "إيدك سريعة",
    "recordSentence": "كسرت رقمك!",
    "unit": "نقطة",
    "bestLabel": "أفضل نتيجة",
    "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 19.5h4.75a4 4 0 0 0 0-8H8.5a4 4 0 0 1 0-8h4.75\"/><circle cx=\"17.25\" cy=\"3.5\" r=\"2\" fill=\"currentColor\" stroke=\"none\"/></svg>"
  },
  {
    "id": "breakout",
    "category": "action",
    "title": "كسر الطوب",
    "desc": "حرّك المضرب وأعد الكرة لتكسر كل الطوب قبل أن تخسر.",
    "path": "breakout.html",
    "cat": "speed",
    "resultSentence": "إيدك سريعة",
    "recordSentence": "كسرت رقمك!",
    "unit": "نقطة",
    "bestLabel": "أفضل نتيجة",
    "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.25\" y=\"3.75\" width=\"5.25\" height=\"3.25\" rx=\"1.4\"/><rect x=\"9.4\" y=\"3.75\" width=\"5.25\" height=\"3.25\" rx=\"1.4\"/><rect x=\"15.5\" y=\"3.75\" width=\"5.25\" height=\"3.25\" rx=\"1.4\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"12\" cy=\"12.5\" r=\"1.9\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"7.25\" y=\"17.5\" width=\"9.5\" height=\"2.75\" rx=\"1.35\" fill=\"currentColor\" stroke=\"none\"/></svg>"
  },
  {
    "id": "whack",
    "category": "action",
    "title": "ضرب الخلد",
    "desc": "اضغط على الخلد كلما ظهر قبل أن يختفي. ثلاثون ثانية فقط.",
    "path": "whack.html",
    "cat": "speed",
    "endCondition": "time",
    "resultSentence": "عاش يا غاوي",
    "recordSentence": "كسرت رقمك!",
    "bestLabel": "أفضل نتيجة",
    "unit": "ضربة",
    "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6.6 18.4c0-4.3 2.4-7.2 5.4-7.2s5.4 2.9 5.4 7.2\"/><circle cx=\"9.9\" cy=\"14.6\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"14.1\" cy=\"14.6\" r=\".9\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M10.7 16.6c.8.6 1.8.6 2.6 0\"/><path d=\"M3.5 20.6h17\"/></svg>"
  },
  {
    "id": "word",
    "category": "thinking",
    "title": "رتّب الكلمة",
    "desc": "رتّب الحروف المبعثرة لتكوين كلمات عربية صحيحة في ستين ثانية.",
    "path": "word.html",
    "cat": "words",
    "endCondition": "time",
    "resultSentence": "عاش يا غاوي",
    "recordSentence": "كسرت رقمك!",
    "bestLabel": "أكثر كلمات",
    "unit": "كلمة",
    "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.25\" y=\"4.25\" width=\"5\" height=\"5\" rx=\"1.4\"/><rect x=\"9.5\" y=\"4.25\" width=\"5\" height=\"5\" rx=\"1.4\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"15.75\" y=\"4.25\" width=\"5\" height=\"5\" rx=\"1.4\"/><path d=\"M3.25 15.5h17.5 M3.25 19.5h11\"/></svg>"
  }
];
