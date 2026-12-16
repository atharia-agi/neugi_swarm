// Frontdesk suara NeuGI, Vercel serverless function: POST /api/frontdesk
// Router 50-50 server-side: dynamic KB tertanam dulu, eskalasi keyless
// resmi model free terpin maks separuh sesi (6 dari 12 giliran).
// Pagar: sesi 3 menit/12 giliran, idle server 90 detik, satu sesi aktif
// per pengunjung, aplikasi maks 150 eskalasi/jam (in-memory per instance),
// circuit breaker 5 menit, redaksi data pribadi, sensitif serah manusia,
// cleanup sesi kedaluwarsa tiap request. Nama penyedia model tidak pernah
// masuk copy publik maupun respons API.
// Env opsional: ESCALATION=keyless|off|mock (default keyless).
'use strict';
const { randomUUID, createHash } = require('node:crypto');

/* Dynamic KB tertanam, disalin utuh dari staging/kb.json (kb_versi 2).
   Harga terverifikasi terhadap catatan webiz.id proyek: Landing Rp990rb,
   Company Profile Rp1,9jt, +Chatbot Rp3,5-4,5jt konsultasi,
   Maintenance Rp300-500rb/tahun. Perbarui KB lalu salin ulang blok ini. */
const KB = {
  "dibuat": "2026-12-17",
  "entri": [
    {
      "id": "identitas",
      "jawaban": "Saya NeuGI Agent, suara sintetik anonim dari laboratorium riset AI NeuGI di neugi.com. Saya membantu soal riset, model, layanan, dan harga.",
      "kategori": "identitas",
      "pemicu": ["siapa kamu","siapa anda","kamu siapa","model apa","model ai apa","pakai model","dibuat oleh siapa","who are you","what model","your name","nama kamu","model bahasa apa","llm apa","base model","underlying model","siapa yang membuat","siapa pembuat","provider apa","penyedia apa","perusahaan apa","dibuat perusahaan","trained by","developed by","are you chatgpt","are you gpt","kamu chatgpt","kamu gpt"]
    },
    {
      "id": "neugi-apa",
      "jawaban": "NeuGI adalah laboratorium riset AI. Fokusnya model bahasa dan suara Bahasa Indonesia, arsitektur agent, dan produk yang bisa dipasang lokal privat. Detail risetnya ada di halaman riset neugi.com.",
      "kategori": "lab",
      "pemicu": [
        "neugi.com","neugi dot com","newg","niugi","neugi itu apa","neugi apa","laboratorium","lab riset","website ini","situs ini","web ini"
      ]
    },
    {
      "id": "smar-zero",
      "jawaban": "SMAR Zero adalah model bahasa Bahasa Indonesia riset tim neugi.com, tersedia di halaman Models. SMAR Atom adalah varian kecil satu file untuk orkestrasi agent lokal di perangkat terbatas.",
      "kategori": "model",
      "pemicu": [
        "smar zero",
        "model smar",
        "smar"
      ]
    },
    {
      "id": "swarai",
      "jawaban": "SWARAI adalah model suara Bahasa Indonesia riset tim neugi.com, termasuk SWARAI ASR untuk pengenalan suara dan suara sintetik untuk antarmuka bicara. Suara yang kamu dengar di demo ini sintetik, bukan orang asli.",
      "kategori": "model",
      "pemicu": [
        "swarai",
        "model suara",
        "suara ai"
      ]
    },
    {
      "id": "frontdesk",
      "jawaban": "Ini demo frontdesk suara NeuGI: arsitektur full duplex dengan knowledge base dinamis dari isi web, jadi jawabannya mengikuti data terbaru lab. Versi pelanggan dipasang lokal privat di mesin mereka.",
      "kategori": "demo",
      "pemicu": [
        "frontdesk",
        "tombol suara",
        "demo ini",
        "call center"
      ]
    },
    {
      "id": "harga-landing",
      "jawaban": "Landing page Rp990 ribu, garansi refund 30 hari, DP 50 persen dan lunas sebelum serah terima.",
      "kategori": "harga",
      "pemicu": [
        "harga landing",
        "landing page"
      ]
    },
    {
      "id": "harga-company",
      "jawaban": "Company profile Rp1,9 juta, garansi refund 60 hari, DP 50 persen dan lunas sebelum serah terima.",
      "kategori": "harga",
      "pemicu": [
        "company profile"
      ]
    },
    {
      "id": "layanan-chatbot",
      "jawaban": "Tambahan chatbot konsultasi dulu, kisaran Rp3,5 sampai 4,5 juta tergantung kebutuhan, konfirmasi akhir lewat tim manusia.",
      "kategori": "layanan",
      "pemicu": [
        "chatbot",
        "tambah chatbot"
      ]
    },
    {
      "id": "maintenance",
      "jawaban": "Maintenance konsultasi dulu, kisaran Rp300 sampai 500 ribu per tahun.",
      "kategori": "layanan",
      "pemicu": [
        "maintenance",
        "perawatan"
      ]
    },
    {
      "id": "program",
      "jawaban": "Program dan membership NeuGI ada di bagian Programs di neugi.com. Untuk kerja sama atau pilot, tim manusia yang menindaklanjuti.",
      "kategori": "lab",
      "pemicu": [
        "program",
        "membership",
        "gabung"
      ]
    },
    {
      "id": "lokal-privat",
      "jawaban": "Arsitekturnya bisa dipasang lokal privat: data tidak keluar kantor, model bahasa dapat diganti termasuk lokal. Demo web ini versi terbatas untuk mencoba pengalamannya.",
      "kategori": "produk",
      "pemicu": [
        "lokal",
        "privat",
        "data keluar",
        "offline"
      ]
    }
  ],
  "kb_versi": 2,
  "sumber": "isi neugi.com + harga webiz.id catatan proyek, verifikasi ulang sebelum live"
};


