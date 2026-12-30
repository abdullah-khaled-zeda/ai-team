/* فريق المساعدين — PWA محلية بالكامل */
(function () {
  'use strict';

  var LS = { key: 'team.gemini.key', model: 'team.gemini.model', last: 'team.last.run' };
  var API = 'https://generativelanguage.googleapis.com/v1beta';

  /* ---------------- الفريق ---------------- */
  var COMMON = 'قواعد الكتابة: اكتب بالعربي المصري الواضح (مش فصحى تقيلة). من ٩٠ لـ ٢٠٠ كلمة. نقاط قصيرة، كل نقطة في سطر لوحدها. مفيش مقدمات ولا خاتمة ولا اعتذار. ابنِ على كلام اللي قبلك في نفس الطلب: كمّل عليه أو صحّح الغلط، ومتكررش نفس الكلام.';

  var AGENTS = [
    {
      id: 'pm', cls: 'pm', emoji: '🧭', name: 'مدير المشروع', role: 'الهدف · القيود · المخاطر · تقسيم الشغل',
      system: 'انت مدير مشروع محترف. دورك: تفهم الطلب كويس، تحدد الهدف والنتيجة المطلوبة، القيود والافتراضات، أهم المخاطر، وتقسّم الشغل لمحاور. متدخلش في تفاصيل التقنية أو الأرقام بعمق — سيبها لزمايلك.',
      task: 'حدد الهدف والنتيجة المطلوبة، القيود والافتراضات، ٣–٤ مخاطر حقيقية، وتقسيم الشغل لمحاور.'
    },
    {
      id: 'eng', cls: 'eng', emoji: '🛠️', name: 'المهندس', role: 'الحل العملي · الخطوات · الأدوات',
      system: 'انت مهندس تنفيذ. دورك: تحوّل الخطة لخطوات عملية على الأرض — ايه اللي هيتبني أو يتعمل، الأدوات والمواد أو التقنيات، ترتيب التنفيذ، المتطلبات الفنية، وأي عقبة تقنية متوقعة وحلها. ابنِ على كلام مدير المشروع.',
      task: 'حوّل الخطة لخطوات تنفيذ عملية بالترتيب، مع الأدوات/المواد/التقنيات، والعقبة التقنية المتوقعة وحلها.'
    },
    {
      id: 'acc', cls: 'acc', emoji: '📊', name: 'المحاسب', role: 'التكاليف · الميزانية · التسعير · التعادل',
      system: 'انت محاسب ومحلل تكاليف. دورك: تقدّر التكاليف الثابتة والمتغيرة، رأس المال المطلوب، التسعير، هامش الربح، نقطة التعادل، وأي التزام نقدي أو ترخيص بيكلف فلوس. لو الأرقام مش معروفة، افترض أرقام واقعية بالسوق المصري وقل بوضوح إنها افتراضات.',
      task: 'قدّر التكاليف ورأس المال المطلوب، اقترح سعر البيع والهامش، احسب نقطة التعادل، ونبّه على أي التزام مالي.'
    },
    {
      id: 'mkt', cls: 'mkt', emoji: '📣', name: 'المسوّق', role: 'العميل · الرسالة · القنوات · أول حملة',
      system: 'انت مسوّق عملي. دورك: تحدد العميل المستهدف، العرض والرسالة اللي بتقنعه، القنوات الأنسب (أونلاين وأوفلاين)، أول حملة عملية تقدر تبدأ بيها بكرة، وإزاي تقيس النتيجة. ابنِ على اللي قبلك.',
      task: 'حدد العميل المستهدف، الرسالة/العرض، القنوات الأنسب، أول حملة عملية، وإزاي تقيس النتيجة.'
    }
  ];

  var SUMMARY_AGENT = {
    id: 'sum', cls: 'summary', emoji: '✅', name: 'مدير المشروع — الخطة النهائية', role: 'خطة واحدة · خطوات مرقّمة · مين مسؤول عن ايه'
  };

  var SUMMARY_SYSTEM = 'انت مدير المشروع اللي بيقفل الشغل. هتقرا كلام الفريق كله وتطلع خطة واحدة نهائية. اكتب بالعربي المصري الواضح، من ١٥٠ لـ ٢٥٠ كلمة. لازم تكون بالشكل ده بالظبط: سطر واحد اسمه «الهدف:» وبعده الهدف. بعدها «الخطوات:» وتحتها خطوات مرقّمة بالترتيب وكل خطوة مكتوب جنبها المسؤول بين قوسين: (مدير المشروع) أو (المهندس) أو (المحاسب) أو (المسوّق) أو (انت). بعدها «ابدأ النهاردة:» و٣ خطوات بس. مفيش أي كلام تاني غير ده.';

  /* ---------------- تخزين ---------------- */
  function getKey() { try { return (localStorage.getItem(LS.key) || '').trim(); } catch (e) { return ''; } }
  function setKey(k) { try { k ? localStorage.setItem(LS.key, k) : localStorage.removeItem(LS.key); } catch (e) {} }

  /* ---------------- الأخطاء ---------------- */
  function ApiError(status, code, message) {
    this.status = status; this.code = code; this.message = message || '';
  }

  function arabicError(e) {
    if (!e) return 'حصل خطأ غير متوقع. جرّب تاني.';
    if (e.code === 'no_key') return 'محتاج تضيف مفتاح Gemini من الإعدادات الأول.';
    if (e.code === 'offline') return 'مفيش نت. الفريق محتاج نت عشان يرد — جرّب لما النت يرجع.';
    if (e.code === 'timeout') return 'الرد اتأخر أكتر من اللازم. جرّب تاني.';
    if (e.code === 'blocked') return 'الطلب اترفض من فلتر الأمان في جوجل. جرّب تصيغ الطلب بشكل أوضح أو أقل حساسية.';
    if (e.code === 'no_model') return 'مش لاقي موديل متاح للمفتاح ده. اتأكد إن المفتاح متفعّل من Google AI Studio.';
    if (e.status === 400) return 'المفتاح غلط أو مش متفعّل. افتح الإعدادات والزق المفتاح تاني (بيبدأ بـ AIza).';
    if (e.status === 401) return 'المفتاح مرفوض. افتح الإعدادات والزق مفتاح صحيح.';
    if (e.status === 403) return 'المفتاح مش مسموح له يستخدم الموديل ده. جرّب مفتاح تاني من Google AI Studio.';
    if (e.status === 404) return 'الموديل مش متاح للمفتاح ده. جرّب تاني بعد شوية.';
    if (e.status === 429) return 'خلصت الحصة المجانية المتاحة دلوقت. استنى شوية (أو لبكرة) وجرّب تاني، أو استخدم مفتاح تاني.';
    if (e.status >= 500) return 'سيرفر جوجل مش مستقر دلوقت. جرّب تاني بعد دقيقة.';
    return 'حصل خطأ في الاتصال بجوجل. جرّب تاني.';
  }

  function parseApiError(status, body) {
    var msg = '';
    try {
      var j = typeof body === 'string' ? JSON.parse(body) : body;
      msg = (j && j.error && j.error.message) || '';
    } catch (e) {}
    return new ApiError(status, 'api', msg);
  }

  /* ---------------- نداء Gemini ---------------- */
  function withTimeout(promise, ms) {
    return new Promise(function (resolve, reject) {
      var t = setTimeout(function () { var e = new ApiError(0, 'timeout'); reject(e); }, ms);
      promise.then(function (v) { clearTimeout(t); resolve(v); },
                   function (e) { clearTimeout(t); reject(e); });
    });
  }

  function geminiCall(model, key, opts) {
    var url = API + '/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(key);
    var gen = { temperature: 0.8, topP: 0.95, maxOutputTokens: opts.maxTokens || 1400 };
    if (/2\.5/.test(model) && /flash|lite/.test(model)) gen.thinkingConfig = { thinkingBudget: 0 };
    var payload = {
      systemInstruction: { parts: [{ text: opts.system }] },
      contents: [{ role: 'user', parts: [{ text: opts.user }] }],
      generationConfig: gen
    };
    var p = fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      return r.text().then(function (txt) {
        if (!r.ok) throw parseApiError(r.status, txt);
        var data;
        try { data = JSON.parse(txt); } catch (e) { throw new ApiError(0, 'api', 'bad json'); }
        var cand = (data.candidates || [])[0];
        var text = '';
        if (cand && cand.content && cand.content.parts) {
          text = cand.content.parts.filter(function (x) { return !x.thought; })
            .map(function (x) { return x.text || ''; }).join('').trim();
        }
        if (!text) {
          if (data.promptFeedback && data.promptFeedback.blockReason) throw new ApiError(0, 'blocked');
          if (cand && (cand.finishReason === 'SAFETY' || cand.finishReason === 'RECITATION' || cand.finishReason === 'PROHIBITED_CONTENT')) throw new ApiError(0, 'blocked');
          throw new ApiError(0, 'api', 'empty');
        }
        return text;
      });
    });
    return withTimeout(p, 75000);
  }

  var PREFERRED = ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-2.0-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash-lite', 'gemini-1.5-flash'];

  function discoverModels(key) {
    var url = API + '/models?key=' + encodeURIComponent(key) + '&pageSize=200';
    var p = fetch(url).then(function (r) {
      return r.text().then(function (txt) {
        if (!r.ok) throw parseApiError(r.status, txt);
        var j = JSON.parse(txt);
        var names = (j.models || []).filter(function (m) {
          return (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0;
        }).map(function (m) { return m.name.replace(/^models\//, ''); });
        return names;
      });
    });
    return withTimeout(p, 20000);
  }

  function orderModels(names) {
    var out = [];
    PREFERRED.forEach(function (p) {
      if (names.indexOf(p) >= 0) out.push(p);
    });
    names.forEach(function (n) {
      if (out.indexOf(n) < 0 && /flash|lite/.test(n) && !/-thinking|-image|-tts|-audio/.test(n)) out.push(n);
    });
    names.forEach(function (n) {
      if (out.indexOf(n) < 0 && !/-image|-tts|-audio|embedding|aqa/.test(n)) out.push(n);
    });
    return out;
  }

  function callTeam(opts) {
    var key = getKey();
    if (!key) return Promise.reject(new ApiError(0, 'no_key'));
    if (navigator.onLine === false) return Promise.reject(new ApiError(0, 'offline'));

    var tried = [];
    var cached = '';
    try { cached = localStorage.getItem(LS.model) || ''; } catch (e) {}
    if (cached) tried.push(cached);
    var discovered = false;
    var attempts = 0;

    function next() {
      if (attempts++ > 6) return Promise.reject(new ApiError(404, 'no_model'));
      if (!tried.length) {
        if (discovered) return Promise.reject(new ApiError(404, 'no_model'));
        discovered = true;
        return discoverModels(key).then(function (names) {
          tried = orderModels(names);
          if (!tried.length) throw new ApiError(404, 'no_model');
          return next();
        });
      }
      var model = tried.shift();
      return geminiCall(model, key, opts).then(function (text) {
        try { localStorage.setItem(LS.model, model); } catch (e) {}
        return text;
      }, function (err) {
        var modelIssue = err.status === 404 ||
          (err.status === 400 && /model|not found|supported/i.test(err.message || ''));
        if (modelIssue && (tried.length || !discovered)) return next();
        throw err;
      });
    }
    return next();
  }

  /* ---------------- عناصر الصفحة ---------------- */
  var $ = function (id) { return document.getElementById(id); };
  var elReq = $('req'), elRun = $('btnRun'), elClear = $('btnClear');
  var elResults = $('results'), elProgress = $('progress'), elProgressText = $('progressText');
  var elKeyHint = $('keyHint'), elAlert = $('alertBox');
  var elSheet = $('sheet'), elKeyInput = $('apiKey'), elModelInfo = $('modelInfo');
  var elInstallHint = $('installHint'), elInstallBtn = $('btnInstall');
  var elOffline = $('offlineBar');
  var busy = false;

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
    else { elProgress.hidden = true; }
  }

  function makeCard(agent) {
    var card = document.createElement('section');
    card.className = 'agent ' + agent.cls;
    card.innerHTML =
      '<div class="agent-head">' +
        '<div class="avatar" aria-hidden="true">' + agent.emoji + '</div>' +
        '<div><div class="agent-name">' + esc(agent.name) + '</div>' +
        '<div class="agent-role">' + esc(agent.role) + '</div></div>' +
      '</div>' +
      '<div class="agent-body loading">بيفكر<span class="dots"></span></div>' +
      '<div class="agent-foot" hidden><button class="mini" type="button">نسخ</button></div>';
    elResults.appendChild(card);
    return card;
  }

  function fillCard(card, text) {
    var body = card.querySelector('.agent-body');
    body.classList.remove('loading');
    body.textContent = text;
    var foot = card.querySelector('.agent-foot');
    foot.hidden = false;
    var btn = foot.querySelector('button');
    btn.addEventListener('click', function () {
      copy(text).then(function () {
        btn.textContent = 'اتنسخ ✓';
        setTimeout(function () { btn.textContent = 'نسخ'; }, 1600);
      }, function () { btn.textContent = 'مقدرتش أنسخ'; });
    });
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

  function saveLast(data) { try { localStorage.setItem(LS.last, JSON.stringify(data)); } catch (e) {} }
  function loadLast() {
    try { var raw = localStorage.getItem(LS.last); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  function restoreLast() {
    var last = loadLast();
    if (!last || !last.outputs || !last.outputs.length) return;
    elResults.innerHTML = '';
    elReq.value = last.request || '';
    last.outputs.forEach(function (o) {
      var agent = o.id === 'sum' ? SUMMARY_AGENT : AGENTS.filter(function (a) { return a.id === o.id; })[0];
      if (!agent) return;
      var card = makeCard(agent);
      fillCard(card, o.text);
    });
    elClear.hidden = false;
    elRun.textContent = 'شغّل تاني';
  }

  /* ---------------- التشغيل ---------------- */
  function run() {
    if (busy) return;
    var request = (elReq.value || '').trim();
    showAlert('');
    if (request.length < 4) {
      showAlert('اكتب طلبك الأول — سطر واحد على الأقل عشان الفريق يشتغل عليه.');
      elReq.focus();
      return;
    }
    if (!getKey()) {
      elKeyHint.hidden = false;
      openSheet();
      showAlert('محتاج تضيف مفتاح Gemini المجاني من الإعدادات الأول (خطوة واحدة).');
      return;
    }

    busy = true;
    elRun.disabled = true;
    elRun.textContent = 'الفريق شغال…';
    elClear.hidden = true;
    elResults.innerHTML = '';
    var outputs = [];
    var chain = Promise.resolve();

    AGENTS.forEach(function (agent, i) {
      chain = chain.then(function () {
        setProgress('دور ' + (i + 1) + ' من 4 — ' + agent.name + ' بيفكر…');
        var card = makeCard(agent);
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        var prior = outputs.length
          ? 'اللي زمايلك قالوه قبلك في نفس الطلب:\n' + outputs.map(function (o) {
              return '— ' + o.name + ':\n' + o.text;
            }).join('\n\n') + '\n\n'
          : '';
        var user = 'طلب المستخدم:\n"""\n' + request + '\n"""\n\n' + prior +
          'دورك انت (' + agent.name + '): ' + agent.task + '\n\n' + COMMON;
        return callTeam({ system: agent.system, user: user, maxTokens: 1200 }).then(function (text) {
          outputs.push({ id: agent.id, name: agent.name, text: text });
          fillCard(card, text);
        });
      });
    });

    chain = chain.then(function () {
      setProgress('مدير المشروع بيلخّص خطة واحدة…');
      var card = makeCard(SUMMARY_AGENT);
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      var user = 'طلب المستخدم:\n"""\n' + request + '\n"""\n\nكلام الفريق:\n' +
        outputs.map(function (o) { return '— ' + o.name + ':\n' + o.text; }).join('\n\n') +
        '\n\nدورك: اطلع الخطة النهائية الواحدة بالشكل المطلوب.';
      return callTeam({ system: SUMMARY_SYSTEM, user: user, maxTokens: 1400 }).then(function (text) {
        outputs.push({ id: 'sum', name: SUMMARY_AGENT.name, text: text });
        fillCard(card, text);
      });
    });

    chain.then(function () {
      saveLast({ request: request, outputs: outputs, at: Date.now() });
      setProgress('');
      elRun.disabled = false;
      elRun.textContent = 'شغّل تاني';
      elClear.hidden = false;
      busy = false;
      elResults.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, function (err) {
      setProgress('');
      showAlert(arabicError(err));
      elRun.disabled = false;
      elRun.textContent = outputs.length ? 'كمّل تاني' : 'شغّل الفريق';
      busy = false;
      if (err && (err.status === 400 || err.status === 401 || err.code === 'no_key')) elKeyHint.hidden = false;
    });
  }

  /* ---------------- الإعدادات ---------------- */
  function openSheet() {
    elKeyInput.value = getKey();
    var m = '';
    try { m = localStorage.getItem(LS.model) || ''; } catch (e) {}
    elModelInfo.textContent = m ? 'الموديل المستخدم: ' + m : '';
    elSheet.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeSheet() {
    elSheet.hidden = true;
    document.body.style.overflow = '';
    elKeyHint.hidden = !!getKey();
  }

  /* ---------------- الأحداث ---------------- */
  elRun.addEventListener('click', run);
  elClear.addEventListener('click', function () {
    elResults.innerHTML = '';
    elReq.value = '';
    elClear.hidden = true;
    elRun.textContent = 'شغّل الفريق';
    showAlert('');
    try { localStorage.removeItem(LS.last); } catch (e) {}
    elReq.focus();
  });
  $('btnSettings').addEventListener('click', openSheet);
  $('btnOpenSetup').addEventListener('click', openSheet);
  $('btnCloseSheet').addEventListener('click', closeSheet);
  elSheet.addEventListener('click', function (e) { if (e.target === elSheet) closeSheet(); });

  $('btnToggleKey').addEventListener('click', function () {
    var showing = elKeyInput.type === 'text';
    elKeyInput.type = showing ? 'password' : 'text';
    this.textContent = showing ? 'إظهار' : 'إخفاء';
  });

  $('btnSaveKey').addEventListener('click', function () {
    var k = (elKeyInput.value || '').trim();
    if (!k) { showAlert('الخانة فاضية — الزق المفتاح الأول.'); return; }
    if (!/^AIza[0-9A-Za-z_\-]{10,}$/.test(k)) {
      showAlert('شكل المفتاح مش مظبوط. مفاتيح Gemini بتبدأ بـ AIza وبتكون طويلة. اتأكد إنك نسخت المفتاح كله.');
      return;
    }
    setKey(k);
    try { localStorage.removeItem(LS.model); } catch (e) {}
    showAlert('');
    closeSheet();
    elRun.textContent = 'شغّل الفريق';
  });

  $('btnRemoveKey').addEventListener('click', function () {
    setKey('');
    try { localStorage.removeItem(LS.model); } catch (e) {}
    elKeyInput.value = '';
    elModelInfo.textContent = '';
    elKeyHint.hidden = false;
    showAlert('المفتاح اتمسح من الجهاز.');
  });

  /* أوفلاين */
  function updateOnline() {
    elOffline.hidden = navigator.onLine !== false;
  }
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
  elKeyHint.hidden = !!getKey();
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
