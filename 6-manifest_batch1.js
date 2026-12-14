/* Games manifest (batch 1: 12 games) */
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
    "id": "tetris",
    "category": "action",
    "title": "تيترس",
    "desc": "رتّب القطع المتساقطة وأكمل صفوفاً كاملة قبل أن تصل إلى الأعلى.",
    "path": "tetris.html",
    "cat": "speed",
    "resultSentence": "إيدك سريعة",
    "recordSentence": "كسرت رقمك!",
    "bestLabel": "أفضل نتيجة",
    "unit": "نقطة",
    "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.25\" y=\"13.5\" width=\"5.5\" height=\"5.5\" rx=\"1.6\"/><rect x=\"8.75\" y=\"13.5\" width=\"5.5\" height=\"5.5\" rx=\"1.6\"/><rect x=\"8.75\" y=\"8\" width=\"5.5\" height=\"5.5\" rx=\"1.6\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"14.25\" y=\"8\" width=\"6.5\" height=\"5.5\" rx=\"1.6\"/></svg>"
  },
  {
    "id": "mines",
    "category": "thinking",
    "title": "كانسة الألغام",
    "desc": "اكشف كل المربعات الآمنة في أسرع وقت دون أن تفتح لغماً.",
    "path": "mines.html",
    "cat": "challenge",
    "resultSentence": "مخك شغال",
    "recordSentence": "كسرت رقمك!",
    "bestLabel": "أسرع وقت",
    "unit": "ثانية",
    "lower": true,
    "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12.6\" r=\"6.6\"/><circle cx=\"12\" cy=\"12.6\" r=\"2.1\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M12 6V3.2M12 22v-2.8M5.4 12.6H2.6M21.4 12.6h-2.8\"/></svg>"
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
    "id": "bird",
    "category": "action",
    "title": "الطائر",
    "desc": "اضغط لترتفع بالطائر واعبر بين الأنابيب دون أن تصطدم.",
    "path": "bird.html",
    "cat": "speed",
    "resultSentence": "إيدك سريعة",
    "recordSentence": "كسرت رقمك!",
    "bestLabel": "أفضل نتيجة",
    "unit": "أنبوب",
    "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"10.2\" cy=\"12\" r=\"5.2\"/><path d=\"M15.4 12l4.2 1.7-4.2 1.7\"/><path d=\"M7.6 9.6c2.2-.7 4.1.3 4.8 2.2\"/></svg>"
  },
  {
    "id": "simon",
    "category": "thinking",
    "title": "سيمون",
    "desc": "شاهد تسلسل الألوان وكرّره. يطول التسلسل في كل جولة.",
    "path": "simon.html",
    "cat": "memory",
    "resultSentence": "ذاكرتك حديد",
    "recordSentence": "كسرت رقمك!",
    "bestLabel": "أطول تسلسل",
    "unit": "خطوة",
    "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"7.4\" cy=\"7.4\" r=\"3.5\"/><circle cx=\"16.6\" cy=\"7.4\" r=\"3.5\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"7.4\" cy=\"16.6\" r=\"3.5\"/><circle cx=\"16.6\" cy=\"16.6\" r=\"3.5\"/></svg>"
  },
  {
    "id": "domino",
    "category": "thinking",
    "title": "الدومينو",
    "desc": "العب الدومينو ضد الكمبيوتر: صِل الأرقام المتشابهة وأفرغ يدك قبل الخصم.",
    "path": "domino.html",
    "cat": "mind",
    "resultSentence": "كسبتها",
    "recordSentence": "كسرت رقمك!",
    "bestLabel": "أطول سلسلة فوز",
    "unit": "فوز",
    "icon": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.25\" y=\"8.75\" width=\"8\" height=\"6.5\" rx=\"1.8\"/><path d=\"M7.25 9.2v5.6\"/><circle cx=\"5.2\" cy=\"12\" r=\".85\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"9.3\" cy=\"12\" r=\".85\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"12.75\" y=\"8.75\" width=\"8\" height=\"6.5\" rx=\"1.8\" fill=\"currentColor\" stroke=\"none\"/></svg>"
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