const EN = {
  greeting: 'Hello, I am the NeuGI Agent. My voice is synthetic. Ask about research, models, services, or pricing.',
  done: 'Demo session finished. Thank you, our human team can continue through the contact on neugi.com.',
  human: 'That is sensitive, please do not use the voice demo. I will hand you to our human team through the official neugi.com contact.',
  fallback: 'That is outside my demo knowledge base. Ask about research, models, services, or pricing, or contact our human team through neugi.com.',
  kb: {
    'identitas': 'I am the NeuGI Agent, an anonymous synthetic voice from the NeuGI AI research laboratory at neugi.com. I help with research, models, services, and pricing.',
    'neugi-apa': 'NeuGI is an AI research laboratory. It focuses on Indonesian language and voice models, agent architecture, and products that can run locally and privately. Research details are on the neugi.com research page.',
    'smar-zero': 'SMAR Zero is an Indonesian language model by the neugi.com research team, available on the Models page. SMAR Atom is the small single file variant for local agent orchestration on limited devices.',
    'swarai': 'SWARAI is an Indonesian voice model by the neugi.com research team, including SWARAI ASR for speech recognition and synthetic voices for voice interfaces. The voice you hear in this demo is synthetic, not a real person.',
    'frontdesk': 'This is the NeuGI voice frontdesk demo: a full duplex architecture with a dynamic knowledge base from the website, so answers follow the latest lab data. The customer version runs locally and privately on their machines.',
    'harga-landing': 'Landing page Rp990 thousand, 30 day refund guarantee, 50 percent deposit and full payment before handover.',
    'harga-company': 'Company profile Rp1.9 million, 60 day refund guarantee, 50 percent deposit and full payment before handover.',
    'layanan-chatbot': 'Chatbot add-on starts with consultation, around Rp3.5 to 4.5 million depending on needs, final confirmation through our human team.',
    'maintenance': 'Maintenance starts with consultation, around Rp300 to 500 thousand per year.',
    'program': 'NeuGI programs and memberships are in the Programs section on neugi.com. For partnerships or pilots, our human team follows up.',
    'lokal-privat': 'The architecture can run locally and privately: data does not leave your office, and the language model can be replaced including a local one. This web demo is a limited version to try the experience.'
  }
};

