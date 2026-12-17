/* Frontdesk suara NeuGI, widget standalone. Mekanisme real:
   mikrofon -> PCM16 16k streaming WebSocket ke orkestrasi Predator ->
   VAD + ASR server (partial/final) -> dynamic KB/router 50-50 ->
   eskalasi streaming kalimat pertama -> TTS SWARAI Nano persisten per
   kalimat -> audio balik antre diputar. Barge-in deteksi suara otomatis
   (echo cancellation + VAD klien): bicara saat agent bicara langsung
   memotong. TANPA ASR browser, TANPA TTS browser.
   Lane murni laboratorium riset NeuGI: riset, SMAR, SWARAI, MotherShip,
   program. Jasa NeuGI coming soon, belum ada harga/paket. Lead catcher
   minat riset/kolaborasi/jasa hanya dengan izin eksplisit.
   Fallback jujur bila orkestrasi mati: audio prerekam SWARAI koneksi
   terganggu + coba sambung ulang, tidak pura-pura dengar/bicara.
   Satu klik langsung ON, izin mikrofon satu-satunya gerbang. Tanpa
   composer teks. Idle 40 detik, sesi 3 menit/12 giliran, popup mobile
   ringkas. Pasang: <script src="/assets/frontdesk.js" defer></script> */
(function (global) {
  'use strict';

  var LIMITS = { idleMs: 40000, sessionMs: 180000, maxTurns: 12 };
  var ORCH_WS = 'wss://agent.neugi.com/ws';
  var ORCH_HTTP = 'https://agent.neugi.com';
  var WS_MAX_ATTEMPTS = 2; /* sebelum greeting: 2x WS lalu fallback HTTPS, tidak loop */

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
    var idWords = [' saya ',' kamu ',' apa ',' tolong ',' mau ',' bisa ',' tidak ',' yang ',' dan ',' untuk ',' dengan ',' ini ',' itu ',' halo ',' terima ',' kasih ',' riset ',' siapa ',' bagaimana ',' kapan ',' apakah ',' ingin ',' butuh ',' jelaskan ',' program '];
    var enWords = [' i ',' you ',' what ',' how ',' please ',' want ',' can ',' the ',' and ',' for ',' with ',' this ',' that ',' hello ',' thank ',' research ',' who ',' when ',' is ',' are ',' tell ',' explain ',' about ',' your ',' program '];
    var id = 0, en = 0, i;
    for (i = 0; i < idWords.length; i++) if (t.indexOf(idWords[i]) >= 0) id++;
    for (i = 0; i < enWords.length; i++) if (t.indexOf(enWords[i]) >= 0) en++;
    if (id === en) return fallback || 'id';
    return id > en ? 'id' : 'en';
  }
  /* minat riset/kolaborasi/jasa coming soon, bukan jualan lane lain */
  var INTEREST_RE = /(tertarik|interested|kolaborasi|collaborat|kerja sama|partnership|pilot|jasa|layanan|services|hubungi saya|dihubungi|contact me|konsultasi riset|research consultation|gabung|join)/i;
  function detectInterest(q) { return INTEREST_RE.test(String(q || '')) ? 'minat' : null; }
  var SENSITIVE_RE = /(password|kata sandi|\botp\b|kode verifikasi|\bpin\b|rekening|kartu kredit|credit card|\bktp\b|\bnik\b|nomor kartu|bank account)/i;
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
  /* VAD klien untuk barge-in: RMS frame + ambang adaptif dari noise floor.
     Bicara nyata harus bertahan sustainMs supaya gema agent tidak memotong. */
  function frameRms(samples) {
    var sum = 0;
    for (var i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
    return samples.length ? Math.sqrt(sum / samples.length) : 0;
  }
  function createBargeIn(opts) {
    var sustainMs = (opts && opts.sustainMs) || 300;
    var duckMs = (opts && opts.duckMs) || 120;
    var noise = 0.004, loudMs = 0;
    return {
      feedStage: function (rms, durMs, agentSpeaking) {
        if (!agentSpeaking) {
          noise = Math.min(0.05, noise * 0.95 + rms * 0.05);
          loudMs = 0;
          return 0;
        }
        var threshold = Math.max(0.055, noise * 6);
        if (rms > threshold) { loudMs += durMs; } else { loudMs = 0; }
        if (loudMs >= sustainMs) { loudMs = 0; return 2; }
        if (loudMs >= duckMs) return 1;
        return 0;
      },
      feed: function (rms, durMs, agentSpeaking) {
        return this.feedStage(rms, durMs, agentSpeaking) === 2;
      },
      noiseFloor: function () { return noise; }
    };
  }
  /* downsample Float32 rate apa pun -> PCM16 16k mono */
  function downsampleToPcm16(samples, inputRate) {
    var ratio = inputRate / 16000;
    var outLen = Math.floor(samples.length / ratio);
    var out = new Int16Array(outLen);
    for (var i = 0; i < outLen; i++) {
      var start = Math.floor(i * ratio), end = Math.min(samples.length, Math.floor((i + 1) * ratio));
      var sum = 0, n = 0;
      for (var j = start; j < end; j++) { sum += samples[j]; n++; }
      var v = n ? sum / n : 0;
      out[i] = Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
    }
    return out;
  }
  /* WAV PCM16 16k mono untuk fallback HTTPS /voice */
  function pcm16ToWav(chunks) {
    var total = 0, i;
    for (i = 0; i < chunks.length; i++) total += chunks[i].length;
    var buf = new ArrayBuffer(44 + total * 2), v = new DataView(buf);
    function str(off, t) { for (var k = 0; k < t.length; k++) v.setUint8(off + k, t.charCodeAt(k)); }
    str(0, 'RIFF'); v.setUint32(4, 36 + total * 2, true); str(8, 'WAVEfmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 16000, true); v.setUint32(28, 32000, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data');
    v.setUint32(40, total * 2, true);
    var off = 44;
    for (i = 0; i < chunks.length; i++)
      for (var j = 0; j < chunks[i].length; j++) { v.setInt16(off, chunks[i][j], true); off += 2; }
    return buf;
  }
  var pure = { LIMITS: LIMITS, ORCH_WS: ORCH_WS, ORCH_HTTP: ORCH_HTTP,
               WS_MAX_ATTEMPTS: WS_MAX_ATTEMPTS, pcm16ToWav: pcm16ToWav, detectLang: detectLang,
               shouldExpireIdle: shouldExpireIdle, sessionCapReached: sessionCapReached,
               createIdleGuard: createIdleGuard, detectInterest: detectInterest,
               redactClient: redactClient, frameRms: frameRms,
               createBargeIn: createBargeIn, downsampleToPcm16: downsampleToPcm16 };
  if (typeof module !== 'undefined' && module.exports) { module.exports = pure; }
  if (typeof document === 'undefined') return;

  var CSS = [
    ':root{--fd-bg:#101210;--fd-panel:#141614;--fd-panel2:#1b1e1b;--fd-line:#2a2f2a;',
    '--fd-text:#eef2ee;--fd-muted:#9aa79b;--fd-accent:#8df504;--fd-on-accent:#101503;',
    '--fd-font:"Avenir Next","Segoe UI",system-ui,sans-serif}',
    '#fd-fab{position:fixed;right:26px;bottom:26px;z-index:9999;display:flex;align-items:center;gap:12px;',
    'background:var(--fd-accent);color:var(--fd-on-accent);border:0;border-radius:999px;padding:18px 24px;',
    'font:600 18px var(--fd-font);cursor:pointer;box-shadow:0 14px 34px rgb(0 0 0/.45);',
    'transition:transform .18s ease,opacity .18s ease}',
    '#fd-fab:hover{transform:translateY(-2px)}',
    '#fd-fab:focus-visible,#fd-panel button:focus-visible{outline:2px solid var(--fd-accent);outline-offset:3px}',
    '#fd-fab svg{width:24px;height:24px;flex:none}',
    '#fd-fab[data-on="1"]{background:var(--fd-panel2);color:var(--fd-accent);border:1px solid var(--fd-accent)}',
    '#fd-panel{position:fixed;right:26px;bottom:110px;z-index:9999;width:min(408px,86vw);',
    'background:var(--fd-panel);color:var(--fd-text);border:1px solid var(--fd-line);border-radius:22px;',
    'padding:24px;font-family:var(--fd-font);box-shadow:0 24px 60px rgb(0 0 0/.55);',
    'opacity:0;transform:translateY(10px) scale(.98);pointer-events:none;',
    'transition:transform .2s ease,opacity .2s ease}',
    '#fd-panel.open{opacity:1;transform:none;pointer-events:auto}',
    '#fd-panel .fd-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px}',
    '#fd-panel h2{margin:0;font-size:22px}',
    '#fd-panel .fd-sub{color:var(--fd-muted);font-size:16px;margin:5px 0 0}',
    '#fd-close{background:none;border:1px solid var(--fd-line);color:var(--fd-text);border-radius:999px;',
    'width:41px;height:41px;cursor:pointer;font-size:19px;flex:none}',
    '.fd-orb{width:86px;height:86px;margin:19px auto 12px;border-radius:50%;border:2px solid var(--fd-accent);',
    'display:grid;place-items:center;color:var(--fd-accent)}',
    '.fd-orb svg{width:46px;height:46px}',
    '#fd-panel[data-state="dengar"] .fd-orb{animation:fd-pulse 1.2s ease-in-out infinite}',
    '#fd-panel[data-state="bicara"] .fd-orb{background:var(--fd-accent);color:var(--fd-on-accent)}',
    '@keyframes fd-pulse{50%{transform:scale(1.07)}}',
    '#fd-status{text-align:center;font-weight:600;margin:0;transition:opacity .18s ease,transform .18s ease}',
    '.fd-turn{animation:fd-in .22s ease both}@keyframes fd-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}',
    '#fd-panel[data-state="pikir"] .fd-orb{animation:fd-pulse 1s ease-in-out infinite}',
    '#fd-history{max-height:204px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;margin:17px 0 5px;padding-right:2px}',
    '#fd-history:empty{display:none}',
    '.fd-turn{font-size:16px;line-height:1.45;padding:11px 14px;border-radius:14px;max-width:88%}',
    '.fd-turn.me{align-self:flex-end;background:var(--fd-panel2);border:1px solid var(--fd-line)}',
    '.fd-turn.agent{align-self:flex-start;border:1px solid var(--fd-line)}',
    '.fd-turn b{display:block;font-size:13px;color:var(--fd-muted);font-weight:600;margin-bottom:2px}',
    '#fd-caption{text-align:center;color:var(--fd-muted);font-size:17px;line-height:1.5;min-height:50px;margin:10px 0 19px}',
    '.fd-row{display:flex;gap:12px}',
    '.fd-row button{flex:1;border-radius:999px;padding:16px 12px;font:600 17px var(--fd-font);cursor:pointer;',
    'transition:transform .15s ease,opacity .15s ease}',
    '#fd-cut{background:none;color:var(--fd-text);border:1px solid var(--fd-line)}',
    '#fd-end{background:var(--fd-accent);color:var(--fd-on-accent);border:0}',
    '.fd-row button:disabled{opacity:.4;cursor:default}',
    '.fd-disclaimer{color:var(--fd-muted);font-size:14px;line-height:1.5;margin:17px 0 0;text-align:center}',
    /* mobile: popup ringkas, tidak menutupi layar, teks kecil */
    '@media (max-width:640px){#fd-fab{right:12px;bottom:12px;padding:12px 16px;font-size:16px;gap:8px}#fd-fab svg{width:20px;height:20px}',
    '#fd-panel{right:10px;bottom:72px;width:min(286px,82vw);padding:10px 11px;border-radius:14px}',
    '#fd-panel h2{font-size:16px}#fd-panel .fd-sub{font-size:12px;margin-top:2px}',
    '.fd-orb{width:32px;height:32px;margin:5px auto 4px}.fd-orb svg{width:18px;height:18px}',
    '#fd-status{font-size:13px}#fd-history{max-height:72px;overflow-y:auto;margin:5px 0 2px}',
    '.fd-turn{font-size:13px;padding:6px 10px}.fd-turn b{font-size:11px}',
    '#fd-caption{font-size:13px;min-height:0;margin:4px 0 6px;line-height:1.35}',
    '.fd-row button{padding:10px 7px;font-size:14px}#fd-close{width:31px;height:31px;font-size:16px}',
    '.fd-disclaimer{font-size:10px;line-height:1.3;margin:6px 0 0}}',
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
    if (document.getElementById('fd-fab')) return;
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
      '<p class="fd-disclaimer"></p>';
    document.body.appendChild(fab);
    document.body.appendChild(panel);

    var statusEl = panel.querySelector('#fd-status');
    var cap = panel.querySelector('#fd-caption');
    var hist = panel.querySelector('#fd-history');
    var cutBtn = panel.querySelector('#fd-cut');
    var endBtn = panel.querySelector('#fd-end');
    var retryBtn = panel.querySelector('#fd-retry');
    var fabLabel = fab.querySelector('span');

    var STR = {
      id: { sub: 'Suara sintetik anonim · sesi demo 3 menit', ready: 'Siap ngobrol',
        speaking: 'SWARAI Agent bicara, potong saja kalau mau bicara',
        listening: 'Mendengarkan, silakan bicara', thinking: 'SWARAI Agent berpikir',
        connecting: 'Menyambung ke orkestrasi NeuGI',
        ask: 'Tanya soal riset, SMAR, SWARAI, MotherShip, atau program.',
        you: 'Kamu', end: 'Akhiri sesi', close: 'Tutup', cut: 'Potong', retry: 'Coba lagi',
        conn: 'Orkestrasi suara tidak terjangkau. Mencoba menyambung ulang, sesi tidak pura-pura jalan.',
        connAudio: 'koneksi', ended: 'Sesi berakhir',
        again: 'Tekan tombol Talk With Agent untuk mulai sesi baru.',
        micWait: 'Meminta izin mikrofon', micHint: 'Izinkan mikrofon, sesudah itu langsung ngobrol.',
        disclaimer: 'Suara sintetik anonim, bukan orang asli. Suara diproses server orkestrasi NeuGI, percakapan demo dapat dicatat. Jangan sebut data sensitif. Nama dan kontak hanya dicatat sesudah izin kamu, untuk minat riset, kolaborasi, atau jasa yang akan datang. Idle 40 detik sesi berakhir.' },
      en: { sub: 'Anonymous synthetic voice · 3 minute demo session', ready: 'Ready to talk',
        speaking: 'SWARAI Agent is speaking, just talk to interrupt',
        listening: 'Listening, please speak', thinking: 'SWARAI Agent is thinking',
        connecting: 'Connecting to the NeuGI orchestration',
        ask: 'Ask about research, SMAR, SWARAI, MotherShip, or programs.',
        you: 'You', end: 'End session', close: 'Close', cut: 'Interrupt', retry: 'Try again',
        conn: 'Voice orchestration unreachable. Retrying, the session will not pretend to work.',
        connAudio: 'en-koneksi', ended: 'Session ended',
        again: 'Press the Talk With Agent button to start a new session.',
        micWait: 'Requesting microphone permission', micHint: 'Allow the microphone, then just talk.',
        disclaimer: 'Anonymous synthetic voice, not a real person. Voice is processed by the NeuGI orchestration server, demo conversations may be recorded. Never share sensitive data. Your name and contact are recorded only with your permission, for research, collaboration, or upcoming services interest. Session ends after 40 seconds idle.' }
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
      endBtn.textContent = S.active ? t.end : t.close;
    }

    var S = { active: false, session: null, turns: 0, startedAt: 0,
              stream: null, audioCtx: null, source: null, processor: null,
              ws: null, wsReady: false, wsRetries: 0, greeted: false,
              guard: createIdleGuard({}), timer: 0, speaking: false,
              thinking: false, audio: null, queue: [], playing: false,
              leadStage: null, ending: false, userTurnEl: null,
              barge: createBargeIn({}), sendBuf: [], playSource: null,
              blockedItem: null, playStartedAt: 0, lastFrameAt: 0, greetingDone: false,
              greetTimer: 0, preroll: [], wsAttempts: 0, httpMode: false,
              httpBusy: false, uttBuf: [], uttSpeechMs: 0, uttSilenceMs: 0 };

    function addTurn(who, text) {
      var d = document.createElement('div');
      d.className = 'fd-turn ' + ((who === 'Kamu' || who === 'You') ? 'me' : 'agent');
      var b = document.createElement('b'); b.textContent = who;
      d.appendChild(b); d.appendChild(document.createTextNode(text));
      hist.appendChild(d); hist.scrollTop = hist.scrollHeight;
      return d;
    }
    function setState(state, label) {
      panel.dataset.state = state; statusEl.textContent = label;
      cutBtn.disabled = !(S.active && S.speaking);
    }
    function touch() { S.guard.touch(Date.now()); }
    var tabId = 't-' + Math.random().toString(36).slice(2);
    function claimLock() {
      try {
        var raw = localStorage.getItem('fd-lock');
        if (raw) { var lock = JSON.parse(raw);
          if (lock.tab !== tabId && Date.now() - lock.at < 5000) return false; }
        localStorage.setItem('fd-lock', JSON.stringify({ tab: tabId, at: Date.now() }));
      } catch (e) {}
      return true;
    }
    function releaseLock() {
      try { var raw = localStorage.getItem('fd-lock');
        if (raw && JSON.parse(raw).tab === tabId) localStorage.removeItem('fd-lock');
      } catch (e) {}
    }

    /* ---- pemutaran antrean audio kalimat SWARAI dari server ----
       AudioContext dibuat + di-resume SINKRON di klik (unlockAudio),
       playback lewat WebAudio decodeAudioData. Audio element yang
       dibuat sesudah izin mikrofon ditolak autoplay Chrome mobile
       dan greeting hilang diam-diam: itu bug Turn 16. */
    function unlockAudio() {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      if (!S.audioCtx) S.audioCtx = new AC();
      if (S.audioCtx.resume) S.audioCtx.resume().catch(function () {});
      try { /* buffer senyap dalam gestur klik membuka kunci audio */
        var buf = S.audioCtx.createBuffer(1, 1, 22050);
        var src = S.audioCtx.createBufferSource();
        src.buffer = buf; src.connect(S.audioCtx.destination); src.start(0);
      } catch (e) {}
      return S.audioCtx;
    }
    function b64ToBuffer(b64) {
      var bin = atob(b64), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return bytes.buffer;
    }
    function pumpQueue() {
      if (S.playing || S.blockedItem || !S.queue.length) {
        if (!S.queue.length && !S.playing && !S.blockedItem && S.active && !S.thinking && S.greetingDone) {
          S.speaking = false; setState('dengar', T().listening); cap.textContent = T().ask;
        }
        return;
      }
      var item = S.queue.shift();
      S.playing = true; S.playStartedAt = Date.now(); touch();
      if (!item.backchannel) { S.speaking = true; setState('bicara', T().speaking); }
      if (item.text) {
        var shown = redactClient(item.text, LANG, false);
        addTurn('SWARAI Agent', shown); cap.textContent = shown;
      }
      var done = false, started = false;
      var finish = function () {
        if (done) return; done = true;
        if (item.greeting) S.greetingDone = true;
        S.playing = false; S.playSource = null; touch(); pumpQueue();
      };
      var blocked = function () {
        /* playback ditolak browser: JANGAN diam, simpan item dan
           minta ketuk orb, ketukan itu gestur yang membuka kunci */
        if (done) return; done = true;
        S.playing = false; S.speaking = false; S.blockedItem = item;
        setState('dengar', LANG === 'en' ? 'Tap the orb to enable sound' : 'Ketuk orb untuk menyalakan suara');
        cap.textContent = LANG === 'en'
          ? 'The browser blocked audio. Tap the orb and the greeting will play.'
          : 'Browser menahan audio. Ketuk orb, sapaan langsung diputar.';
      };
      var ctx = S.audioCtx;
      var playDecoded = function (arrayBuf) {
        ctx.decodeAudioData(arrayBuf, function (audioBuf) {
          if (done) return;
          if (ctx.state !== 'running') { blocked(); return; }
          var src = ctx.createBufferSource();
          src.buffer = audioBuf;
          if (!S.playGain) { S.playGain = ctx.createGain(); S.playGain.connect(ctx.destination); }
          S.playGain.gain.value = item.backchannel ? 0.45 : 1;
          src.connect(S.playGain);
          S.playSource = src; src.onended = finish;
          try { src.start(0); started = true; } catch (e) { blocked(); }
        }, function () { blocked(); });
      };
      if (ctx && item.b64) {
        if (ctx.state !== 'running' && ctx.resume) {
          ctx.resume().then(function () {
            if (ctx.state === 'running') playDecoded(b64ToBuffer(item.b64));
            else blocked();
          }).catch(blocked);
        } else playDecoded(b64ToBuffer(item.b64));
      } else if (item.src) { /* audio prerekam fallback data URI */
        if (!S.audio) { S.audio = new Audio(); S.audio.preload = 'auto'; }
        S.audio.onended = finish; S.audio.onerror = blocked;
        S.audio.src = item.src;
        var pr = S.audio.play(); started = true; if (pr && pr.catch) pr.catch(blocked);
      } else { finish(); return; }
      /* Brave: resume()/decodeAudioData bisa menggantung tanpa error dan
         tanpa bunyi. Bila playback belum mulai 2,5 dtk, nyatakan blocked
         dengan caption ketuk orb, jangan status mendengarkan membisu. */
      setTimeout(function () { if (!done && !started) blocked(); }, 2500);
      setTimeout(function () { if (!S.blockedItem) finish(); }, 45000);
    }
    function replayBlocked() {
      if (!S.blockedItem) return false;
      unlockAudio();
      var item = S.blockedItem; S.blockedItem = null;
      S.queue.unshift(item); pumpQueue();
      return true;
    }
    function enqueueAudio(b64, text, isGreeting) {
      S.queue.push({ b64: b64, text: text, greeting: !!isGreeting });
      pumpQueue();
    }
    /* fallback jujur: audio prerekam SWARAI, bukan suara browser */
    var fullAudioLoaded = false;
    function loadFullAudio() {
      if (fullAudioLoaded) return; fullAudioLoaded = true;
      var sc = document.createElement('script');
      sc.src = '/assets/frontdesk-audio-data.js'; sc.async = true;
      document.head.appendChild(sc);
    }
    function playFallbackAudio() {
      loadFullAudio();
      var name = T().connAudio;
      var tries = 0;
      var iv = setInterval(function () {
        tries++;
        var src = global.__FD_AUDIO && global.__FD_AUDIO[name];
        if (src) { clearInterval(iv); S.queue.push({ src: src, text: null }); pumpQueue(); }
        else if (tries > 25) clearInterval(iv);
      }, 200);
    }
    function duckSpeech(on) {
      if (S.playGain && S.audioCtx) {
        try { S.playGain.gain.setTargetAtTime(on ? 0.22 : 1, S.audioCtx.currentTime, 0.03); } catch (e) {}
      }
      if (S.audio) S.audio.volume = on ? 0.22 : 1;
    }
    function stopSpeech() {
      duckSpeech(false);
      S.queue = []; S.playing = false; S.speaking = false; S.blockedItem = null;
      if (S.playSource) { try { S.playSource.onended = null; S.playSource.stop(); } catch (e) {} S.playSource = null; }
      if (S.audio) { try { S.audio.pause(); } catch (e) {} }
    }
    function bargeIn() {
      if (!S.active) return;
      S.greetingDone = true;
      stopSpeech(); touch();
      if (S.ws && S.wsReady) { try { S.ws.send(JSON.stringify({ type: 'interrupt' })); } catch (e) {} }
      setState('dengar', T().listening); cap.textContent = T().ask;
    }

    function endSession(reason, message) {
      if (!S.active) { setState('berakhir', message || T().ended); return; }
      S.active = false;
      clearInterval(S.timer); S.timer = 0;
      clearTimeout(S.greetTimer); S.greetTimer = 0;
      stopMic(); stopSpeech(); releaseLock();
      if (S.audioCtx) { S.audioCtx.close().catch(function () {}); S.audioCtx = null; }
      if (S.ws) {
        try { S.ws.send(JSON.stringify({ type: 'end', reason: reason })); } catch (e) {}
        try { S.ws.close(); } catch (e) {}
        S.ws = null; S.wsReady = false;
      }
      S.session = null; S.thinking = false; S.leadStage = null; S.ending = false; S.greeted = false;
      S.httpMode = false; S.httpBusy = false; S.uttBuf = []; S.uttSpeechMs = 0; S.uttSilenceMs = 0;
      fab.dataset.on = '0'; fabLabel.textContent = 'Talk With Agent';
      panel.classList.add('open'); fab.setAttribute('aria-expanded', 'true');
      setState('berakhir', message || T().ended);
      endBtn.textContent = T().close;
      cap.textContent = T().again;
    }
    function endAfterSpeech(reason) {
      var waited = 0;
      var iv = setInterval(function () {
        waited += 200;
        if (!S.active) { clearInterval(iv); return; }
        if ((!S.speaking && !S.queue.length) || waited >= 35000) {
          clearInterval(iv); endSession(reason, T().ended);
        }
      }, 200);
    }
    function micDenied() {
      endSession('mic-denied', LANG === 'en' ? 'Microphone permission denied' : 'Izin mikrofon ditolak');
      cap.textContent = LANG === 'en'
        ? 'Tap the lock/site settings icon in the address bar, allow Microphone for neugi.com, then press Try again.'
        : 'Ketuk ikon gembok/setelan situs di bilah alamat, izinkan Mikrofon untuk neugi.com, lalu tekan Coba lagi.';
      retryBtn.hidden = false; cutBtn.hidden = true;
    }
    function checkLimits() {
      if (!S.active) return;
      claimLock();
      if (S.ending && S.speaking) return;
      var capHit = sessionCapReached(S.startedAt, S.turns, Date.now());
      if (capHit) {
        endSession('cap-' + capHit, capHit === 'giliran'
          ? (LANG === 'en' ? 'Session ended, 12 turn limit reached' : 'Sesi berakhir, batas 12 giliran tercapai')
          : (LANG === 'en' ? 'Session ended, 3 minute limit reached' : 'Sesi berakhir, batas 3 menit tercapai'));
        return;
      }
      if (S.stream && S.lastFrameAt && Date.now() - S.lastFrameAt > 3000
          && S.audioCtx && S.audioCtx.state !== 'running' && !S.blockedItem) {
        setState('dengar', LANG === 'en' ? 'Tap the orb to enable sound' : 'Ketuk orb untuk menyalakan suara');
        cap.textContent = LANG === 'en'
          ? 'Audio is paused by the browser. Tap the orb to resume listening.'
          : 'Audio ditahan browser. Ketuk orb untuk lanjut mendengarkan.';
      }
      if (!S.speaking && !S.thinking && S.guard.expired(Date.now())) {
        endSession('idle', LANG === 'en' ? 'Session ended, 40 seconds of silence' : 'Sesi berakhir, 40 detik tidak ada suara');
      }
    }

    /* ---- capture mikrofon -> PCM16 16k -> WebSocket ---- */
    function startCapture(stream) {
      if (!S.audioCtx) unlockAudio(); /* normalnya sudah dibuat di klik */
      if (!S.audioCtx) return;
      if (S.audioCtx.resume) S.audioCtx.resume().catch(function () {});
      S.lastFrameAt = Date.now(); /* watchdog frame: ctx suspended = nol frame */
      S.source = S.audioCtx.createMediaStreamSource(stream);
      S.processor = S.audioCtx.createScriptProcessor(4096, 1, 1);
      var mute = S.audioCtx.createGain(); mute.gain.value = 0;
      S.processor.onaudioprocess = function (e) {
        if (!S.active) return;
        S.lastFrameAt = Date.now();
        var samples = e.inputBuffer.getChannelData(0);
        var rms = frameRms(samples);
        var durMs = samples.length / S.audioCtx.sampleRate * 1000;
        if (rms > 0.012) touch();
        /* barge-in otomatis: suara pengguna saat agent bicara memotong.
           Grace 900ms awal sapaan: gema speaker sendiri tidak memotong. */
        var grace = S.playing && Date.now() - S.playStartedAt < 900;
        var bargeStage = grace ? 0 : S.barge.feedStage(rms, durMs, S.speaking || S.playing);
        if (bargeStage === 1) duckSpeech(true); /* tahap 1: kecilkan dulu */
        else if (!S.speaking && !S.playing) duckSpeech(false);
        if (bargeStage === 2) { /* tahap 2: potong terkonfirmasi */
          bargeIn();
          /* kirim preroll ucapan yang memotong supaya awal kata tidak hilang */
          if (S.ws && S.wsReady) S.preroll.forEach(function (b) {
            try { S.ws.send(b); } catch (err) {} });
          S.preroll = [];
        }
        var pcm = downsampleToPcm16(samples, S.audioCtx.sampleRate);
        if (S.httpMode) { feedHttpUtterance(pcm, rms, durMs); return; }
        if (!S.ws || !S.wsReady) return;
        if (S.speaking || S.playing) {
          /* jangan kirim PCM saat agent bicara: server mendengar gema
             sapaan sendiri dan memicu giliran hantu. Simpan preroll saja. */
          S.preroll.push(pcm.buffer.slice(0));
          if (S.preroll.length > 6) S.preroll.shift();
          return;
        }
        S.sendBuf.push(pcm);
        var total = 0, i;
        for (i = 0; i < S.sendBuf.length; i++) total += S.sendBuf[i].length;
        if (total >= 1600) { /* kirim per 100ms */
          var merged = new Int16Array(total), off = 0;
          for (i = 0; i < S.sendBuf.length; i++) { merged.set(S.sendBuf[i], off); off += S.sendBuf[i].length; }
          S.sendBuf = [];
          try { S.ws.send(merged.buffer); } catch (err) {}
        }
      };
      S.source.connect(S.processor);
      S.processor.connect(mute);
      mute.connect(S.audioCtx.destination);
    }
    function stopMic() {
      if (S.processor) { try { S.processor.onaudioprocess = null; S.processor.disconnect(); } catch (e) {} S.processor = null; }
      if (S.source) { try { S.source.disconnect(); } catch (e) {} S.source = null; }
      if (S.stream) { S.stream.getTracks().forEach(function (t) { t.stop(); }); S.stream = null; }
      /* audioCtx tetap hidup untuk playback; ditutup di endSession */
      S.sendBuf = [];
    }

    /* ---- WebSocket orkestrasi Predator + fallback HTTPS ----
       Turn 19: Brave bisa memblokir WS (Shields) walau izin mic/autoplay
       hijau dan server sehat. Dulu wsRetries di-reset tiap socket terbuka,
       jadi greeting yang tidak datang = loop Menyambung tanpa akhir.
       Sekarang percobaan dibatasi WS_MAX_ATTEMPTS sebelum greeting, status
       menampilkan percobaan, lalu fallback HTTPS /start + /voice yang
       tetap mekanisme real server Predator (ASR/TTS server, bukan browser).
       Gagal total = sesi berakhir jelas + tombol Coba lagi, tidak stuck. */
    function connectingLabel() {
      var n = Math.min(S.wsAttempts + 1, WS_MAX_ATTEMPTS);
      return T().connecting + ' (' + n + '/' + WS_MAX_ATTEMPTS + ')';
    }
    function fetchTimeout(url, opts, ms) {
      if (typeof AbortController === 'undefined') return fetch(url, opts);
      var ctl = new AbortController();
      opts = opts || {}; opts.signal = ctl.signal;
      var t = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, ms || 6000);
      return fetch(url, opts).then(function (r) { clearTimeout(t); return r; },
        function (e) { clearTimeout(t); throw e; });
    }
    function httpFallback() {
      if (!S.active || S.greeted) return;
      setState('pikir', LANG === 'en' ? 'Switching to HTTPS voice mode' : 'Beralih ke mode suara HTTPS');
      cap.textContent = LANG === 'en'
        ? 'The streaming connection was blocked by the browser. Using HTTPS mode instead.'
        : 'Koneksi streaming terhalang browser. Memakai mode HTTPS sebagai gantinya.';
      fetchTimeout(ORCH_HTTP + '/start', { method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ lang: LANG, visitor: visitorId() }) }, 6000)
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (j) {
        if (!S.active) return;
        S.httpMode = true; S.session = j.session; S.greeted = true; S.wsRetries = 0;
        if (j.lang && j.lang !== LANG) { LANG = j.lang; applyLang(); }
        touch();
        enqueueAudio(j.audio_mp3_b64, j.text, true);
      })
      .catch(function () {
        if (!S.active) return;
        playFallbackAudio();
        endSession('orch-unreachable', LANG === 'en' ? 'Voice orchestration unreachable' : 'Orkestrasi suara tidak terjangkau');
        cap.textContent = LANG === 'en'
          ? 'Connection blocked. If you use Brave, lower Shields for neugi.com, then press Try again.'
          : 'Koneksi terhalang. Bila memakai Brave, turunkan Shields untuk neugi.com, lalu tekan Coba lagi.';
        retryBtn.hidden = false; cutBtn.hidden = true;
      });
    }
    function feedHttpUtterance(pcm, rms, durMs) {
      if (!S.greetingDone || S.speaking || S.playing || S.httpBusy || S.thinking) {
        S.uttBuf = []; S.uttSpeechMs = 0; S.uttSilenceMs = 0; return;
      }
      if (rms > 0.012) {
        S.uttBuf.push(pcm); S.uttSpeechMs += durMs; S.uttSilenceMs = 0; touch();
        if (!S.uttBuf.length || S.uttSpeechMs > 20000) sendHttpUtterance();
      } else if (S.uttSpeechMs >= 300) {
        S.uttBuf.push(pcm); S.uttSilenceMs += durMs;
        if (S.uttSilenceMs >= 700) sendHttpUtterance();
      }
    }
    function sendHttpUtterance() {
      var chunks = S.uttBuf;
      S.uttBuf = []; S.uttSpeechMs = 0; S.uttSilenceMs = 0;
      if (!chunks.length || !S.active) return;
      S.httpBusy = true; S.thinking = true;
      setState('pikir', T().thinking);
      fetchTimeout(ORCH_HTTP + '/voice', { method: 'POST',
        headers: { 'content-type': 'audio/wav', 'x-session': S.session || '' },
        body: pcm16ToWav(chunks) }, 30000)
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (j) {
        S.httpBusy = false; S.thinking = false;
        if (!S.active) return;
        touch();
        if (j.heard) { S.turns++; addTurn(T().you, redactClient(j.heard, LANG, true)); }
        if (j.lang && j.lang !== LANG) { LANG = j.lang; applyLang(); }
        S.leadStage = (j.lead && j.lead.stage) ? j.lead.stage : null;
        if (j.audio_mp3_b64) enqueueAudio(j.audio_mp3_b64, j.text);
        else if (j.text) cap.textContent = j.text;
        if (j.done) { S.ending = true; endAfterSpeech('server-done'); }
        else if (!S.speaking && !S.queue.length) { setState('dengar', T().listening); cap.textContent = T().ask; }
      })
      .catch(function () {
        S.httpBusy = false; S.thinking = false;
        if (!S.active) return;
        cap.textContent = T().conn;
        setState('dengar', T().listening);
      });
    }
    function connectWs() {
      if (!S.active || S.httpMode) return;
      setState('pikir', connectingLabel());
      var ws;
      try { ws = new WebSocket(ORCH_WS); }
      catch (e) { wsFailed(); return; }
      ws.binaryType = 'arraybuffer';
      S.ws = ws;
      var opened = false, failed = false;
      var failOnce = function () {
        if (failed) return; failed = true;
        clearTimeout(openTimer); clearTimeout(S.greetTimer);
        try { ws.close(); } catch (e) {}
        if (S.ws === ws) S.wsReady = false;
        if (S.active) wsFailed();
      };
      /* timeout buka 2,5 dtk: onclose tidak selalu menembak di Brave/Shields,
         failOnce memaksa maju ke retry/fallback, tidak stuck Menyambung */
      var openTimer = setTimeout(function () { if (!opened) failOnce(); }, 2500);
      ws.onopen = function () {
        if (S.ws !== ws) return;
        opened = true; clearTimeout(openTimer); touch();
        /* wsRetries TIDAK di-reset di sini, hanya sesudah greeting diterima */
        ws.send(JSON.stringify({ type: 'start', lang: LANG, visitor: visitorId() }));
        clearTimeout(S.greetTimer);
        S.greetTimer = setTimeout(function () {
          if (S.active && !S.greeted) failOnce();
        }, 3000);
      };
      ws.onmessage = function (ev) {
        if (!S.active || S.ws !== ws) return;
        var j; try { j = JSON.parse(ev.data); } catch (e) { return; }
        touch();
        if (j.type === 'greeting') {
          var firstGreeting = !S.greeted;
          S.session = j.session; S.greeted = true; S.wsReady = true;
          S.wsRetries = 0; S.wsAttempts = 0;
          if (j.lang && j.lang !== LANG) { LANG = j.lang; applyLang(); }
          clearTimeout(S.greetTimer);
          if (firstGreeting) enqueueAudio(j.audio_mp3_b64, j.text, true);
          else if (!S.speaking && S.greetingDone) { setState('dengar', T().listening); cap.textContent = T().ask; }
        } else if (j.type === 'speech_start') {
          if (!S.speaking && S.greetingDone) { setState('dengar', T().listening); }
        } else if (j.type === 'partial') {
          if (j.text) cap.textContent = redactClient(j.text, LANG, true);
        } else if (j.type === 'heard') {
          S.turns++; S.thinking = true;
          setState('pikir', T().thinking);
          S.userTurnEl = addTurn(T().you, redactClient(j.text, LANG, true));
        } else if (j.type === 'backchannel') {
          /* hm pelan saat pengguna bicara panjang, tanpa ganggu giliran */
          if (!S.speaking && !S.playing && j.audio_mp3_b64) {
            S.queue.push({ b64: j.audio_mp3_b64, text: null, backchannel: true });
            pumpQueue();
          }
        } else if (j.type === 'audio') {
          S.thinking = false;
          if (j.source === 'filler') {
            S.queue.push({ b64: j.audio_mp3_b64, text: null });
            pumpQueue();
          } else enqueueAudio(j.audio_mp3_b64, j.text);
        } else if (j.type === 'turn_done') {
          S.thinking = false;
          if (j.session) S.session = j.session;
          if (j.lang && j.lang !== LANG) { LANG = j.lang; applyLang(); }
          S.leadStage = (j.lead && j.lead.stage) ? j.lead.stage : null;
          if (j.done) { S.ending = true; endAfterSpeech('server-done'); }
          else if (!S.speaking && !S.queue.length && S.greetingDone) { setState('dengar', T().listening); cap.textContent = T().ask; }
        } else if (j.type === 'error') {
          S.thinking = false;
          cap.textContent = T().conn;
        }
      };
      ws.onerror = function () { /* onclose/timeout yang menangani */ };
      ws.onclose = function () {
        if (S.ws !== ws) return;
        S.wsReady = false;
        if (S.active) failOnce();
      };
    }
    function wsFailed() {
      if (!S.active || S.httpMode) return;
      if (!S.greeted) {
        S.wsAttempts++;
        if (S.wsAttempts < WS_MAX_ATTEMPTS) {
          cap.textContent = T().conn;
          setState('pikir', connectingLabel());
          setTimeout(function () { if (S.active && !S.greeted) connectWs(); }, 800);
        } else {
          httpFallback();
        }
        return;
      }
      /* putus tengah sesi: retry terbatas, greeting tidak diulang */
      S.wsRetries++;
      cap.textContent = T().conn;
      setState('pikir', T().connecting);
      if (S.wsRetries === 1) playFallbackAudio();
      if (S.wsRetries <= 3) {
        setTimeout(function () { if (S.active) connectWs(); }, 1500 * S.wsRetries);
      } else {
        endSession('orch-unreachable', LANG === 'en' ? 'Voice orchestration unreachable' : 'Orkestrasi suara tidak terjangkau');
        retryBtn.hidden = false; cutBtn.hidden = true;
      }
    }

    function startSession() {
      panel.classList.add('open'); fab.setAttribute('aria-expanded', 'true');
      if (S.active) return;
      if (!claimLock()) {
        setState('berakhir', LANG === 'en' ? 'Session active in another tab' : 'Sesi sudah aktif di tab lain');
        cap.textContent = LANG === 'en' ? 'Close the session in the other tab first.' : 'Tutup sesi di tab lain dulu, lalu tekan tombol ini lagi.';
        return;
      }
      retryBtn.hidden = true; cutBtn.hidden = false; endBtn.textContent = T().end;
      S.active = true; S.turns = 0; S.startedAt = Date.now();
      S.leadStage = null; S.ending = false; S.greeted = false; S.greetingDone = false; S.wsRetries = 0;
      S.wsAttempts = 0; S.httpMode = false; S.httpBusy = false; S.uttBuf = []; S.uttSpeechMs = 0; S.uttSilenceMs = 0; touch();
      fab.dataset.on = '1'; fabLabel.textContent = LANG === 'en' ? 'Voice session active' : 'Sesi suara aktif';
      hist.innerHTML = '';
      unlockAudio(); /* SINKRON dalam gestur klik, sebelum izin mic/WS */
      setState('pikir', T().micWait);
      cap.textContent = T().micHint;
      S.timer = setInterval(checkLimits, 1000);
      loadFullAudio();
      var micReady = (navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
        ? navigator.mediaDevices.getUserMedia({ audio: {
            echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
        : Promise.reject(new Error('no-mic'));
      connectWs(); /* sambung orkestrasi paralel izin mikrofon */
      micReady.then(function (stream) {
        if (!S.active) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
        S.stream = stream; touch();
        startCapture(stream);
        unlockAudio(); /* izin mikrofon baru diberikan: kesempatan unlock Brave */
        if (S.blockedItem) replayBlocked();
        if (!S.greetingDone) {
          /* greeting belum diputar: JANGAN status mendengarkan */
          if (!S.blockedItem && !S.httpMode) setState('pikir', connectingLabel());
        } else if (!S.speaking) { setState('dengar', T().listening); cap.textContent = T().ask; }
      }).catch(function (err) {
        if (!S.active) return;
        if (err && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) micDenied();
        else if (err && err.name === 'NotFoundError') {
          endSession('mic-missing', LANG === 'en' ? 'No microphone found' : 'Mikrofon tidak ditemukan');
          retryBtn.hidden = false;
        } else {
          endSession('mic-error', LANG === 'en' ? 'Microphone failed to open' : 'Mikrofon gagal dibuka');
          retryBtn.hidden = false;
        }
      });
    }

    applyLang();
    setState('siap', T().ready);
    try { new MutationObserver(function () { var nl = siteLang(); if (nl !== LANG) { LANG = nl; applyLang(); } })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); } catch (e) {}
    global.addEventListener('storage', function (e) { if (e.key === 'neugi-ship-lang') { LANG = siteLang(); applyLang(); } });
    fab.addEventListener('click', startSession);
    retryBtn.addEventListener('click', startSession);
    panel.querySelector('.fd-orb').addEventListener('click', function () {
      unlockAudio();
      if (replayBlocked()) return;
      if (S.active && S.speaking) bargeIn();
    });
    panel.addEventListener('click', function () { unlockAudio(); replayBlocked(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.active && S.speaking) bargeIn(); });
    cutBtn.addEventListener('click', function () { if (S.active) bargeIn(); });
    endBtn.addEventListener('click', function () {
      if (S.active) endSession('manual', T().ended);
      else { panel.classList.remove('open'); fab.setAttribute('aria-expanded', 'false'); }
    });
    panel.querySelector('#fd-close').addEventListener('click', function () {
      if (S.active) endSession('manual', T().ended);
      panel.classList.remove('open'); fab.setAttribute('aria-expanded', 'false');
    });
    global.addEventListener('pagehide', function () {
      if (S.active) { stopMic(); stopSpeech(); releaseLock(); if (S.ws) { try { S.ws.close(); } catch (e) {} } }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
