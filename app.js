/* فريق المساعدين — PWA محلية بالكامل: Gemini + Groq + OpenRouter + Pollinations */
(function () {
  'use strict';

  var LS = {
    key: function (p) { return 'team.key.' + p; },
    model: function (p) { return 'team.model.' + p; },
    last: 'team.last.run'
  };

  var PROVIDERS = {
    gemini: { label: 'Gemini', needsKey: true, kind: 'text', keyHint: 'AIza…', url: 'https://aistudio.google.com/app/apikey', urlName: 'Google AI Studio' },
    groq: { label: 'Groq', needsKey: true, kind: 'text', keyHint: 'gsk_…', url: 'https://console.groq.com/keys', urlName: 'console.groq.com/keys' },
    openrouter: { label: 'OpenRouter', needsKey: true, kind: 'text', keyHint: 'sk-or-…', url: 'https://openrouter.ai/keys', urlName: 'openrouter.ai/keys' },
    pollinations: { label: 'Pollinations', needsKey: false, kind: 'image' }
  };

  /* ---------------- الفريق ---------------- */
  var COMMON = 'قواعد الكتابة: اكتب بالعربي المصري الواضح (مش فصحى تقيلة). من ٩٠ لـ ٢٠٠ كلمة. نقاط قصيرة، كل نقطة في سطر لوحدها. مفيش مقدمات ولا خاتمة ولا اعتذار. ابنِ على كلام اللي قبلك في نفس الطلب: كمّل عليه أو صحّح الغلط، ومتكررش نفس الكلام.';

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

    { id: 'video', cls: 'video', emoji: '🎬', name: 'الفيديو', role: 'سكريبت · مشاهد · لقطات', order: ['gemini', 'groq', 'openrouter'],
      system: 'انت كاتب سكريبت فيديو تسويقي قصير. دورك: تقترح فيديو ٣٠–٦٠ ثانية: الفكرة في سطر، وبعدها المشاهد بالترتيب (رقم + اللقطة المطلوبة + النص اللي يتقال)، وبعدها الهوك في أول ٣ ثواني.',
      task: 'اكتب سكريبت فيديو قصير: الهوك، المشاهد بالترتيب مع اللقطة والنص، وآخر لقطة/دعوة لاتخاذ إجراء.' },

    { id: 'design', cls: 'design', emoji: '🎨', name: 'المصمم', role: 'هوية بصرية · ألوان · تخطيط + صورة', order: ['gemini', 'groq', 'openrouter'], image: true,
      system: 'انت مصمم جرافيك وهوية بصرية. دورك: تحدد الهوية (٢–٣ ألوان بكوداتها HEX، الخط، الأسلوب)، وتخطيط الشاشة أو الإعلان بالعناصر وترتيبها. وفي آخر سطر بالظبط اكتب: «برومبت الصورة:» وبعده وصف إنجليزي قصير (حتى ٣٠ كلمة) لصورة/موك-أب يعبّر عن الفكرة.',
      task: 'حدد الألوان بكوداتها والخط والأسلوب وتخطيط التصميم، وفي آخر سطر «برومبت الصورة:» بوصف إنجليزي قصير.' },

    { id: 'img', cls: 'img', emoji: '🖼️', name: 'مولّد الصور', role: 'صورة من وصف · مجاني · من غير مفتاح', order: ['pollinations'], imageOnly: true }
  ];

  var SUMMARY_AGENT = { id: 'sum', cls: 'summary', emoji: '✅', name: 'مدير المشروع — الخطة النهائية', role: 'خطة واحدة · خطوات مرقّمة · مين مسؤول عن ايه', order: ['gemini', 'groq', 'openrouter'] };
  var SUMMARY_SYSTEM = 'انت مدير المشروع اللي بيقفل الشغل. هتقرا كلام الفريق كله وتطلع خطة واحدة نهائية. اكتب بالعربي المصري الواضح، من ١٥٠ لـ ٢٥٠ كلمة، بالشكل ده بالظبط: سطر «الهدف:» وبعده الهدف. بعدها «الخطوات:» وتحتها خطوات مرقّمة بالترتيب وكل خطوة مكتوب جنبها المسؤول بين قوسين: (مدير المشروع) أو (مهندس الكود) أو (المحاسب) أو (المسوّق) أو (الكاتب) أو (المترجم) أو (الفيديو) أو (المصمم) أو (انت). بعدها «ابدأ النهاردة:» و٣ خطوات بس. مفيش أي كلام تاني غير ده.';

  var INSTINCT = { id: 'instinct', cls: 'instinct', emoji: '⚡', name: 'Instinct — عبدالله', role: 'مش بيرد كلام بس — بينفّذ فعلًا: يبني، ينشر، يختبر، ويشتغل على ملفاتك وحساباتك' };

  /* ---------------- تخزين ---------------- */
  function getKey(p) { try { return (localStorage.getItem(LS.key(p)) || '').trim(); } catch (e) { return ''; } }
  function setKey(p, v) { try { v ? localStorage.setItem(LS.key(p), v) : localStorage.removeItem(LS.key(p)); } catch (e) {} }
  function available(p) { return PROVIDERS[p].needsKey ? !!getKey(p) : true; }
  function anyTextProvider() { return ['gemini', 'groq', 'openrouter'].some(available); }
  function firstProvider(order) { for (var i = 0; i < order.length; i++) if (available(order[i])) return order[i]; return null; }

  function ApiError(status, code, message, provider) {
    this.status = status; this.code = code; this.message = message || ''; this.provider = provider || '';
  }

  function arabicError(e) {
    var who = e && e.provider && PROVIDERS[e.provider] ? ' (' + PROVIDERS[e.provider].label + ')' : '';
    if (!e) return 'حصل خطأ غير متوقع. جرّب تاني.';
    if (e.code === 'no_key') return 'محتاج تضيف مفتاح واحد على الأقل من الإعدادات (Gemini أو Groq أو OpenRouter). مساعد الصور شغال من غير مفتاح.';
    if (e.code === 'offline') return 'مفيش نت. الفريق محتاج نت عشان يرد — جرّب لما النت يرجع.';
    if (e.code === 'timeout') return 'الرد اتأخر أكتر من اللازم' + who + '. جرّب تاني.';
    if (e.code === 'blocked') return 'الطلب اترفض من فلتر الأمان' + who + '. جرّب تصيغ الطلب بشكل أوضح.';
    if (e.code === 'no_model') return 'مفيش موديل متاح' + who + '. اتأكد إن المفتاح متفعّل، أو جرّب مزوّد تاني.';
    if (e.status === 400 || e.status === 401) return 'المفتاح غلط أو مش متفعّل' + who + '. افتح الإعدادات والزق المفتاح تاني.';
    if (e.status === 402) return 'المزوّد عايز رصيد مدفوع' + who + '. استخدم مزوّد مجاني تاني.';
    if (e.status === 403) return 'المفتاح مش مسموح له يستخدم الموديل ده' + who + '. جرّب مفتاح تاني.';
    if (e.status === 404) return 'الموديل مش متاح للمفتاح ده' + who + '. جرّب تاني بعد شوية.';
    if (e.status === 429) return 'خلصت الحصة المجانية دلوقت' + who + '. استنى شوية أو استخدم مزوّد تاني.';
    if (e.status >= 500) return 'سيرفر المزوّد مش مستقر دلوقت' + who + '. جرّب تاني بعد دقيقة.';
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
    var gen = { temperature: 0.8, topP: 0.95, maxOutputTokens: maxTokens || 1400 };
    if (withThinking && /flash|lite/.test(model)) gen.thinkingConfig = { thinkingBudget: 0 };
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

  function geminiText(sys, user, maxTokens) {
    var key = getKey('gemini');
    if (!key) return Promise.reject(new ApiError(0, 'no_key', '', 'gemini'));
    var cached = '';
    try { cached = localStorage.getItem(LS.model('gemini')) || ''; } catch (e) {}
    var tried = [];
    if (cached) tried.push(cached);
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
              .filter(function (n) { return !/image|tts|audio|embedding|aqa|robotics|computer-use/.test(n); });
            names.sort(function (a, b) {
              var sa = /flash.*lite|lite.*flash/.test(a) ? 0 : /flash/.test(a) ? 1 : 2;
              var sb = /flash.*lite|lite.*flash/.test(b) ? 0 : /flash/.test(b) ? 1 : 2;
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
        if (err.status === 400 && /thinking/i.test(err.message || '')) {
          return geminiOnce(model, key, sys, user, maxTokens, false);
        }
        throw err;
      }).then(function (text) {
        try { localStorage.setItem(LS.model('gemini'), model); } catch (e) {}
        return text;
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
      temperature: 0.8,
      max_tokens: maxTokens || 1400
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

  function openaiText(provider, sys, user, maxTokens) {
    var key = getKey(provider);
    if (!key) return Promise.reject(new ApiError(0, 'no_key', '', provider));
    var cfg = OPENAI_CFG[provider];
    var cached = '';
    try { cached = localStorage.getItem(LS.model(provider)) || ''; } catch (e) {}
    var tried = [];
    if (cached) tried.push(cached);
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
        return text;
      });
    }
    return step();
  }

  function callText(provider, sys, user, maxTokens) {
    if (provider === 'gemini') return geminiText(sys, user, maxTokens);
    if (provider === 'groq' || provider === 'openrouter') return openaiText(provider, sys, user, maxTokens);
    return Promise.reject(new ApiError(0, 'no_key', '', provider));
  }

  /* جرّب المزوّدين بالترتيب لحد ما واحد ينجح */
  function callWithProviders(order, sys, user, maxTokens) {
    var usable = order.filter(available);
    if (!usable.length) return Promise.reject(new ApiError(0, 'no_key'));
    var lastErr = null;
    var i = 0;
    function step() {
      if (i >= usable.length) return Promise.reject(lastErr || new ApiError(0, 'api'));
      var p = usable[i++];
      return callText(p, sys, user, maxTokens).then(function (text) {
        return { text: text, provider: p };
      }, function (err) {
        lastErr = err;
        return step();
      });
    }
    return step();
  }

  /* ---------------- الصور: Pollinations ---------------- */
  function imageUrl(prompt, w, h, seed) {
    return 'https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt) +
      '?width=' + w + '&height=' + h + '&seed=' + seed + '&nologo=true';
  }

  function englishPrompt(arabicRequest, prior, fallbackText) {
    var sys = 'انت بتحوّل طلبات عربية لوصف صورة إنجليزي قصير للمولّد. رد بوصف إنجليزي واحد بس، من ١٥ لـ ٣٥ كلمة، بدون أي شرح أو ترقيم أو علامات اقتباس.';
    var user = 'الطلب:\n' + arabicRequest + '\n\n' +
      (fallbackText ? 'وصف المصمم:\n' + String(fallbackText).slice(0, 600) + '\n\n' : '') +
      'اكتب الوصف الإنجليزي للصورة اللي توضّح الفكرة.';
    return callWithProviders(['gemini', 'groq', 'openrouter'], sys, user, 200)
      .then(function (r) { return String(r.text).replace(/^["'\s]+|["'\s]+$/g, '').split('\n')[0].slice(0, 300); })
      .catch(function () { return null; });
  }

  /* ---------------- عناصر الصفحة ---------------- */
  var $ = function (id) { return document.getElementById(id); };
  var elReq = $('req'), elRun = $('btnRun'), elClear = $('btnClear');
  var elResults = $('results'), elProgress = $('progress'), elProgressText = $('progressText');
  var elKeyHint = $('keyHint'), elAlert = $('alertBox');
  var elSheet = $('sheet'), elModelInfo = $('modelInfo');
  var elInstallHint = $('installHint'), elInstallBtn = $('btnInstall');
  var elOffline = $('offlineBar');
  var busy = false;
  var lastOutputs = [];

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

  function makeCard(agent) {
    var card = document.createElement('section');
    card.className = 'agent ' + agent.cls;
    card.dataset.agent = agent.id;
    card.innerHTML =
      '<div class="agent-head">' +
        '<div class="avatar" aria-hidden="true">' + agent.emoji + '</div>' +
        '<div class="agent-titles"><div class="agent-name">' + esc(agent.name) + '</div>' +
        '<div class="agent-role">' + esc(agent.role) + '</div></div>' +
        '<span class="tag" hidden></span>' +
      '</div>' +
      '<div class="agent-body loading">بيشتغل<span class="dots"></span></div>' +
      '<div class="agent-foot" hidden></div>';
    elResults.appendChild(card);
    return card;
  }

  function setTag(card, label, on) {
    var tag = card.querySelector('.tag');
    if (!label) { tag.hidden = true; return; }
    tag.textContent = label;
    tag.hidden = false;
    tag.className = 'tag' + (on ? ' on' : '');
  }

  function fillCard(card, text, provider) {
    var body = card.querySelector('.agent-body');
    body.classList.remove('loading');
    body.textContent = text;
    if (provider) setTag(card, PROVIDERS[provider] ? PROVIDERS[provider].label : provider, true);
    var foot = card.querySelector('.agent-foot');
    foot.hidden = false;
    foot.innerHTML = '';
    var btn = document.createElement('button');
    btn.className = 'mini';
    btn.type = 'button';
    btn.textContent = 'نسخ';
    btn.addEventListener('click', function () {
      copy(text).then(function () { btn.textContent = 'اتنسخ ✓'; setTimeout(function () { btn.textContent = 'نسخ'; }, 1600); },
                       function () { btn.textContent = 'مقدرتش أنسخ'; });
    });
    foot.appendChild(btn);
  }

  function disableCard(card, note) {
    var body = card.querySelector('.agent-body');
    body.classList.remove('loading');
    body.textContent = note;
    setTag(card, 'مش مفعّل', false);
  }

  function failCard(card, note) {
    var body = card.querySelector('.agent-body');
    body.classList.remove('loading');
    body.textContent = note;
    setTag(card, 'خطأ', false);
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
    wrap.appendChild(skeleton);
    wrap.appendChild(img);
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

  /* ---------------- كارت Instinct ---------------- */
  function digest(text, maxLines) {
    var lines = String(text || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean).slice(0, maxLines || 3);
    var out = lines.join('\n');
    return out.length > 260 ? out.slice(0, 260) + '…' : out;
  }

  function instinctPayload() {
    var request = (elReq.value || '').trim();
    var parts = [];
    if (request) parts.push('طلبى:\n"""\n' + request + '\n"""');
    var texts = lastOutputs.filter(function (o) { return o.id !== 'sum' && o.text; });
    var summary = lastOutputs.filter(function (o) { return o.id === 'sum' && o.text; })[0];
    if (texts.length) {
      parts.push('دى ردود الفريق:\n' + texts.map(function (o) { return '— ' + o.name + ':\n' + digest(o.text); }).join('\n\n'));
    }
    if (summary) parts.push('الخطة النهائية:\n' + digest(summary.text, 6));
    var imgs = lastOutputs.filter(function (o) { return o.imgUrl; });
    if (imgs.length) parts.push('فيه صور متولّدة على الصفحة: ' + imgs.length);
    parts.push('كمّل من عندهم ونفّذ الطلب فعلًا، وارجعلي بالنتيجة.');
    return parts.join('\n\n');
  }

  function renderInstinctCard() {
    var old = elResults.querySelector('.agent.instinct');
    if (old) old.remove();
    var card = document.createElement('section');
    card.className = 'agent instinct';
    card.dataset.agent = 'instinct';
    card.innerHTML =
      '<div class="agent-head">' +
        '<div class="avatar" aria-hidden="true">' + INSTINCT.emoji + '</div>' +
        '<div class="agent-titles"><div class="agent-name">' + esc(INSTINCT.name) + '</div>' +
        '<div class="agent-role">' + esc(INSTINCT.role) + '</div></div>' +
        '<span class="tag on">معاك</span>' +
      '</div>' +
      '<div class="agent-body">الفريق ده بيخطط ويرد. أنا اللي بنفّذ: أبني، أنشر، أختبر، وأشتغل على ملفاتك وحساباتك — من شات Instinct.</div>' +
      '<div class="agent-foot"><button class="btn primary small-copy" type="button">انسخ الطلب وابعته ليّ</button></div>' +
      '<p class="hint">الصق الطلب في شات Instinct وأنا أعمله وأرجعلك بالنتيجة.</p>';
    var btn = card.querySelector('.small-copy');
    btn.addEventListener('click', function () {
      var payload = instinctPayload();
      if (!payload) { showAlert('اكتب طلبك الأول.'); return; }
      copy(payload).then(function () {
        btn.textContent = 'اتنسخ ✓ الصقه في شات Instinct';
        setTimeout(function () { btn.textContent = 'انسخ الطلب وابعته ليّ'; }, 2400);
      }, function () { showAlert('المتصفح منع النسخ. اضغط مطوّل على النص وانسخه يدوي.'); });
    });
    elResults.appendChild(card);
  }

  /* ---------------- حفظ واسترجاع ---------------- */
  function saveLast(data) { try { localStorage.setItem(LS.last, JSON.stringify(data)); } catch (e) {} }
  function loadLast() {
    try { var raw = localStorage.getItem(LS.last); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  function restoreLast() {
    var last = loadLast();
    elResults.innerHTML = '';
    if (last && last.outputs && last.outputs.length) {
      elReq.value = last.request || '';
      lastOutputs = last.outputs;
      last.outputs.forEach(function (o) {
        var agent = o.id === 'sum' ? SUMMARY_AGENT : AGENTS.filter(function (a) { return a.id === o.id; })[0];
        if (!agent) return;
        var card = makeCard(agent);
        if (o.disabled) { disableCard(card, o.note || 'مش مفعّل'); return; }
        if (o.error) { failCard(card, o.note || 'حصل خطأ'); return; }
        if (o.text) fillCard(card, o.text, o.provider);
        if (o.imgUrl) addImage(card, o.imgUrl, o.imgPrompt || '');
      });
      elClear.hidden = false;
      elRun.textContent = 'شغّل تاني';
    } else {
      lastOutputs = [];
    }
    renderInstinctCard();
  }

  /* ---------------- التشغيل ---------------- */
  async function runTeam() {
    if (busy) return;
    var request = (elReq.value || '').trim();
    showAlert('');
    if (request.length < 4) {
      showAlert('اكتب طلبك الأول — سطر واحد على الأقل عشان الفريق يشتغل عليه.');
      elReq.focus();
      return;
    }
    if (!anyTextProvider()) {
      elKeyHint.hidden = false;
      openSheet();
      showAlert('محتاج تضيف مفتاح واحد على الأقل (Gemini مجاني، أو Groq، أو OpenRouter). مساعد الصور شغال من غير مفتاح.');
      return;
    }

    busy = true;
    elRun.disabled = true;
    elRun.textContent = 'الفريق شغال…';
    elClear.hidden = true;
    elResults.innerHTML = '';
    lastOutputs = [];
    var outputs = [];
    var total = AGENTS.length;

    function priorBlock() {
      var t = outputs.filter(function (o) { return o.text; });
      if (!t.length) return '';
      return 'اللي زمايلك قالوه قبلك في نفس الطلب:\n' +
        t.map(function (o) { return '— ' + o.name + ':\n' + String(o.text).slice(0, 1200); }).join('\n\n') + '\n\n';
    }

    for (var i = 0; i < AGENTS.length; i++) {
      var agent = AGENTS[i];
      setProgress('دور ' + (i + 1) + ' من ' + total + ' — ' + agent.name + '…');
      var card = makeCard(agent);
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      if (agent.imageOnly) {
        /* مولّد الصور: برومبت إنجليزي + صورة من Pollinations */
        var prompt = await englishPrompt(request, outputs, outputs.map(function (o) { return o.text || ''; }).join(' ').slice(0, 800));
        if (!prompt) prompt = request;
        var seed = Math.floor(Math.random() * 99999);
        var url = imageUrl(prompt, 768, 768, seed);
        fillCard(card, 'الوصف اللي بيتبني عليه الصورة:\n' + prompt, 'pollinations');
        addImage(card, url, prompt);
        outputs.push({ id: agent.id, name: agent.name, text: 'برومبت الصورة: ' + prompt, provider: 'pollinations', imgUrl: url, imgPrompt: prompt });
        continue;
      }

      var provider = firstProvider(agent.order);
      if (!provider) {
        var need = agent.order.filter(function (p) { return PROVIDERS[p].needsKey; })
          .map(function (p) { return PROVIDERS[p].label; }).join(' / ');
        disableCard(card, 'مش مفعّل — ضيف مفتاح ' + need + ' من الإعدادات وهيشتغل.');
        outputs.push({ id: agent.id, name: agent.name, disabled: true, note: 'مش مفعّل — محتاج مفتاح ' + need });
        continue;
      }

      var user = 'طلب المستخدم:\n"""\n' + request + '\n"""\n\n' + priorBlock() +
        'دورك انت (' + agent.name + '): ' + agent.task + '\n\n' + COMMON;
      try {
        var res = await callWithProviders(agent.order, agent.system, user, 1200);
        fillCard(card, res.text, res.provider);
        outputs.push({ id: agent.id, name: agent.name, text: res.text, provider: res.provider });

        if (agent.image) {
          var m = /برومبت الصورة\s*:?\s*\n?([\s\S]{5,300})/.exec(res.text);
          var imgPrompt = m ? m[1].trim().split('\n')[0].replace(/^["'\s]+|["'\s]+$/g, '') : null;
          if (!imgPrompt) imgPrompt = await englishPrompt(request, outputs, res.text);
          if (imgPrompt) {
            var seed2 = Math.floor(Math.random() * 99999);
            var url2 = imageUrl(imgPrompt, 768, 768, seed2);
            addImage(card, url2, imgPrompt);
            outputs[outputs.length - 1].imgUrl = url2;
            outputs[outputs.length - 1].imgPrompt = imgPrompt;
          }
        }
      } catch (err) {
        var msg = arabicError(err);
        failCard(card, msg);
        outputs.push({ id: agent.id, name: agent.name, error: true, note: msg });
      }
    }

    /* الخطة النهائية */
    setProgress('مدير المشروع بيلخّص خطة واحدة…');
    var sumCard = makeCard(SUMMARY_AGENT);
    sumCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    var texts = outputs.filter(function (o) { return o.text; });
    if (!texts.length) {
      failCard(sumCard, 'مفيش ردود ألخّصها — محتاج مفتاح واحد على الأقل شغال.');
      outputs.push({ id: 'sum', name: SUMMARY_AGENT.name, error: true, note: 'مفيش ردود ألخّصها' });
    } else {
      var sumUser = 'طلب المستخدم:\n"""\n' + request + '\n"""\n\nكلام الفريق:\n' +
        texts.map(function (o) { return '— ' + o.name + ':\n' + String(o.text).slice(0, 1200); }).join('\n\n') +
        '\n\nدورك: اطلع الخطة النهائية الواحدة بالشكل المطلوب.';
      try {
        var sum = await callWithProviders(['gemini', 'groq', 'openrouter'], SUMMARY_SYSTEM, sumUser, 1400);
        fillCard(sumCard, sum.text, sum.provider);
        outputs.push({ id: 'sum', name: SUMMARY_AGENT.name, text: sum.text, provider: sum.provider });
      } catch (err) {
        var sm = arabicError(err);
        failCard(sumCard, sm);
        outputs.push({ id: 'sum', name: SUMMARY_AGENT.name, error: true, note: sm });
      }
    }

    lastOutputs = outputs;
    saveLast({ request: request, outputs: outputs, at: Date.now() });
    setProgress('');
    renderInstinctCard();
    elRun.disabled = false;
    elRun.textContent = 'شغّل تاني';
    elClear.hidden = false;
    busy = false;
    if (outputs.some(function (o) { return o.error; })) {
      showAlert('بعض المساعدين وقعوا — كل كارت مكتوب فيه السبب، والباقي كمّل شغله.');
    }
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
  elRun.addEventListener('click', runTeam);
  elClear.addEventListener('click', function () {
    elResults.innerHTML = '';
    elReq.value = '';
    lastOutputs = [];
    elClear.hidden = true;
    elRun.textContent = 'شغّل الفريق';
    showAlert('');
    try { localStorage.removeItem(LS.last); } catch (e) {}
    renderInstinctCard();
    elReq.focus();
  });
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
    updateBadges();
    if (problems.length) {
      showAlert('المفاتيح دي شكلها ناقصة أو فيها مسافة: ' + problems.join('، ') + '. اتأكد إنك نسخت المفتاح كله.');
      return;
    }
    showAlert('');
    closeSheet();
    elRun.textContent = 'شغّل الفريق';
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
    e.preventDefault();
    deferredPrompt = e;
    elInstallHint.hidden = false;
  });
  window.addEventListener('appinstalled', function () {
    elInstallHint.hidden = true;
    deferredPrompt = null;
  });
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
  restoreLast();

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