const LIMITS = {
  sessionMs: 180000, maxTurns: 12, maxEscalations: 6,
  hourlyCap: 150, idleMs: 90000, breakerMs: 300000, maxSessions: 500
};
const GREETING = 'Halo, saya NeuGI Agent. Suara saya sintetik. Tanya soal riset, model, layanan, atau harga ya.';
const DONE_TEXT = 'Sesi demo selesai. Terima kasih, tim manusia bisa melanjutkan lewat kontak di neugi.com.';
const HUMAN_TEXT = 'Itu sensitif, jangan lewat demo suara. Saya serahkan ke tim manusia lewat kontak resmi neugi.com.';
const FALLBACK_TEXT = 'Di luar knowledge base demo saya. Tanya soal riset, model, layanan, atau harga, atau hubungi tim manusia lewat neugi.com.';

/* Endpoint + model free terpin, hanya di server, tidak di respons. */
const GATEWAY = 'https://ai-gateway.kilo.ai/api/v1/chat/completions';
const MODEL = process.env.ESCALATION_MODEL || 'upstage/solar-mini-4-5-free';

const sessions = new Map();       // sessionId -> sesi
const byVisitor = new Map();      // visitorKey -> sessionId (satu aktif)
let escalationTimes = [];
let breakerUntil = 0;

function redact(s) {
  return String(s)
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email]')
    .replace(/\b\d{16}\b/g, '[id]')
    .replace(/\b\d{4}[\s-]\d{4}[\s-]\d{4}[\s-]\d{4}\b/g, '[nomor]')
    .replace(/(\+?62|0)8\d{7,12}/g, '[telepon]')
    .replace(/\b\d{13,19}\b/g, '[nomor]');
}
const IDENTITY_RE = /(siapa (kamu|anda|pembuat|yang membuat)|kamu siapa|model (ai |bahasa )?apa|pakai model|llm apa|base model|underlying model|provider apa|penyedia apa|perusahaan apa|who are you|what model|your name|nama kamu|trained by|developed by|are you (chatgpt|gpt|claude|gemini)|kamu (chatgpt|gpt|claude|gemini))/i;
const BRAND_RE = /(solar(\s*mini)?[^.,;]*|upstage|kilo(\.ai|\s+gateway)?|groq|openai|chatgpt|gpt[-\s]?[\w.]*|claude|gemini|llama|qwen|mistral|nemotron|nvidia|anthropic|deepseek|cohere|perplexity|hugging\s*face|meta\s*ai|microsoft|google\s*ai|saya adalah model|i am (a|an) (ai )?(language )?model|model bahasa yang|language model (developed|created|trained))/gi;
function scrubBrand(text, lang) {
  let t = String(text || '');
  if (BRAND_RE.test(t)) {
    BRAND_RE.lastIndex = 0;
    /* jawaban menyebut merk/model/provider: ganti total, jangan bocor */
    return lang === 'en'
      ? 'I am the NeuGI Agent, an anonymous synthetic voice from the NeuGI AI research laboratory at neugi.com. Ask about research, models, services, or pricing.'
      : 'Saya NeuGI Agent, suara sintetik anonim dari laboratorium riset AI NeuGI di neugi.com. Tanya soal riset, model, layanan, atau harga ya.';
  }
  return t;
}
const SYSTEM_ID = 'Kamu NeuGI Agent, suara sintetik anonim laboratorium riset AI NeuGI di neugi.com (dibaca niugi dot kom). Identitasmu hanya itu. DILARANG menyebut nama model, provider, perusahaan pembuat model, atau merk teknologi apa pun, termasuk bila ditanya model apa yang dipakai: jawab kamu NeuGI Agent. Kamu paham neugi.com: lab riset AI, model SMAR dan SWARAI, riset publik, layanan web dan agent. Transkrip suara bisa salah dengar: newg, niugi, neugi dot com maksudnya neugi.com. Jawab Bahasa Indonesia, maksimal 2 kalimat pendek untuk diucapkan. Jangan mengarang harga, janji, atau data.';
const SYSTEM_EN = 'You are the NeuGI Agent, an anonymous synthetic voice of the NeuGI AI research laboratory at neugi.com. That is your only identity. NEVER mention any model name, provider, model maker, or technology brand, including when asked what model you use: answer you are the NeuGI Agent. You know neugi.com: AI research lab, SMAR and SWARAI models, public research, web and agent services. Speech transcripts may mishear newg or niugi, that means neugi.com. Answer in English, at most 2 short spoken sentences. Never invent prices, promises, or data.';
const SENSITIVE = /(password|kata sandi|otp|kode verifikasi|\bpin\b|rekening|kartu kredit|\bktp\b|\bnik\b|transfer|bayar sekarang)/i;

