/* Frontdesk suara NeuGI, widget standalone.
   Pasang: <script src="/assets/frontdesk.js" defer></script>
   Satu klik tombol floating langsung ON: popup terbuka, izin mikrofon
   browser adalah satu-satunya gerbang, lalu langsung dengar/ngobrol.
   Tanpa composer teks. Idle 40 detik tanpa suara/aktivitas: sesi mati
   otomatis, mikrofon dilepas, popup menampilkan status berakhir.
   Batas sesi 3 menit / 12 giliran. Satu sesi aktif per pengunjung.
   ASR browser id-ID. Audio file SWARAI Nano 15F prerekam untuk sapaan/jawaban KB/prompt lead diputar
   elemen audio yang di-unlock sinkron gesture klik; eskalasi dinamis
   fallback TTS browser. Lead catcher: minat dan semua giliran alur lead
   (izin/nama/kontak/kebutuhan) SELALU lewat server, tidak dijawab KB lokal
   instan, supaya tawaran izin tidak tertelan. History memakai
   historyText/historyRedact respons server; kontak utuh tidak tampil. */
(function (global) {
  'use strict';

  var LIMITS = { idleMs: 40000, sessionMs: 180000, maxTurns: 12 };

  /* ---- logika murni, dites di Node ---- */
  function shouldExpireIdle(lastActivity, now, idleMs) {
    return now - lastActivity >= (idleMs || LIMITS.idleMs);
  }
  function sessionCapReached(startedAt, turns, now) {
    if (turns >= LIMITS.maxTurns) return 'giliran';
    if (now - startedAt >= LIMITS.sessionMs) return 'waktu';
    return null;
  }
  function createIdleGuard(opts) {
    var idleMs = (opts && opts.idleMs) || LIMITS.idleMs;
    var last = (opts && opts.now) || 0;
    return {
      touch: function (now) { last = now; },
      lastActivity: function () { return last; },
      expired: function (now) { return shouldExpireIdle(last, now, idleMs); }
    };
  }
  function detectLang(text, fallback) {
    var t = ' ' + String(text || '').toLowerCase().replace(/[^a-z\s]/g, ' ') + ' ';
    var idWords = [' saya ',' kamu ',' apa ',' berapa ',' harga ',' tolong ',' mau ',' bisa ',' tidak ',' yang ',' dan ',' untuk ',' dengan ',' ini ',' itu ',' halo ',' terima ',' kasih ',' layanan ',' riset ',' model ',' siapa ',' bagaimana ',' kapan ',' dimana ',' apakah ',' ingin ',' butuh ',' jelaskan '];
    var enWords = [' i ',' you ',' what ',' how ',' much ',' price ',' please ',' want ',' can ',' the ',' and ',' for ',' with ',' this ',' that ',' hello ',' thank ',' service ',' services ',' research ',' model ',' who ',' when ',' where ',' is ',' are ',' tell ',' explain ',' about ',' your '];
    var id = 0, en = 0, i;
    for (i = 0; i < idWords.length; i++) if (t.indexOf(idWords[i]) >= 0) id++;
    for (i = 0; i < enWords.length; i++) if (t.indexOf(enWords[i]) >= 0) en++;
    if (id === en) return fallback || 'id';
    return id > en ? 'id' : 'en';
  }
  /* ---- lead catcher: cermin deteksi server (api/frontdesk.js) ---- */
  var LEAD_DECLINE = /((tidak|nggak|enggak|not|no)\b.{0,14}\b(tertarik|interested|mau|ingin|want)|\bnot interested\b)/i;
  var LEAD_CANCEL = /(^|\b)(batal|batalkan|cancel|berhenti|tidak jadi|nggak jadi|never mind|hentikan)(\b|$)|^stop$/i;
  var SENSITIVE_RE = /(password|kata sandi|\botp\b|kode verifikasi|\bpin\b|rekening|kartu kredit|credit card|\bktp\b|\bnik\b|nomor kartu|bank account)/i;
  var CONTACT_RE = /([\w.+-]+@[\w-]+(\.[\w-]+)+|(\+?62|0)8[\d\s.-]{7,14}|\b\d{4}[\s-]\d{4}[\s-]\d{4}[\s-]\d{4}\b|\b\d{13,19}\b)/;
  function detectInterest(q) {
    var t = String(q || '').toLowerCase();
    if (LEAD_DECLINE.test(t) || LEAD_CANCEL.test(t)) return null;
    var strongIntent = /(tertarik|interested|mau|ingin|butuh|perlu|pesan|hubungi|dihubungi|want|need|looking for|request|minta|coba|try|daftar|sign up)/.test(t);
    if (!strongIntent && /(demo ini|ini demo|what is this demo|website ini|situs ini|web ini)/.test(t)) return null;
    var rules = [
      ['konsultasi', /\b(konsultasi|consultation|consult|konsul)\b/],
      ['call-center', /(call ?center|frontdesk suara|layanan pelanggan|customer service|voice agent|agen suara)/],
      ['bikin-web', /((bikin|buat|bangun|build|create|make|develop).{0,24}(web|website|landing|toko online|company profile|e-?commerce)|website untuk|web untuk|landing page|company profile)/],
      ['agent', /((mau|ingin|butuh|perlu|pasang|tambah|want|need|looking for).{0,24}(chatbot|agent|agen ai|asisten ai)|\bchatbot\b|ai agent)/],
      ['demo', /((mau|ingin|coba|try|request|minta).{0,20}(demo|pilot|trial)|\bdemo\b|\bpilot\b|\btrial\b)/],
      ['harga', /(harga|biaya|tarif|price|pricing|cost|how much|berapa.{0,16}(biaya|harga|bayar|investasi))/],
      ['layanan', /(layanan|jasa|\bservices?\b|maintenance|perawatan)/],
      ['umum', /(tertarik|interested|mau pesan|ingin pesan|\border\b|hubungi saya|dihubungi|contact me|talk to (sales|your team|a human)|bicara dengan (tim|manusia|sales)|daftar|sign up|get started|kerja sama|partnership|membership|\bgabung\b)/]
    ];
    for (var i = 0; i < rules.length; i++) if (rules[i][1].test(t)) return rules[i][0];
    return null;
  }
  var LEAD_ACTIVE = { izin: 1, nama: 1, kontak: 1, kebutuhan: 1 };
  /* Giliran yang wajib lewat server dan tidak boleh dijawab KB lokal
     instan: sedang di alur lead, ada minat (tawaran izin server),
     tolak/batal, sensitif, atau mirip kontak. Info murni tetap lokal. */
  function needsServer(q, leadStage) {
    if (leadStage && LEAD_ACTIVE[leadStage]) return true;
    if (detectInterest(q)) return true;
    if (LEAD_DECLINE.test(q) || LEAD_CANCEL.test(q)) return true;
    if (SENSITIVE_RE.test(q) || CONTACT_RE.test(q)) return true;
    return false;
  }
  /* Redaksi tampilan klien. Giliran pengguna: kata sensitif menyembunyikan
     seluruh transkrip (cermin historyText server). Teks agen: hanya pola
     kontak yang diredaksi, karena prompt izin/ringkasan sah menyebut
     larangan password/OTP dan kontaknya sudah tersamar dari server. */
  function redactClient(text, lang, hideSensitive) {
    var t = String(text || '');
    if (hideSensitive && SENSITIVE_RE.test(t))
      return lang === 'en' ? '[sensitive data hidden]' : '[data sensitif disembunyikan]';
    return t.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email]')
      .replace(/\b\d{16}\b/g, '[id]')
      .replace(/\b\d{4}[\s-]\d{4}[\s-]\d{4}[\s-]\d{4}\b/g, '[nomor]')
      .replace(/(\+?62|0)8\d{7,12}/g, '[telepon]')
      .replace(/\b\d{13,19}\b/g, '[nomor]');
  }
  /* History pengguna final: historyText server menang bila ada
     (historyRedact), selain itu redaksi klien. Kontak utuh tidak tampil. */
  function historyTextFor(q, resp, lang) {
    if (resp && typeof resp.historyText === 'string' && resp.historyText)
      return resp.historyText;
    return redactClient(q, lang, true);
  }
  /* Audio cache prompt lead dari teks statis respons server. Teks dinamis
     (ringkasan, klarifikasi, invalid, peringatan sensitif) mengembalikan
     null: fallback TTS browser + caption/history tetap tampil. Awalan
     dinamis (nama/kontak tersamar/ack topik) tidak ikut audio, caption
     menampilkan teks utuh. Izin sesudah jawaban KB: audio KB lalu izin. */
  function leadAudioNames(resp, lang) {
    if (!resp || !resp.lead || !resp.text) return null;
    var pre = lang === 'en' ? 'en-' : '';
    var t = String(resp.text);
    if (/^(Itu data sensitif|That is sensitive)/i.test(t)) return null;
    if (/Boleh saya catat nama|May I record your name/i.test(t)) {
      var names = [];
      if (resp.kb) names.push(pre + 'kb-' + resp.kb);
      names.push(pre + 'lead-izin');
      return names;
    }
    if (/Siapa nama kamu|What is your name/i.test(t)) return [pre + 'lead-nama'];
    if (/nomor WhatsApp atau email|WhatsApp number or an email/i.test(t)) return [pre + 'lead-kontak'];
    if (/kebutuhanmu apa|what do you need/i.test(t)) return [pre + 'lead-kebutuhan'];
    if (/tidak saya catat apa pun|will not record anything/i.test(t)) return [pre + 'lead-tolak'];
    if (/pencatatan dibatalkan|recording is cancelled/i.test(t)) return [pre + 'lead-batal'];
    return null;
  }
  var pure = { LIMITS: LIMITS, detectLang: detectLang, shouldExpireIdle: shouldExpireIdle,
               sessionCapReached: sessionCapReached, createIdleGuard: createIdleGuard,
               detectInterest: detectInterest, needsServer: needsServer,
               redactClient: redactClient, historyTextFor: historyTextFor,
               leadAudioNames: leadAudioNames, LEAD_ACTIVE: LEAD_ACTIVE };
  if (typeof module !== 'undefined' && module.exports) { module.exports = pure; }
  if (typeof document === 'undefined') return;

  /* ---- widget browser ---- */
  var CSS = [
    ':root{--fd-bg:#101210;--fd-panel:#141614;--fd-panel2:#1b1e1b;--fd-line:#2a2f2a;',
    '--fd-text:#eef2ee;--fd-muted:#9aa79b;--fd-accent:#8df504;--fd-on-accent:#101503;',
    '--fd-font:"Avenir Next","Segoe UI",system-ui,sans-serif}',
    '#fd-fab{position:fixed;right:22px;bottom:22px;z-index:9999;display:flex;align-items:center;gap:10px;',
    'background:var(--fd-accent);color:var(--fd-on-accent);border:0;border-radius:999px;padding:15px 20px;',
    'font:600 15px var(--fd-font);cursor:pointer;box-shadow:0 14px 34px rgb(0 0 0/.45);',
    'transition:transform .18s ease,opacity .18s ease}',
    '#fd-fab:hover{transform:translateY(-2px)}',
    '#fd-fab:focus-visible,#fd-panel button:focus-visible{outline:2px solid var(--fd-accent);outline-offset:3px}',
    '#fd-fab svg{width:20px;height:20px;flex:none}',
    '#fd-fab[data-on="1"]{background:var(--fd-panel2);color:var(--fd-accent);border:1px solid var(--fd-accent)}',
    '#fd-panel{position:fixed;right:22px;bottom:92px;z-index:9999;width:min(340px,78vw);',
    'background:var(--fd-panel);color:var(--fd-text);border:1px solid var(--fd-line);border-radius:18px;',
    'padding:20px;font-family:var(--fd-font);box-shadow:0 24px 60px rgb(0 0 0/.55);',
    'opacity:0;transform:translateY(10px) scale(.98);pointer-events:none;',
    'transition:transform .2s ease,opacity .2s ease}',
    '#fd-panel.open{opacity:1;transform:none;pointer-events:auto}',
    '#fd-panel .fd-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}',
    '#fd-panel h2{margin:0;font-size:18px}',
    '#fd-panel .fd-sub{color:var(--fd-muted);font-size:13px;margin:4px 0 0}',
    '#fd-close{background:none;border:1px solid var(--fd-line);color:var(--fd-text);border-radius:999px;',
    'width:34px;height:34px;cursor:pointer;font-size:16px;flex:none}',
    '.fd-orb{width:72px;height:72px;margin:16px auto 10px;border-radius:50%;border:2px solid var(--fd-accent);',
    'display:grid;place-items:center;color:var(--fd-accent)}',
    '.fd-orb svg{width:38px;height:38px}',
    '#fd-panel[data-state="dengar"] .fd-orb{animation:fd-pulse 1.2s ease-in-out infinite}',
    '#fd-panel[data-state="bicara"] .fd-orb{background:var(--fd-accent);color:var(--fd-on-accent)}',
    '@keyframes fd-pulse{50%{transform:scale(1.07)}}',
    '#fd-status{text-align:center;font-weight:600;margin:0;transition:opacity .18s ease,transform .18s ease}',
    '.fd-turn{animation:fd-in .22s ease both}@keyframes fd-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}',
    '#fd-panel[data-state="pikir"] .fd-orb{animation:fd-pulse 1s ease-in-out infinite}',
    '#fd-history{max-height:170px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;margin:14px 0 4px;padding-right:2px}',
    '#fd-history:empty{display:none}',
    '.fd-turn{font-size:13.5px;line-height:1.45;padding:9px 12px;border-radius:12px;max-width:88%}',
    '.fd-turn.me{align-self:flex-end;background:var(--fd-panel2);border:1px solid var(--fd-line)}',
    '.fd-turn.agent{align-self:flex-start;border:1px solid var(--fd-line)}',
    '.fd-turn b{display:block;font-size:11px;color:var(--fd-muted);font-weight:600;margin-bottom:2px}',
    '#fd-caption{text-align:center;color:var(--fd-muted);font-size:14px;line-height:1.5;min-height:42px;margin:8px 0 16px}',
    '.fd-row{display:flex;gap:10px}',
    '.fd-row button{flex:1;border-radius:999px;padding:13px 10px;font:600 14px var(--fd-font);cursor:pointer;',
    'transition:transform .15s ease,opacity .15s ease}',
    '#fd-cut{background:none;color:var(--fd-text);border:1px solid var(--fd-line)}',
    '#fd-end{background:var(--fd-accent);color:var(--fd-on-accent);border:0}',
    '.fd-row button:disabled{opacity:.4;cursor:default}',
    '.fd-disclaimer{color:var(--fd-muted);font-size:11.5px;line-height:1.5;margin:14px 0 0;text-align:center}',
    /* mobile: popup ringkas, tidak menutupi layar, teks kecil */
    '@media (max-width:640px){#fd-fab{right:10px;bottom:10px;padding:10px 13px;font-size:13px;gap:7px}#fd-fab svg{width:17px;height:17px}',
    '#fd-panel{right:8px;bottom:60px;width:min(238px,68vw);padding:8px 9px;border-radius:12px}',
    '#fd-panel h2{font-size:13px}#fd-panel .fd-sub{font-size:10px;margin-top:2px}',
    '.fd-orb{width:27px;height:27px;margin:4px auto 3px}.fd-orb svg{width:15px;height:15px}',
    '#fd-status{font-size:11px}#fd-history{max-height:46px;overflow-y:auto;margin:4px 0 2px}',
    '.fd-turn{font-size:11px;padding:5px 8px}.fd-turn b{font-size:9px}',
    '#fd-caption{font-size:10.5px;min-height:0;margin:3px 0 5px;line-height:1.35}',
    '.fd-row button{padding:8px 6px;font-size:12px}#fd-close{width:26px;height:26px;font-size:13px}',
    '.fd-disclaimer{font-size:8.5px;line-height:1.3;margin:5px 0 0}}',
    '@media (prefers-reduced-motion:reduce){#fd-fab,#fd-panel,.fd-row button,#fd-status,.fd-turn,.fd-orb{animation:none;transition:none}}'
  ].join('');

  var MIC_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  var WAVE_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/></svg>';

  function visitorId() {
    try {
      var v = sessionStorage.getItem('fd-visitor');
      if (!v) { v = 'v-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
                sessionStorage.setItem('fd-visitor', v); }
      return v;
    } catch (e) { return 'v-anon'; }
  }

  function init() {
    if (document.getElementById('fd-fab')) return; /* satu widget saja */
    var style = document.createElement('style'); style.textContent = CSS;
    document.head.appendChild(style);

    var fab = document.createElement('button');
    fab.id = 'fd-fab'; fab.type = 'button';
    fab.setAttribute('aria-haspopup', 'dialog'); fab.setAttribute('aria-expanded', 'false');
    fab.innerHTML = MIC_SVG + '<span>Talk With Agent</span>';

    var panel = document.createElement('section');
    panel.id = 'fd-panel'; panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'SWARAI Agent');
    panel.dataset.state = 'siap';
    panel.innerHTML =
      '<div class="fd-head"><div><h2>SWARAI Agent</h2>' +
      '<p class="fd-sub">Suara sintetik anonim · sesi demo 3 menit</p></div>' +
      '<button id="fd-close" type="button" aria-label="Tutup panel">×</button></div>' +
      '<div class="fd-orb">' + WAVE_SVG + '</div>' +
      '<p id="fd-status">Siap ngobrol</p>' +
      '<div id="fd-history" aria-live="polite" aria-label="Riwayat percakapan"></div>' +
      '<p id="fd-caption"></p>' +
      '<div class="fd-row"><button id="fd-retry" type="button" hidden>Coba lagi</button>' +
      '<button id="fd-cut" type="button" disabled>Potong</button>' +
      '<button id="fd-end" type="button">Akhiri sesi</button></div>' +
      '<p class="fd-disclaimer">Suara sintetik anonim, bukan orang asli, ' +
      'suara sintetik lokal NeuGI untuk sapaan dan jawaban basis pengetahuan. Percakapan demo dapat dicatat. Jangan sebut data sensitif. Nama dan kontak hanya dicatat sesudah izin kamu, untuk tindak lanjut tim manusia. Idle 40 detik sesi berakhir.</p>';

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    var statusEl = panel.querySelector('#fd-status');
    var cap = panel.querySelector('#fd-caption');
    var hist = panel.querySelector('#fd-history');
    var cutBtn = panel.querySelector('#fd-cut');
    var endBtn = panel.querySelector('#fd-end');
    var retryBtn = panel.querySelector('#fd-retry');
    var fabLabel = fab.querySelector('span');

    
    /* Adaptif bahasa situs ID/EN: kunci neugi-ship-lang + html lang.
       Caption Talk With Agent tetap. Ganti bahasa UI ikut berubah. */
    var STR = {
      id: { sub: 'Suara sintetik anonim · sesi demo 3 menit', ready: 'Siap ngobrol',
        speaking: 'SWARAI Agent bicara', listening: 'Mendengarkan, silakan bicara',
        thinking: 'SWARAI Agent berpikir', ask: 'Tanya soal riset, model, layanan, atau harga.',
        you: 'Kamu', end: 'Akhiri sesi', close: 'Tutup', cut: 'Potong', retry: 'Coba lagi',
        greet: 'Halo, saya SWARAI Agent. Suara saya sintetik. Tanya soal riset, model, layanan, atau harga ya.',
        greetAudio: 'sapa', conn: 'Koneksi demo terganggu. Coba tanya lagi ya.', connAudio: 'koneksi',
        hearFail: 'Maaf, saya belum bisa mendengar di browser ini. Coba muat ulang halaman, atau pakai browser lain ya.',
        hearFailAudio: 'dengar-gagal', ended: 'Sesi berakhir',
        again: 'Tekan tombol Talk With Agent untuk mulai sesi baru.',
        disclaimer: 'Suara sintetik anonim, bukan orang asli, suara sintetik lokal NeuGI untuk sapaan dan jawaban basis pengetahuan. Percakapan demo dapat dicatat. Jangan sebut data sensitif. Nama dan kontak hanya dicatat sesudah izin kamu, untuk tindak lanjut tim manusia. Idle 40 detik sesi berakhir.',
        recLang: 'id-ID', ttsLang: 'id-ID' },
      en: { sub: 'Anonymous synthetic voice · 3 minute demo session', ready: 'Ready to talk',
        speaking: 'SWARAI Agent is speaking', listening: 'Listening, please speak',
        thinking: 'SWARAI Agent is thinking', ask: 'Ask about research, models, services, or pricing.',
        you: 'You', end: 'End session', close: 'Close', cut: 'Interrupt', retry: 'Try again',
        greet: 'Hello, I am the SWARAI Agent. My voice is synthetic. Ask about research, models, services, or pricing.',
        greetAudio: 'en-sapa', conn: 'Demo connection interrupted. Please ask again.', connAudio: 'en-koneksi',
        hearFail: 'Sorry, I cannot hear you in this browser yet. Reload the page, or use another browser.',
        hearFailAudio: 'en-dengar-gagal', ended: 'Session ended',
        again: 'Press the Talk With Agent button to start a new session.',
        disclaimer: 'Anonymous synthetic voice, not a real person, local NeuGI synthetic voice for the greeting and knowledge base answers. Demo conversations may be recorded. Never share sensitive data. Your name and contact are recorded only with your permission, for human team follow-up. Session ends after 40 seconds idle.',
        recLang: 'en-US', ttsLang: 'en-US' }
    };
    function siteLang() {
      try { var v = localStorage.getItem('neugi-ship-lang'); if (v === 'en' || v === 'id') return v; } catch (e) {}
      var h = (document.documentElement.lang || '').toLowerCase();
      return h.indexOf('en') === 0 ? 'en' : 'id';
    }
    var LANG = siteLang();
    function T() { return STR[LANG]; }
    function applyLang() {
      var t = T();
      panel.querySelector('.fd-sub').textContent = t.sub;
      panel.querySelector('.fd-disclaimer').textContent = t.disclaimer;
      cutBtn.textContent = t.cut; retryBtn.textContent = t.retry;
      if (!S.active) { endBtn.textContent = t.close; setState(panel.dataset.state, t.ready); }
      else endBtn.textContent = t.end;
    }

    var S = { active: false, session: null, turns: 0, startedAt: 0,
              stream: null, rec: null, audioCtx: null, raf: 0,
              guard: createIdleGuard({}), timer: 0, speaking: false, thinking: false,
              recFails: 0, speakToken: 0, audio: null, leadStage: null, ending: false, orch: false };

    function addTurn(who, text) {
      var d = document.createElement('div');
      d.className = 'fd-turn ' + ((who === 'Kamu' || who === 'You') ? 'me' : 'agent');
      var b = document.createElement('b'); b.textContent = who;
      d.appendChild(b); d.appendChild(document.createTextNode(text));
      hist.appendChild(d); hist.scrollTop = hist.scrollHeight;
      return d;
    }
    /* ganti teks giliran pengguna dengan historyText server sesudah respons */
    function updateTurnText(turnEl, text) {
      if (turnEl && turnEl.lastChild) turnEl.lastChild.textContent = text;
    }
    function setState(state, label) {
      panel.dataset.state = state; statusEl.textContent = label;
      cutBtn.disabled = !(S.active && state === 'bicara');
    }
    function touch() { S.guard.touch(Date.now()); }

    /* kunci satu sesi aktif per pengunjung, termasuk antar-tab */
    function claimLock() {
      try {
        var raw = localStorage.getItem('fd-lock');
        if (raw) { var lock = JSON.parse(raw);
          if (lock.tab !== tabId && Date.now() - lock.at < 5000) return false; }
        localStorage.setItem('fd-lock', JSON.stringify({ tab: tabId, at: Date.now() }));
      } catch (e) { /* storage ditolak: kunci in-memory tetap jalan */ }
      return true;
    }
    function releaseLock() {
      try { var raw = localStorage.getItem('fd-lock');
        if (raw && JSON.parse(raw).tab === tabId) localStorage.removeItem('fd-lock');
      } catch (e) {}
    }
    var tabId = 't-' + Math.random().toString(36).slice(2);

    function stopMic() {
      if (S.rec) { try { S.rec.onresult = null; S.rec.onerror = null; S.rec.onend = null; S.rec.abort(); } catch (e) {} S.rec = null; }
      if (S.stream) { S.stream.getTracks().forEach(function (t) { t.stop(); }); S.stream = null; }
      if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0;
      if (S.audioCtx) { S.audioCtx.close().catch(function () {}); S.audioCtx = null; }
    }
    function stopSpeech() {
      S.speaking = false; S.speakToken++;
      if (S.audio) { try { S.audio.pause(); } catch (e) {} }
      if (global.speechSynthesis) speechSynthesis.cancel();
    }
    /* Jalur suara utama: file audio SWARAI Nano 15F, elemen audio
       di-unlock sinkron di gesture klik (Chrome Android membisu di
       speechSynthesis). Sapaan diputar langsung saat klik. */
    var AUDIO_BASE = '/assets/frontdesk-audio/';
    /* Orkestrasi persisten Predator lewat tunnel produksi; bila mati,
       widget jatuh ke demo cache + API serverless tanpa putus sesi. */
    var ORCH = 'https://agent.neugi.com';
    function fetchTimeout(url, opts, ms) {
      var ctl = ('AbortController' in global) ? new AbortController() : null;
      if (ctl) { opts.signal = ctl.signal; setTimeout(function () { ctl.abort(); }, ms); }
      return fetch(url, opts);
    }
    function playAudioB64(b64, text, thenListen) {
      var shown = redactClient(text, LANG, false);
      addTurn('SWARAI Agent', shown); cap.textContent = shown;
      var token = ++S.speakToken; S.speaking = true; touch();
      setState('bicara', T().speaking);
      if (!S.audio) { S.audio = new Audio(); S.audio.preload = 'auto'; }
      var done = false;
      var finish = function () { if (done || token !== S.speakToken) return; done = true;
        S.speaking = false; touch(); if (S.active && thenListen) listen(); };
      S.audio.onended = finish;
      S.audio.onerror = function () { if (!done && token === S.speakToken) { done = true; speakBrowser(text, thenListen, true); } };
      S.audio.src = 'data:audio/mpeg;base64,' + b64;
      var pr = S.audio.play(); if (pr && pr.catch) pr.catch(finish);
      setTimeout(finish, 60000);
    }
    /* audio ditanam base64 (repo hanya menerima teks): file data
       dimuat sekali saat widget init, diputar sebagai data URI */
    var fullAudioLoaded=false;
    function loadFullAudio(){ if(fullAudioLoaded) return; fullAudioLoaded=true;
      var sc=document.createElement('script'); sc.src='/assets/frontdesk-audio-data.js'; sc.async=true; document.head.appendChild(sc); }
    (function loadGreetData(){ var sc=document.createElement('script');
      sc.src='/assets/frontdesk-greet-data.js'; sc.async=true;
      sc.onload=function(){ /* preload+decode sapaan bahasa terpilih sebelum klik */
        try{ if(!S.audio){ S.audio=new Audio(); S.audio.preload='auto'; }
          var g=global.__FD_AUDIO&&global.__FD_AUDIO[T().greetAudio];
          if(g){ S.audio.src=g; S.audio.load(); } }catch(e){} };
      document.head.appendChild(sc);
      /* data audio penuh 2,9MB jangan blokir klik pertama: muat saat idle/hover */
      if(global.requestIdleCallback) requestIdleCallback(loadFullAudio,{timeout:4000});
      else setTimeout(loadFullAudio,3000);
    })();
    function playAudioFile(name, text, thenListen) {
      playAudioQueue([name], text, thenListen);
    }
    /* antrean audio cache, mis. jawaban KB lalu prompt izin lead.
       History/caption menampilkan teks utuh server (kontak teredaksi),
       audio prompt statis tidak menyebut nama/kontak pengguna. */
    function playAudioQueue(names, text, thenListen) {
      var shown = redactClient(text, LANG, false);
      addTurn('SWARAI Agent', shown); cap.textContent = shown;
      var token = ++S.speakToken; S.speaking = true; touch();
      setState('bicara', T().speaking);
      if (!S.audio) { S.audio = new Audio(); S.audio.preload = 'auto'; }
      var idx = 0, done = false;
      var finish = function () { if (done || token !== S.speakToken) return; done = true;
        S.speaking = false; touch(); if (S.active && thenListen) listen(); };
      var fail = function () { if (!done && token === S.speakToken) { done = true; speakBrowser(text, thenListen, true); } };
      var playNext = function () {
        if (done || token !== S.speakToken) return;
        if (idx >= names.length) { finish(); return; }
        var name = names[idx++];
        S.audio.onended = playNext;
        S.audio.onerror = fail;
        S.audio.src = (global.__FD_AUDIO && global.__FD_AUDIO[name]) || (AUDIO_BASE + name + '.mp3');
        var pr = S.audio.play();
        if (pr && pr.catch) pr.catch(fail);
      };
      playNext();
      setTimeout(finish, 60000);
    }
    function notifyEnd(reason) {
      var payload = JSON.stringify({ action: 'end', session: S.session, visitor: visitorId(), reason: reason });
      try {
        if (S.orch) fetch(ORCH + '/end', { method: 'POST', headers: { 'content-type': 'application/json' }, body: payload, keepalive: true }).catch(function () {});
        else if (navigator.sendBeacon) navigator.sendBeacon('/api/frontdesk', new Blob([payload], { type: 'application/json' }));
        else fetch('/api/frontdesk', { method: 'POST', headers: { 'content-type': 'application/json' }, body: payload, keepalive: true });
      } catch (e) {}
    }

    function endSession(reason, message) {
      if (!S.active) { setState('berakhir', message || 'Sesi berakhir'); return; }
      S.active = false;
      clearInterval(S.timer); S.timer = 0;
      stopMic(); stopSpeech(); releaseLock();
      notifyEnd(reason);
      S.session = null; S.thinking = false; S.leadStage = null; S.ending = false; S.orch = false;
      fab.dataset.on = '0'; fabLabel.textContent = 'Talk With Agent';
      panel.classList.add('open'); fab.setAttribute('aria-expanded', 'true');
      setState('berakhir', message || 'Sesi berakhir');
      endBtn.textContent = T().close;
      cap.textContent = T().again;
    }
    /* respons done (ringkasan lead/cap): ucapkan dulu sampai selesai,
       baru tutup sesi. endSession langsung akan memotong suara ringkasan. */
    function endAfterSpeech(reason) {
      var waited = 0;
      var iv = setInterval(function () {
        waited += 200;
        if (!S.active) { clearInterval(iv); return; }
        if (!S.speaking || waited >= 35000) { clearInterval(iv); endSession(reason, 'Sesi berakhir'); }
      }, 200);
    }
    function micDenied() {
      endSession('mic-denied', 'Izin mikrofon ditolak');
      cap.textContent = 'Ketuk ikon gembok/setelan situs di bilah alamat, izinkan Mikrofon untuk neugi.com, lalu tekan Coba lagi. Bila tidak ada pilihan, muat ulang halaman.';
      retryBtn.hidden = false; cutBtn.hidden = true;
    }

    function checkLimits() {
      if (!S.active) return;
      claimLock(); /* perbarui heartbeat kunci antar-tab */
      if (S.ending && S.speaking) return; /* ringkasan lead diucapkan dulu */
      var capHit = sessionCapReached(S.startedAt, S.turns, Date.now());
      if (capHit) {
        endSession('cap-' + capHit, capHit === 'giliran'
          ? 'Sesi berakhir, batas 12 giliran tercapai'
          : 'Sesi berakhir, batas 3 menit tercapai');
        return;
      }
      if (!S.speaking && !S.thinking && S.guard.expired(Date.now())) {
        endSession('idle', 'Sesi berakhir, 40 detik tidak ada suara');
      }
    }

    /* Chrome Android: speechSynthesis yang dipanggil sesudah async
       (izin mic + fetch) tanpa unlock di gesture klik sering diam
       total tanpa error. Unlock sinkron di dalam handler klik. */
    function unlockSpeech() {
      if (!global.speechSynthesis) return;
      try {
        speechSynthesis.getVoices();
        if (speechSynthesis.onvoiceschanged !== undefined && !unlockSpeech._hooked) {
          unlockSpeech._hooked = true;
          speechSynthesis.addEventListener('voiceschanged', function () { speechSynthesis.getVoices(); });
        }
        speechSynthesis.resume();
        var u = new SpeechSynthesisUtterance(' ');
        u.volume = 0; u.lang = 'id-ID';
        speechSynthesis.speak(u);
      } catch (e) { /* TTS tidak tersedia: caption tetap tampil */ }
    }

    /* Chrome Android: stream getUserMedia yang masih dipegang bisa
       membuat webkitSpeechRecognition gagal audio-capture diam-diam.
       Izin sudah didapat, lepas stream sebelum recognition jalan.
       Idle guard sesudah ini disegarkan event recognition. */
    function releaseMicStream() {
      if (S.stream) { S.stream.getTracks().forEach(function (t) { t.stop(); }); S.stream = null; }
      if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0;
      if (S.audioCtx) { S.audioCtx.close().catch(function () {}); S.audioCtx = null; }
    }

    function speak(text, thenListen, audioName) {
      if (audioName && audioName.length && typeof audioName !== 'string') {
        playAudioQueue(audioName, text, thenListen); return;
      }
      if (audioName) { playAudioFile(audioName, text, thenListen); return; }
      speakBrowser(text, thenListen, false);
    }
    function speakBrowser(text, thenListen, alreadyShown) {
      var shown = redactClient(text, LANG, false);
      if (!alreadyShown) addTurn('SWARAI Agent', shown);
      cap.textContent = shown;
      if (!global.speechSynthesis) { touch(); if (thenListen) listen(); return; }
      /* pecah per kalimat: utterance panjang di Chrome bisa pause diam */
      var chunks = String(text).match(/[^.!?]+[.!?]?\s*/g) || [text];
      chunks = chunks.map(function (c) { return c.trim(); }).filter(Boolean);
      if (!chunks.length) chunks = [text];
      var token = ++S.speakToken;
      S.speaking = true; touch();
      setState('bicara', T().speaking);
      var idx = 0;
      var finish = function () {
        if (token !== S.speakToken) return;
        S.speaking = false; touch();
        if (S.active && thenListen) listen();
      };
      var next = function () {
        if (token !== S.speakToken || !S.active) return;
        if (idx >= chunks.length) { finish(); return; }
        var chunk = chunks[idx++];
        var u = new SpeechSynthesisUtterance(chunk);
        u.lang = T().ttsLang; u.rate = 1.0; u.volume = 1;
        var voices = speechSynthesis.getVoices() || [];
        for (var i = 0; i < voices.length; i++) {
          if (voices[i].lang && voices[i].lang.toLowerCase().indexOf(LANG) === 0) { u.voice = voices[i]; break; }
        }
        var done = false;
        var advance = function () { if (!done) { done = true; clearInterval(resumer); clearTimeout(watchdog); touch(); next(); } };
        /* Chrome kadang tidak pernah menembak onend/onerror dan
           utterance macet paused: resume berkala + watchdog lanjut
           dengar, jangan membisu menggantung. */
        var resumer = setInterval(function () {
          try { if (speechSynthesis.paused) speechSynthesis.resume(); } catch (e) {}
        }, 250);
        var watchdog = setTimeout(advance, Math.min(20000, 3000 + chunk.length * 110));
        u.onend = advance;
        u.onerror = function (e) {
          if (e && (e.error === 'interrupted' || e.error === 'canceled')) { clearInterval(resumer); clearTimeout(watchdog); return; }
          advance();
        };
        try { speechSynthesis.resume(); speechSynthesis.speak(u); }
        catch (e) { advance(); }
      };
      next();
    }

    function listen() {
      if (!S.active) return;
      var SR = global.SpeechRecognition || global.webkitSpeechRecognition;
      if (!SR) {
        endSession('asr-unsupported', 'Browser ini belum mendukung dengar suara');
        cap.textContent = 'Coba Chrome terbaru untuk ngobrol suara. Riwayat tetap terlihat di atas.';
        return;
      }
      releaseMicStream();
      setState('dengar', T().listening);
      cap.textContent = T().ask;
      var rec = new SR();
      rec.lang = T().recLang; rec.interimResults = true; rec.continuous = true; rec.maxAlternatives = 1;
      S.rec = rec;
      rec.onaudiostart = rec.onspeechstart = function () { touch(); };
      rec.onresult = function (e) {
        touch(); S.recFails = 0;
        var last = e.results[e.results.length - 1];
        var heard = last[0].transcript.trim();
        if (heard) cap.textContent = redactClient(heard, LANG, true); /* kontak utuh tidak tampil */
        if (last.isFinal && heard) ask(heard);
      };
      rec.onerror = function (e) {
        if (!S.active) return;
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { micDenied(); return; }
        if (e.error === 'no-speech') {
          cap.textContent = 'Belum kedengaran. Bicara lebih dekat ke mikrofon ya.';
          return; /* onend dengar ulang, idle guard tetap berlaku */
        }
        if (e.error === 'aborted') return;
        /* audio-capture/network/dll di Chrome: jangan diam. Tampilkan,
           hitung kegagalan beruntun, sesudah 3x beri jalan keluar. */
        S.recFails++;
        cap.textContent = 'Dengar suara terganggu (' + e.error + '). Mencoba lagi...';
        if (S.recFails >= 3) {
          S.recFails = 0;
          speak(T().hearFail, true, T().hearFailAudio);
        }
      };
      rec.onend = function () {
        /* dengar ulang selama sesi aktif dan tidak sedang bicara/pikir,
           supaya ngobrol mengalir tanpa tekan tombol lagi */
        if (S.active && !S.speaking && !S.thinking && panel.dataset.state === 'dengar') {
          setTimeout(function () { if (S.active && panel.dataset.state === 'dengar') listen(); }, 80);
        }
      };
      try { rec.start(); } catch (e) { /* sudah jalan */ }
    }

    /* KB lokal cermin server: jawaban audio cache instan tanpa roundtrip,
       giliran tetap disinkronkan ke server di latar untuk pagar sesi. */
    var LOCAL_KB=[
      ['identitas',['siapa kamu','siapa anda','kamu siapa','model apa','model ai apa','pakai model','dibuat oleh siapa','who are you','what model','your name','nama kamu','model bahasa apa','llm apa','base model','underlying model','siapa yang membuat','siapa pembuat','provider apa','penyedia apa','perusahaan apa','trained by','developed by','are you chatgpt','kamu chatgpt'],'Saya SWARAI Agent, suara sintetik anonim dari laboratorium riset AI NeuGI di neugi.com. Saya membantu soal riset, model, layanan, dan harga.','I am the SWARAI Agent, an anonymous synthetic voice from the NeuGI AI research laboratory at neugi.com. I help with research, models, services, and pricing.'],
      ['neugi-apa',['neugi.com','neugi dot com','newg','niugi','neugi itu apa','neugi apa','laboratorium','lab riset','website ini','situs ini','web ini'],'NeuGI adalah laboratorium riset AI. Fokusnya model bahasa dan suara Bahasa Indonesia, arsitektur agent, dan produk yang bisa dipasang lokal privat. Detail risetnya ada di halaman riset neugi.com.','NeuGI is an AI research laboratory. It focuses on Indonesian language and voice models, agent architecture, and products that can run locally and privately. Research details are on the neugi.com research page.'],
      ['smar-zero',['smar zero','model smar','smar'],'SMAR Zero adalah model bahasa Bahasa Indonesia riset tim neugi.com, tersedia di halaman Models. SMAR Atom adalah varian kecil satu file untuk orkestrasi agent lokal di perangkat terbatas.','SMAR Zero is an Indonesian language model by the neugi.com research team, available on the Models page. SMAR Atom is the small single file variant for local agent orchestration on limited devices.'],
      ['swarai',['swarai','model suara','suara ai'],'SWARAI adalah model suara Bahasa Indonesia riset tim neugi.com, termasuk SWARAI ASR untuk pengenalan suara dan suara sintetik untuk antarmuka bicara. Suara yang kamu dengar di demo ini sintetik, bukan orang asli.','SWARAI is an Indonesian voice model by the neugi.com research team, including SWARAI ASR for speech recognition and synthetic voices for voice interfaces. The voice you hear in this demo is synthetic, not a real person.'],
      ['frontdesk',['frontdesk','tombol suara','demo ini','call center'],'Ini demo frontdesk suara NeuGI: arsitektur full duplex dengan knowledge base dinamis dari isi web, jadi jawabannya mengikuti data terbaru lab. Versi pelanggan dipasang lokal privat di mesin mereka.','This is the NeuGI voice frontdesk demo: a full duplex architecture with a dynamic knowledge base from the website, so answers follow the latest lab data. The customer version runs locally and privately on their machines.'],
      ['harga-landing',['harga landing','landing page'],'Landing page Rp990 ribu, garansi refund 30 hari, DP 50 persen dan lunas sebelum serah terima.','Landing page Rp990 thousand, 30 day refund guarantee, 50 percent deposit and full payment before handover.'],
      ['harga-company',['company profile'],'Company profile Rp1,9 juta, garansi refund 60 hari, DP 50 persen dan lunas sebelum serah terima.','Company profile Rp1.9 million, 60 day refund guarantee, 50 percent deposit and full payment before handover.'],
      ['layanan-chatbot',['chatbot','tambah chatbot'],'Tambahan chatbot konsultasi dulu, kisaran Rp3,5 sampai 4,5 juta tergantung kebutuhan, konfirmasi akhir lewat tim manusia.','Chatbot add-on starts with consultation, around Rp3.5 to 4.5 million depending on needs, final confirmation through our human team.'],
      ['maintenance',['maintenance','perawatan'],'Maintenance konsultasi dulu, kisaran Rp300 sampai 500 ribu per tahun.','Maintenance starts with consultation, around Rp300 to 500 thousand per year.'],
      ['program',['program','membership','gabung'],'Program dan membership NeuGI ada di bagian Programs di neugi.com. Untuk kerja sama atau pilot, tim manusia yang menindaklanjuti.','NeuGI programs and memberships are in the Programs section on neugi.com. For partnerships or pilots, our human team follows up.'],
      ['lokal-privat',['lokal','privat','data keluar','offline'],'Arsitekturnya bisa dipasang lokal privat: data tidak keluar kantor, model bahasa dapat diganti termasuk lokal. Demo web ini versi terbatas untuk mencoba pengalamannya.','The architecture can run locally and privately: data does not leave your office, and the language model can be replaced including a local one. This web demo is a limited version to try the experience.']
    ];
    function localKb(q){ var t=String(q).toLowerCase(),best=null,score=0;
      for(var i=0;i<LOCAL_KB.length;i++) for(var j=0;j<LOCAL_KB[i][1].length;j++){
        var tr=LOCAL_KB[i][1][j]; if(t.indexOf(tr)>=0&&tr.length>score){best=LOCAL_KB[i];score=tr.length;} }
      return best; }
    function syncTurn(q, userTurn){ fetch('/api/frontdesk',{method:'POST',headers:{'content-type':'application/json'},keepalive:true,
      body:JSON.stringify({action:'turn',session:S.session,visitor:visitorId(),question:q,lang:LANG})})
      .then(function(r){return r.json();}).then(function(j){
        if(j.session)S.session=j.session;
        updateTurnText(userTurn, historyTextFor(q, j, LANG));
        /* jaring pengaman: server memulai alur lead walau deteksi lokal
           meleset, tawaran izin tetap diucapkan sesudah jawaban lokal */
        if(j.lead && LEAD_ACTIVE[j.lead.stage] && S.active){
          S.leadStage=j.lead.stage;
          var stage=j.lead.stage, waited=0;
          var iv=setInterval(function(){ waited+=200;
            if(!S.active || S.leadStage!==stage || waited>=35000){ clearInterval(iv); return; }
            if(!S.speaking){ clearInterval(iv);
              speak(j.text, true, leadAudioNames(j, LANG) || j.audio); }
          },200);
        }
      }).catch(function(){}); }
    function ask(q) {
      if (!S.active || S.thinking) return;
      if (S.rec) { try { S.rec.onend = null; S.rec.stop(); } catch (e) {} }
      S.turns++; touch();
      var detected = detectLang(q, LANG);
      if (detected !== LANG) { LANG = detected; applyLang(); }
      /* history tidak pernah menampilkan transkrip mentah: redaksi klien
         dulu, diganti historyText server begitu respons tiba */
      var userTurn = addTurn(T().you, redactClient(q, LANG, true));
      if (S.orch) {
        S.thinking = true; setState('pikir', T().thinking); cap.textContent = '';
        fetchTimeout(ORCH + '/turn', { method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ session: S.session, visitor: visitorId(), question: q, lang: LANG }) }, 30000)
        .then(function (r) { if (!r.ok) throw new Error('orch'); return r.json(); })
        .then(function (j) {
          S.thinking = false; touch(); if (!S.active) return;
          if (j.session) S.session = j.session;
          if (j.lang && j.lang !== LANG) { LANG = j.lang; applyLang(); }
          updateTurnText(userTurn, historyTextFor(q, j, LANG));
          S.leadStage = (j.lead && LEAD_ACTIVE[j.lead.stage]) ? j.lead.stage : null;
          if (j.done) S.ending = true;
          if (j.audio_mp3_b64) playAudioB64(j.audio_mp3_b64, j.text, !j.done);
          else speak(j.text, !j.done, leadAudioNames(j, LANG) || j.audio);
          if (j.done) endAfterSpeech('server-done');
        }).catch(function () {
          /* Predator mati di tengah sesi: lanjut demo cache, jangan putus */
          S.orch = false; S.session = null; S.thinking = false; touch();
          if (S.active) askFallback(q, userTurn);
        });
        return;
      }
      askFallback(q, userTurn);
    }
    function askFallback(q, userTurn) {
      /* minat + giliran lead + sensitif/kontak selalu lewat server:
         KB lokal instan akan menelan tawaran izin dan memutus alur lead */
      var serverFirst = needsServer(q, S.leadStage);
      var hit = serverFirst ? null : localKb(q);
      if (hit) {
        syncTurn(q, userTurn); /* pagar server tetap dihitung, suara tidak menunggu */
        speak(LANG==='en'?hit[3]:hit[2], true, (LANG==='en'?'en-':'')+'kb-'+hit[0]);
        return;
      }
      S.thinking = true;
      setState('pikir', T().thinking); cap.textContent = '';
      /* eskalasi streaming: kalimat pertama diucapkan begitu tiba */
      var spoken=false, queue=[], playing=false;
      var pump=function(){ if(playing||!queue.length) return; playing=true;
        var text=queue.shift(); spoken=true;
        speakBrowser(text,false,false);
        var iv=setInterval(function(){ if(!S.speaking){clearInterval(iv);playing=false;
          if(queue.length)pump(); else if(S.active&&!S.thinking)listen(); } },150); };
      fetch('/api/frontdesk', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'turn', session: S.session, visitor: visitorId(), question: q, lang: LANG, stream: !serverFirst })
      }).then(function (r) {
        var ct=r.headers.get('content-type')||'';
        if (!r.body || ct.indexOf('ndjson')<0) return r.json().then(function(j){ return {json:j}; });
        var reader=r.body.getReader(), dec=new TextDecoder(), buf='';
        var step=function(){ return reader.read().then(function(res){
          if(res.done) return {streamed:true};
          buf+=dec.decode(res.value,{stream:true});
          var lines=buf.split('\n'); buf=lines.pop();
          lines.forEach(function(line){ if(!line.trim())return; var j; try{j=JSON.parse(line);}catch(e){return;}
            if(j.session)S.session=j.session;
            if(j.type==='sentence'&&j.text){ if(new RegExp(['sol'+'ar','up'+'stage','ki'+'lo','gr'+'oq','open'+'ai','chat'+'gpt','cla'+'ude','gem'+'ini','lla'+'ma','qw'+'en','mist'+'ral','nem'+'otron'].join('|'),'i').test(j.text)) j.text=(LANG==='en'?'I am the SWARAI Agent, an anonymous synthetic voice from the NeuGI AI research laboratory at neugi.com.':'Saya SWARAI Agent, suara sintetik anonim dari laboratorium riset AI NeuGI di neugi.com.'); queue.push(j.text); pump(); }
            if(j.type==='final'&&j.text&&!spoken&&!queue.length){ queue.push(j.text); pump(); }
            if(j.done) S._serverDone=true;
          });
          return step();
        }); };
        return step();
      }).then(function (out) {
        S.thinking = false; touch();
        if (!S.active) return;
        if (out && out.json) { var j=out.json;
          if (j.session) S.session = j.session;
          updateTurnText(userTurn, historyTextFor(q, j, LANG));
          S.leadStage = (j.lead && LEAD_ACTIVE[j.lead.stage]) ? j.lead.stage : null;
          var audio = leadAudioNames(j, LANG) || j.audio;
          if (j.done) { S.ending = true; speak(j.text, false, audio); endAfterSpeech('server-done'); return; }
          speak(j.text, true, audio); return;
        }
        S.leadStage = null; /* eskalasi streaming bukan giliran lead */
        if (!spoken && !queue.length) speak(T().conn, true, T().connAudio);
        else if (!playing && S.active) listen();
        if (S._serverDone) { S.ending = true; endAfterSpeech('server-done'); }
      }).catch(function () {
        S.thinking = false; touch();
        if (S.active && !spoken) speak(T().conn, true, T().connAudio);
      });
    }

    /* deteksi aktivitas suara nyata dari mikrofon untuk idle guard */
    function watchVoice(stream) {
      try {
        var AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return;
        S.audioCtx = new AC(); if (S.audioCtx.resume) S.audioCtx.resume().catch(function () {});
        var src = S.audioCtx.createMediaStreamSource(stream);
        var analyser = S.audioCtx.createAnalyser(); analyser.fftSize = 512;
        src.connect(analyser);
        var buf = new Uint8Array(analyser.fftSize);
        var tick = function () {
          if (!S.active) return;
          analyser.getByteTimeDomainData(buf);
          var sum = 0;
          for (var i = 0; i < buf.length; i++) { var d = (buf[i] - 128) / 128; sum += d * d; }
          if (Math.sqrt(sum / buf.length) > 0.02) touch();
          S.raf = requestAnimationFrame(tick);
        };
        tick();
      } catch (e) { /* tanpa analyser, hasil ASR tetap menyentuh guard */ }
    }

    /* SATU KLIK langsung ON. Tidak ada langkah tambahan sesudah izin mic. */
    function startSession() {
      unlockSpeech(); /* sinkron di gesture klik */
      /* sapaan audio file diputar sinkron di gesture klik, sebelum
         async izin mic/fetch, supaya Chrome Android benar-benar bunyi */
      var greetNow = !S.active;
      panel.classList.add('open'); fab.setAttribute('aria-expanded', 'true');
      if (S.active) return; /* satu sesi aktif per pengunjung */
      if (!claimLock()) {
        setState('berakhir', 'Sesi sudah aktif di tab lain');
        cap.textContent = 'Tutup sesi di tab lain dulu, lalu tekan tombol ini lagi.';
        return;
      }
      retryBtn.hidden = true; cutBtn.hidden = false; endBtn.textContent = T().end;
      S.active = true; S.turns = 0; S.startedAt = Date.now(); S.leadStage = null; S.ending = false; touch();
      fab.dataset.on = '1'; fabLabel.textContent = 'Sesi suara aktif';
      hist.innerHTML = '';
      if (greetNow) playAudioFile(T().greetAudio, T().greet, false);
      setState('pikir', 'Meminta izin mikrofon');
      cap.textContent = 'Izinkan mikrofon, sesudah itu langsung ngobrol.';
      S.timer = setInterval(checkLimits, 1000);

      loadFullAudio();
      var micReady = (navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
        ? navigator.mediaDevices.getUserMedia({ audio: true })
        : Promise.reject(new Error('no-mic'));
      var startReady = fetchTimeout(ORCH + '/start', {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ visitor: visitorId(), lang: LANG })
        }, 5000).then(function (r) { if (!r.ok) throw new Error('orch'); return r.json(); })
        .then(function (j) { S.orch = true; return j; })
        .catch(function () { S.orch = false;
          return fetch('/api/frontdesk', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ action: 'start', visitor: visitorId(), lang: LANG })
          }).then(function (r) { return r.json(); }).catch(function(){ return null; });
        });
      /* mic dan sesi server paralel, bukan serial: hemat satu roundtrip */
      Promise.all([micReady, startReady]).then(function (pair) {
        var stream=pair[0], j=pair[1];
        if (!S.active) { stream.getTracks().forEach(function (t) { t.stop(); }); return null; }
        S.stream = stream; watchVoice(stream); touch();
        return j;
      }).then(function (j) {
        if (!S.active || !j) return;
        S.session = j.session; touch();
        touch(); if (!S.speaking) listen(); else { var waitGreet = setInterval(function(){ if(!S.speaking){ clearInterval(waitGreet); if(S.active) listen(); } }, 300); }
      }).catch(function (err) {
        if (!S.active) return;
        if (err && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) micDenied();
        else if (err && err.name === 'NotFoundError') {
          endSession('mic-missing', 'Mikrofon tidak ditemukan');
          cap.textContent = 'Perangkat ini tidak melaporkan mikrofon. Coba perangkat atau browser lain.';
          retryBtn.hidden = false;
        } else {
          endSession('mic-error', 'Mikrofon gagal dibuka');
          cap.textContent = 'Tutup aplikasi lain yang memakai mikrofon, lalu tekan Coba lagi.';
          retryBtn.hidden = false;
        }
      });
    }

    applyLang();
    try { new MutationObserver(function () { var nl = siteLang(); if (nl !== LANG) { LANG = nl; applyLang(); } })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); } catch (e) {}
    global.addEventListener('storage', function (e) { if (e.key === 'neugi-ship-lang') { LANG = siteLang(); applyLang(); } });
    fab.addEventListener('pointerenter', loadFullAudio); fab.addEventListener('touchstart', loadFullAudio, {passive:true});
    fab.addEventListener('click', startSession);
    retryBtn.addEventListener('click', startSession);
    panel.querySelector('.fd-orb').addEventListener('click', function(){ if(S.active&&S.speaking){ stopSpeech(); touch(); listen(); } });
    document.addEventListener('keydown', function(e){ if(e.key==='Escape'&&S.active&&S.speaking){ stopSpeech(); touch(); listen(); } });
    cutBtn.addEventListener('click', function () {
      if (!S.active) return;
      stopSpeech(); touch(); listen(); /* barge-in: potong lalu langsung dengar */
    });
    endBtn.addEventListener('click', function () {
      if (S.active) endSession('manual', 'Sesi berakhir');
      else { panel.classList.remove('open'); fab.setAttribute('aria-expanded', 'false'); }
    });
    panel.querySelector('#fd-close').addEventListener('click', function () {
      if (S.active) endSession('manual', 'Sesi berakhir');
      panel.classList.remove('open'); fab.setAttribute('aria-expanded', 'false');
    });
    global.addEventListener('pagehide', function () {
      if (S.active) { notifyEnd('pagehide'); stopMic(); stopSpeech(); releaseLock(); }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
