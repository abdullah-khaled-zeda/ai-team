/* فريق المساعدين — PWA محلية بالكامل: Gemini + Groq + OpenRouter + Pollinations */
(function () {
  'use strict';

  var LS = {
    key: function (p) { return 'team.key.' + p; },
    model: function (p) { return 'team.model.' + p; },
    state: 'team.state.v2'
  };

  var PROVIDERS = {
    gemini: { label: 'Gemini', needsKey: true },
    groq: { label: 'Groq', needsKey: true },
    openrouter: { label: 'OpenRouter', needsKey: true },
    pollinations: { label: 'Pollinations', needsKey: false }
  };

  var MODELS = {
    gemini: ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.5-flash', 'gemini-3-flash-preview', 'gemini-flash-latest', 'gemini-2.5-flash', 'gemini-2.0-flash'],
    groq: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'moonshotai/kimi-k2-instruct', 'openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'gemma2-9b-it'],
    openrouter: ['moonshotai/kimi-k2:free', 'z-ai/glm-4.5-air:free', 'nvidia/nemotron-nano-9b-v2:free', 'deepseek/deepseek-chat-v3-0324:free', 'qwen/qwen-2.5-72b-instruct:free', 'meta-llama/llama-3.3-70b-instruct:free', 'google/gemma-3-27b-it:free', 'mistralai/mistral-small-3.2-24b-instruct:free']
  };
  var PAID = ['ChatGPT — OpenAI', 'Claude — Anthropic', 'Midjourney', 'DALL·E / Sora — OpenAI', 'Runway (فيديو)', 'ElevenLabs (صوت)'];

  /* سجل المزوّدين: wired=true يعني اتوصّل فعليًا بالجروب، test=شكل اختبار المفتاح */
  var REG = [
    { id: 'gemini', name: 'Google Gemini', wired: true, keyUrl: 'https://aistudio.google.com/app/apikey', test: { url: 'https://generativelanguage.googleapis.com/v1beta/models?key=', style: 'query' } },
    { id: 'groq', name: 'Groq', wired: true, keyUrl: 'https://console.groq.com/keys', test: { url: 'https://api.groq.com/openai/v1/models', style: 'bearer' } },
    { id: 'openrouter', name: 'OpenRouter', wired: true, keyUrl: 'https://openrouter.ai/keys', test: { url: 'https://openrouter.ai/api/v1/key', style: 'bearer' } },
    { id: 'openai', name: 'OpenAI (ChatGPT)', wired: true, keyUrl: 'https://platform.openai.com/api-keys', test: { url: 'https://api.openai.com/v1/models', style: 'bearer' } },
    { id: 'anthropic', name: 'Anthropic (Claude)', wired: true, keyUrl: 'https://console.anthropic.com/settings/keys', test: { url: 'https://api.anthropic.com/v1/models', style: 'anthropic' } },
    { id: 'mistral', name: 'Mistral', wired: true, keyUrl: 'https://console.mistral.ai/api-keys', test: { url: 'https://api.mistral.ai/v1/models', style: 'bearer' } },
    { id: 'together', name: 'Together AI', wired: true, keyUrl: 'https://api.together.xyz/settings/api-keys', test: { url: 'https://api.together.xyz/v1/models', style: 'bearer' } },
    { id: 'huggingface', name: 'Hugging Face', wired: true, keyUrl: 'https://huggingface.co/settings/tokens', test: { url: 'https://huggingface.co/api/whoami-v2', style: 'bearer' } },
    { id: 'fireworks', name: 'Fireworks AI', wired: true, keyUrl: 'https://fireworks.ai/account/api-keys', test: { url: 'https://api.fireworks.ai/inference/v1/models', style: 'bearer' } },
    { id: 'xai', name: 'xAI (Grok)', wired: true, keyUrl: 'https://console.x.ai', test: { url: 'https://api.x.ai/v1/models', style: 'bearer' } },
    { id: 'perplexity', name: 'Perplexity', wired: true, keyUrl: 'https://www.perplexity.ai/settings/api', test: null },
    { id: 'cohere', name: 'Cohere', wired: true, keyUrl: 'https://dashboard.cohere.com/api-keys', test: { url: 'https://api.cohere.com/v1/models', style: 'bearer' } },
    { id: 'deepl', name: 'DeepL (ترجمة)', wired: false, keyUrl: 'https://www.deepl.com/pro-api', test: { url: 'https://api-free.deepl.com/v2/usage', style: 'deepl' } },
    { id: 'elevenlabs', name: 'ElevenLabs (صوت)', wired: false, keyUrl: 'https://elevenlabs.io/app/settings/api-keys', test: { url: 'https://api.elevenlabs.io/v1/user', style: 'xi' } },
    { id: 'stability', name: 'Stability AI (صور)', wired: false, keyUrl: 'https://platform.stability.ai/account/keys', test: { url: 'https://api.stability.ai/v1/user/account', style: 'bearer' } },
    { id: 'replicate', name: 'Replicate (صور)', wired: false, keyUrl: 'https://replicate.com/account/api-tokens', test: { url: 'https://api.replicate.com/v1/account', style: 'bearer' } },
    { id: 'ideogram', name: 'Ideogram (صور)', wired: false, keyUrl: 'https://ideogram.ai/manage-api', test: null },
    { id: 'recraft', name: 'Recraft (صور)', wired: false, keyUrl: 'https://www.recraft.ai/profile/api', test: null },
    { id: 'clipdrop', name: 'Clipdrop (صور)', wired: false, keyUrl: 'https://clipdrop.co/apis', test: null },
    { id: 'fal', name: 'Fal.ai (صور)', wired: false, keyUrl: 'https://fal.ai/dashboard/keys', test: null },
    { id: 'runware', name: 'Runware (صور)', wired: false, keyUrl: 'https://runware.ai', test: null },
    { id: 'luma', name: 'Luma (فيديو)', wired: false, keyUrl: 'https://lumalabs.ai/dashboard/api-keys', test: null },
    { id: 'runway', name: 'Runway (فيديو)', wired: false, keyUrl: 'https://dev.runwayml.com', test: null },
    { id: 'pika', name: 'Pika (فيديو)', wired: false, keyUrl: 'https://pika.art', test: null },
    { id: 'heygen', name: 'HeyGen (فيديو)', wired: false, keyUrl: 'https://app.heygen.com/settings/api', test: null },
    { id: 'did', name: 'D-ID (فيديو)', wired: false, keyUrl: 'https://studio.d-id.com/account-settings', test: null },
    { id: 'tavus', name: 'Tavus (فيديو)', wired: false, keyUrl: 'https://platform.tavus.io', test: null },
    { id: 'deepgram', name: 'Deepgram (صوت)', wired: false, keyUrl: 'https://console.deepgram.com', test: null },
    { id: 'assemblyai', name: 'AssemblyAI (صوت)', wired: false, keyUrl: 'https://www.assemblyai.com/dashboard/api-keys', test: null }
  ];
  var REG_BY = {};
  REG.forEach(function (r) { REG_BY[r.id] = r; });
  var TEXT_ORDER = ['gemini', 'groq', 'openrouter', 'openai', 'anthropic', 'mistral', 'together', 'huggingface', 'fireworks', 'xai', 'perplexity', 'cohere'];

  /* ---------------- الفريق ---------------- */
  var COMMON = 'قواعد الكتابة: اكتب بالعربي المصري الواضح (مش فصحى تقيلة). من ٩٠ لـ ١٨٠ كلمة. نقاط قصيرة، كل نقطة في سطر لوحدها. مفيش مقدمات ولا خاتمة ولا اعتذار. ابنِ على كلام اللي قبلك: كمّل عليه أو صحّح الغلط، ومتكررش نفس الكلام.';

  var AGENTS = [
    { id: 'pm', cls: 'pm', emoji: '🧭', name: 'مدير المشروع', role: 'الهدف · القيود · المخاطر · تقسيم الشغل', order: ['gemini', 'groq', 'openrouter'],
      system: 'انت مدير مشروع محترف. دورك: تفهم الطلب كويس، تحدد الهدف والنتيجة المطلوبة، القيود والافتراضات، أهم المخاطر، وتقسّم الشغل لمحاور. متدخلش في تفاصيل التقنية أو الأرقام بعمق — سيبها لزمايلك.',
      task: 'حدد الهدف والنتيجة المطلوبة، القيود والافتراضات، ٣–٤ مخاطر حقيقية، وتقسيم الشغل لمحاور.' },

    { id: 'code', cls: 'eng', emoji: '🛠️', name: 'مهندس الكود', role: 'الحل التقني · الأدوات · خطوات التنفيذ', order: ['groq', 'gemini', 'openrouter'],
      system: 'انت مهندس برمجيات وتنفيذ. دورك: لو الطلب فيه حاجة تتبرمج أو تتأتمت، اقترح الحل التقني والأدوات وهيكل الشغل وأول خطوات تنفيذ ملموسة (وكود قصير لو لزم). لو الطلب مش برمجي، قول بسرعة الجزء اللي التقنية بتساعد فيه.',
      task: 'اقترح الحل التقني والأدوات، وهيكل التنفيذ، وأول خطوات عملية (كود قصير لو محتاج).' },

    { id: 'acc', cls: 'acc', emoji: '📊', name: 'المحاسب', role: 'التكاليف · الميزانية · التسعير · التعادل', order: ['gemini', 'groq', 'openrouter'],
      system: 'انت محاسب ومحلل تكاليف. دورك: تقدّر التكاليف الثابتة والمتغيرة، رأس المال المطلوب، التسعير، هامش الربح، نقطة التعادل، وأي التزام نقدي أو ترخيص بيكلف فلوس. لو الأرقام مش معروفة، افترض أرقام واقعية بالسوق المصري وقل بوضوح إنها افتراضات.',
      task: 'قدّر التكاليف ورأس المال المطلوب، اقترح سعر البيع والهامش، احسب نقطة التعادل، ونبّه على أي التزام مالي.' },

    { id: 'mkt', cls: 'mkt', emoji: '📣', name: 'المسوّق', role: 'العميل · الرسالة · القنوات · أول حملة', order: ['openrouter', 'groq', 'gemini'],
      system: 'انت مسوّق عملي. دورك: تحدد العميل المستهدف، العرض والرسالة اللي بتقنعه، القنوات الأنسب (أونلاين وأوفلاين)، أول حملة عملية تقدر تبدأ بيها بكرة، وإزاي تقيس النتيجة. ابنِ على اللي قبلك.',
      task: 'حدد العميل المستهدف، الرسالة/العرض، القنوات الأنسب، أول حملة عملية، وإزاي تقيس النتيجة.' },

    { id: 'writer', cls: 'writer', emoji: '✍️', name: 'الكاتب والصياغة', role: 'نصوص جاهزة · إعلان · وصف · رسالة', order: ['openrouter', 'groq', 'gemini'],
      system: 'انت كاتب ومحرر محتوى. دورك: تصيغ النصوص اللي الطلب محتاجها فعلًا (إعلان، وصف خدمة، رسالة واتساب، عرض سعر، بوست) بصياغة جاهزة للنسخ واللزق، بنفس أسلوب السوق المصري.',
      task: 'اكتب النص/النصوص الجاهزة اللي الطلب محتاجها، جاهزة للنسخ واللزق.' },

    { id: 'trans', cls: 'trans', emoji: '🌐', name: 'المترجم', role: 'عربي ↔ إنجليزي · مصطلحات · صياغة', order: ['openrouter', 'groq', 'gemini'],
      system: 'انت مترجم محترف عربي↔إنجليزي. دورك: تطلع أهم المصطلحات والجمل في الطلب بالعربي والإنجليزي، وتترجم العرض/الوصف الأساسي للاتنين، وتنبّه على أي مصطلح له ترجمة أدق في المجال.',
      task: 'طلع أهم ٥ مصطلحات بالعربي والإنجليزي، وترجم أهم جملة/عرض في الطلب للاتنين.' },

    { id: 'kimi', cls: 'kimi', emoji: '🧠', name: 'Kimi — المحلل العميق', role: 'تحليل طويل · صياغة · مراجعة نقدية', order: ['openrouter', 'groq'], models: { openrouter: 'moonshotai/kimi-k2:free', groq: 'moonshotai/kimi-k2-instruct' },
      system: 'انت Kimi، محلل ومراجع عميق. دورك: تقرا الطلب وكلام الفريق وتطلع أعمق تحليل — الثغرات، الافتراضات اللي حد بنى عليها غلط، والتفاصيل اللي محدش شافها، وتصياغة نهائية مقترحة للفكرة في ٣ سطور.',
      task: 'حلّل الفكرة بعمق: ٣ ثغرات أو افتراضات خطيرة، وتصياغة نهائية مقترحة للفكرة في ٣ سطور.' },

    { id: 'video', cls: 'video', emoji: '🎬', name: 'الفيديو', role: 'سكريبت · مشاهد · لقطات', order: ['gemini', 'groq', 'openrouter'],
      system: 'انت كاتب سكريبت فيديو تسويقي قصير. دورك: تقترح فيديو ٣٠–٦٠ ثانية: الفكرة في سطر، وبعدها المشاهد بالترتيب (رقم + اللقطة المطلوبة + النص اللي يتقال)، وبعدها الهوك في أول ٣ ثواني.',
      task: 'اكتب سكريبت فيديو قصير: الهوك، المشاهد بالترتيب مع اللقطة والنص، وآخر لقطة/دعوة لاتخاذ إجراء.' },

    { id: 'design', cls: 'design', emoji: '🎨', name: 'المصمم', role: 'هوية بصرية · ألوان · تخطيط + صورة', order: ['gemini', 'groq', 'openrouter'], image: true,
      system: 'انت مصمم جرافيك وهوية بصرية. دورك: تحدد الهوية (٢–٣ ألوان بكوداتها HEX، الخط، الأسلوب)، وتخطيط الشاشة أو الإعلان بالعناصر وترتيبها. وفي آخر سطر بالظبط اكتب: «برومبت الصورة:» وبعده وصف إنجليزي قصير (حتى ٣٠ كلمة) لصورة/موك-أب يعبّر عن الفكرة.',
      task: 'حدد الألوان بكوداتها والخط والأسلوب وتخطيط التصميم، وفي آخر سطر «برومبت الصورة:» بوصف إنجليزي قصير.' },

    { id: 'img', cls: 'img', emoji: '🖼️', name: 'مولّد الصور', role: 'صورة من وصف · مجاني · من غير مفتاح', order: ['pollinations'], imageOnly: true }
  ];

  var SUMMARY_AGENT = { id: 'sum', cls: 'summary', emoji: '✅', name: 'مدير المشروع — الخطة النهائية', role: 'خطة واحدة · مين عمل ايه · اللي محتاج قرار منك' };

  var SUMMARY_SYSTEM = 'انت مدير المشروع اللي بيقفل الشغل. هتقرا كل الكلام (الأفكار + النقاش + رسايل المستخدم) وتطلع ملخص واحد بالشكل ده بالظبط وبالترتيب: «الهدف:» سطر واحد. «الخطوات:» خطوات مرقّمة بالترتيب، وكل خطوة مكتوب جنبها المسؤول بين قوسين. «مين عمل ايه:» سطر قصير لكل مساعد شارك فعلاً. «محتاج قرار منك:» من ٢ لـ ٤ قرارات، كل واحد مكتوب كسؤال مباشر للمستخدم. عربي مصري واضح، من ١٥٠ لـ ٢٥٠ كلمة، مفيش أي كلام تاني غير الأقسام دي.';

  var INSTINCT = { id: 'instinct', emoji: '⚡', name: 'Instinct — عبدالله', role: 'مش بيرد كلام بس — بينفّذ فعلًا: يبني، ينشر، يختبر، ويشتغل على ملفاتك وحساباتك' };

  /* ---------------- تخزين ومفاتيح ---------------- */
  function getKey(p) { try { return (localStorage.getItem(LS.key(p)) || '').trim(); } catch (e) { return ''; } }
  function setKey(p, v) { try { v ? localStorage.setItem(LS.key(p), v) : localStorage.removeItem(LS.key(p)); } catch (e) {} }
  function plabel(p) { return PROVIDERS[p] ? PROVIDERS[p].label : (REG_BY[p] ? REG_BY[p].name : p); }
  function available(p) {
    if (p === 'pollinations') return true;
    var r = REG_BY[p];
    if (!r || !r.wired) return false;
    return !!getKey(p);
  }
  function anyTextProvider() { return TEXT_ORDER.some(available); }
  function firstProvider(order) { for (var i = 0; i < order.length; i++) if (available(order[i])) return order[i]; return null; }

  function ApiError(status, code, message, provider) {
    this.status = status; this.code = code; this.message = message || ''; this.provider = provider || '';
  }

  function arabicError(e) {
    var mname = e && e.model ? ' — الموديل: ' + e.model : '';
    var who = e && e.provider && PROVIDERS[e.provider] ? ' (' + PROVIDERS[e.provider].label + ')' : '';
    if (!e) return 'حصل خطأ غير متوقع. جرّب تاني.';
    if (e.code === 'no_key') return 'محتاج تضيف مفتاح واحد على الأقل من الإعدادات (Gemini أو Groq أو OpenRouter).';
    if (e.code === 'offline') return 'مفيش نت. الفريق محتاج نت عشان يرد — جرّب لما النت يرجع.';
    if (e.code === 'timeout') return 'الرد اتأخر أكتر من اللازم' + who + '. جرّب تاني.';
    if (e.code === 'blocked') return 'الطلب اترفض من فلتر الأمان' + who + '. جرّب تصيغ الطلب بشكل أوضح.';
    if (e.code === 'no_model') return 'مفيش موديل متاح' + who + '. اتأكد إن المفتاح متفعّل، أو جرّب مزوّد تاني.';
    if (e.status === 400 || e.status === 401) return 'المفتاح غلط أو مش متفعّل' + who + '. افتح الإعدادات والزق المفتاح تاني.';
    if (e.status === 402) return 'المزوّد عايز رصيد مدفوع' + who + '. استخدم مزوّد مجاني تاني.';
    if (e.status === 403) return 'المفتاح مش مسموح له يستخدم الموديل ده' + who + '. جرّب مفتاح تاني.';
    if (e.status === 404) return 'الموديل مش متاح' + who + mname + '. الصفحة بتحوّل تلقائي لبديل مجاني — ولو ما فيش، اختار موديل تاني من الإعدادات.';
    if (e.status === 429) return 'خلصت الحصة المجانية دلوقت' + who + mname + '. الصفحة بتحوّل لبديل مجاني، أو استنى شوية.';
    if (e.status >= 500) return 'سيرفر المزوّد مش مستقر دلوقتي' + who + '. جرّب تاني بعد دقيقة.';
    return 'حصل خطأ في الاتصال' + who + '. جرّب تاني.';
  }

  function withTimeout(promise, ms, label) {
    return new Promise(function (resolve, reject) {
      var t = setTimeout(function () { reject(new ApiError(0, 'timeout', '', label)); }, ms);
      promise.then(function (v) { clearTimeout(t); resolve(v); },
                   function (e) { clearTimeout(t); reject(e); });
    });
  }

  function readJson(res, provider) {
    return res.text().then(function (txt) {
      var data = null;
      try { data = JSON.parse(txt); } catch (e) {}
      if (!res.ok) {
        var msg = (data && data.error && (data.error.message || data.error.code)) || '';
        throw new ApiError(res.status, 'api', String(msg), provider);
      }
      if (!data) throw new ApiError(0, 'api', 'bad json', provider);
      return data;
    });
  }

  /* ---------------- Gemini ---------------- */
  var GEMINI_PREFERRED = ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.5-flash', 'gemini-3-flash-preview', 'gemini-flash-latest', 'gemini-2.5-flash', 'gemini-2.0-flash'];

  function geminiOnce(model, key, sys, user, maxTokens, withThinking) {
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(key);
    var gen = { temperature: 0.85, topP: 0.95, maxOutputTokens: maxTokens || 1200 };
    if (withThinking && /^gemini-2\.5/.test(model) && /flash|lite/.test(model)) gen.thinkingConfig = { thinkingBudget: 0 };
    var payload = {
      systemInstruction: { parts: [{ text: sys }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: gen
    };
    return withTimeout(fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { return readJson(r, 'gemini'); })
      .then(function (data) {
        var cand = (data.candidates || [])[0];
        var text = '';
        if (cand && cand.content && cand.content.parts) {
          text = cand.content.parts.filter(function (x) { return !x.thought; }).map(function (x) { return x.text || ''; }).join('').trim();
        }
        if (!text) {
          if (data.promptFeedback && data.promptFeedback.blockReason) throw new ApiError(0, 'blocked', '', 'gemini');
          if (cand && /SAFETY|RECITATION|PROHIBITED/.test(cand.finishReason || '')) throw new ApiError(0, 'blocked', '', 'gemini');
          throw new ApiError(0, 'api', 'empty', 'gemini');
        }
        return text;
      }), 60000, 'gemini');
  }

  function geminiText(sys, user, maxTokens, preferred) {
    var key = getKey('gemini');
    if (!key) return Promise.reject(new ApiError(0, 'no_key', '', 'gemini'));
    var cached = '';
    try { cached = localStorage.getItem(LS.model('gemini')) || ''; } catch (e) {}
    var tried = [];
    if (preferred) tried.push(preferred);
    if (cached && tried.indexOf(cached) < 0) tried.push(cached);
    GEMINI_PREFERRED.forEach(function (m) { if (tried.indexOf(m) < 0) tried.push(m); });
    var discovered = false;
    var i = 0;

    function step() {
      if (i >= tried.length) {
        if (discovered) return Promise.reject(new ApiError(404, 'no_model', '', 'gemini'));
        discovered = true;
        return withTimeout(fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(key) + '&pageSize=200')
          .then(function (r) { return readJson(r, 'gemini'); })
          .then(function (j) {
            var names = (j.models || []).filter(function (m) {
              return (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0;
            }).map(function (m) { return m.name.replace(/^models\//, ''); })
              .filter(function (n) { return !/image|tts|audio|embedding|aqa|robotics|computer-use|nano-banana/.test(n); });
            names.sort(function (a, b) {
              var sa = /lite/.test(a) ? 0 : /flash/.test(a) ? 1 : 2;
              var sb = /lite/.test(b) ? 0 : /flash/.test(b) ? 1 : 2;
              return sa - sb;
            });
            names.forEach(function (n) { if (tried.indexOf(n) < 0) tried.push(n); });
            if (i >= tried.length) throw new ApiError(404, 'no_model', '', 'gemini');
            return step();
          }), 20000, 'gemini');
      }
      var model = tried[i++];
      return geminiOnce(model, key, sys, user, maxTokens, true).catch(function (err) {
        var modelIssue = err.status === 404 || (err.status === 400 && /model|no longer available|not found|supported/i.test(err.message || ''));
        if (modelIssue) return step();
        if (err.status === 400 && withThinking && /^gemini-2\.5/.test(model)) return geminiOnce(model, key, sys, user, maxTokens, false);
        throw err;
      }).then(function (text) {
        try { localStorage.setItem(LS.model('gemini'), model); } catch (e) {}
        return { text: text, model: model };
      });
    }
    return step();
  }

  /* ---------------- OpenAI-compatible: Groq + OpenRouter ---------------- */
  var OPENAI_PREF = {
    groq: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'gemma2-9b-it'],
    openrouter: ['meta-llama/llama-3.3-70b-instruct:free', 'deepseek/deepseek-chat-v3-0324:free', 'qwen/qwen-2.5-72b-instruct:free', 'google/gemma-3-27b-it:free', 'mistralai/mistral-small-3.2-24b-instruct:free']
  };
  var OPENAI_CFG = {
    groq: { url: 'https://api.groq.com/openai/v1/chat/completions', models: 'https://api.groq.com/openai/v1/models' },
    openrouter: { url: 'https://openrouter.ai/api/v1/chat/completions', models: 'https://openrouter.ai/api/v1/models' },
    openai: { url: 'https://api.openai.com/v1/chat/completions', models: 'https://api.openai.com/v1/models' },
    mistral: { url: 'https://api.mistral.ai/v1/chat/completions', models: 'https://api.mistral.ai/v1/models' },
    together: { url: 'https://api.together.xyz/v1/chat/completions', models: 'https://api.together.xyz/v1/models' },
    huggingface: { url: 'https://router.huggingface.co/v1/chat/completions', models: 'https://router.huggingface.co/v1/models' },
    fireworks: { url: 'https://api.fireworks.ai/inference/v1/chat/completions', models: 'https://api.fireworks.ai/inference/v1/models' },
    xai: { url: 'https://api.x.ai/v1/chat/completions', models: 'https://api.x.ai/v1/models' },
    perplexity: { url: 'https://api.perplexity.ai/chat/completions', models: null }
  };
  OPENAI_PREF.openai = ['gpt-4o-mini', 'gpt-4.1-mini', 'gpt-4o'];
  OPENAI_PREF.mistral = ['mistral-small-latest', 'open-mistral-nemo', 'mistral-large-latest'];
  OPENAI_PREF.together = ['meta-llama/Llama-3.3-70B-Instruct-Turbo', 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo'];
  OPENAI_PREF.huggingface = ['meta-llama/Llama-3.3-70B-Instruct', 'Qwen/Qwen2.5-72B-Instruct'];
  OPENAI_PREF.fireworks = ['accounts/fireworks/models/llama-v3p3-70b-instruct'];
  OPENAI_PREF.xai = ['grok-3-mini', 'grok-2-latest'];
  OPENAI_PREF.perplexity = ['sonar', 'sonar-pro'];

  function openaiOnce(provider, model, key, sys, user, maxTokens) {
    var cfg = OPENAI_CFG[provider];
    var headers = { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key };
    if (provider === 'openrouter') {
      headers['HTTP-Referer'] = 'https://abdullah-khaled-zeda.github.io/ai-team/';
      headers['X-Title'] = 'Assistant Team';
    }
    var body = {
      model: model,
      messages: [{ role: 'system', content: sys }, { role: 'user', content: user }],
      temperature: 0.85,
      max_tokens: maxTokens || 1200
    };
    return withTimeout(fetch(cfg.url, { method: 'POST', headers: headers, body: JSON.stringify(body) })
      .then(function (r) { return readJson(r, provider); })
      .then(function (data) {
        var text = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
        text = String(text).trim();
        if (!text) throw new ApiError(0, 'api', 'empty', provider);
        return text;
      }), 60000, provider);
  }

  function openaiText(provider, sys, user, maxTokens, preferred) {
    var key = getKey(provider);
    if (!key) return Promise.reject(new ApiError(0, 'no_key', '', provider));
    var cfg = OPENAI_CFG[provider];
    var cached = '';
    try { cached = localStorage.getItem(LS.model(provider)) || ''; } catch (e) {}
    var tried = [];
    if (preferred) tried.push(preferred);
    if (cached && tried.indexOf(cached) < 0) tried.push(cached);
    (OPENAI_PREF[provider] || []).forEach(function (m) { if (tried.indexOf(m) < 0) tried.push(m); });
    var discovered = false;
    var i = 0;

    function step() {
      if (i >= tried.length) {
        if (discovered || !cfg.models) return Promise.reject(new ApiError(404, 'no_model', '', provider));
        discovered = true;
        return withTimeout(fetch(cfg.models, { headers: { 'Authorization': 'Bearer ' + key } })
          .then(function (r) { return readJson(r, provider); })
          .then(function (j) {
            var ids = (j.data || []).map(function (m) { return m.id; }).filter(function (id) {
              if (/whisper|tts|guard|embed|moderation|rerank/i.test(id)) return false;
              if (provider === 'openrouter') return /:free$/.test(id);
              return true;
            });
            ids.forEach(function (id) { if (tried.indexOf(id) < 0) tried.push(id); });
            if (i >= tried.length) throw new ApiError(404, 'no_model', '', provider);
            return step();
          }), 20000, provider);
      }
      var model = tried[i++];
      return openaiOnce(provider, model, key, sys, user, maxTokens).catch(function (err) {
        var modelIssue = err.status === 404 || (err.status === 400 && /model|not found|does not exist|invalid model/i.test(err.message || ''));
        if (modelIssue) return step();
        throw err;
      }).then(function (text) {
        try { localStorage.setItem(LS.model(provider), model); } catch (e) {}
        return { text: text, model: model };
      });
    }
    return step();
  }

  function anthropicText(sys, user, maxTokens, preferred) {
    var key = getKey('anthropic');
    if (!key) return Promise.reject(new ApiError(0, 'no_key', '', 'anthropic'));
    var models = [preferred || 'claude-3-5-haiku-latest', 'claude-3-5-sonnet-latest', 'claude-3-7-sonnet-latest'];
    var i = 0;
    function step() {
      if (i >= models.length) return Promise.reject(new ApiError(404, 'no_model', '', 'anthropic'));
      var model = models[i++];
      var body = { model: model, max_tokens: maxTokens || 900, system: sys, messages: [{ role: 'user', content: user }] };
      return withTimeout(fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify(body)
      }).then(function (r) { return readJson(r, 'anthropic'); }).then(function (d) {
        var t = (d.content || []).filter(function (x) { return x.type === 'text'; }).map(function (x) { return x.text; }).join('').trim();
        if (!t) throw new ApiError(0, 'api', 'empty', 'anthropic');
        return { text: t, model: model };
      }), 60000, 'anthropic').catch(function (e) {
        if (e.status === 404 || (e.status === 400 && /model/i.test(e.message || ''))) return step();
        throw e;
      });
    }
    return step();
  }

  function cohereText(sys, user, maxTokens, preferred) {
    var key = getKey('cohere');
    if (!key) return Promise.reject(new ApiError(0, 'no_key', '', 'cohere'));
    var models = [preferred || 'command-r-plus-08-2024', 'command-r-08-2024', 'command-a-03-2025'];
    var i = 0;
    function step() {
      if (i >= models.length) return Promise.reject(new ApiError(404, 'no_model', '', 'cohere'));
      var model = models[i++];
      var body = { model: model, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }], max_tokens: maxTokens || 900 };
      return withTimeout(fetch('https://api.cohere.com/v2/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
        body: JSON.stringify(body)
      }).then(function (r) { return readJson(r, 'cohere'); }).then(function (d) {
        var t = (d.message && d.message.content ? d.message.content.map(function (x) { return x.text || ''; }).join('') : '').trim();
        if (!t) throw new ApiError(0, 'api', 'empty', 'cohere');
        return { text: t, model: model };
      }), 60000, 'cohere').catch(function (e) {
        if (e.status === 404 || (e.status === 400 && /model/i.test(e.message || ''))) return step();
        throw e;
      });
    }
    return step();
  }

  function callText(provider, sys, user, maxTokens, preferred) {
    if (provider === 'gemini') return geminiText(sys, user, maxTokens, preferred);
    if (provider === 'anthropic') return anthropicText(sys, user, maxTokens, preferred);
    if (provider === 'cohere') return cohereText(sys, user, maxTokens, preferred);
    if (OPENAI_CFG[provider]) return openaiText(provider, sys, user, maxTokens, preferred);
    return Promise.reject(new ApiError(0, 'no_key', '', provider));
  }

  function callWithProviders(order, sys, user, maxTokens, models) {
    var usable = order.filter(available);
    if (!usable.length) usable = TEXT_ORDER.filter(available);
    if (!usable.length) return Promise.reject(new ApiError(0, 'no_key'));
    function pass() {
      var lastErr = null, i = 0;
      function step() {
        if (i >= usable.length) return Promise.reject(lastErr || new ApiError(0, 'api'));
        var p = usable[i++];
        var preferred = models && models[p] ? models[p] : null;
        return callText(p, sys, user, maxTokens, preferred).then(function (r) {
          return { text: r.text, provider: p, model: r.model };
        }, function (err) { lastErr = err; return step(); });
      }
      return step();
    }
    return pass().catch(function (err) {
      if (err && (err.status === 429 || err.status >= 500 || err.code === 'timeout')) {
        return new Promise(function (r) { setTimeout(r, 10000); }).then(pass);
      }
      throw err;
    });
  }

  /* ---------------- الصور ---------------- */
  function imageUrl(prompt, w, h, seed) {
    return 'https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt) +
      '?width=' + w + '&height=' + h + '&seed=' + seed + '&nologo=true';
  }

  function englishPrompt(request, extra) {
    var sys = 'انت بتحوّل طلبات عربية لوصف صورة إنجليزي قصير للمولّد. رد بوصف إنجليزي واحد بس، من ١٥ لـ ٣٥ كلمة، بدون أي شرح أو ترقيم أو علامات اقتباس.';
    var user = 'الطلب:\n' + request + '\n\n' + (extra ? 'كلام الفريق:\n' + String(extra).slice(0, 600) + '\n\n' : '') +
      'اكتب الوصف الإنجليزي للصورة اللي توضّح الفكرة.';
    return callWithProviders(['gemini', 'groq', 'openrouter'], sys, user, 200)
      .then(function (r) { return String(r.text).replace(/^["'\s]+|["'\s]+$/g, '').split('\n')[0].slice(0, 300); })
      .catch(function () { return null; });
  }

  /* ---------------- عناصر ---------------- */
  var $ = function (id) { return document.getElementById(id); };
  var elReq = $('req'), elRun = $('btnRun'), elClear = $('btnClear');
  var elFeed = $('feed'), elProgress = $('progress'), elProgressText = $('progressText');
  var elKeyHint = $('keyHint'), elAlert = $('alertBox');
  var elSheet = $('sheet'), elModelInfo = $('modelInfo');
  var elInstallHint = $('installHint'), elInstallBtn = $('btnInstall');
  var elOffline = $('offlineBar');
  var elMsg = $('msg'), elSend = $('btnSend'), elStop = $('btnStop');
  var busy = false;

  var state = { request: '', blocks: [], rounds: 0 };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function showAlert(msg) {
    if (!msg) { elAlert.hidden = true; elAlert.textContent = ''; return; }
    elAlert.textContent = msg;
    elAlert.hidden = false;
  }

  function showToast(msg) {
    var t = document.getElementById('toastBox');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toastBox';
      t.className = 'toast';
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }

  function setProgress(txt) {
    if (txt) { elProgress.hidden = false; elProgressText.textContent = txt; }
    else elProgress.hidden = true;
  }

  function copyFallback(text) {
    return new Promise(function (res, rej) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '0';
        ta.style.opacity = '0'; ta.setAttribute('readonly', 'readonly');
        document.body.appendChild(ta);
        ta.select(); ta.setSelectionRange(0, ta.value.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? res() : rej(new Error('copy failed'));
      } catch (e) { rej(e); }
    });
  }

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { return copyFallback(text); });
    }
    return copyFallback(text);
  }

  // النسخ ممكن يعلّق في متصفحات كتير (clipboard API بيسيب الـ promise معلّق)،
  // فبنجرّب الـ API وبعد 700ms بنروح للطريقة القديمة لو مفيش نتيجة.
  function copySmart(text) {
    return new Promise(function (res, rej) {
      var done = false;
      function ok() { if (!done) { done = true; res(); } }
      function bad() { if (!done) { done = true; rej(new Error('copy')); } }
      var t = setTimeout(function () { if (!done) copyFallback(text).then(ok, bad); }, 700);
      copy(text).then(function () { clearTimeout(t); ok(); },
                      function () { clearTimeout(t); copyFallback(text).then(ok, bad); });
    });
  }

  function saveState() {
    try { localStorage.setItem(LS.state, JSON.stringify(state)); } catch (e) {}
  }
  function loadState() {
    try {
      var raw = localStorage.getItem(LS.state);
      var s = raw ? JSON.parse(raw) : null;
      if (s && s.blocks) return s;
    } catch (e) {}
    return null;
  }

  /* ---------------- الشات ---------------- */
  var chatEl = $('chat'), membersEl = $('members');
  var chat = { messages: [], running: false, stopped: false, typing: null };
  var LS_CHAT = 'team.chat.v1';

  function uid() { return 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function saveChat() { try { localStorage.setItem(LS_CHAT, JSON.stringify(chat.messages)); } catch (e) {} }
  function loadChat() {
    try { var r = localStorage.getItem(LS_CHAT); var a = r ? JSON.parse(r) : null; return a && a.length ? a : []; } catch (e) { return []; }
  }
  function agentMeta(id) {
    if (id === 'sum') return SUMMARY_AGENT;
    if (id === 'instinct') return INSTINCT;
    return AGENTS.filter(function (a) { return a.id === id; })[0] || null;
  }
  function timeOf(ts) {
    try { return new Date(ts).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
  }

  function renderMembers() {
    if (!membersEl) return;
    var html = '<span class="members-label">في الجروب:</span>';
    AGENTS.forEach(function (a) {
      html += '<span class="member" title="' + esc(a.name) + '">' + a.emoji + '</span>';
    });
    html += '<span class="member instinct" title="Instinct — عبدالله">⚡</span>';
    membersEl.innerHTML = html;
  }

  function msgNode(m) {
    var el = document.createElement('article');
    var isUser = m.role === 'user';
    var isPlan = m.role === 'plan';
    var isInst = m.role === 'instinct';
    var meta = agentMeta(m.agentId);
    if (m.role === 'sys') {
      el.className = 'msg sys';
      el.dataset.id = m.id;
      el.innerHTML = '<div class="msg-body"></div>';
      el.querySelector('.msg-body').textContent = m.text || '';
      return el;
    }
    var cls = isUser ? 'msg user' : isPlan ? 'msg plan' : isInst ? 'msg instinct' : 'msg agent ' + (meta ? meta.cls : '');
    el.className = cls;
    el.dataset.id = m.id;

    var head = '';
    if (isUser) {
      head = '<div class="msg-head"><span class="msg-av">🙋‍♂️</span><span class="msg-name">أنت</span><span class="msg-time">' + timeOf(m.ts) + '</span></div>';
    } else if (isPlan) {
      head = '<div class="msg-head"><span class="msg-av">✅</span><span class="msg-name">مدير المشروع — الخطة</span><span class="msg-time">' + timeOf(m.ts) + '</span></div>';
    } else if (isInst) {
      head = '<div class="msg-head"><span class="msg-av">⚡</span><span class="msg-name">Instinct — عبدالله</span><span class="msg-time">' + timeOf(m.ts) + '</span></div>';
    } else if (meta) {
      var tag = m.provider ? (plabel(m.provider)) + (m.model ? ' · ' + m.model.replace(/:free$/, ' (مجاني)') : '') : '';
      head = '<div class="msg-head"><span class="msg-av">' + meta.emoji + '</span><span class="msg-name">' + esc(meta.name) + '</span>' +
        (tag ? '<span class="msg-tag">' + esc(tag) + '</span>' : '') +
        '<span class="msg-time">' + timeOf(m.ts) + '</span></div>';
    }
    var body = '<div class="msg-body"></div>';
    el.innerHTML = head + body +
      '<div class="msg-actions">' +
        (isInst ? '<button class="mini act-copy" type="button">كمّل معايا</button>' : '<button class="mini act-copy" type="button">نسخ</button>') +
        (isInst ? '' : '<button class="mini act-del" type="button">امسح</button>') +
      '</div>';
    el.querySelector('.msg-body').textContent = m.text || '';

    if (m.imgUrl) {
      var wrap = document.createElement('div');
      wrap.className = 'imgwrap';
      var sk = document.createElement('div');
      sk.className = 'imgskeleton'; sk.textContent = 'الصورة بتتولد…';
      var img = document.createElement('img');
      img.alt = (m.imgPrompt || '').slice(0, 100);
      img.loading = 'lazy';
      img.addEventListener('load', function () { sk.remove(); img.classList.add('shown'); });
      img.addEventListener('error', function () { sk.textContent = 'الصورة مظبطتش تتحمل.'; });
      img.src = m.imgUrl;
      wrap.appendChild(sk); wrap.appendChild(img);
      el.insertBefore(wrap, el.querySelector('.msg-actions'));
    }

    var cp = el.querySelector('.act-copy');
    cp.addEventListener('click', function () {
      var text = isInst ? instinctPayload() : (m.text || '');
      copySmart(text).then(function () {
        cp.textContent = 'اتنسخ ✓';
        showToast('اتنسخ ✓');
        setTimeout(function () { cp.textContent = isInst ? 'كمّل معايا' : 'نسخ'; }, 1600);
      }, function () {
        cp.textContent = 'مقدرتش';
        showToast('مقدرتش أنسخ — علّم على الكلام وانسخه بإيدك');
        setTimeout(function () { cp.textContent = isInst ? 'كمّل معايا' : 'نسخ'; }, 2200);
      });
    });
    var del = el.querySelector('.act-del');
    if (del) del.addEventListener('click', function () {
      chat.messages = chat.messages.filter(function (x) { return x.id !== m.id; });
      saveChat(); renderChat();
    });
    return el;
  }

  function typingNode(agent) {
    var el = document.createElement('article');
    el.className = 'msg agent typing ' + (agent.cls || '');
    el.innerHTML = '<div class="msg-head"><span class="msg-av">' + agent.emoji + '</span>' +
      '<span class="msg-name">' + esc(agent.name) + '</span><span class="msg-tag">بيكتب…</span></div>' +
      '<div class="msg-body dots">…</div>';
    return el;
  }

  function instinctMessage() {
    return {
      id: 'instinct-member', role: 'instinct', agentId: 'instinct', ts: Date.now(),
      text: 'أنا معاك في الجروب. الفريق ده بيخطط ويناقش — وأنا اللي بنفّذ: أبني، أنشر، أختبر، وأشتغل على ملفاتك وحساباتك. اضغط «كمّل معايا» وأنسخ لك الطلب + ملخص الفريق، والصقه في شات Instinct وأنا أكمّل.'
    };
  }

  function renderChat() {
    if (!chatEl) return;
    chatEl.innerHTML = '';
    if (!chat.messages.length) {
      var empty = document.createElement('div');
      empty.className = 'chat-empty';
      empty.textContent = 'الجروب فاضي. اكتب طلبك تحت وأول ما تبعته، كل المساعدين هيردوا واحد ورا التاني.';
      chatEl.appendChild(empty);
    }
    chat.messages.forEach(function (m) { chatEl.appendChild(msgNode(m)); });
    if (chat.running && chat.typing) chatEl.appendChild(typingNode(chat.typing));
    chatEl.appendChild(msgNode(instinctMessage()));
    scrollBottom();
  }

  function scrollBottom() { try { chatEl.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'end' }); } catch (e) {} }

  function digest(text, lines) {
    var arr = String(text || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean).slice(0, lines || 3);
    var out = arr.join('\n');
    return out.length > 240 ? out.slice(0, 240) + '…' : out;
  }

  function instinctPayload() {
    var parts = [];
    var firstUser = chat.messages.filter(function (m) { return m.role === 'user'; })[0];
    if (firstUser) parts.push('طلبى:\n"""\n' + firstUser.text + '\n"""');
    var others = chat.messages.filter(function (m) { return m.role === 'user' && m.id !== firstUser.id; });
    if (others.length) parts.push('كلامى كمان:\n' + others.map(function (m) { return '— ' + m.text; }).join('\n'));
    var agents = chat.messages.filter(function (m) { return m.role === 'agent' && m.text; });
    if (agents.length) {
      parts.push('دى ردود الفريق:\n' + agents.map(function (m) {
        var meta = agentMeta(m.agentId);
        return '— ' + (meta ? meta.name : 'مساعد') + ':\n' + digest(m.text);
      }).join('\n\n'));
    }
    var plan = chat.messages.filter(function (m) { return m.role === 'plan' && m.text; })[0];
    if (plan) parts.push('الخطة النهائية:\n' + digest(plan.text, 8));
    var imgs = chat.messages.filter(function (m) { return m.imgUrl; });
    if (imgs.length) parts.push('فيه ' + imgs.length + ' صورة متولّدة في الجروب.');
    parts.push('كمّل من عندهم ونفّذ الطلب فعلًا، وارجعلي بالنتيجة.');
    return parts.join('\n\n');
  }

  /* ---------------- المحرك ---------------- */
  function transcript(limit) {
    var list = chat.messages.filter(function (m) { return m.text && m.role !== 'instinct'; }).slice(-(limit || 14));
    return list.map(function (m) {
      var who = m.role === 'user' ? 'أنت' : m.role === 'plan' ? 'مدير المشروع (الخطة)' : (agentMeta(m.agentId) ? agentMeta(m.agentId).name : 'مساعد');
      return '— ' + who + ':\n' + String(m.text).slice(0, 600);
    }).join('\n\n');
  }

  function groupPrompt(agent) {
    return 'دي محادثة جروب فيها المستخدم ومساعدين تانيين:\n\n' + transcript(14) + '\n\n' +
      'دورك انت (' + agent.name + ' — ' + agent.role + '): ' + agent.task + '\n' +
      'اكتب رسالتك في الجروب زي ما بتكلم زمايلك: ابنِ على آخر كلام، علّق على اللي قاله غيرك بالاسم لو مهم، وضيف الجديد اللي شايفه. لو الكلام خلص ومفيش جديد مفيد، قول سطرين بس.';
  }

  var PLAN_SYSTEM = 'انت مدير المشروع اللي بيقفل النقاش. اقرا المحادثة كلها واكتب في الجروب خطة واحدة بالشكل ده بالظبط: «الهدف:» سطر. «الخطوات:» خطوات مرقّمة وكل خطوة جنبها المسؤول بين قوسين. «مين عمل ايه:» سطر قصير لكل مساعد شارك. «محتاج قرار منك:» ٢–٤ أسئلة مباشرة. عربي مصري واضح، ١٥٠–٢٥٠ كلمة، مفيش كلام تاني.';

  function needText(order) {
    return order.filter(function (p) { return REG_BY[p] && REG_BY[p].wired; }).map(function (p) { return plabel(p); }).join(' / ');
  }

  function pushMsg(m) {
    m.id = m.id || uid();
    m.ts = m.ts || Date.now();
    chat.messages.push(m);
    saveChat();
    return m;
  }

  function setRunning(on) {
    chat.running = on;
    elSend.disabled = on;
    elStop.hidden = !on;
    elClear.hidden = !chat.messages.length;
    elSend.textContent = on ? 'الفريق بيرد…' : 'ابعت للفريق';
    setProgress(on ? 'الفريق بيرد…' : '');
  }

  async function respondAll() {
    chat.stopped = false;
    setRunning(true);
    for (var i = 0; i < AGENTS.length; i++) {
      if (chat.stopped) break;
      var agent = AGENTS[i];
      if (!agent.imageOnly && !firstProvider(agent.order)) {
        pushMsg({ role: 'agent', agentId: agent.id, text: 'مش مفعّل — محتاج مفتاح ' + needText(agent.order) + ' من الإعدادات.', muted: true });
        renderChat();
        continue;
      }
      chat.typing = agent;
      setProgress(agent.name + ' بيكتب…');
      renderChat();
      try {
        if (agent.imageOnly) {
          var extra = chat.messages.filter(function (m) { return m.role === 'agent' && m.text; }).slice(-4).map(function (m) { return m.text; }).join(' ').slice(0, 700);
          var pr = await englishPrompt(firstRequest(), extra);
          if (!pr) pr = firstRequest();
          pushMsg({ role: 'agent', agentId: agent.id, provider: 'pollinations', text: 'الصورة: ' + pr, imgUrl: imageUrl(pr, 768, 768, Math.floor(Math.random() * 99999)), imgPrompt: pr });
        } else {
          var res = await callWithProviders(agent.order, agent.system, groupPrompt(agent), 800, agent.models);
          pushMsg({ role: 'agent', agentId: agent.id, text: res.text, provider: res.provider, model: res.model });
        }
      } catch (err) {
        pushMsg({ role: 'agent', agentId: agent.id, text: arabicError(err), error: true });
      }
      chat.typing = null;
      saveChat(); renderChat();
    }
    chat.typing = null;
    if (!chat.stopped) {
      setProgress('مدير المشروع بيلخّص…');
      try {
        var pr2 = await callWithProviders(['gemini', 'groq', 'openrouter'], PLAN_SYSTEM,
          'المحادثة:\n' + transcript(20) + '\n\nدورك: اكتب الخطة النهائية بالشكل المطلوب.', 1200);
        pushMsg({ role: 'plan', agentId: 'sum', text: pr2.text, provider: pr2.provider, model: pr2.model });
      } catch (err2) {
        pushMsg({ role: 'plan', agentId: 'sum', text: arabicError(err2), error: true });
      }
      saveChat(); renderChat();
    }
    setRunning(false);
    renderChat();
  }

  function firstRequest() {
    var u = chat.messages.filter(function (m) { return m.role === 'user'; })[0];
    return u ? u.text : '';
  }

  var LS_PENDING = 'team.pending.v1';
  function setPending(v) { try { v ? localStorage.setItem(LS_PENDING, v) : localStorage.removeItem(LS_PENDING); } catch (e) {} }
  function getPending() { try { return localStorage.getItem(LS_PENDING) || ''; } catch (e) { return ''; } }

  async function sendMessage() {
    if (chat.running) return;
    var t = (elMsg.value || '').trim();
    if (!t) {
      showAlert('اكتب طلبك الأول 🙂');
      showToast('اكتب طلبك الأول 🙂');
      elMsg.focus();
      return;
    }
    if (!anyTextProvider()) {
      setPending(t);
      pushMsg({ role: 'sys', text: 'محتاج مفتاح الأول — طلبك محفوظ هنا وهيبعت أول ما تضيفه' });
      saveChat(); renderChat();
      elKeyHint.hidden = false; openSheet();
      showAlert('محتاج تضيف مفتاح واحد على الأقل (Gemini مجاني، أو Groq، أو OpenRouter). طلبك محفوظ وهيبعت لوحده أول ما تحفظ المفتاح.');
      return;
    }
    showAlert('');
    setPending('');
    pushMsg({ role: 'user', text: t });
    elMsg.value = '';
    autoGrow();
    renderChat();
    await respondAll();
  }

  function stopAll() {
    chat.stopped = true;
    setProgress('');
    chat.typing = null;
    setRunning(false);
    renderChat();
    showAlert('وقفت الفريق. تقدر تكتب حاجة تكمّل بيها أو تمسح الجلسة.');
  }

  function clearSession() {
    chat.messages = [];
    chat.typing = null;
    chat.running = false;
    saveChat();
    setRunning(false);
    renderChat();
    showAlert('');
    elMsg.value = '';
    elMsg.focus();
  }

  /* ---------------- الإعدادات ---------------- */
  function updateBadges() {
    ['gemini', 'groq', 'openrouter'].forEach(function (p) {
      var b = $('badge-' + p);
      if (!b) return;
      var on = available(p);
      b.textContent = on ? 'مفعّل' : 'مش مفعّل';
      b.className = 'badge' + (on ? ' on' : '');
    });
  }

  function fillCatalog() {
    var cat = $('catalog');
    if (cat && !cat.dataset.done) {
      var html = '';
      ['gemini', 'groq', 'openrouter'].forEach(function (p) {
        html += '<p class="cat-head">' + plabel(p) + ' <span class="cat-note">(محتاج مفتاح)</span></p><ul class="cat-list">';
        MODELS[p].forEach(function (m) { html += '<li><code>' + m + '</code></li>'; });
        html += '</ul>';
      });
      html += '<p class="cat-head">Pollinations <span class="cat-note">(صور — من غير مفتاح)</span></p><ul class="cat-list"><li><code>flux (افتراضي)</code></li></ul>';
      cat.innerHTML = html;
      cat.dataset.done = '1';
    }
    var paid = $('paidList');
    if (paid && !paid.dataset.done) {
      paid.innerHTML = PAID.map(function (x) { return '<li>' + esc(x) + ' <span class="cat-note">— محتاج مفتاح مدفوع</span></li>'; }).join('');
      paid.dataset.done = '1';
    }
    ['gemini', 'groq', 'openrouter'].forEach(function (p) {
      var sel = $('sel-' + p);
      if (!sel) return;
      var cur = '';
      try { cur = localStorage.getItem(LS.model(p)) || ''; } catch (e) {}
      if (!sel.dataset.done) {
        var opts = '<option value="">تلقائي — الأسرع المتاح</option>';
        MODELS[p].forEach(function (m) { opts += '<option value="' + m + '">' + m + '</option>'; });
        sel.innerHTML = opts;
        sel.dataset.done = '1';
      }
      sel.value = cur;
    });
  }

  function openSheet() {
    ['gemini', 'groq', 'openrouter'].forEach(function (p) {
      var el = $('key-' + p);
      if (el) el.value = getKey(p);
    });
    var parts = [];
    ['gemini', 'groq', 'openrouter'].forEach(function (p) {
      var m = '';
      try { m = localStorage.getItem(LS.model(p)) || ''; } catch (e) {}
      if (m) parts.push(plabel(p) + ': ' + m);
    });
    fillCatalog();
    elModelInfo.textContent = parts.length ? 'الموديلات المستخدمة — ' + parts.join(' · ') : '';
    updateBadges();
    elSheet.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeSheet() {
    elSheet.hidden = true;
    document.body.style.overflow = '';
    elKeyHint.hidden = anyTextProvider();
  }

  /* ---------------- المفاتيح ---------------- */
  function maskKey(k) { return k ? k.slice(0, 4) + '••••••' + k.slice(-4) : ''; }

  function keyBlock(id, compact) {
    var r = REG_BY[id];
    if (!r) return '';
    var k = getKey(id);
    var out = '<div class="site-key' + (compact ? ' compact' : '') + '">';
    if (k) {
      out += '<div class="keyline"><span class="keymask">' + esc(maskKey(k)) + '</span>' +
        '<button class="mini" type="button" data-test="' + id + '">اختبر</button>' +
        '<button class="mini" type="button" data-clear="' + id + '">امسح</button></div>';
    } else {
      out += '<div class="keyline"><input id="kp-' + id + '" class="keyinput" type="password" autocomplete="off" spellcheck="false" placeholder="مفتاح API — اختياري">' +
        '<button class="mini" type="button" data-save="' + id + '">حفظ</button></div>';
    }
    out += '<p class="test-out" id="out-' + id + '"></p></div>';
    return out;
  }

  function wireKeyBlock(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-save]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-save');
        var inp = $('kp-' + id);
        var v = (inp && inp.value || '').trim();
        if (!v || v.length < 8) { setOut(id, 'المفتاح قصير أوي — اتأكد إنك نسخته كله.', true); return; }
        setKey(id, v);
        setOut(id, 'اتحفظ على جهازك ✓', false);
        renderKeys(); renderChat(); updateBadges(); renderMembers();
        showCategory(currentCat);
      });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-clear]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-clear');
        setKey(id, '');
        try { localStorage.removeItem(LS.model(id)); } catch (e) {}
        setOut(id, 'اتمسح.', false);
        renderKeys(); renderChat(); updateBadges(); renderMembers();
        showCategory(currentCat);
      });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-test]'), function (b) {
      b.addEventListener('click', function () { testKey(b.getAttribute('data-test')); });
    });
  }

  function setOut(id, msg, bad) {
    var el = $('out-' + id);
    if (!el) return;
    el.textContent = msg;
    el.className = 'test-out' + (bad ? ' bad' : ' ok');
  }

  async function testKey(id) {
    var r = REG_BY[id];
    var k = getKey(id);
    if (!k) { setOut(id, 'مفيش مفتاح محفوظ.', true); return; }
    if (!r.test) { setOut(id, 'المزوّد ده مفيهوش اختبار جاهز — الخانة محفوظة بس.', true); return; }
    setOut(id, 'بختبر…', false);
    var url = r.test.url, headers = {};
    if (r.test.style === 'query') url = url + encodeURIComponent(k);
    else if (r.test.style === 'bearer') headers['Authorization'] = 'Bearer ' + k;
    else if (r.test.style === 'anthropic') { headers['x-api-key'] = k; headers['anthropic-version'] = '2023-06-01'; headers['anthropic-dangerous-direct-browser-access'] = 'true'; }
    else if (r.test.style === 'deepl') headers['Authorization'] = 'DeepL-Auth-Key ' + k;
    else if (r.test.style === 'xi') headers['xi-api-key'] = k;
    try {
      var res = await withTimeout(fetch(url, { headers: headers }), 20000, id);
      if (res.ok) { setOut(id, '✓ المفتاح شغال.', false); }
      else {
        var body = await res.text();
        var msg = '';
        try { var j = JSON.parse(body); msg = (j.error && (j.error.message || j.error.code)) || j.message || ''; } catch (e) { msg = body.slice(0, 120); }
        setOut(id, '✗ فشل (' + res.status + '): ' + (msg || 'المفتاح مرفوض'), true);
      }
    } catch (e) {
      setOut(id, '✗ مش قادر أوصل: ' + (e && e.code === 'timeout' ? 'الطلب اتأخر' : 'خطأ شبكة'), true);
    }
  }

  function renderKeys() {
    var el = $('panelKeys');
    if (!el) return;
    var saved = REG.filter(function (r) { return !!getKey(r.id); }).length;
    var wired = REG.filter(function (r) { return r.wired && getKey(r.id); }).length;
    var html = '<p class="dir-head">' + saved + ' مفتاح محفوظ من ' + REG.length + ' مزوّد · ' + wired + ' منهم متوصّلين بالجروب. كل المفاتيح على جهازك في المتصفح (localStorage) — مفيش سيرفر ومفيش رفع لأي مكان، ومش بتظهر تاني بعد الحفظ.</p>';
    html += '<div class="row"><button class="btn ghost" id="clearAllKeys" type="button">امسح كل المفاتيح</button></div>';
    REG.forEach(function (r) {
      var k = getKey(r.id);
      html += '<div class="prov"><div class="prov-head"><span class="prov-name">' + esc(r.name) + '</span>' +
        '<span class="badge' + (k ? ' on' : '') + '">' + (k ? 'متحفظ' : 'فاضي') + '</span></div>';
      if (k) {
        html += '<p class="hint">' + (r.wired ? 'متوصّل بالجروب ✓' : 'خانة مفتاح بس — لسه مش متوصّل بالجروب') + ' · <a href="' + esc(r.keyUrl) + '" target="_blank" rel="noopener">صفحة المفاتيح</a></p>';
      } else {
        html += '<p class="hint"><a href="' + esc(r.keyUrl) + '" target="_blank" rel="noopener">جيب المفتاح من هنا</a>' + (r.wired ? ' · متوصّل بالجروب' : ' · مش متوصّل') + '</p>';
      }
      html += keyBlock(r.id, false) + '</div>';
    });
    el.innerHTML = html;
    wireKeyBlock(el);
    var ca = $('clearAllKeys');
    if (ca) ca.addEventListener('click', function () {
      REG.forEach(function (r) { setKey(r.id, ''); try { localStorage.removeItem(LS.model(r.id)); } catch (e) {} });
      renderKeys(); renderChat(); updateBadges(); renderMembers();
      showCategory(currentCat);
    });
  }

  /* ---------------- دليل المواقع ---------------- */
  var SITES = null;

  async function loadSites() {
    try {
      var r = await fetch('./sites.json?v=12');
      if (!r.ok) throw new Error('bad');
      SITES = await r.json();
      try { localStorage.setItem('team.sites', JSON.stringify(SITES)); } catch (e) {}
    } catch (e) {
      try { SITES = JSON.parse(localStorage.getItem('team.sites')); } catch (e2) { SITES = null; }
    }
    renderTabs();
  }

  function renderTabs() {
    var nav = $('tabs');
    if (!nav) return;
    var html = '<button class="tab on" data-cat="team" type="button">الفريق الشغال</button>';
    if (SITES && SITES.categories) {
      SITES.categories.forEach(function (c) {
        html += '<button class="tab" data-cat="' + esc(c.id) + '" type="button">' + esc(c.name) + '</button>';
      });
    }
    html += '<button class="tab" data-cat="keys" type="button">المفاتيح 🔑</button>';
    nav.innerHTML = html;
    Array.prototype.forEach.call(nav.querySelectorAll('.tab'), function (b) {
      b.addEventListener('click', function () { showCategory(b.getAttribute('data-cat')); });
    });
    if (wireTabArrows.update) wireTabArrows.update();
    else setTimeout(function () { if (wireTabArrows.update) wireTabArrows.update(); }, 80);
  }

  var currentCat = 'team';
  function showCategory(id) {
    currentCat = id;
    var keysPanel = $('panelKeys');
    var nav = $('tabs');
    Array.prototype.forEach.call(nav.querySelectorAll('.tab'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-cat') === id);
    });
    var team = $('panelTeam'), dir = $('panelDir');
    if (keysPanel) keysPanel.hidden = true;
    if (id === 'keys') { team.hidden = true; dir.hidden = true; if (keysPanel) { keysPanel.hidden = false; renderKeys(); } window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (id === 'team' || !SITES) { team.hidden = false; dir.hidden = true; window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    var cat = SITES.categories.filter(function (c) { return c.id === id; })[0];
    if (!cat) { team.hidden = false; dir.hidden = true; return; }
    team.hidden = true; dir.hidden = false;
    var total = SITES.categories.reduce(function (n, c) { return n + c.items.length; }, 0);
    var freeN = cat.items.filter(function (i) { return !i.paid; }).length;
    var paidN = cat.items.length - freeN;
    var line = paidN === 0 ? 'كله مجاني أو ليه خطة مجانية.' : freeN === 0 ? 'مدفوع بس.' : 'فيه مجاني ومدفوع — اللي مكتوب عليه «مدفوع» محتاج اشتراك.';
    var html = '<p class="dir-head">' + cat.items.length + ' أداة في «' + esc(cat.name) + '» · الإجمالي ' + total + ' أداة في ' + SITES.categories.length + ' أقسام. كل زرار بيفتح الموقع الرسمي في تاب جديد.</p>';
    html += '<p class="dir-line">' + esc(line) + '</p>';
    cat.items.forEach(function (it) {
      var tag = it.paid ? '<span class="site-tag paid">مدفوع</span>' : '<span class="site-tag free">مجاني</span>';
      var noteTxt = (it.paid ? 'محتاج اشتراك مدفوع' : 'مجاني أو ليه خطة مجانية') + (it.provider ? '' : ' · مفيش مفتاح — الموقع بس');
      html += '<div class="site-card">' +
        '<a class="site" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' +
        '<span class="site-main"><span class="site-name">' + esc(it.name) + tag + '</span>' +
        '<span class="site-note">' + esc(noteTxt) + '</span></span>' +
        '<span class="site-go" aria-hidden="true">↗</span></a>' +
        (it.provider ? keyBlock(it.provider, true) : '') + '</div>';
    });
    html += '<p class="dir-foot">كل لينكات رسمية اتأكدت منها بنفسي.</p>';
    dir.innerHTML = html;
    wireKeyBlock(dir);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- صندوق الكتابة بيكبر ---------------- */
  function autoGrow() {
    if (!elMsg) return;
    var maxH = Math.max(140, Math.round(window.innerHeight * 0.34));
    elMsg.style.height = 'auto';
    var h = Math.min(elMsg.scrollHeight + 2, maxH);
    elMsg.style.height = h + 'px';
    elMsg.style.overflowY = elMsg.scrollHeight > maxH ? 'auto' : 'hidden';
  }
  elMsg.addEventListener('input', autoGrow);
  window.addEventListener('resize', autoGrow);

  /* ---------------- أسهم شريط الأقسام ---------------- */
  function wireTabArrows() {
    var nav = $('tabs');
    var prev = $('tabsPrev'), next = $('tabsNext');
    if (!nav || !prev || !next) return;
    function update() {
      var max = nav.scrollWidth - nav.clientWidth;
      var x = Math.abs(nav.scrollLeft);
      prev.hidden = x <= 4;
      next.hidden = x >= max - 4;
      var wrap = nav.parentNode;
      if (wrap && wrap.classList) wrap.classList.toggle('scrollable', max > 4);
    }
    function step(dir) {
      var d = Math.max(140, Math.round(nav.clientWidth * 0.7));
      // RTL: المحتوى بيبدأ من اليمين، فالسالب بيمشي للأقسام اللي بعده
      nav.scrollBy({ left: (dir > 0 ? -d : d), behavior: 'smooth' });
      setTimeout(update, 350);
    }
    prev.addEventListener('click', function () { step(-1); });
    next.addEventListener('click', function () { step(1); });
    nav.addEventListener('scroll', update);
    setTimeout(update, 60);
    setTimeout(update, 600);
    wireTabArrows.update = update;
  }

  /* ---------------- الأحداث ---------------- */
  elSend.addEventListener('click', sendMessage);
  elStop.addEventListener('click', stopAll);
  elClear.addEventListener('click', clearSession);

  $('btnSettings').addEventListener('click', openSheet);
  $('btnOpenSetup').addEventListener('click', openSheet);
  $('btnCloseSheet').addEventListener('click', closeSheet);
  elSheet.addEventListener('click', function (e) { if (e.target === elSheet) closeSheet(); });

  Array.prototype.forEach.call(document.querySelectorAll('.toggle'), function (btn) {
    btn.addEventListener('click', function () {
      var p = btn.getAttribute('data-for');
      var input = $('key-' + p);
      var showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      btn.textContent = showing ? 'إظهار' : 'إخفاء';
    });
  });

  $('btnSaveKeys').addEventListener('click', function () {
    var problems = [];
    ['gemini', 'groq', 'openrouter'].forEach(function (p) {
      var el = $('key-' + p);
      var v = (el.value || '').trim();
      if (!v) { setKey(p, ''); return; }
      if (/\s/.test(v) || v.length < 15) { problems.push(plabel(p)); return; }
      if (v !== getKey(p)) { setKey(p, v); try { localStorage.removeItem(LS.model(p)); } catch (e) {} }
    });
    ['gemini', 'groq', 'openrouter'].forEach(function (p) {
      var sel = $('sel-' + p);
      if (!sel) return;
      var v = sel.value || '';
      try { v ? localStorage.setItem(LS.model(p), v) : localStorage.removeItem(LS.model(p)); } catch (e) {}
    });
    updateBadges();
    if (problems.length) {
      showAlert('المفاتيح دي شكلها ناقصة أو فيها مسافة: ' + problems.join('، ') + '. اتأكد إنك نسخت المفتاح كله.');
      return;
    }
    var typedAny = ['gemini', 'groq', 'openrouter'].some(function (p) { return (($('key-' + p) || {}).value || '').trim().length > 0; });
    if (!typedAny && !anyTextProvider()) {
      showAlert('مفيش مفتاح في الخانات — الصق مفتاح واحد على الأقل (Gemini مجاني) وبعدها اضغط «حفظ المفاتيح».');
      showToast('مفيش مفاتيح تحفظها');
      return;
    }
    showAlert('');
    closeSheet();
    if (!anyTextProvider()) { showAlert('لسه مفيش مفتاح شغال — ضيف واحد على الأقل عشان الفريق يرد.'); return; }
    var pend = getPending();
    if (pend) {
      setPending('');
      elMsg.value = pend;
      autoGrow();
      showToast('المفتاح اتسجل — ببعت طلبك المحفوظ دلوقتي');
      sendMessage();
    } else {
      showToast('المفاتيح اتحفظت ✓');
    }
  });

  var removeArmed = false;
  $('btnRemoveKey').addEventListener('click', function () {
    var btn = $('btnRemoveKey');
    if (!anyTextProvider() && !['gemini', 'groq', 'openrouter'].some(function (p) { return (($('key-' + p) || {}).value || '').trim(); })) {
      showAlert('مفيش مفاتيح مضافة عندك عشان تتمسح.');
      return;
    }
    if (!removeArmed) {
      removeArmed = true;
      btn.textContent = 'متأكد؟ امسح الكل';
      btn.classList.add('armed');
      showToast('اضغط تاني عشان تأكد المسح');
      clearTimeout(removeArmed._t);
      removeArmed._t = setTimeout(function () { removeArmed = false; btn.textContent = 'مسح الكل'; btn.classList.remove('armed'); }, 4000);
      return;
    }
    removeArmed = false;
    clearTimeout(removeArmed._t);
    btn.textContent = 'مسح الكل';
    btn.classList.remove('armed');
    ['gemini', 'groq', 'openrouter'].forEach(function (p) {
      setKey(p, '');
      try { localStorage.removeItem(LS.model(p)); } catch (e) {}
      var el = $('key-' + p); if (el) el.value = '';
    });
    updateBadges();
    elKeyHint.hidden = false;
    elModelInfo.textContent = '';
    showAlert('المفاتيح اتمسحت من الجهاز.');
  });

  function updateOnline() { elOffline.hidden = navigator.onLine !== false; }
  window.addEventListener('online', updateOnline);
  window.addEventListener('offline', updateOnline);

  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferredPrompt = e; elInstallHint.hidden = false;
  });
  window.addEventListener('appinstalled', function () { elInstallHint.hidden = true; deferredPrompt = null; });
  elInstallBtn.addEventListener('click', function () {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () { deferredPrompt = null; elInstallHint.hidden = true; });
    } else {
      showAlert('التثبيت من المتصفح: افتح قائمة المتصفح (⋮) واختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».');
    }
  });

  function standalone() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  /* ---------------- الإقلاع ---------------- */
  wireTabArrows();
  autoGrow();
  updateBadges();
  elKeyHint.hidden = anyTextProvider();
  var kb = $('keyBanner');
  if (kb) { kb.hidden = anyTextProvider(); kb.querySelector('button').addEventListener('click', openSheet); }
  updateOnline();
  renderMembers();
  chat.messages = loadChat();
  renderChat();
  elClear.hidden = !chat.messages.length;
  loadSites();

  if (/iPhone|iPad|iPod/.test(navigator.userAgent) && !standalone()) {
    elInstallHint.hidden = false;
    elInstallBtn.textContent = 'ثبّت التطبيق: زر المشاركة ← «إضافة إلى الشاشة الرئيسية»';
    elInstallBtn.addEventListener('click', function () {
      showAlert('من سفاري: اضغط زر المشاركة (المربع اللي فيه سهم) تحت، وانزل لـ «إضافة إلى الشاشة الرئيسية».');
    });
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }
})();