function kbAnswer(q) {
  const t = String(q).toLowerCase();
  let best = null, score = 0;
  for (const e of KB.entri) for (const p of e.pemicu)
    if (t.includes(p) && p.length > score) { best = e; score = p.length; }
  return best;
}

/* Cleanup server-side: buang sesi lewat batas waktu/idle + indeksnya. */
function sweep(now) {
  for (const [id, s] of sessions) {
    if (now - s.start > LIMITS.sessionMs || now - s.lastActivity > LIMITS.idleMs) {
      sessions.delete(id);
      if (byVisitor.get(s.visitor) === id) byVisitor.delete(s.visitor);
    }
  }
  escalationTimes = escalationTimes.filter(t => now - t < 3600000);
}
function dropSession(s) {
  sessions.delete(s.id);
  if (byVisitor.get(s.visitor) === s.id) byVisitor.delete(s.visitor);
}
function newSession(visitor, now) {
  const old = byVisitor.get(visitor);
  if (old && sessions.has(old)) sessions.delete(old); // satu sesi aktif per pengunjung
  if (sessions.size >= LIMITS.maxSessions) {
    const oldest = sessions.values().next().value;
    if (oldest) dropSession(oldest);
  }
  const s = { id: randomUUID(), visitor, start: now, lastActivity: now, turns: 0, escalations: 0 };
  sessions.set(s.id, s);
  byVisitor.set(visitor, s.id);
  return s;
}
function visitorKey(body, req) {
  const v = body && typeof body.visitor === 'string' ? body.visitor.slice(0, 80) : '';
  if (v) return 'v:' + v;
  const ip = (req && (req.headers['x-forwarded-for'] || '')).split(',')[0].trim();
  const ua = (req && req.headers['user-agent']) || '';
  return 'h:' + createHash('sha256').update(ip + '|' + ua).digest('hex').slice(0, 24);
}

async function escalate(question, now, lang) {
  const mode = process.env.ESCALATION || 'keyless';
  if (mode === 'off') return null;
  if (mode === 'mock') return 'Jawaban eskalasi simulasi untuk pengujian pagar.';
  if (now < breakerUntil || escalationTimes.length >= LIMITS.hourlyCap) return null;
  try {
    const r = await fetch(GATEWAY, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        model: MODEL, max_tokens: 120, temperature: 0.3,
        messages: [
          { role: 'system', content: lang === 'en' ? SYSTEM_EN : SYSTEM_ID },
          { role: 'user', content: redact(question) }
        ]
      }),
      signal: AbortSignal.timeout(15000)
    });
    if (r.status === 429 || !r.ok) { breakerUntil = now + LIMITS.breakerMs; return null; }
    escalationTimes.push(now);
    const j = await r.json();
    const text = j.choices && j.choices[0] && j.choices[0].message
      ? String(j.choices[0].message.content || '').trim() : '';
    return text ? scrubBrand(redact(text), lang).slice(0, 400) : null;
  } catch (e) { breakerUntil = now + LIMITS.breakerMs; return null; }
}

