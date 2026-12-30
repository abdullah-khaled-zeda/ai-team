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
  function available(p) { return PROVIDERS[p].needsKey ? !!getKey(p) : true; }
  function anyTextProvider() { return ['gemini', 'groq', 'openrouter'].some(available); }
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
    openrouter: { url: 'https://openrouter.ai/api/v1/chat/completions', models: 'https://openrouter.ai/api/v1/models' }
  };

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
        if (discovered) return Promise.reject(new ApiError(404, 'no_model', '', provider));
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

  function callText(provider, sys, user, maxTokens, preferred) {
    if (provider === 'gemini') return geminiText(sys, user, maxTokens, preferred);
    if (provider === 'groq' || provider === 'openrouter') return openaiText(provider, sys, user, maxTokens, preferred);
    return Promise.reject(new ApiError(0, 'no_key', '', provider));
  }

  function callWithProviders(order, sys, user, maxTokens, models) {
    var usable = order.filter(available);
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
  var elFollow = $('followup'), elMsg = $('msg');
  var elDebate = $('btnDebate'), elSum = $('btnSummarize'), elSend = $('btnSend');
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

  function setProgress(txt) {
    if (txt) { elProgress.hidden = false; elProgressText.textContent = txt; }
    else elProgress.hidden = true;
  }

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); document.body.removeChild(ta); res();
      } catch (e) { rej(e); }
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

  /* ---------------- رسم ---------------- */
  function agentMeta(id) {
    if (id === 'sum') return SUMMARY_AGENT;
    return AGENTS.filter(function (a) { return a.id === id; })[0] || null;
  }

  function cardShell(agent) {
    var card = document.createElement('article');
    card.className = 'agent ' + agent.cls;
    card.dataset.agent = agent.id;
    card.innerHTML =
      '<div class="agent-head">' +
        '<div class="avatar" aria-hidden="true">' + agent.emoji + '</div>' +
        '<div class="agent-titles"><div class="agent-name">' + esc(agent.name) + '</div>' +
        '<div class="agent-role">' + esc(agent.role || '') + '</div></div>' +
        '<span class="tag" hidden></span>' +
      '</div>' +
      '<div class="agent-body loading">بيشتغل<span class="dots"></span></div>' +
      '<div class="agent-foot" hidden></div>';
    return card;
  }

  function setTag(card, label, on) {
    var tag = card.querySelector('.tag');
    if (!label) { tag.hidden = true; return; }
    tag.textContent = label;
    tag.hidden = false;
    tag.className = 'tag' + (on ? ' on' : '');
  }

  function fillCard(card, text, provider, model) {
    var body = card.querySelector('.agent-body');
    body.classList.remove('loading');
    body.textContent = text;
    if (provider) {
      var plabel = PROVIDERS[provider] ? PROVIDERS[provider].label : provider;
      setTag(card, plabel + (model ? ' · ' + model.replace(/:free$/, ' (مجاني)') : ''), true);
    }
    var foot = card.querySelector('.agent-foot');
    foot.hidden = false;
    foot.innerHTML = '';
    var btn = document.createElement('button');
    btn.className = 'mini'; btn.type = 'button'; btn.textContent = 'نسخ';
    btn.addEventListener('click', function () {
      copy(text).then(function () { btn.textContent = 'اتنسخ ✓'; setTimeout(function () { btn.textContent = 'نسخ'; }, 1600); },
                       function () { btn.textContent = 'مقدرتش أنسخ'; });
    });
    foot.appendChild(btn);
  }

  function noteCard(card, note, tagLabel) {
    var body = card.querySelector('.agent-body');
    body.classList.remove('loading');
    body.textContent = note;
    if (tagLabel) setTag(card, tagLabel, false);
  }

  function addImage(card, url, prompt) {
    var wrap = document.createElement('div');
    wrap.className = 'imgwrap';
    var skeleton = document.createElement('div');
    skeleton.className = 'imgskeleton';
    skeleton.textContent = 'الصورة بتتولد…';
    var img = document.createElement('img');
    img.alt = prompt.slice(0, 120);
    img.loading = 'lazy';
    img.addEventListener('load', function () { skeleton.remove(); img.classList.add('shown'); });
    img.addEventListener('error', function () { skeleton.textContent = 'الصورة مظبطتش تتحمل. اضغط «جرّب تاني» تحت.'; });
    img.src = url;
    wrap.appendChild(skeleton); wrap.appendChild(img);
    card.insertBefore(wrap, card.querySelector('.agent-foot'));
    var foot = card.querySelector('.agent-foot');
    foot.hidden = false;
    foot.innerHTML = '';
    var open = document.createElement('button');
    open.className = 'mini'; open.type = 'button'; open.textContent = 'افتح الصورة';
    open.addEventListener('click', function () { window.open(url, '_blank', 'noopener'); });
    var retry = document.createElement('button');
    retry.className = 'mini'; retry.type = 'button'; retry.textContent = 'جرّب تاني';
    retry.addEventListener('click', function () { img.src = imageUrl(prompt, 768, 768, Math.floor(Math.random() * 99999)); });
    var cp = document.createElement('button');
    cp.className = 'mini'; cp.type = 'button'; cp.textContent = 'نسخ الوصف';
    cp.addEventListener('click', function () { copy(prompt).then(function () { cp.textContent = 'اتنسخ ✓'; setTimeout(function () { cp.textContent = 'نسخ الوصف'; }, 1600); }); });
    foot.appendChild(open); foot.appendChild(retry); foot.appendChild(cp);
  }

  function roundHead(n) {
    var h = document.createElement('div');
    h.className = 'round-head';
    var label = n === 1 ? 'الجولة ١ — كل واحد بيقول فكرته' : 'الجولة ' + n + ' — نقاش: كل واحد بيرد على زمايله';
    h.innerHTML = '<span>' + esc(label) + '</span>';
    return h;
  }

  function userBlock(b) {
    var el = document.createElement('article');
    el.className = 'agent user-msg';
    el.innerHTML =
      '<div class="agent-head">' +
        '<div class="avatar" aria-hidden="true">🙋‍♂️</div>' +
        '<div class="agent-titles"><div class="agent-name">أنت</div>' +
        '<div class="agent-role">رسالة من المستخدم للفريق</div></div>' +
        '<span class="tag on">أنت</span>' +
      '</div>' +
      '<div class="agent-body"></div>';
    el.querySelector('.agent-body').textContent = b.text;
    return el;
  }

  function renderFeed() {
    elFeed.innerHTML = '';
    var lastRound = 0;
    state.blocks.forEach(function (b) {
      if (b.kind === 'user') { elFeed.appendChild(userBlock(b)); return; }
      if (b.kind === 'summary') {
        var sumCard = cardShell(SUMMARY_AGENT);
        if (b.pending) { /* loading shell */ }
        else if (b.error) noteCard(sumCard, b.note || 'حصل خطأ', 'خطأ');
        else fillCard(sumCard, b.text, b.provider, b.model);
        elFeed.appendChild(sumCard);
        return;
      }
      if (b.round !== lastRound) { lastRound = b.round; elFeed.appendChild(roundHead(b.round)); }
      var meta = agentMeta(b.agentId);
      if (!meta) return;
      var card = cardShell(meta);
      if (b.pending) { /* keep loading */ }
      else if (b.disabled) noteCard(card, b.note || 'مش مفعّل', 'مش مفعّل');
      else if (b.error) noteCard(card, b.note || 'حصل خطأ', 'خطأ');
      else fillCard(card, b.text || '', b.provider, b.model);
      if (b.imgUrl && !b.pending) addImage(card, b.imgUrl, b.imgPrompt || '');
      elFeed.appendChild(card);
    });
    renderInstinctCard();
    elFollow.hidden = !state.blocks.length;
  }

  function scrollToLast() {
    var last = elFeed.lastElementChild;
    if (last) last.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ---------------- كارت Instinct ---------------- */
  function digest(text, maxLines) {
    var lines = String(text || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean).slice(0, maxLines || 3);
    var out = lines.join('\n');
    return out.length > 240 ? out.slice(0, 240) + '…' : out;
  }

  function instinctPayload() {
    var parts = [];
    if (state.request) parts.push('طلبى:\n"""\n' + state.request + '\n"""');
    var um = state.blocks.filter(function (b) { return b.kind === 'user'; });
    if (um.length) parts.push('كلامى للفريق:\n' + um.map(function (b) { return '— ' + b.text; }).join('\n'));
    var agents = state.blocks.filter(function (b) { return b.kind === 'agent' && b.text; });
    if (agents.length) parts.push('دى ردود الفريق:\n' + agents.map(function (b) { return '— ' + b.name + ':\n' + digest(b.text); }).join('\n\n'));
    var sum = state.blocks.filter(function (b) { return b.kind === 'summary' && b.text; })[0];
    if (sum) parts.push('الخطة النهائية:\n' + digest(sum.text, 8));
    var imgs = state.blocks.filter(function (b) { return b.imgUrl; });
    if (imgs.length) parts.push('فيه ' + imgs.length + ' صورة متولّدة على الصفحة.');
    parts.push('كمّل من عندهم ونفّذ الطلب فعلًا، وارجعلي بالنتيجة.');
    return parts.join('\n\n');
  }

  function renderInstinctCard() {
    var card = document.createElement('article');
    card.className = 'agent instinct';
    card.innerHTML =
      '<div class="agent-head">' +
        '<div class="avatar" aria-hidden="true">' + INSTINCT.emoji + '</div>' +
        '<div class="agent-titles"><div class="agent-name">' + esc(INSTINCT.name) + '</div>' +
        '<div class="agent-role">' + esc(INSTINCT.role) + '</div></div>' +
        '<span class="tag on">معاك</span>' +
      '</div>' +
      '<div class="agent-body">الفريق ده بيخطط ويناقش ويرد. أنا اللي بنفّذ: أبني، أنشر، أختبر، وأشتغل على ملفاتك وحساباتك — من شات Instinct.</div>' +
      '<div class="agent-foot"><button class="btn primary" type="button">انسخ الطلب وابعته ليّ</button></div>' +
      '<p class="hint">الصق الطلب في شات Instinct وأنا أعمله وأرجعلك بالنتيجة.</p>';
    var btn = card.querySelector('button');
    btn.addEventListener('click', function () {
      copy(instinctPayload()).then(function () {
        btn.textContent = 'اتنسخ ✓ الصقه في شات Instinct';
        setTimeout(function () { btn.textContent = 'انسخ الطلب وابعته ليّ'; }, 2600);
      }, function () { showAlert('المتصفح منع النسخ. اضغط مطوّل على النص وانسخه يدوي.'); });
    });
    elFeed.appendChild(card);
  }

  /* ---------------- بناء البرومبتات ---------------- */
  function fmtBlocks(list, cap) {
    return list.map(function (b) { return '— ' + b.name + ':\n' + String(b.text || '').slice(0, cap || 700); }).join('\n\n');
  }
  function userMsgs() {
    return state.blocks.filter(function (b) { return b.kind === 'user'; }).map(function (b) { return '— ' + b.text; }).join('\n');
  }
  function agentBlocks(round, onlyDone) {
    return state.blocks.filter(function (b) {
      return b.kind === 'agent' && b.round === round && (!onlyDone || (b.text && !b.pending));
    });
  }

  function ideasPrompt(agent) {
    var um = userMsgs();
    var prior = agentBlocks(1, true);
    return 'طلب المستخدم:\n"""\n' + state.request + '\n"""\n\n' +
      (um ? 'رسايل المستخدم للفريق:\n' + um + '\n\n' : '') +
      (prior.length ? 'اللي زمايلك قالوه قبلك في نفس الجولة:\n' + fmtBlocks(prior, 700) + '\n\n' : '') +
      'دورك انت (' + agent.name + '): ' + agent.task + '\n\n' + COMMON;
  }

  function debatePrompt(agent) {
    var um = userMsgs();
    var ideas = agentBlocks(1, true);
    var debate = state.blocks.filter(function (b) {
      return b.kind === 'agent' && b.round > 1 && b.round < state.rounds && b.text;
    });
    return 'طلب المستخدم:\n"""\n' + state.request + '\n"""\n\n' +
      (um ? 'رسايل المستخدم للفريق:\n' + um + '\n\n' : '') +
      'الجولة الأولى (الأفكار):\n' + fmtBlocks(ideas, 550) + '\n\n' +
      (debate.length ? 'النقاش لحد دلوقتي:\n' + fmtBlocks(debate, 450) + '\n\n' : '') +
      'دورك انت (' + agent.name + '): ده نقاش مع الفريق مش كلام لوحدك. اقرا كلام زمايلك وردّ في ٨٠–١٤٠ كلمة. ابدأ ردك بـ «ردًا على [اسم الزميل]:» وحدد بوضوح: موافق على ايه، معترض على ايه، وتضيف ايه جديد. متكررش فكرتك القديمة بنفس الكلام.\n\n' + COMMON;
  }

  function summaryPrompt() {
    var ideas = agentBlocks(1, true);
    var debate = state.blocks.filter(function (b) { return b.kind === 'agent' && b.round > 1 && b.text; });
    var um = userMsgs();
    return 'طلب المستخدم:\n"""\n' + state.request + '\n"""\n\n' +
      (um ? 'رسايل المستخدم للفريق:\n' + um + '\n\n' : '') +
      'الأفكار:\n' + fmtBlocks(ideas, 600) + '\n\n' +
      (debate.length ? 'النقاش:\n' + fmtBlocks(debate, 500) + '\n\n' : '') +
      'دورك: اطلع الملخص النهائي بالشكل المطلوب (الهدف / الخطوات / مين عمل ايه / محتاج قرار منك).';
  }

  /* ---------------- التشغيل ---------------- */
  function setBusy(on, label) {
    busy = on;
    elRun.disabled = on;
    elDebate.disabled = on;
    elSum.disabled = on;
    elSend.disabled = on;
    if (on) { elRun.textContent = label || 'الفريق شغال…'; }
  }

  async function runAgentBlock(agent, round, prompt, maxTokens) {
    var block = { kind: 'agent', agentId: agent.id, name: agent.name, role: agent.role, round: round, text: '', pending: true };
    state.blocks.push(block);
    renderFeed(); scrollToLast();

    var provider = firstProvider(agent.order);
    if (!provider) {
      var need = agent.order.filter(function (p) { return PROVIDERS[p].needsKey; }).map(function (p) { return PROVIDERS[p].label; }).join(' / ');
      block.pending = false; block.disabled = true;
      block.note = 'مش مفعّل — ضيف مفتاح ' + need + ' من الإعدادات وهيشتغل.';
      saveState(); renderFeed();
      return null;
    }
    try {
      var res = await callWithProviders(agent.order, agent.system, prompt, maxTokens, agent.models);
      block.pending = false; block.text = res.text; block.provider = res.provider; block.model = res.model;
      saveState(); renderFeed(); scrollToLast();
      return block;
    } catch (err) {
      block.pending = false; block.error = true; block.note = arabicError(err);
      saveState(); renderFeed(); scrollToLast();
      return null;
    }
  }

  async function runImageAgent() {
    var agent = AGENTS.filter(function (a) { return a.imageOnly; })[0];
    var block = { kind: 'agent', agentId: agent.id, name: agent.name, role: agent.role, round: 1, text: '', pending: true };
    state.blocks.push(block);
    renderFeed(); scrollToLast();
    var extra = agentBlocks(1, true).map(function (b) { return b.text; }).join(' ').slice(0, 700);
    var prompt = await englishPrompt(state.request, extra);
    if (!prompt) prompt = state.request;
    var url = imageUrl(prompt, 768, 768, Math.floor(Math.random() * 99999));
    block.pending = false;
    block.text = 'الوصف اللي اتبنت عليه الصورة:\n' + prompt;
    block.provider = 'pollinations';
    block.imgUrl = url; block.imgPrompt = prompt;
    saveState(); renderFeed(); scrollToLast();
  }

  async function runRound(kind) {
    if (busy) return;
    if (!anyTextProvider()) {
      elKeyHint.hidden = false; openSheet();
      showAlert('محتاج تضيف مفتاح واحد على الأقل (Gemini مجاني، أو Groq، أو OpenRouter).');
      return;
    }
    showAlert('');
    state.blocks = state.blocks.filter(function (b) { return b.kind !== 'summary'; });
    setBusy(true, kind === 'ideas' ? 'الفريق شغال…' : 'بيناقشوا…');

    if (kind === 'ideas') {
      state.rounds = 1;
      var texts = AGENTS.filter(function (a) { return !a.imageOnly; });
      for (var i = 0; i < texts.length; i++) {
        setProgress('الجولة ١ · ' + (i + 1) + ' من ' + texts.length + ' — ' + texts[i].name);
        await runAgentBlock(texts[i], 1, ideasPrompt(texts[i]), 900);
        if (texts[i].image) {
          var blk = state.blocks[state.blocks.length - 1];
          if (blk && blk.text) {
            var m = /برومبت الصورة\s*:?\s*\n?([\s\S]{5,300})/.exec(blk.text);
            var ip = m ? m[1].trim().split('\n')[0].replace(/^["'\s]+|["'\s]+$/g, '') : await englishPrompt(state.request, blk.text);
            if (ip) {
              blk.imgUrl = imageUrl(ip, 768, 768, Math.floor(Math.random() * 99999));
              blk.imgPrompt = ip;
              saveState(); renderFeed(); scrollToLast();
            }
          }
        }
      }
      setProgress('مولّد الصور بيشتغل…');
      await runImageAgent();
    } else {
      state.rounds += 1;
      var debaters = AGENTS.filter(function (a) { return !a.imageOnly; });
      for (var j = 0; j < debaters.length; j++) {
        setProgress('الجولة ' + state.rounds + ' · ' + (j + 1) + ' من ' + debaters.length + ' — ' + debaters[j].name + ' بيرد على الفريق');
        await runAgentBlock(debaters[j], state.rounds, debatePrompt(debaters[j]), 700);
      }
    }

    await runSummary();
    setProgress('');
    setBusy(false);
    elRun.textContent = 'طلب جديد';
    elClear.hidden = false;
    if (state.blocks.some(function (b) { return b.error; })) {
      showAlert('بعض المساعدين وقعوا — كل كارت مكتوب فيه السبب، والباقي كمّل.');
    }
  }

  async function runSummary() {
    var existing = state.blocks.filter(function (b) { return b.kind === 'summary'; })[0];
    var block = existing || { kind: 'summary', name: SUMMARY_AGENT.name };
    block.pending = true; block.error = false; block.text = '';
    if (!existing) state.blocks.push(block);
    renderFeed(); scrollToLast();
    var done = state.blocks.filter(function (b) { return b.kind === 'agent' && b.text; });
    if (!done.length) {
      block.pending = false; block.error = true; block.note = 'مفيش ردود ألخّصها — محتاج مفتاح شغال.';
      saveState(); renderFeed();
      return;
    }
    try {
      var res = await callWithProviders(['gemini', 'groq', 'openrouter'], SUMMARY_SYSTEM, summaryPrompt(), 1300);
      block.pending = false; block.text = res.text; block.provider = res.provider; block.model = res.model;
    } catch (err) {
      block.pending = false; block.error = true; block.note = arabicError(err);
    }
    saveState(); renderFeed(); scrollToLast();
  }

  async function startSession() {
    if (busy) return;
    var request = (elReq.value || '').trim();
    if (request.length < 4) {
      showAlert('اكتب طلبك الأول — سطر واحد على الأقل عشان الفريق يشتغل عليه.');
      elReq.focus();
      return;
    }
    if (!anyTextProvider()) {
      elKeyHint.hidden = false; openSheet();
      showAlert('محتاج تضيف مفتاح واحد على الأقل (Gemini مجاني، أو Groq، أو OpenRouter).');
      return;
    }
    state = { request: request, blocks: [], rounds: 0 };
    elFollow.hidden = false;
    elClear.hidden = true;
    saveState();
    renderFeed();
    await runRound('ideas');
  }

  async function debate() {
    if (busy || !state.blocks.length) return;
    await runRound('debate');
  }

  async function summarize() {
    if (busy || !state.blocks.length) return;
    setBusy(true, 'بيلخّص…');
    await runSummary();
    setProgress('');
    setBusy(false);
  }

  function sendUserMessage() {
    var t = (elMsg.value || '').trim();
    if (!t) { elMsg.focus(); return; }
    state.blocks.push({ kind: 'user', text: t, round: state.rounds || 1, at: Date.now() });
    elMsg.value = '';
    saveState(); renderFeed(); scrollToLast();
    showAlert('');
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
        html += '<p class="cat-head">' + PROVIDERS[p].label + ' <span class="cat-note">(محتاج مفتاح)</span></p><ul class="cat-list">';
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
      if (m) parts.push(PROVIDERS[p].label + ': ' + m);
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

  /* ---------------- الأحداث ---------------- */
  elRun.addEventListener('click', function () {
    if (state.blocks.length && !busy) {
      /* لو فيه جلسة، الزرار بيعمل طلب جديد */
      state = { request: '', blocks: [], rounds: 0 };
      saveState(); renderFeed();
      elReq.value = ''; elReq.focus();
      elRun.textContent = 'شغّل الفريق';
      elClear.hidden = true;
      return;
    }
    startSession();
  });

  elClear.addEventListener('click', function () {
    state = { request: '', blocks: [], rounds: 0 };
    saveState(); renderFeed();
    elReq.value = ''; elMsg.value = '';
    elClear.hidden = true;
    elRun.textContent = 'شغّل الفريق';
    showAlert('');
    elReq.focus();
  });

  elSend.addEventListener('click', sendUserMessage);
  elDebate.addEventListener('click', debate);
  elSum.addEventListener('click', summarize);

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
      if (/\s/.test(v) || v.length < 15) { problems.push(PROVIDERS[p].label); return; }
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
    showAlert('');
    closeSheet();
    if (!anyTextProvider()) showAlert('لسه مفيش مفتاح شغال — ضيف واحد على الأقل عشان الفريق يرد.');
  });

  $('btnRemoveKey').addEventListener('click', function () {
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

  /* أوفلاين */
  function updateOnline() { elOffline.hidden = navigator.onLine !== false; }
  window.addEventListener('online', updateOnline);
  window.addEventListener('offline', updateOnline);

  /* تثبيت */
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

  /* ---------------- دليل المواقع ---------------- */
  var SITES = null;

  async function loadSites() {
    try {
      var r = await fetch('./sites.json');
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
    nav.innerHTML = html;
    Array.prototype.forEach.call(nav.querySelectorAll('.tab'), function (b) {
      b.addEventListener('click', function () { showCategory(b.getAttribute('data-cat')); });
    });
  }

  function showCategory(id) {
    var nav = $('tabs');
    Array.prototype.forEach.call(nav.querySelectorAll('.tab'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-cat') === id);
    });
    var team = $('panelTeam'), dir = $('panelDir');
    if (id === 'team' || !SITES) { team.hidden = false; dir.hidden = true; window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    var cat = SITES.categories.filter(function (c) { return c.id === id; })[0];
    if (!cat) { team.hidden = false; dir.hidden = true; return; }
    team.hidden = true; dir.hidden = false;
    var total = SITES.categories.reduce(function (n, c) { return n + c.items.length; }, 0);
    var html = '<p class="dir-head">' + cat.items.length + ' موقع في قسم «' + esc(cat.name) + '» · الإجمالي ' + total + ' موقع في ' + SITES.categories.length + ' أقسام — كل زرار بيفتح الموقع الرسمي في تاب جديد</p>';
    cat.items.forEach(function (it) {
      var paid = /مدفوع/.test(it.note);
      var free = !paid && /مجاني/.test(it.note);
      var tag = paid ? '<span class="site-tag paid">مدفوع</span>' : free ? '<span class="site-tag free">مجاني</span>' : '';
      html += '<a class="site" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' +
        '<span class="site-main"><span class="site-name">' + esc(it.name) + tag + '</span>' +
        '<span class="site-note">' + esc(it.note) + '</span></span>' +
        '<span class="site-go" aria-hidden="true">↗</span></a>';
    });
    dir.innerHTML = html;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- الإقلاع ---------------- */
  updateBadges();
  elKeyHint.hidden = anyTextProvider();
  updateOnline();
  loadSites();

  var saved = loadState();
  if (saved && saved.blocks && saved.blocks.length) {
    state = saved;
    /* لو الجلسة اتقطعت أثناء الشغل، شيل علامة الانتظار */
    state.blocks.forEach(function (b) { if (b.pending) { b.pending = false; b.error = true; b.note = 'اتقطع قبل ما يخلص — اضغط «لخّص الخطة» أو كمّل بالجولة.'; } });
    elReq.value = state.request || '';
    elRun.textContent = 'طلب جديد';
    elClear.hidden = false;
  }
  renderFeed();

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
