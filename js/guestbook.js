/* Guestbook + visit counter. Vanilla JS IIFE, no dependencies. */
(function () {
  'use strict';

  // Replace these placeholders with your project values.
  var SUPABASE_URL = 'https://lzqbhkikkommdxelgzzz.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_PAWpufK8btLqDG7Yqoi75A_PEjkxIe1';

  var API_BASE = String(SUPABASE_URL).replace(/\/+$/, '');
  var PAGE_SIZE = 20;
  var MAX_NAME = 40;
  var MAX_MESSAGE = 500;
  var VISIT_FLAG = 'guestbook:visit-counted';
  var VISIT_COUNT_KEY = 'guestbook:visit-count';

  var I18N = {
    en: {
      loading: 'Loading messages…',
      error: 'Could not load messages. Please try again.',
      empty: 'No messages yet. Be the first to write one!',
      more: 'Show more',
      sending: 'Sending…',
      success: 'Thank you!',
      moderation: 'Your message will appear after moderation.',
      invalidName: 'Please enter your name (1–40 characters).',
      invalidMessage: 'Please enter a message (1–500 characters).',
      duplicate: 'You just sent this message. Please wait a moment before sending it again.',
      sendError: 'Could not send your message. Please try again.',
      visitsLabel: 'visits'
    },
    pl: {
      loading: 'Ładowanie wpisów…',
      error: 'Nie udało się wczytać wpisów. Spróbuj ponownie.',
      empty: 'Brak wpisów. Napisz pierwszy!',
      more: 'Pokaż więcej',
      sending: 'Wysyłanie…',
      success: 'Dziękuję!',
      moderation: 'Wpis pojawi się po moderacji.',
      invalidName: 'Podaj imię (1–40 znaków).',
      invalidMessage: 'Podaj wiadomość (1–500 znaków).',
      duplicate: 'Ten wpis został już wysłany. Odczekaj chwilę przed ponowną wysyłką.',
      sendError: 'Nie udało się wysłać wpisu. Spróbuj ponownie.',
      visitsLabel: 'odwiedziny'
    }
  };

  var lang = readLang();
  var visitCount = null;
  var submitting = false;

  var state = {
    entries: [],
    offset: 0,
    hasMore: false,
    loading: false,
    loadError: false,
    initialLoadDone: false
  };

  var feedbackState = null;

  var visitsEl = null;
  var formEl = null;
  var nameInput = null;
  var messageInput = null;
  var honeypotInput = null;
  var feedbackEl = null;
  var entriesEl = null;
  var moreEl = null;

  function readLang() {
    var raw = (document.documentElement && document.documentElement.lang) || '';
    return /^pl/i.test(raw) ? 'pl' : 'en';
  }

  function t() {
    return I18N[lang] || I18N.en;
  }

  function formatNumber(value) {
    var n = Number(value);
    if (!isFinite(n)) return String(value);
    try {
      return n.toLocaleString(lang === 'pl' ? 'pl-PL' : 'en-US');
    } catch (_) {
      return String(n);
    }
  }

  function formatDate(iso) {
    if (!iso) return '';
    var date = new Date(iso);
    if (isNaN(date.getTime())) return iso;
    try {
      return new Intl.DateTimeFormat(lang === 'pl' ? 'pl-PL' : 'en-US', {
        year: '2-digit', month: '2-digit', day: '2-digit'
      }).format(date);
    } catch (_) {
      return date.toLocaleString();
    }
  }

  function request(path, options) {
    if (typeof fetch !== 'function') {
      return Promise.reject(new Error('fetch unavailable'));
    }
    var opts = options || {};
    var headers = {
      apikey: SUPABASE_KEY,
      Accept: 'application/json'
    };
    if (opts.headers) {
      Object.keys(opts.headers).forEach(function (key) {
        headers[key] = opts.headers[key];
      });
    }
    var init = {
      method: opts.method || 'GET',
      headers: headers
    };
    if (opts.body !== undefined) {
      init.body = opts.body;
    }
    return fetch(API_BASE + path, init);
  }

  function readJson(res) {
    return res.text().then(function (text) {
      if (!text) return null;
      try {
        return JSON.parse(text);
      } catch (_) {
        return null;
      }
    });
  }

  function isDuplicateError(err) {
    if (!err) return false;
    var code = err.code != null ? String(err.code) : '';
    var message = err.message != null ? String(err.message) : '';
    return code === '23505' || /duplicate/i.test(message);
  }

  function renderVisits() {
    if (!visitsEl || visitCount === null) return;
    var formatted = formatNumber(visitCount);
    var label = t().visitsLabel + ': ' + formatted;
    visitsEl.textContent = label;
    visitsEl.title = label;
    visitsEl.setAttribute('aria-label', label);
  }

  function initVisits() {
    visitsEl = document.getElementById('visits');
    if (visitsEl) visitsEl.hidden = true;

    var counted = false;
    var cached = null;
    try {
      counted = window.sessionStorage.getItem(VISIT_FLAG) === '1';
      cached = window.sessionStorage.getItem(VISIT_COUNT_KEY);
    } catch (_) {
      counted = true;
    }

    if (cached !== null && cached !== '' && isFinite(Number(cached))) {
      visitCount = Number(cached);
      renderVisits();
      if (visitsEl) visitsEl.hidden = false;
      return;
    }

    if (typeof window.fetch !== 'function') return;

    request('/rest/v1/rpc/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ increment_visit: !counted })
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (value) {
      if (value === null || value === undefined || value === '') {
        throw new Error('Invalid visit count');
      }
      var count = Number(value);
      if (!isFinite(count)) throw new Error('Invalid visit count');
      visitCount = count;
      try {
        window.sessionStorage.setItem(VISIT_FLAG, '1');
        window.sessionStorage.setItem(VISIT_COUNT_KEY, String(count));
      } catch (_) {}
      renderVisits();
      if (visitsEl) visitsEl.hidden = false;
    }).catch(function () {
      if (visitsEl) visitsEl.hidden = true;
    });
  }

  function setFeedback(stateName, key) {
    feedbackState = { state: stateName, key: key };
    renderFeedback();
  }

  function renderFeedback() {
    if (!feedbackEl) return;
    if (!feedbackState) {
      feedbackEl.hidden = true;
      feedbackEl.textContent = '';
      feedbackEl.removeAttribute('data-state');
      return;
    }
    feedbackEl.hidden = false;
    feedbackEl.setAttribute('data-state', feedbackState.state);
    if (feedbackState.key === 'success') {
      feedbackEl.textContent = t().success + ' ' + t().moderation;
    } else {
      feedbackEl.textContent = t()[feedbackState.key] || '';
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    var name = String(nameInput.value || '').trim();
    var message = String(messageInput.value || '').trim();

    if (honeypotInput && String(honeypotInput.value || '').trim() !== '') {
      formEl.reset();
      setFeedback('success', 'success');
      return;
    }

    if (name.length < 1 || name.length > MAX_NAME) {
      setFeedback('error', 'invalidName');
      if (nameInput.focus) nameInput.focus();
      return;
    }

    if (message.length < 1 || message.length > MAX_MESSAGE) {
      setFeedback('error', 'invalidMessage');
      if (messageInput.focus) messageInput.focus();
      return;
    }

    submitting = true;
    var submitBtn = formEl.querySelector('[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    setFeedback('sending', 'sending');

    request('/rest/v1/guestbook', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({ name: name, message: message })
    }).then(function (res) {
      if (res.ok) {
        formEl.reset();
        setFeedback('success', 'success');
        return;
      }
      return readJson(res).then(function (err) {
        if (res.status === 409 || isDuplicateError(err)) {
          setFeedback('error', 'duplicate');
        } else {
          setFeedback('error', 'sendError');
        }
      });
    }).catch(function () {
      setFeedback('error', 'sendError');
    }).then(function () {
      submitting = false;
      if (submitBtn) submitBtn.disabled = false;
    });
  }

  function initForm() {
    formEl = document.getElementById('guest-form');
    if (!formEl) return;
    nameInput = formEl.querySelector('[name="name"]');
    messageInput = formEl.querySelector('[name="message"]');
    honeypotInput = formEl.querySelector('[name="website"]');
    if (!nameInput || !messageInput) return;
    formEl.addEventListener('submit', onSubmit);
  }

  function fetchPage(offset) {
    var query = [
      'select=id,name,message,created_at',
      'approved=eq.true',
      'order=created_at.desc,id.desc',
      'limit=' + (PAGE_SIZE + 1),
      'offset=' + offset
    ].join('&');

    return request('/rest/v1/guestbook?' + query, { method: 'GET', headers: { Prefer: 'count=exact' } })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        var range = res.headers.get('Content-Range') || '';
        var match = range.match(/\/(\d+)$/);
        state.total = match ? Number(match[1]) : null;
        return res.json();
      }).then(function (rows) {
        if (!Array.isArray(rows)) throw new Error('Invalid response');
        return rows;
      });
  }

  function loadPage(reset) {
    if (state.loading) return;
    if (reset) {
      state.entries = [];
      state.offset = 0;
      state.hasMore = false;
      state.loadError = false;
      state.initialLoadDone = false;
    }
    state.loading = true;
    state.loadError = false;
    renderEntries();
    renderMore();

    fetchPage(state.offset).then(function (rows) {
      var page = rows.slice(0, PAGE_SIZE);
      state.entries = state.entries.concat(page);
      state.offset += page.length;
      state.hasMore = rows.length > PAGE_SIZE;
      state.loading = false;
      state.loadError = false;
      state.initialLoadDone = true;
      renderEntries();
      renderMore();
    }).catch(function () {
      state.loading = false;
      state.loadError = true;
      state.initialLoadDone = true;
      renderEntries();
      renderMore();
    });
  }

  function buildEntry(entry, index) {
    var article = document.createElement('article');
    var header = document.createElement('header');
    var name = document.createElement('strong');
    name.textContent = entry && entry.name != null ? String(entry.name) : '';

    var iso = entry && entry.created_at ? String(entry.created_at) : '';
    var time = document.createElement('time');
    time.dateTime = iso;
    time.textContent = formatDate(iso);

    if (state.total != null) {
      var num = document.createElement('span');
      num.className = 'entry-number';
      num.textContent = String(state.total - index).padStart(3, '0');
      header.appendChild(num);
    }
    header.appendChild(name);
    header.appendChild(time);

    var message = document.createElement('p');
    message.textContent = entry && entry.message != null ? String(entry.message) : '';

    article.appendChild(header);
    article.appendChild(message);
    return article;
  }

  function renderEntries() {
    if (!entriesEl) return;
    entriesEl.textContent = '';
    var count = document.getElementById('entry-count');
    count.textContent = state.total == null ? '' : (lang === 'pl' ? 'wpisy: ' : 'entries: ') + formatNumber(state.total);
    state.entries.forEach(function (entry, index) {
      entriesEl.appendChild(buildEntry(entry, index));
    });

    var statusKey = null;
    var statusState = null;
    if (state.loading && state.entries.length === 0) {
      statusKey = 'loading';
      statusState = 'loading';
    } else if (state.loadError) {
      statusKey = 'error';
      statusState = 'error';
    } else if (!state.loading && state.initialLoadDone && state.entries.length === 0) {
      statusKey = 'empty';
      statusState = 'empty';
    }

    if (statusKey) {
      var status = document.createElement('p');
      status.className = 'book-status';
      status.setAttribute('role', 'status');
      status.setAttribute('data-state', statusState);
      status.textContent = t()[statusKey];
      entriesEl.appendChild(status);
    }
  }

  function renderMore() {
    if (!moreEl) return;
    moreEl.hidden = !state.hasMore;
    moreEl.disabled = state.loading;
    moreEl.textContent = state.loading ? t().loading : t().more;
  }

  function onMoreClick(event) {
    if (event) event.preventDefault();
    if (state.loading || !state.hasMore) return;
    loadPage(false);
  }

  function refreshDynamicText() {
    renderEntries();
    renderMore();
    renderFeedback();
    renderVisits();
  }

  function handleLangChange(event) {
    var next = readLang();
    if (event && event.detail) {
      var detail = event.detail;
      var value = typeof detail === 'string' ? detail : (detail.lang || detail.language || '');
      if (value) next = /^pl/i.test(String(value)) ? 'pl' : 'en';
    }
    if (next === lang) return;
    lang = next;
    refreshDynamicText();
  }

  function init() {
    document.addEventListener('site:langchange', handleLangChange);
    window.addEventListener('site:langchange', handleLangChange);

    feedbackEl = document.getElementById('feedback');
    if (feedbackEl) {
      if (!feedbackEl.hasAttribute('role')) feedbackEl.setAttribute('role', 'status');
      feedbackEl.setAttribute('aria-live', 'polite');
      feedbackEl.hidden = true;
    }

    initVisits();
    initForm();

    entriesEl = document.getElementById('entries');
    moreEl = document.getElementById('more');
    if (entriesEl) {
      if (moreEl) moreEl.addEventListener('click', onMoreClick);
      renderMore();
      loadPage(true);
    } else if (moreEl) {
      moreEl.hidden = true;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