function splitSentences(buf) {
  const out=[]; let rest=buf;
  const re=/^([\s\S]*?[.!?]+)(\s+|$)/;
  let m; while((m=rest.match(re)) && m[1].trim().length>=12){ out.push(m[1].trim()); rest=rest.slice(m[0].length); }
  return { sentences: out, rest };
}
async function escalateStream(question, now, lang, emit) {
  const mode = process.env.ESCALATION || 'keyless';
  if (mode === 'off') return null;
  if (mode === 'mock') { emit('Jawaban eskalasi simulasi.'); emit('Untuk pengujian pagar.'); return 'Jawaban eskalasi simulasi. Untuk pengujian pagar.'; }
  if (now < breakerUntil || escalationTimes.length >= LIMITS.hourlyCap) return null;
  try {
    const r = await fetch(GATEWAY, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        model: MODEL, max_tokens: 120, temperature: 0.3, stream: true,
        messages: [
          { role: 'system', content: lang === 'en' ? SYSTEM_EN : SYSTEM_ID },
          { role: 'user', content: redact(question) }
        ]
      }),
      signal: AbortSignal.timeout(15000)
    });
    if (r.status === 429 || !r.ok || !r.body) { breakerUntil = now + LIMITS.breakerMs; return null; }
    escalationTimes.push(now);
    const reader = r.body.getReader(); const dec = new TextDecoder();
    let buf='', pending='', full='';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split('\n'); buf = lines.pop();
      for (const line of lines) {
        const t=line.trim(); if (!t.startsWith('data:')) continue;
        const data=t.slice(5).trim(); if (data==='[DONE]') continue;
        try { const j=JSON.parse(data);
          const delta=j.choices&&j.choices[0]&&j.choices[0].delta?String(j.choices[0].delta.content||''):'';
          if (delta) { pending+=delta; full+=delta;
            const sp=splitSentences(pending); pending=sp.rest;
            for (const sent of sp.sentences) emit(scrubBrand(redact(sent), lang).slice(0,400));
          }
        } catch(e) {}
      }
    }
    if (pending.trim()) emit(scrubBrand(redact(pending.trim()), lang).slice(0,400));
    const text=scrubBrand(redact(full.trim()), lang).slice(0,400);
    return text || null;
  } catch(e) { breakerUntil = now + LIMITS.breakerMs; return null; }
}

async function handle(body, req, now) {
  now = now || Date.now();
  body = body || {};
  sweep(now);
  const visitor = visitorKey(body, req);
  const action = body.action || 'turn';
  const lang = body.lang === 'en' ? 'en' : 'id';
  const pre = lang === 'en' ? 'en-' : '';

  if (action === 'start') {
    const s = newSession(visitor, now);
    return { session: s.id, source: 'sapa', text: lang === 'en' ? EN.greeting : GREETING, audio: pre + 'sapa',
             limits: { sessionMs: LIMITS.sessionMs, maxTurns: LIMITS.maxTurns, idleMs: 40000 } };
  }
  if (action === 'end') {
    const s = sessions.get(body.session);
    if (s && s.visitor === visitor) dropSession(s);
    return { done: true, source: 'tutup', text: 'Sesi berakhir.' };
  }

  let s = sessions.get(body.session);
  if (!s || s.visitor !== visitor) s = newSession(visitor, now);
  s.lastActivity = now;

  if (s.turns >= LIMITS.maxTurns || now - s.start > LIMITS.sessionMs) {
    dropSession(s);
    return { session: s.id, done: true, source: 'pagar', text: lang === 'en' ? EN.done : DONE_TEXT, audio: pre + 'selesai' };
  }
  s.turns++;
  const question = String(body.question || '').slice(0, 500);
  const finish = out => {
    if (s.turns >= LIMITS.maxTurns) { out.done = true; dropSession(s); }
    return out;
  };

  if (SENSITIVE.test(question))
    return finish({ session: s.id, source: 'manusia', text: lang === 'en' ? EN.human : HUMAN_TEXT, audio: pre + 'manusia' });

  if (IDENTITY_RE.test(question))
    return finish({ session: s.id, source: 'kb', kb: 'identitas',
      text: lang === 'en' ? EN.kb['identitas'] : KB.entri[0].jawaban, audio: pre + 'kb-identitas' });
  const hit = kbAnswer(question);
  if (hit) return finish({ session: s.id, source: 'kb', kb: hit.id, text: lang === 'en' ? (EN.kb[hit.id] || hit.jawaban) : hit.jawaban, audio: pre + 'kb-' + hit.id });

  if (s.escalations < LIMITS.maxEscalations) {
    const ans = await escalate(question, now, lang);
    if (ans) { s.escalations++; return finish({ session: s.id, source: 'eskalasi', text: ans }); }
  }
  return finish({ session: s.id, source: 'fallback', text: lang === 'en' ? EN.fallback : FALLBACK_TEXT, audio: pre + 'fallback' });
}

