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
      var tag = m.provider ? (PROVIDERS[m.provider] ? PROVIDERS[m.provider].label : m.provider) + (m.model ? ' · ' + m.model.replace(/:free$/, ' (مجاني)') : '') : '';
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
      copy(text).then(function () { cp.textContent = 'اتنسخ ✓'; setTimeout(function () { cp.textContent = isInst ? 'كمّل معايا' : 'نسخ'; }, 1600); },
                       function () { cp.textContent = 'مقدرتش'; });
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
    return order.filter(function (p) { return PROVIDERS[p].needsKey; }).map(function (p) { return PROVIDERS[p].label; }).join(' / ');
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

  async function sendMessage() {
    if (chat.running) return;
    var t = (elMsg.value || '').trim();
    if (!t) { elMsg.focus(); return; }
    if (!anyTextProvider()) {
      elKeyHint.hidden = false; openSheet();
      showAlert('محتاج تضيف مفتاح واحد على الأقل (Gemini مجاني، أو Groq، أو OpenRouter).');
      return;
    }
    showAlert('');
    pushMsg({ role: 'user', text: t });
    elMsg.value = '';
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
    var freeN = cat.items.filter(function (i) { return !i.paid; }).length;
    var paidN = cat.items.length - freeN;
    var line = paidN === 0 ? 'كله مجاني أو ليه خطة مجانية.' : freeN === 0 ? 'مدفوع بس.' : 'فيه مجاني ومدفوع — اللي مكتوب عليه «مدفوع» محتاج اشتراك.';
    var html = '<p class="dir-head">' + cat.items.length + ' أداة في «' + esc(cat.name) + '» · الإجمالي ' + total + ' أداة في ' + SITES.categories.length + ' أقسام. كل زرار بيفتح الموقع الرسمي في تاب جديد.</p>';
    html += '<p class="dir-line">' + esc(line) + '</p>';
    cat.items.forEach(function (it) {
      var tag = it.paid ? '<span class="site-tag paid">مدفوع</span>' : '<span class="site-tag free">مجاني</span>';
      html += '<a class="site" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' +
        '<span class="site-main"><span class="site-name">' + esc(it.name) + tag + '</span>' +
        '<span class="site-note">' + esc(it.paid ? 'محتاج اشتراك مدفوع' : 'مجاني أو ليه خطة مجانية') + '</span></span>' +
        '<span class="site-go" aria-hidden="true">↗</span></a>';
    });
    html += '<p class="dir-foot">كل لينكات رسمية اتأكدت منها بنفسي.</p>';
    dir.innerHTML = html;
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
  updateBadges();
  elKeyHint.hidden = anyTextProvider();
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
