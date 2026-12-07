/* CinnaGrade ES: browser UI (vanilla JS, no build step).
 * Talks to the Experta engine (Flask app.py) through the JSON API in docs/PLAN.md section 7.
 * The engine is stateless: every step POSTs the full answers object.
 * Add ?mock=1 to the URL to use the sample JSON files in ./mock/ instead of the API.
 */
(function () {
  'use strict';

  var MOCK = /[?&]mock=1\b/.test(location.search);
  var DEFAULT_MODULES = ['identity', 'authenticity', 'grade', 'quality', 'diagnosis', 'export'];
  var KIND_ORDER = ['fail', 'warn', 'pass', 'advice', 'info'];
  var KIND_LABEL = { fail: 'Fail', warn: 'Warning', pass: 'Pass', advice: 'Advice', info: 'Info' };

  var state = {
    answers: {},      // attr -> value (string | number | "unknown")
    order: [],        // attrs in the order they were answered (for Back)
    last: null,       // last /api/step response
    dropped: null,    // {attr, value} removed by the last Back (used to pre-select)
    whyOpen: false,
    busy: false,
    prevFacts: {},    // attr -> value, to highlight new facts
    kb: null,
    kbModule: 'all'
  };

  // ------------------------------------------------------------------ utils
  function $(id) { return document.getElementById(id); }
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function num(v) { var n = Number(v); return isFinite(n) ? n : null; }
  function fmtCf(cf) {
    var n = num(cf);
    if (n === null) return '';
    return n.toFixed(2).replace(/0$/, '').replace(/\.$/, '.0');
  }
  function pct(cf) { var n = num(cf); return n === null ? '' : Math.round(Math.abs(n) * 100) + '%'; }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function asArray(x) { return Array.isArray(x) ? x : (x == null ? [] : [x]); }

  // Illustrations from figures.js (inline SVG strings); missing figures fall back to the plain look.
  function figures() { return window.CINNA_FIGURES || { options: {}, guides: {} }; }
  function optionFigure(attr, value) {
    var o = figures().options || {};
    return (o[attr] && o[attr][value]) || '';
  }
  function guideFigure(attr) { return (figures().guides || {})[attr] || ''; }

  // ------------------------------------------------------------------ API
  var mockCache = {};
  function mockJson(name) {
    if (!mockCache[name]) {
      mockCache[name] = fetch('mock/' + name + '.json', { cache: 'no-store' }).then(function (r) {
        if (!r.ok) throw new Error('Mock file mock/' + name + '.json not found');
        return r.json();
      });
    }
    return mockCache[name];
  }

  function mockStep(answers) {
    return Promise.all([mockJson('questions'), mockJson('done')]).then(function (res) {
      var questions = res[0], done = res[1];
      var facts = [];
      var optLabel = {};
      questions.forEach(function (q) {
        (q.question.options || []).forEach(function (o) { optLabel[q.question.attr + '=' + o.value] = o.label; });
      });
      Object.keys(answers).forEach(function (a) {
        var q = questions.filter(function (x) { return x.question.attr === a; })[0];
        var v = answers[a];
        var unit = q && q.question.unit ? ' ' + q.question.unit : '';
        facts.push({
          attr: a,
          label: q ? (q.question.label || cap(a.replace(/_/g, ' '))) : cap(a.replace(/_/g, ' ')),
          value: v === 'unknown' ? 'unknown' : (optLabel[a + '=' + v] || (v + unit)),
          source: v === 'unknown' ? 'unknown' : 'user'
        });
        if (v === 'unknown' && a === 'foxing') {
          facts.push({ attr: 'foxing', label: 'Foxing (assumed)', value: '10 %', source: 'assumed' });
        }
      });
      var next = questions.filter(function (x) { return !(x.question.attr in answers); })[0];
      var out = JSON.parse(JSON.stringify(next || done));
      out.facts = facts;
      if (next) out.progress.answered = Object.keys(answers).length;
      return new Promise(function (resolve) { setTimeout(function () { resolve(out); }, 250); });
    });
  }

  function apiError(res, body) {
    var msg = (body && (body.message || body.error)) || ('The server returned ' + res.status + ' ' + res.statusText + '.');
    return new Error(msg);
  }

  function readJson(res) {
    return res.text().then(function (t) {
      var body = null;
      try { body = t ? JSON.parse(t) : null; } catch (e) { body = null; }
      if (!res.ok) throw apiError(res, body);
      if (body === null) throw new Error('The server sent a response that is not valid JSON.');
      return body;
    });
  }

  var api = {
    step: function (answers) {
      if (MOCK) return mockStep(answers);
      return fetch('/api/step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ answers: answers })
      }).then(readJson);
    },
    kb: function () { return MOCK ? mockJson('kb') : fetch('/api/kb', { headers: { Accept: 'application/json' } }).then(readJson); },
    cases: function () { return MOCK ? mockJson('cases') : fetch('/api/cases', { headers: { Accept: 'application/json' } }).then(readJson); }
  };

  function friendly(err) {
    var m = (err && err.message) || String(err);
    if (/Failed to fetch|NetworkError|Load failed/i.test(m)) {
      return 'Cannot reach the inference engine. Is the server running (python app.py)?';
    }
    return m;
  }

  function showError(err, retry) {
    var box = $('error-box');
    box.innerHTML = '<strong>Something went wrong.</strong> ' + esc(friendly(err)) +
      (retry ? ' <button class="btn btn-sm" id="err-retry">Try again</button>' : '') +
      ' <button class="btn btn-sm btn-ghost" id="err-close">Dismiss</button>';
    box.classList.remove('hidden');
    if (retry) $('err-retry').onclick = function () { hideError(); retry(); };
    $('err-close').onclick = hideError;
  }
  function hideError() { $('error-box').classList.add('hidden'); }

  // ------------------------------------------------------------------ tabs
  function initTabs() {
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (btn) {
      btn.addEventListener('click', function () {
        var name = btn.getAttribute('data-tab');
        Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) { b.classList.toggle('active', b === btn); });
        Array.prototype.forEach.call(document.querySelectorAll('.tab-panel'), function (p) {
          p.classList.toggle('active', p.id === 'tab-' + name);
        });
        if (name === 'kb') loadKb();
      });
    });
  }

  // ------------------------------------------------------------------ consult flow
  function showStart() {
    state.answers = {}; state.order = []; state.last = null; state.dropped = null; state.prevFacts = {};
    hideError();
    $('start-screen').classList.remove('hidden');
    $('consult-screen').classList.add('hidden');
    $('question-area').innerHTML = '';
    $('results-area').innerHTML = '';
    window.scrollTo(0, 0);
  }

  function loadCases() {
    api.cases().then(function (cases) {
      var list = $('case-list');
      cases = asArray(cases);
      if (!cases.length) { list.innerHTML = '<p class="muted">No sample cases available.</p>'; return; }
      list.innerHTML = '';
      cases.forEach(function (c) {
        var b = el('<button class="case-btn"><strong>' + esc(c.name) + '</strong><span>' + esc(c.description || '') + '</span></button>');
        b.addEventListener('click', function () { startConsult(c.answers || {}); });
        list.appendChild(b);
      });
    }).catch(function (err) {
      $('case-list').innerHTML = '<p class="muted">Sample cases could not be loaded: ' + esc(friendly(err)) + '</p>';
    });
  }

  function startConsult(prefill) {
    state.answers = {}; state.order = []; state.dropped = null; state.prevFacts = {};
    Object.keys(prefill || {}).forEach(function (k) { state.answers[k] = prefill[k]; state.order.push(k); });
    $('start-screen').classList.add('hidden');
    $('consult-screen').classList.remove('hidden');
    $('results-area').innerHTML = '';
    $('question-area').innerHTML = '<div class="card muted">Starting the inference engine…</div>';
    renderProgress(null, false);
    step();
  }

  function step() {
    if (state.busy) return;
    state.busy = true;
    hideError();
    var area = $('question-area').firstChild;
    if (area && area.classList) area.classList.add('loading');
    api.step(state.answers).then(function (resp) {
      state.busy = false;
      state.last = resp;
      render(resp);
    }).catch(function (err) {
      state.busy = false;
      if (area && area.classList) area.classList.remove('loading');
      showError(err, step);
    });
  }

  function answer(attr, value) {
    if (state.busy) return;
    if (!(attr in state.answers)) state.order.push(attr);
    state.answers[attr] = value;
    state.dropped = null;
    step();
  }

  function back() {
    if (state.busy) return;
    if (!state.order.length) { showStart(); return; }
    var attr = state.order.pop();
    state.dropped = { attr: attr, value: state.answers[attr] };
    delete state.answers[attr];
    step();
  }

  function render(resp) {
    if (!resp || typeof resp !== 'object') { showError(new Error('Empty response from the engine.'), step); return; }
    if (resp.status === 'error') { showError(new Error(resp.message || 'The engine reported an error.'), step); return; }
    renderFacts(resp.facts);
    if (resp.status === 'question') {
      renderProgress(resp.progress, false);
      $('results-area').innerHTML = '';
      renderQuestion(resp);
    } else if (resp.status === 'done') {
      renderProgress(resp.progress, true);
      $('question-area').innerHTML = '';
      renderResults(resp.results || {});
      window.scrollTo(0, 0);
    } else {
      showError(new Error('Unexpected response status "' + resp.status + '".'), step);
    }
  }

  // ------------------------------------------------------------------ progress
  function renderProgress(progress, finished) {
    var modules = (progress && progress.modules && progress.modules.length) ? progress.modules : DEFAULT_MODULES;
    var cur = progress && progress.module;
    var curIdx = finished ? modules.length : modules.indexOf(cur);
    var ol = $('progress');
    ol.innerHTML = modules.map(function (m, i) {
      var cls = i < curIdx ? 'done' : (i === curIdx ? 'current' : '');
      return '<li class="' + cls + '"><span class="step-no">' + (i < curIdx ? '&#10003;' : (i + 1)) + '</span>' + esc(m) + '</li>';
    }).join('');
  }

  // ------------------------------------------------------------------ working memory
  function renderFacts(facts) {
    facts = asArray(facts);
    var ul = $('wm-list');
    if (!facts.length) {
      ul.innerHTML = '<li class="muted small">No facts yet. Answers and assumptions will appear here.</li>';
      state.prevFacts = {};
      return;
    }
    var seen = {};
    ul.innerHTML = facts.map(function (f) {
      var key = (f.attr || f.label) + '|' + f.source;
      var val = f.value == null ? '' : f.value;
      var fresh = state.prevFacts[key] !== String(val) ? ' fresh' : '';
      seen[key] = String(val);
      var src = f.source || 'user';
      return '<li class="' + fresh + '"><span class="wm-label">' + esc(f.label || f.attr) + '</span>' +
        '<div class="wm-row"><span class="wm-value">' + esc(val) + '</span>' +
        '<span class="badge src-' + esc(src) + '">' + esc(src) + '</span></div></li>';
    }).join('');
    state.prevFacts = seen;
  }

  // ------------------------------------------------------------------ question card
  function renderQuestion(resp) {
    var q = resp.question || {};
    var answered = resp.progress && resp.progress.answered != null ? resp.progress.answered : state.order.length;
    var pre = state.dropped && state.dropped.attr === q.attr ? state.dropped.value : undefined;
    var html = '<div class="card q-card">' +
      '<div class="q-meta"><span class="q-module">' + esc(q.module || '') + ' module</span>' +
      '<span class="muted small">Question ' + (answered + 1) + '</span></div>' +
      '<h2 class="q-text">' + esc(q.text || q.attr) + '</h2>' +
      (q.help ? '<div class="q-help">' + esc(q.help) + '</div>' : '');

    if (q.type === 'number') {
      var range = [];
      if (q.min != null) range.push('min ' + q.min);
      if (q.max != null) range.push('max ' + q.max);
      var val = (pre !== undefined && pre !== 'unknown') ? pre : '';
      var guide = guideFigure(q.attr);
      var picks = guide.indexOf('data-val=') >= 0;
      if (guide) {
        html += '<div class="num-wrap"><figure class="num-guide">' + guide +
          (picks ? '<figcaption>Click the swatch that looks most like your batch to fill in its value.</figcaption>' : '') + '</figure>';
      }
      html += '<div class="num-row">' +
        '<input id="num-input" type="number" step="any" inputmode="decimal"' +
        (q.min != null ? ' min="' + esc(q.min) + '"' : '') + (q.max != null ? ' max="' + esc(q.max) + '"' : '') +
        ' value="' + esc(val) + '" aria-label="' + esc(q.text) + '">' +
        (q.unit ? '<span class="num-unit">' + esc(q.unit) + '</span>' : '') +
        '<button id="num-ok" class="btn btn-primary">Next</button>' +
        (range.length ? '<span class="num-range">(' + esc(range.join(', ')) + (q.unit ? ' ' + esc(q.unit) : '') + ')</span>' : '') +
        '<div id="num-error" class="num-error"></div></div>' + (guide ? '</div>' : '');
    } else {
      var opts = asArray(q.options);
      var withFigs = opts.some(function (o) { return optionFigure(q.attr, o.value); });
      html += '<div class="options' + (withFigs ? ' has-figs n' + Math.min(opts.length, 4) : '') + '">' + opts.map(function (o, i) {
        var sel = pre !== undefined && String(pre) === String(o.value) ? ' selected' : '';
        var fig = withFigs ? optionFigure(q.attr, o.value) : '';
        if (!withFigs) return '<button class="option-btn' + sel + '" data-i="' + i + '">' + esc(o.label || o.value) + '</button>';
        return '<button class="option-btn fig-card' + sel + '" data-i="' + i + '">' +
          '<span class="fig' + (fig ? '' : ' fig-empty') + '">' + fig + '</span>' +
          '<span class="fig-label">' + esc(o.label || o.value) + '</span></button>';
      }).join('') + '</div>';
    }

    html += '<div class="q-actions">' +
      '<button id="btn-back" class="btn">&larr; Back</button>' +
      '<button id="btn-unknown" class="btn' + (pre === 'unknown' ? ' btn-primary' : '') + '">Unknown / don\'t know</button>' +
      '<span class="spacer"></span>' +
      '<button id="btn-why" class="btn">' + (state.whyOpen ? 'Hide why' : 'Why?') + '</button>' +
      '</div>' +
      '<div id="why-panel" class="why-panel' + (state.whyOpen ? '' : ' hidden') + '">' + renderWhy(resp.why, q) + '</div>' +
      '</div>';

    var area = $('question-area');
    area.innerHTML = html;

    if (q.type === 'number') {
      var input = $('num-input');
      var submit = function () {
        var raw = input.value.trim();
        var n = Number(raw);
        if (raw === '' || !isFinite(n)) { $('num-error').textContent = 'Please enter a number, or choose Unknown.'; return; }
        if (q.min != null && n < q.min) { $('num-error').textContent = 'The value must be at least ' + q.min + '.'; return; }
        if (q.max != null && n > q.max) { $('num-error').textContent = 'The value must be at most ' + q.max + '.'; return; }
        answer(q.attr, n);
      };
      $('num-ok').onclick = submit;
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
      Array.prototype.forEach.call(area.querySelectorAll('.num-guide [data-val]'), function (g) {
        var pick = function () {
          input.value = g.getAttribute('data-val');
          $('num-error').textContent = '';
          Array.prototype.forEach.call(area.querySelectorAll('.num-guide [data-val]'), function (o) { o.classList.toggle('picked', o === g); });
          input.focus();
        };
        g.addEventListener('click', pick);
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
      });
      input.focus();
    } else {
      Array.prototype.forEach.call(area.querySelectorAll('.option-btn'), function (b) {
        b.addEventListener('click', function () { answer(q.attr, asArray(q.options)[+b.getAttribute('data-i')].value); });
      });
    }
    $('btn-back').onclick = back;
    $('btn-unknown').onclick = function () { answer(q.attr, 'unknown'); };
    $('btn-why').onclick = function () {
      state.whyOpen = !state.whyOpen;
      $('why-panel').classList.toggle('hidden', !state.whyOpen);
      this.textContent = state.whyOpen ? 'Hide why' : 'Why?';
    };
  }

  function ruleLabel(r) { return String(r || '').toUpperCase(); }

  function renderWhy(why, q) {
    why = asArray(why);
    var head = '<h4>Why is this question being asked?</h4>';
    if (!why.length) {
      return head + '<p>This attribute is needed to start the <strong>' + esc(q.module || '') +
        '</strong> module of the consultation (top-level goal on the agenda).</p>';
    }
    var items = why.map(function (w, i) {
      var lead = i === 0
        ? 'I\'m asking this because I\'m trying to establish'
        : '&hellip;which in turn is needed to establish';
      return '<li style="--depth:' + i + '">' + lead + ' <strong>' + esc(w.goal || '') + '</strong> using rule ' +
        '<span class="rule-id">' + esc(ruleLabel(w.rule)) + '</span>:' +
        '<span class="rule-text">' + esc(w.text || '') + '</span></li>';
    }).join('');
    return head + '<ul class="why-chain">' + items + '</ul>' +
      '<p class="muted small">Goal-directed questioning: Experta chains forward, but a question rule fires only when a production rule that could fire needs this fact, so nothing irrelevant is asked.</p>';
  }

  // ------------------------------------------------------------------ How? trees
  var howSeq = 0;
  function howButton(how) {
    if (!how) return { btn: '', box: '' };
    var id = 'how-' + (++howSeq);
    return {
      btn: '<button class="btn btn-sm how-toggle" data-how="' + id + '">How?</button>',
      box: '<div id="' + id + '" class="how-box hidden"><div class="muted small" style="margin-bottom:6px">How this was concluded (proof tree):</div>' +
        '<ul class="how-tree">' + renderHowNode(how, 0) + '</ul></div>'
    };
  }

  function renderHowNode(node, depth, skipFact) {
    if (!node || depth > 25) return '';
    var html = '<li class="how-node">' + (skipFact ? '' : '<div><span class="how-fact">' + esc(node.fact || '') + '</span> ' +
      (node.cf != null ? '<span class="cf-pill">CF ' + esc(fmtCf(node.cf)) + '</span>' : '') + '</div>');
    if (node.rule) {
      html += '<div class="how-rule">by rule <span class="rule-id">' + esc(ruleLabel(node.rule)) + '</span>' +
        (node.source ? ' <span class="how-src">(' + esc(node.source) + ')</span>' : '') +
        (node.rule_text ? '<span class="rule-text">' + esc(node.rule_text) + '</span>' : '') + '</div>';
    }
    var conds = asArray(node.conditions);
    if (conds.length) {
      html += '<ul>' + conds.map(function (c) {
        var from = c.from || 'user';
        var inner = '<li><div class="how-cond"><span class="cond-text">' + esc(c.text || '') + '</span>' +
          '<span class="badge src-' + esc(from) + '">' + esc(from === 'rule' ? 'derived' : from) + '</span>' +
          (c.cf != null ? '<span class="cf-pill">CF ' + esc(fmtCf(c.cf)) + '</span>' : '') + '</div>';
        if (c.how) inner += '<ul class="how-tree">' + renderHowNode(c.how, depth + 1, String(c.how.fact || '') === String(c.text || '')) + '</ul>';
        return inner + '</li>';
      }).join('') + '</ul>';
    }
    return html + '</li>';
  }

  function wireHow(root) {
    Array.prototype.forEach.call(root.querySelectorAll('.how-toggle'), function (b) {
      b.addEventListener('click', function () {
        var box = $(b.getAttribute('data-how'));
        var open = box.classList.toggle('hidden') === false;
        b.textContent = open ? 'Hide how' : 'How?';
      });
    });
  }

  // ------------------------------------------------------------------ results
  function cfBar(cf) {
    var n = Math.max(0, Math.min(1, Math.abs(num(cf) || 0)));
    return '<div class="cfbar" title="Certainty factor ' + fmtCf(cf) + '"><span style="width:' + (n * 100) + '%"></span></div>' +
      '<div class="cf-label"><span>Certainty factor</span><strong>CF ' + esc(fmtCf(cf)) + ' (' + pct(cf) + ')</strong></div>';
  }

  function renderResults(r) {
    howSeq = 0;
    var html = '';
    var v = r.verdict;
    if (v) {
      var code = /^(ready|conditional|not_ready)$/.test(v.code) ? v.code : 'conditional';
      var hv = howButton(v.how);
      html += '<div class="verdict ' + code + '"><div class="verdict-main">' +
        '<div class="verdict-kicker">Export readiness verdict</div>' +
        '<div class="verdict-label">' + esc(v.label || code.replace('_', ' ')) + '</div></div>' +
        (v.cf != null ? '<div class="verdict-cf">CF ' + esc(fmtCf(v.cf)) + '<small>certainty ' + pct(v.cf) + '</small></div>' : '') +
        hv.btn + hv.box + '</div>';
    }

    html += '<div class="results-actions">' +
      '<button class="btn" id="btn-res-back">&larr; Back (change last answer)</button>' +
      '<button class="btn" id="btn-print">Print / save report</button>' +
      '<button class="btn btn-primary" id="btn-new">New consultation</button></div>';

    html += '<div class="results-top">';
    var g = r.grade;
    if (g) {
      var hg = howButton(g.how);
      html += '<div class="card grade-card"><div class="concl-head"><h3 style="margin:0">Grade (SLS 81:2021)</h3>' + hg.btn + '</div>' +
        '<div class="grade-value">' + esc(g.value || 'Not graded') + '</div>' +
        (g.code ? '<div class="grade-code">' + esc(g.code) + '</div>' : '') +
        (g.cf != null ? cfBar(g.cf) : '') + hg.box + '</div>';
    } else {
      html += '<div class="card grade-card"><h3>Grade</h3><p class="muted">No quill grade applies to this product form.</p></div>';
    }
    html += '<div class="card"><h3>Alternative solutions</h3>' + listOrEmpty(r.alternatives, 'alt-list', function (a) {
      return esc(a.text || a) + (a.cf != null ? ' <span class="cf-pill">CF ' + esc(fmtCf(a.cf)) + '</span>' : '');
    }, 'No alternatives.') +
      '<h3 style="margin-top:16px">Assumptions made <span class="muted small">(missing information)</span></h3>' +
      listOrEmpty(r.assumptions, 'assume-list', function (a) { return esc(a.text || a); }, 'No assumptions were needed: every fact came from the user.') +
      '</div></div>';

    html += renderConclusions(r.conclusions);
    html += renderConflictSet(r.conflict_set, r.conflict_strategy);
    if (asArray(r.trace).length) {
      html += '<details class="card trace"><summary><strong>Inference trace</strong> <span class="muted small">(forward chaining: ' +
        r.trace.length + ' rule firings, in agenda order)</span></summary><ol class="trace-list">' +
        r.trace.map(function (t) {
          return '<li><span class="rule-chip">' + esc(String(t.rule).toUpperCase()) + '</span> <code>' + esc(t.text) + '</code></li>';
        }).join('') + '</ol></details>';
    }

    var area = $('results-area');
    area.innerHTML = html;
    wireHow(area);
    $('btn-print').onclick = function () { window.print(); };
    $('btn-new').onclick = showStart;
    $('btn-res-back').onclick = back;
  }

  function listOrEmpty(items, cls, fn, empty) {
    items = asArray(items);
    if (!items.length) return '<p class="muted">' + esc(empty) + '</p>';
    return '<ul class="' + cls + '">' + items.map(function (x) { return '<li>' + fn(x) + '</li>'; }).join('') + '</ul>';
  }

  function renderConclusions(list) {
    list = asArray(list);
    if (!list.length) return '';
    var counts = {};
    list.forEach(function (c) { counts[c.kind] = (counts[c.kind] || 0) + 1; });
    var mods = [];
    var modsOrdered = DEFAULT_MODULES.concat([]);
    list.forEach(function (c) { if (modsOrdered.indexOf(c.module) < 0) modsOrdered.push(c.module); });
    modsOrdered.forEach(function (m) { if (list.some(function (c) { return c.module === m; })) mods.push(m); });

    var html = '<div class="card"><h2>Compliance, diagnosis &amp; advice</h2><div class="kind-summary">' +
      KIND_ORDER.filter(function (k) { return counts[k]; }).map(function (k) {
        return '<span class="concl ' + k + '" style="padding:2px 10px;border-left-width:0"><span class="kind-tag">' +
          esc(KIND_LABEL[k]) + '</span> ' + counts[k] + '</span>';
      }).join('') + '</div>';

    mods.forEach(function (m) {
      var items = list.filter(function (c) { return c.module === m; });
      items.sort(function (a, b) { return kindRank(a.kind) - kindRank(b.kind); });
      html += '<div class="module-group"><h4>' + esc(m) + '</h4><div class="concl-list">' + items.map(function (c) {
        var kind = KIND_LABEL[c.kind] ? c.kind : 'info';
        var h = howButton(c.how);
        return '<div class="concl ' + kind + '"><div class="concl-head">' +
          '<span class="kind-tag">' + esc(KIND_LABEL[kind]) + '</span>' +
          '<span class="concl-text">' + esc(c.text) + '</span>' +
          '<span class="concl-meta">' + (c.rule ? '<span class="rule-id">' + esc(ruleLabel(c.rule)) + '</span>' : '') +
          (c.cf != null ? '<span class="cf-pill">CF ' + esc(fmtCf(c.cf)) + '</span>' : '') + '</span>' +
          h.btn + '</div>' + h.box + '</div>';
      }).join('') + '</div></div>';
    });
    return html + '</div>';
  }
  function kindRank(k) { var i = KIND_ORDER.indexOf(k); return i < 0 ? 99 : i; }

  function renderConflictSet(cs, strategy) {
    cs = asArray(cs);
    var html = '<div class="card"><h2>Conflict set &amp; conflict resolution</h2>';
    if (!cs.length) {
      return html + '<p class="muted">No grade rules matched the facts, so the conflict set is empty.</p></div>';
    }
    var sel = cs.filter(function (c) { return c.selected; })[0];
    html += '<p class="muted">All grade rules whose IF-part is satisfied by the working memory (the conflict set):</p>' +
      '<div class="table-wrap"><table><thead><tr><th>Rule</th><th>Conclusion</th><th>CF</th><th>Priority</th><th>Status</th></tr></thead><tbody>' +
      cs.map(function (c) {
        return '<tr class="' + (c.selected ? 'selected' : '') + '"><td><span class="rule-id">' + esc(ruleLabel(c.rule)) + '</span></td>' +
          '<td>' + esc(c.conclusion) + '</td><td>' + esc(fmtCf(c.cf)) + '</td><td>' + esc(c.priority == null ? '' : c.priority) + '</td>' +
          '<td>' + (c.selected ? 'Selected (fired)' : '<span class="muted">Not selected</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="strategy-note"><strong>Conflict resolution strategy: specificity / priority.</strong> ' +
      (strategy ? esc(strategy) + ' ' : 'A batch that meets the limits of a finer grade also meets the limits of every coarser grade, ' +
        'so several grade rules can match at once. The engine selects the most specific rule, the finest qualifying grade ' +
        '(lowest priority number), and the other matches become alternatives. ') +
      (sel ? 'Here rule <span class="rule-id">' + esc(ruleLabel(sel.rule)) + '</span> (' + esc(sel.conclusion) + ') was selected.' : '') +
      '</div></div>';
    return html;
  }

  // ------------------------------------------------------------------ Knowledge Base tab
  function loadKb() {
    if (state.kb) return;
    state.kb = 'loading';
    api.kb().then(function (kb) {
      state.kb = kb || { rules: [] };
      renderKbChips();
      renderKbTable();
      var qs = asArray(state.kb.questions);
      $('kb-questions').innerHTML = qs.map(function (q) {
        return '<li><code>' + esc(q.attr) + '</code> <span class="muted small">[' + esc(q.module || '') + ']</span> ' + esc(q.text) + '</li>';
      }).join('');
      $('kb-questions-wrap').classList.toggle('hidden', !qs.length);
    }).catch(function (err) {
      state.kb = null;
      $('kb-body').innerHTML = '<tr><td colspan="6"><div class="error-box">The knowledge base could not be loaded: ' +
        esc(friendly(err)) + '</div></td></tr>';
    });
  }

  function renderKbChips() {
    var rules = asArray(state.kb.rules);
    var counts = {};
    rules.forEach(function (r) { counts[r.module] = (counts[r.module] || 0) + 1; });
    var mods = DEFAULT_MODULES.filter(function (m) { return counts[m]; });
    Object.keys(counts).forEach(function (m) { if (mods.indexOf(m) < 0) mods.push(m); });
    var chips = [{ m: 'all', label: 'All', n: rules.length }].concat(mods.map(function (m) { return { m: m, label: m, n: counts[m] }; }));
    var row = $('kb-modules');
    row.innerHTML = chips.map(function (c) {
      return '<button class="chip' + (state.kbModule === c.m ? ' active' : '') + '" data-m="' + esc(c.m) + '">' +
        esc(c.label) + '<span class="count">' + c.n + '</span></button>';
    }).join('');
    Array.prototype.forEach.call(row.querySelectorAll('.chip'), function (b) {
      b.addEventListener('click', function () { state.kbModule = b.getAttribute('data-m'); renderKbChips(); renderKbTable(); });
    });
  }

  function renderKbTable() {
    if (!state.kb || state.kb === 'loading') return;
    var q = $('kb-search').value.trim().toLowerCase();
    var rules = asArray(state.kb.rules).filter(function (r) {
      if (state.kbModule !== 'all' && r.module !== state.kbModule) return false;
      if (!q) return true;
      var hay = [r.id, r.module, asArray(r['if']).join(' '), r.then, r.source].join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    });
    $('kb-count').textContent = 'Showing ' + rules.length + ' of ' + asArray(state.kb.rules).length + ' rules';
    $('kb-body').innerHTML = rules.length ? rules.map(function (r) {
      var conds = asArray(r['if']);
      return '<tr><td>' + esc(ruleLabel(r.id)) + '</td><td class="mod">' + esc(r.module) + '</td>' +
        '<td>' + (conds.length ? '<ul>' + conds.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' : '<span class="muted">(always)</span>') + '</td>' +
        '<td class="then">' + esc(r.then) + '</td><td>' + esc(fmtCf(r.cf)) + '</td><td class="small">' + esc(r.source || '') + '</td></tr>';
    }).join('') : '<tr><td colspan="6" class="muted">No rules match the search.</td></tr>';
  }

  // ------------------------------------------------------------------ init
  function init() {
    if (MOCK) $('mock-badge').classList.remove('hidden');
    initTabs();
    $('btn-start').addEventListener('click', function () { startConsult({}); });
    $('kb-search').addEventListener('input', renderKbTable);
    loadCases();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