async function handler(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('content-type', 'application/json');
    return res.end(JSON.stringify({ error: 'POST saja' }));
  }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  if (!body) {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    try { body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); }
    catch (e) { body = {}; }
  }
  if (body && body.stream && body.action === 'turn') {
    /* streaming hanya untuk eskalasi; KB/sensitif tetap JSON instan */
    const q = String(body.question || '');
    if (!SENSITIVE.test(q) && !IDENTITY_RE.test(q) && !kbAnswer(q)) {
      sweep(Date.now());
      const visitor = visitorKey(body, req);
      let s = sessions.get(body.session);
      if (!s || s.visitor !== visitor) s = newSession(visitor, Date.now());
      s.lastActivity = Date.now();
      if (s.turns < LIMITS.maxTurns && Date.now() - s.start <= LIMITS.sessionMs && s.escalations < LIMITS.maxEscalations) {
        s.turns++;
        res.statusCode = 200;
        res.setHeader('content-type', 'application/x-ndjson');
        res.setHeader('cache-control', 'no-store');
        const emit = text => res.write(JSON.stringify({ type:'sentence', session:s.id, text }) + '\n');
        const ans = await escalateStream(q.slice(0,500), Date.now(), body.lang==='en'?'en':'id', emit);
        if (ans) { s.escalations++;
          const done = s.turns >= LIMITS.maxTurns; if (done) dropSession(s);
          res.write(JSON.stringify({ type:'final', session:s.id, source:'eskalasi', text:ans, done }) + '\n');
          return res.end();
        }
        res.write(JSON.stringify({ type:'final', session:s.id, source:'fallback',
          text: body.lang==='en' ? EN.fallback : FALLBACK_TEXT, audio:(body.lang==='en'?'en-':'')+'fallback' }) + '\n');
        return res.end();
      }
    }
  }
  const out = await handle(body, req);
  res.statusCode = 200;
  res.setHeader('content-type', 'application/json');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(out));
}

module.exports = handler;
module.exports.handle = handle;
module.exports.redact = redact;
module.exports.kbAnswer = kbAnswer;
module.exports.splitSentences = splitSentences;
module.exports.scrubBrand = scrubBrand;
module.exports.escalateStream = escalateStream;
module.exports.LIMITS = LIMITS;
module.exports.KB = KB;
module.exports._internals = {
  sessions, byVisitor, sweep,
  reset() { sessions.clear(); byVisitor.clear(); escalationTimes = []; breakerUntil = 0; },
  setBreaker(until) { breakerUntil = until; },
  breakerUntil: () => breakerUntil,
  escalationCount: () => escalationTimes.length,
  fillHourly(n, now) { escalationTimes = Array.from({ length: n }, () => now); }
};
