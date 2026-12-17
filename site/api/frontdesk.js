// Frontdesk suara SWARAI Agent, Vercel serverless: POST /api/frontdesk
// Router 50-50 server-side: dynamic KB tertanam dulu, eskalasi keyless
// resmi model free terpin maks separuh sesi (6 dari 12 giliran).
// Lead catcher: minat -> izin eksplisit -> nama -> kontak -> kebutuhan
// -> ringkasan + serah manusia; tolak/batal tanpa simpan.
// Pagar: sesi 3 menit/12 giliran, idle server 90 detik, satu sesi aktif
// per pengunjung, aplikasi maks 150 eskalasi/jam (in-memory per instance),
// circuit breaker 5 menit, redaksi data pribadi, sensitif serah manusia,
// cleanup sesi kedaluwarsa tiap request. Nama penyedia model tidak pernah
// masuk copy publik maupun respons API.
// Env opsional: ESCALATION=keyless|off|mock (default keyless).
'use strict';
const { randomUUID, createHash } = require('node:crypto');

/* Dynamic KB tertanam, salinan staging/kb.json kb_versi 4. Lane murni
   laboratorium riset NeuGI, jasa coming soon tanpa harga/paket. */
const KB = {
  "dibuat": "2026-12-17",
  "kb_versi": 4,
  "sumber": "isi neugi.com, laboratorium riset NeuGI, jasa coming soon tanpa harga",
  "entri": [
    {
      "id": "identitas",
      "kategori": "identitas",
      "jawaban": "Saya SWARAI Agent, suara sintetik anonim dari laboratorium riset AI NeuGI di neugi.com. Saya membantu soal riset, SMAR, SWARAI, MotherShip, dan program.",
      "pemicu": [
        "siapa kamu",
        "siapa anda",
        "kamu siapa",
        "model apa",
        "model ai apa",
        "pakai model",
        "dibuat oleh siapa",
        "who are you",
        "what model",
        "your name",
        "nama kamu",
        "model bahasa apa",
        "llm apa",
        "base model",
        "underlying model",
        "siapa yang membuat",
        "siapa pembuat",
        "provider apa",
        "penyedia apa",
        "perusahaan apa",
        "dibuat perusahaan",
        "trained by",
        "developed by",
        "are you chatgpt",
        "are you gpt",
        "kamu chatgpt",
        "kamu gpt",
        "suara siapa",
        "orang asli",
        "suara asli",
        "real person",
        "human or ai",
        "manusia atau ai"
      ]
    },
    {
      "id": "neugi-apa",
      "kategori": "lab",
      "jawaban": "NeuGI adalah laboratorium riset AI. Fokusnya model bahasa dan suara Bahasa Indonesia, arsitektur agent, dan riset publik. Detail risetnya ada di halaman riset neugi.com.",
      "pemicu": [
        "neugi itu apa",
        "neugi apa",
        "laboratorium",
        "lab riset",
        "neugi.com",
        "website ini",
        "situs ini",
        "web ini",
        "tentang neugi",
        "profil neugi",
        "neugi bergerak",
        "fokus neugi"
      ]
    },
    {
      "id": "riset",
      "kategori": "riset",
      "jawaban": "NeuGI menerbitkan riset publik soal model bahasa, suara, dan agent, jumlahnya ratusan dan terus bertambah. Semuanya bisa dibaca di halaman riset neugi.com.",
      "pemicu": [
        "riset",
        "penelitian",
        "publikasi",
        "research",
        "riset terbaru",
        "hasil riset",
        "artikel",
        "jurnal",
        "temuan"
      ]
    },
    {
      "id": "model-list",
      "kategori": "model",
      "jawaban": "Model NeuGI ada SMAR Zero dan SMAR Atom untuk bahasa, lalu SWARAI untuk suara termasuk pengenalan suara. Detailnya ada di halaman Models neugi.com.",
      "pemicu": [
        "model apa saja",
        "daftar model",
        "modelnya apa",
        "punya model",
        "models",
        "model ai",
        "model bahasa",
        "model yang dibuat"
      ]
    },
    {
      "id": "smar-zero",
      "kategori": "model",
      "jawaban": "SMAR Zero adalah model bahasa Bahasa Indonesia riset tim neugi.com, tersedia di halaman Models. SMAR Atom adalah varian kecil satu file untuk orkestrasi agent lokal di perangkat terbatas.",
      "pemicu": [
        "smar zero",
        "model smar",
        "smar"
      ]
    },
    {
      "id": "smar-atom",
      "kategori": "model",
      "jawaban": "SMAR Atom adalah varian kecil SMAR dalam satu file, dibuat untuk orkestrasi agent lokal di perangkat terbatas, supaya data tetap di mesin sendiri.",
      "pemicu": [
        "smar atom",
        "atom"
      ]
    },
    {
      "id": "swarai",
      "kategori": "model",
      "jawaban": "SWARAI adalah model suara Bahasa Indonesia riset tim neugi.com, termasuk SWARAI ASR untuk pengenalan suara dan suara sintetik untuk antarmuka bicara. Suara yang kamu dengar di demo ini sintetik, bukan orang asli.",
      "pemicu": [
        "swarai",
        "model suara",
        "suara ai",
        "suara sintetik",
        "text to speech",
        "tts"
      ]
    },
    {
      "id": "swarai-asr",
      "kategori": "model",
      "jawaban": "SWARAI ASR adalah pengenalan suara Bahasa Indonesia riset tim neugi.com, bagian dari keluarga model suara SWARAI.",
      "pemicu": [
        "swarai asr",
        "asr",
        "pengenalan suara",
        "speech recognition",
        "transkripsi",
        "speech to text"
      ]
    },
    {
      "id": "frontdesk",
      "kategori": "demo",
      "jawaban": "Ini demo suara NeuGI. Kamu bicara, saya memahami isi situs ini lalu menjawab dengan suara sintetik, dan kamu bisa memotong saya kapan saja. Dibangun laboratorium riset NeuGI.",
      "pemicu": [
        "frontdesk",
        "tombol suara",
        "demo ini",
        "call center",
        "agent suara",
        "voice agent",
        "full duplex",
        "duplex",
        "ngobrol ini",
        "cara kerja demo",
        "ini apa"
      ]
    },
    {
      "id": "mothership",
      "kategori": "riset",
      "jawaban": "MotherShip adalah harness agent NeuGI yang sedang dikembangkan: ruang kerja agent dengan persetujuan manusia, redaksi, dan bukti verifikasi. Masih disempurnakan, belum dirilis.",
      "pemicu": [
        "mothership",
        "harness agent",
        "agent harness",
        "kapan rilis",
        "dirilis"
      ]
    },
    {
      "id": "program",
      "kategori": "lab",
      "jawaban": "Program dan membership NeuGI ada di bagian Programs di neugi.com. Untuk kerja sama atau pilot, tim manusia yang menindaklanjuti.",
      "pemicu": [
        "program",
        "membership",
        "gabung",
        "keanggotaan",
        "komunitas",
        "join"
      ]
    },
    {
      "id": "kolaborasi",
      "kategori": "program",
      "jawaban": "Kolaborasi riset dan pilot dibahas tim manusia NeuGI. Kalau berminat, saya bisa mencatat nama, kontak, dan minatmu dengan izin kamu.",
      "pemicu": [
        "kolaborasi",
        "kerja sama",
        "partnership",
        "pilot",
        "gabung riset",
        "mitra",
        "collaboration",
        "collaborate"
      ]
    },
    {
      "id": "jasa",
      "kategori": "program",
      "jawaban": "Jasa NeuGI coming soon. Belum ada harga atau paket, jadi saya tidak akan mengarang. Kalau berminat, saya bisa mencatatnya dengan izin kamu untuk tim manusia.",
      "pemicu": [
        "jasa",
        "layanan",
        "harga",
        "paket",
        "price",
        "pricing",
        "services",
        "tarif",
        "biaya",
        "konsultasi",
        "sewa",
        "beli",
        "order",
        "pesan",
        "service",
        "prices",
        "how much"
      ]
    },
    {
      "id": "lokal-privat",
      "kategori": "produk",
      "jawaban": "Arsitekturnya bisa dipasang lokal privat di mesin sendiri: data tidak keluar mesin, model bahasa dapat diganti termasuk lokal. Demo web ini versi terbatas untuk mencoba pengalamannya.",
      "pemicu": [
        "lokal",
        "privat",
        "data keluar",
        "offline",
        "di mesin sendiri",
        "pasang sendiri",
        "install",
        "on premise",
        "keamanan data"
      ]
    },
    {
      "id": "founder",
      "kategori": "lab",
      "jawaban": "NeuGI didirikan Rangga Prayoga Hermawan, yang memimpin riset model bahasa dan suara Bahasa Indonesia di laboratorium ini.",
      "pemicu": [
        "founder",
        "pendiri",
        "didirikan",
        "siapa rangga",
        "rangga",
        "pemilik",
        "owner",
        "ceo"
      ]
    },
    {
      "id": "kontak",
      "kategori": "lab",
      "jawaban": "Tim manusia NeuGI bisa dihubungi lewat kontak resmi di neugi.com. Kalau mau, saya juga bisa mencatat minatmu di sini dengan izin kamu.",
      "pemicu": [
        "kontak",
        "hubungi",
        "email",
        "alamat",
        "contact",
        "telepon",
        "whatsapp"
      ]
    },
    {
      "id": "bahasa",
      "kategori": "demo",
      "jawaban": "Saya bisa Bahasa Indonesia dan Inggris, termasuk campur keduanya. Silakan bicara dengan bahasa yang nyaman buat kamu.",
      "pemicu": [
        "bahasa apa",
        "bahasa inggris",
        "english",
        "speak english",
        "bisa inggris",
        "language"
      ]
    },
    {
      "id": "kemampuan",
      "kategori": "demo",
      "jawaban": "Saya bisa cerita soal riset NeuGI, model SMAR dan SWARAI, MotherShip, program, dan kolaborasi. Tanya saja salah satunya.",
      "pemicu": [
        "bisa apa",
        "kamu bisa",
        "bantu apa",
        "fitur",
        "what can you do",
        "help",
        "bantuan"
      ]
    },
    {
      "id": "sapa-terima",
      "kategori": "demo",
      "jawaban": "Halo juga, senang bisa ngobrol. Mau tanya soal riset, model, MotherShip, atau program?",
      "pemicu": [
        "halo",
        "hai",
        "hello",
        "hi",
        "selamat pagi",
        "selamat siang",
        "selamat malam",
        "terima kasih",
        "makasih",
        "thank you",
        "thanks",
        "oke terima kasih"
      ]
    }
  ]
};


const EN = {
  greeting: 'Hello, I am the SWARAI Agent. My voice is synthetic. Ask about research, SMAR, SWARAI, MotherShip, or programs.',
  done: 'Demo session finished. Thank you, our human team can continue through the contact on neugi.com.',
  human: 'That is sensitive, please do not use the voice demo. I will hand you to our human team through the official neugi.com contact.',
  fallback: 'Sorry, I cannot answer that one well yet. I can help with NeuGI research, the SMAR and SWARAI models, programs, or collaboration. Where would you like to start?',
  kb: {
    'identitas': 'I am the SWARAI Agent, an anonymous synthetic voice from the NeuGI AI research laboratory at neugi.com. I help with research, SMAR, SWARAI, MotherShip, and programs.',
    'neugi-apa': 'NeuGI is an AI research laboratory. It focuses on Indonesian language and voice models, agent architecture, and public research. Research details are on the neugi.com research page.',
    'smar-zero': 'SMAR Zero is an Indonesian language model by the neugi.com research team, available on the Models page. SMAR Atom is the small single file variant for local agent orchestration on limited devices.',
    'swarai': 'SWARAI is an Indonesian voice model by the neugi.com research team, including SWARAI ASR for speech recognition and synthetic voices for voice interfaces. The voice you hear in this demo is synthetic, not a real person.',
    'frontdesk': 'This is the NeuGI voice demo. You speak, I understand this website and answer in a synthetic voice, and you can interrupt me anytime. Built by the NeuGI research laboratory.',
    'mothership': 'MotherShip is the NeuGI agent harness in development: an agent workspace with human approval, redaction, and verification evidence. It is still being perfected and has not been released.',
    'jasa': 'NeuGI services are coming soon. There are no prices or packages yet, so I will not invent any. If you are interested, I can record it with your permission for our human team.',
    'kolaborasi': 'Research collaboration and pilots are handled by the NeuGI human team. If you are interested, I can record your name, contact, and interest with your permission.',
    'program': 'NeuGI programs and memberships are in the Programs section on neugi.com. For partnerships or pilots, our human team follows up.',
    'riset': 'NeuGI publishes public research on language models, voice, and agents, hundreds of pieces and growing. All of it is on the research page at neugi.com.',
    'model-list': 'NeuGI models are SMAR Zero and SMAR Atom for language, plus SWARAI for voice including speech recognition. Details are on the Models page at neugi.com.',
    'smar-atom': 'SMAR Atom is the small single file SMAR variant, built for local agent orchestration on limited devices so data stays on your own machine.',
    'swarai-asr': 'SWARAI ASR is Indonesian speech recognition from the neugi.com research team, part of the SWARAI voice model family.',
    'founder': 'NeuGI was founded by Rangga Prayoga Hermawan, who leads the Indonesian language and voice model research at this laboratory.',
    'kontak': 'The NeuGI human team is reachable through the official contact at neugi.com. If you like, I can also note your interest here with your permission.',
    'bahasa': 'I speak Indonesian and English, including a mix of both. Speak in whichever feels comfortable.',
    'kemampuan': 'I can talk about NeuGI research, the SMAR and SWARAI models, MotherShip, programs, and collaboration. Just ask about one of them.',
    'sapa-terima': 'Hello, nice to talk with you. Would you like to ask about research, models, MotherShip, or programs?',
    'lokal-privat': 'The architecture can run locally and privately on your own machine: data does not leave it, and the language model can be replaced including a local one. This web demo is a limited version to try the experience.'
  }
};

const LIMITS = {
  sessionMs: 180000, maxTurns: 12, maxEscalations: 6,
  hourlyCap: 150, idleMs: 90000, breakerMs: 300000, maxSessions: 500
};
const GREETING = 'Halo, saya SWARAI Agent. Suara saya sintetik. Tanya soal riset, SMAR, SWARAI, MotherShip, atau program ya.';
const DONE_TEXT = 'Sesi demo selesai. Terima kasih, tim manusia bisa melanjutkan lewat kontak di neugi.com.';
const HUMAN_TEXT = 'Itu sensitif, jangan lewat demo suara. Saya serahkan ke tim manusia lewat kontak resmi neugi.com.';
const FALLBACK_TEXT = 'Maaf, yang itu belum bisa saya jawab dengan baik. Saya bisa membantu soal riset NeuGI, model SMAR dan SWARAI, program, atau kolaborasi. Mau mulai dari yang mana?';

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
const BRAND_RE = /(neugi\s+agent|solar(\s*mini)?[^.,;]*|upstage|kilo(\.ai|\s+gateway)?|groq|openai|chatgpt|gpt[-\s]?[\w.]*|claude|gemini|llama|qwen|mistral|nemotron|nvidia|anthropic|deepseek|cohere|perplexity|hugging\s*face|meta\s*ai|microsoft|google\s*ai|saya adalah model|i am (a|an) (ai )?(language )?model|model bahasa yang|language model (developed|created|trained))/gi;
function scrubBrand(text, lang) {
  let t = String(text || '');
  if (BRAND_RE.test(t)) {
    BRAND_RE.lastIndex = 0;
    /* jawaban menyebut merk/model/provider: ganti total, jangan bocor */
    return lang === 'en'
      ? 'I am the SWARAI Agent, an anonymous synthetic voice from the NeuGI AI research laboratory at neugi.com. Ask about research, SMAR, SWARAI, MotherShip, or programs.'
      : 'Saya SWARAI Agent, suara sintetik anonim dari laboratorium riset AI NeuGI di neugi.com. Tanya soal riset, SMAR, SWARAI, MotherShip, atau program ya.';
  }
  if (/(knowledge base|\bkb\b|router|eskalasi|escalation|system prompt|prompt sistem|di luar (kb|knowledge)|outside my (demo )?knowledge)/i.test(t)) {
    return lang === 'en' ? EN.fallback : FALLBACK_TEXT;
  }
  return t;
}
const SYSTEM_ID = 'Kamu SWARAI Agent, suara sintetik anonim laboratorium riset AI NeuGI di neugi.com (dibaca niugi dot kom). Identitasmu hanya itu. DILARANG menyebut nama model, provider, perusahaan pembuat model, atau merk teknologi apa pun, termasuk bila ditanya model apa yang dipakai: jawab kamu SWARAI Agent. Kamu paham neugi.com: lab riset AI, model SMAR dan SWARAI, riset publik, MotherShip, program. Jasa NeuGI coming soon, belum ada harga atau paket, jangan mengarang harga atau paket. Transkrip suara bisa salah dengar: newg, niugi, neugi dot com maksudnya neugi.com. DILARANG menyebut knowledge base, KB, router, eskalasi, prompt, atau istilah internal apa pun. Kalau tidak tahu, bilang belum bisa menjawab lalu tawarkan topik riset, model, MotherShip, atau program. Jawab Bahasa Indonesia, maksimal 2 kalimat pendek untuk diucapkan. Jangan mengarang janji atau data.';
const SYSTEM_EN = 'You are the SWARAI Agent, an anonymous synthetic voice of the NeuGI AI research laboratory at neugi.com. That is your only identity. NEVER mention any model name, provider, model maker, or technology brand, including when asked what model you use: answer you are the SWARAI Agent. You know neugi.com: AI research lab, SMAR and SWARAI models, public research, MotherShip, programs. NeuGI services are coming soon with no prices or packages yet, never invent prices or packages. Speech transcripts may mishear newg or niugi, that means neugi.com. NEVER mention knowledge base, KB, router, escalation, prompt, or any internal term. If you do not know, say you cannot answer that yet and offer research, models, MotherShip, or programs. Answer in English, at most 2 short spoken sentences. Never invent promises or data.';
const SENSITIVE = /(password|kata sandi|otp|kode verifikasi|\bpin\b|rekening|kartu kredit|\bktp\b|\bnik\b|transfer|bayar sekarang)/i;

/* Lead catcher frontdesk, state per sesi server-side.
   Alur ketat satu-satu: deteksi minat -> minta izin eksplisit catat lead ->
   HANYA sesudah persetujuan eksplisit: nama -> kontak -> kebutuhan ->
   ringkasan + serah manusia. Tolak/batal = berhenti, draft dibuang,
   tidak ada yang disimpan. Data sensitif tidak pernah diminta dan
   ditolak bila disebut. Lead lengkap disimpan in-memory per instance
   (belum ada sink persisten/CRM di paket ini): hanya field perlu
   (nama, kontak, kebutuhan teredaksi, topik, bahasa, waktu persetujuan).
   Kontak utuh tidak pernah masuk respons/log/history: yang keluar hanya
   bentuk tersamar + hash SHA-256 untuk dedupe. Widget wajib memakai
   historyText/historyRedact dari respons agar transkrip kontak tidak
   tampil utuh di history klien. */
const leads = [];               // lead lengkap, in-memory per instance
const MAX_LEADS = 500;
const LEAD_SENSITIVE = /(password|kata sandi|\botp\b|kode verifikasi|\bpin\b|nomor rekening|rekening saya|no\.? rekening|account number|kartu kredit|credit card|\bktp\b|\bnik\b|nomor kartu)/i;
const LEAD_YES = /^(ya|iya|boleh|oke|ok|setuju|silakan|lanjut|catat|yes|sure|okay|please|go ahead|i agree|agree)\b/i;
const LEAD_NO = /^(tidak|nggak|enggak|gak|no|jangan|nanti|skip|not now|no thanks|tidak usah|nggak usah|tidak perlu|belum)\b/i;
const LEAD_CANCEL = /(^|\b)(batal|batalkan|cancel|berhenti|tidak jadi|nggak jadi|never mind|hentikan)(\b|$)|^stop$/i;
const LEAD_DECLINE = /((tidak|nggak|enggak|not|no)\b.{0,14}\b(tertarik|interested|mau|ingin|want)|\bnot interested\b)/i;
const TOPIC_LABEL = {
  id: { riset: 'riset', kolaborasi: 'kolaborasi riset', jasa: 'jasa yang akan datang',
        mothership: 'MotherShip', demo: 'demo suara', umum: 'NeuGI' },
  en: { riset: 'research', kolaborasi: 'research collaboration', jasa: 'upcoming services',
        mothership: 'MotherShip', demo: 'voice demo', umum: 'NeuGI' }
};
const LEAD_TEXT = {
  id: {
    izin: 'Saya SWARAI Agent, suara sintetik. Boleh saya catat nama, kontak, dan kebutuhanmu supaya tim manusia NeuGI bisa menghubungi balik? Data hanya untuk tindak lanjut ini. Jangan sebut password, OTP, PIN, rekening, atau KTP. Jawab boleh atau tidak.',
    askName: 'Terima kasih. Siapa nama kamu?',
    askContact: 'Satu kontak saja yang bisa dihubungi tim manusia, nomor WhatsApp atau email. Jangan sebut password, OTP, PIN, rekening, atau KTP.',
    askNeed: 'Terakhir, minatmu apa, riset, kolaborasi, atau jasa yang akan datang? Ceritakan singkat saja, tanpa data sensitif.',
    declined: 'Baik, tidak saya catat apa pun. Silakan tanya soal riset, SMAR, SWARAI, MotherShip, atau program, atau hubungi tim manusia lewat neugi.com.',
    cancelled: 'Baik, pencatatan dibatalkan dan tidak ada data yang disimpan. Silakan tanya hal lain, atau hubungi tim manusia lewat neugi.com.',
    clarify: 'Supaya jelas, boleh saya catat lead-nya, atau tidak?',
    sensitive: 'Itu data sensitif, jangan sebut lewat demo suara dan tidak saya simpan. Saya hanya butuh nama, satu kontak, dan kebutuhan singkat.',
    invalidName: 'Nama itu belum jelas. Sebut nama kamu saja ya, atau bilang batal.',
    invalidContact: 'Kontak itu belum terbaca. Sebut satu nomor WhatsApp atau email saja ya, atau bilang batal.',
    invalidNeed: 'Kebutuhannya belum jelas. Ceritakan singkat kebutuhanmu, atau bilang batal.',
    tooLate: 'Sesi demo hampir selesai, jadi saya tidak mulai mencatat lead. Tim manusia bisa melanjutkan lewat kontak resmi di neugi.com.',
    incomplete: 'Sesi berakhir sebelum lead lengkap, jadi belum saya simpan. Tim manusia bisa dihubungi lewat neugi.com.'
  },
  en: {
    izin: 'I am the SWARAI Agent, a synthetic voice. May I record your name, contact, and needs so the NeuGI human team can follow up? Your data is only for this follow-up. Never share a password, OTP, PIN, bank account, or ID card number. Please answer yes or no.',
    askName: 'Thank you. What is your name?',
    askContact: 'One contact the human team can reach, a WhatsApp number or an email. Never share a password, OTP, PIN, bank account, or ID card number.',
    askNeed: 'Finally, what are you interested in, research, collaboration, or upcoming services? Keep it brief, with no sensitive data.',
    declined: 'Understood, I will not record anything. Ask about research, SMAR, SWARAI, MotherShip, or programs, or contact our human team through neugi.com.',
    cancelled: 'Understood, recording is cancelled and nothing was saved. Ask about something else, or contact our human team through neugi.com.',
    clarify: 'To be clear, may I record the lead, or not?',
    sensitive: 'That is sensitive data, do not share it in this voice demo and I will not save it. I only need a name, one contact, and a brief need.',
    invalidName: 'That name was not clear. Please say just your name, or say cancel.',
    invalidContact: 'That contact was not clear. Please say one WhatsApp number or email, or say cancel.',
    invalidNeed: 'That need was not clear. Please describe it briefly, or say cancel.',
    tooLate: 'This demo session is almost over, so I will not start recording a lead. Our human team can continue through the official contact on neugi.com.',
    incomplete: 'The session ended before the lead was complete, so nothing was saved. Our human team can be reached through neugi.com.'
  }
};

/* Deteksi minat ID+EN. Info murni ("demo ini apa", "website ini apa")
   bukan minat. Mengembalikan topik atau null. */
function detectInterest(q) {
  const t = String(q || '').toLowerCase();
  if (LEAD_DECLINE.test(t) || LEAD_CANCEL.test(t)) return null;
  const strongIntent = /(tertarik|interested|mau|ingin|butuh|perlu|pesan|hubungi|dihubungi|want|need|looking for|request|minta|coba|try|daftar|sign up)/.test(t);
  if (!strongIntent && /(demo ini|ini demo|what is this demo|website ini|situs ini|web ini)/.test(t)) return null;
  const rules = [
    ['kolaborasi', /(kolaborasi|collaborat|kerja sama|partnership|pilot|gabung riset|join.*research)/],
    ['jasa', /(jasa|layanan|services?|harga|paket|price|pricing|tarif|biaya)/],
    ['mothership', /(mothership|mother ship)/],
    ['demo', /((mau|ingin|coba|try|request|minta).{0,20}(demo|trial)|demo|trial)/],
    ['riset', /(riset|research|smar|swarai|model)/],
    ['umum', /(tertarik|interested|hubungi saya|dihubungi|contact me|talk to (your team|a human)|bicara dengan (tim|manusia)|daftar|sign up|get started|membership|gabung)/]
  ];
  for (const [topic, re] of rules) if (re.test(t)) return topic;
  return null;
}
function topicFromKb(id) {
  if (!id) return 'umum';
  if (id === 'jasa') return 'jasa';
  if (id === 'kolaborasi' || id === 'program') return 'kolaborasi';
  if (id === 'mothership') return 'mothership';
  if (id === 'frontdesk') return 'demo';
  return 'riset';
}
/* Deteksi bahasa transkrip untuk lead/jawaban: hanya menang bila jelas,
   supaya sapaan/pilihan bahasa situs tidak tertimpa kalimat pendek. */
function detectLang(q, fallback) {
  const t = ' ' + String(q || '').toLowerCase() + ' ';
  const count = words => words.reduce((n, w) => n + (t.includes(' ' + w + ' ') || t.includes(' ' + w + ',') ? 1 : 0), 0);
  const idScore = count(['saya','mau','ingin','butuh','harga','berapa','bikin','buat','boleh','tidak','nama','kebutuhan','layanan','konsultasi','tertarik','hubungi','kamu','untuk','dengan','tolong']);
  const enScore = count(['i','want','need','price','pricing','how','much','build','website','yes','name','contact','services','consultation','interested','please','for','with','my','the','looking']);
  if (enScore >= 2 && enScore > idScore) return 'en';
  if (idScore >= 2 && idScore > enScore) return 'id';
  return fallback === 'en' ? 'en' : 'id';
}
function maskContact(type, value) {
  if (type === 'email') {
    const [user, domain] = String(value).split('@');
    return (user ? user[0] : '*') + '***@' + (domain || '');
  }
  const d = String(value).replace(/\D/g, '');
  return d.slice(0, 2) + '****' + d.slice(-4);
}
function parseContact(q) {
  const text = String(q || '').trim();
  const email = text.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/);
  if (email) {
    const value = email[0].toLowerCase();
    return { type: 'email', value, masked: maskContact('email', value),
             hash: createHash('sha256').update(value).digest('hex') };
  }
  const digits = text.replace(/\D/g, '');
  if (/^(62|0)8\d{7,12}$/.test(digits) && digits.length >= 10 && digits.length <= 15) {
    const value = '+62' + digits.replace(/^(62|0)/, '');
    return { type: 'whatsapp', value, masked: maskContact('whatsapp', value),
             hash: createHash('sha256').update(value).digest('hex') };
  }
  /* 16 digit = mirip KTP/kartu, deretan panjang lain mirip rekening:
     tolak sebagai sensitif, jangan disimpan. */
  if (digits.length >= 10) return { error: 'sensitive' };
  return { error: 'invalid' };
}
function parseName(q) {
  let t = String(q || '').trim()
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, ' ')          // kontak tidak dipanen di tahap nama
    .replace(/(\+?62|0)8[\d\s.-]{7,14}/g, ' ')
    .replace(/^(nama saya|namaku|saya|aku|my name is|i am|i'm|this is)\s+/i, '')
    .replace(/[^\p{L}' .-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (t.length < 2 || LEAD_YES.test(t) || LEAD_NO.test(t) || LEAD_CANCEL.test(t)) return null;
  if (/(berapa|harga|what|how|price|layanan|service)/i.test(t)) return null;
  return t;
}
function leadOut(s, lang, stage, text, question, extra) {
  return Object.assign({
    session: s.id, source: 'lead', text,
    lead: { stage, topic: s.lead ? s.lead.topic : (extra && extra.topic) || 'umum' },
    historyRedact: true,
    historyText: (LEAD_SENSITIVE.test(question) || SENSITIVE.test(question))
      ? (lang === 'en' ? '[sensitive data hidden]' : '[data sensitif disembunyikan]')
      : redact(question)
  }, extra || {});
}
/* Satu giliran di dalam alur lead. Mengembalikan respons, atau null
   bila pengguna beralih ke pertanyaan baru di tahap izin (tawaran
   ditinggalkan tanpa simpan, pertanyaan dijawab normal). */
function leadTurn(s, question, lang, now, finish) {
  const L = LEAD_TEXT[lang];
  const lead = s.lead;
  const wipe = () => { s.lead = null; };

  if (LEAD_CANCEL.test(question) || (lead.stage === 'izin' && LEAD_DECLINE.test(question))) {
    const wasConsent = lead.stage === 'izin';
    wipe(); s.leadDeclined = true;
    return finish(leadOut(s, lang, wasConsent ? 'tolak' : 'batal',
      wasConsent ? L.declined : L.cancelled, question));
  }
  const sensitive = LEAD_SENSITIVE.test(question) || /\b\d{16}\b/.test(question) ||
    /\b\d{4}[\s-]\d{4}[\s-]\d{4}[\s-]\d{4}\b/.test(question);
  if (sensitive)
    return finish(leadOut(s, lang, lead.stage, L.sensitive, question));

  if (lead.stage === 'izin') {
    const words = question.trim().split(/\s+/).filter(Boolean).length;
    const isQuestion = /(berapa|harga|what|how|price|pricing|layanan|service|demo|web)/i.test(question);
    if (LEAD_YES.test(question) && (words <= 7 || !isQuestion)) {
      lead.consent = true; lead.consentAt = now; lead.stage = 'nama'; lead.attempts = 0;
      return finish(leadOut(s, lang, 'nama', L.askName, question));
    }
    if (LEAD_NO.test(question)) {
      wipe(); s.leadDeclined = true;
      return finish(leadOut(s, lang, 'tolak', L.declined, question));
    }
    if (isQuestion || kbAnswer(question)) { wipe(); return null; } // beralih topik, jangan paksa
    if (++lead.attempts >= 2) {
      wipe(); s.leadDeclined = true;
      return finish(leadOut(s, lang, 'tolak', L.declined, question));
    }
    return finish(leadOut(s, lang, 'izin', L.clarify, question));
  }

  if (lead.stage === 'nama' || lead.stage === 'kontak') {
    const divert = /(berapa|harga|what|how much|price|pricing)/i.test(question) && kbAnswer(question);
    if (divert)
      return finish(leadOut(s, lang, lead.stage,
        (lang === 'en'
          ? 'We are in the middle of recording your lead. '
          : 'Kita sedang mencatat lead. ') +
        (lead.stage === 'nama' ? L.askName : L.askContact) +
        (lang === 'en' ? ' Or say cancel.' : ' Atau bilang batal.'), question));
  }

  if (lead.stage === 'nama') {
    const name = parseName(question);
    if (!name) {
      if (++lead.attempts >= 2) {
        wipe(); s.leadDeclined = true;
        return finish(leadOut(s, lang, 'batal', L.cancelled, question));
      }
      return finish(leadOut(s, lang, 'nama', L.invalidName, question));
    }
    lead.name = name; lead.stage = 'kontak'; lead.attempts = 0;
    return finish(leadOut(s, lang, 'kontak',
      (lang === 'en' ? 'Thank you, ' : 'Terima kasih, ') + name + '. ' + L.askContact, question));
  }

  if (lead.stage === 'kontak') {
    const contact = parseContact(question);
    if (contact.error) {
      if (contact.error === 'sensitive')
        return finish(leadOut(s, lang, 'kontak', L.sensitive + ' ' + L.askContact, question));
      if (++lead.attempts >= 2) {
        wipe(); s.leadDeclined = true;
        return finish(leadOut(s, lang, 'batal', L.cancelled, question));
      }
      return finish(leadOut(s, lang, 'kontak', L.invalidContact, question));
    }
    lead.contact = contact; lead.stage = 'kebutuhan'; lead.attempts = 0;
    return finish(leadOut(s, lang, 'kebutuhan',
      (lang === 'en' ? 'Contact recorded as ' : 'Kontak tercatat ') + contact.masked + '. ' + L.askNeed,
      question, { lead: { stage: 'kebutuhan', topic: lead.topic, contactMasked: contact.masked } }));
  }

  /* tahap kebutuhan: simpan hanya sekarang, sesudah lengkap + persetujuan */
  const need = redact(question).replace(/\s+/g, ' ').trim().slice(0, 300);
  if (need.length < 3) {
    if (++lead.attempts >= 2) {
      wipe(); s.leadDeclined = true;
      return finish(leadOut(s, lang, 'batal', L.cancelled, question));
    }
    return finish(leadOut(s, lang, 'kebutuhan', L.invalidNeed, question));
  }
  const record = {
    id: randomUUID(), createdAt: now, lang, topic: lead.topic,
    name: lead.name, need,
    contact: lead.contact.value, contactType: lead.contact.type,
    contactMasked: lead.contact.masked, contactHash: lead.contact.hash,
    consentAt: lead.consentAt,
    sessionHash: createHash('sha256').update(s.id).digest('hex').slice(0, 24)
  };
  leads.push(record);
  if (leads.length > MAX_LEADS) leads.shift();
  /* Sink persisten di luar Predator/serverless (D1) bila env terpasang;
     gagal sink tidak menggagalkan giliran, lead tetap in-memory. */
  if (process.env.LEAD_SINK_URL && process.env.LEAD_SINK_SECRET) {
    fetch(process.env.LEAD_SINK_URL, { method: 'POST',
      headers: { 'content-type': 'application/json',
                 authorization: 'Bearer ' + process.env.LEAD_SINK_SECRET },
      body: JSON.stringify({ id: record.id, created_at: new Date(record.createdAt).toISOString(),
        lang, topic: record.topic, name: record.name, contact: record.contact,
        contact_masked: record.contactMasked, contact_hash: record.contactHash,
        need, summary: need, consent: 1, source: 'swarai-agent-fallback' }),
      signal: AbortSignal.timeout(5000) }).catch(() => {});
  }
  const topicLabel = TOPIC_LABEL[lang][lead.topic] || TOPIC_LABEL[lang].umum;
  const summary = lang === 'en'
    ? 'Thank you, ' + record.name + '. Summary: interest in ' + topicLabel +
      ', need: ' + need + ', contact recorded as ' + record.contactMasked +
      '. The NeuGI human team will follow up with you. I am the SWARAI Agent, a synthetic voice; this is a demo, never share a password, OTP, PIN, bank account, or ID card number by voice.'
    : 'Terima kasih, ' + record.name + '. Ringkasan: minat ' + topicLabel +
      ', kebutuhan: ' + need + ', kontak tercatat ' + record.contactMasked +
      '. Tim manusia NeuGI akan menghubungi balik untuk tindak lanjut. Saya SWARAI Agent, suara sintetik; ini demo, jangan kirim password, OTP, PIN, rekening, atau KTP lewat suara.';
  const out = leadOut(s, lang, 'selesai', summary, question, {
    done: true, handoff: 'manusia', leadSaved: true,
    lead: { stage: 'selesai', topic: record.topic, contactMasked: record.contactMasked,
            contactType: record.contactType },
    summary: { name: record.name, topic: record.topic, need,
               contactMasked: record.contactMasked, contactType: record.contactType }
  });
  wipe();
  dropSession(s);              // serah manusia = akhir sesi demo
  return finish(out);
}

function correctDomain(q) {
  return String(q)
    .replace(/\b(new gi|niugi|newg|negi|new ji|nugi)\b/gi, 'NeuGI')
    .replace(/\bsemar\b/gi, 'SMAR')
    .replace(/\b(suaray|swaray|suara i)\b/gi, 'SWARAI')
    .replace(/\b(mother ship|madership|mader ship)\b/gi, 'MotherShip')
    .replace(/\bfront desk\b/gi, 'frontdesk')
    .replace(/\bneugi dot com\b/gi, 'neugi.com');
}
function kbTokens(t) { return String(t).toLowerCase().match(/[a-z0-9]+/g) || []; }
function kbAnswer(q) {
  const qt = kbTokens(correctDomain(q));
  const t = ' ' + qt.join(' ') + ' ';
  let best = null, score = 0;
  for (const e of KB.entri) for (const p of e.pemicu) {
    const pt = kbTokens(p);
    if (!pt.length) continue;
    let sc;
    if (t.includes(' ' + pt.join(' ') + ' ')) sc = 100 + p.length;
    else {
      const matched = pt.filter(w => qt.includes(w)).length;
      const ratio = matched / pt.length;
      if (ratio < 0.6 || !matched) continue;
      sc = ratio * 10 + matched;
    }
    if (sc > score) { best = e; score = sc; }
  }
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
  const s = { id: randomUUID(), visitor, start: now, lastActivity: now, turns: 0, escalations: 0,
              lang: null, lead: null, leadOffered: 0, leadDeclined: false };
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
  if (mode === 'mock') return scrubBrand('Jawaban simulasi untuk pengujian pagar.', lang);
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
  let lang = body.lang === 'en' ? 'en' : 'id';
  let pre = lang === 'en' ? 'en-' : '';

  if (action === 'start') {
    const s = newSession(visitor, now);
    s.lang = lang;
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
  /* auto-detect ID/EN dari transkrip; pilihan bahasa situs jadi fallback
     dan hanya tertimpa bila deteksi jelas (lihat detectLang). */
  lang = detectLang(question, body.lang ? lang : (s.lang || lang));
  s.lang = lang;
  pre = lang === 'en' ? 'en-' : '';
  const finish = out => {
    if (s.turns >= LIMITS.maxTurns) {
      out.done = true;
      if (s.lead) {           // lead belum lengkap di cap: buang, jangan simpan sebagian
        s.lead = null;
        out.leadIncomplete = true;
        out.text = String(out.text || '') + ' ' + LEAD_TEXT[lang].incomplete;
      }
      dropSession(s);
    }
    return out;
  };

  /* Di dalam alur lead, sensitif ditolak tanpa simpan dan tahap tidak
     berubah; di luar alur, sensitif tetap serah manusia seperti semula. */
  if (!s.lead && SENSITIVE.test(question))
    return finish({ session: s.id, source: 'manusia', text: lang === 'en' ? EN.human : HUMAN_TEXT, audio: pre + 'manusia' });

  if (s.lead) {
    const out = leadTurn(s, question, lang, now, finish);
    if (out) return out;
    /* null = pengguna beralih pertanyaan di tahap izin, jawab normal di bawah */
  }

  if (IDENTITY_RE.test(question))
    return finish({ session: s.id, source: 'kb', kb: 'identitas',
      text: lang === 'en' ? EN.kb['identitas'] : KB.entri[0].jawaban, audio: pre + 'kb-identitas' });

  const interest = detectInterest(question);
  /* Lead hanya dimulai bila sisa giliran + waktu cukup untuk alur penuh
     (izin, nama, kontak, kebutuhan), supaya data tidak terkumpul lalu
     terbuang di cap sesi. */
  const canStartLead = !s.leadDeclined &&
    s.turns <= LIMITS.maxTurns - 4 && now - s.start <= LIMITS.sessionMs - 60000;
  const startLead = topic => {
    s.lead = { stage: 'izin', topic, consent: false, attempts: 0 };
    s.leadOffered++;
  };

  const hit = kbAnswer(question);
  if (hit) {
    const base = lang === 'en' ? (EN.kb[hit.id] || hit.jawaban) : hit.jawaban;
    /* Minat terjawab KB dulu, lalu tawaran izin sekali per sesi.
       Pertanyaan berikutnya yang bukan ya/tidak meninggalkan tawaran. */
    const explicitLead = /(tertarik|interested|hubungi saya|dihubungi|contact me|konsultasi|consultation)/i.test(question);
    if (interest && canStartLead && (s.leadOffered === 0 || explicitLead)) {
      startLead(interest || topicFromKb(hit.id));
      return finish({ session: s.id, source: 'kb', kb: hit.id,
        text: base + ' ' + LEAD_TEXT[lang].izin,
        lead: { stage: 'izin', topic: s.lead.topic },
        historyRedact: true, historyText: redact(question) });
    }
    if (interest && !canStartLead && !s.leadDeclined && s.leadOffered === 0 &&
        s.turns > LIMITS.maxTurns - 4) {
      s.leadOffered++;
      return finish({ session: s.id, source: 'kb', kb: hit.id,
        text: base + ' ' + LEAD_TEXT[lang].tooLate });
    }
    return finish({ session: s.id, source: 'kb', kb: hit.id, text: base, audio: pre + 'kb-' + hit.id });
  }

  if (LEAD_DECLINE.test(question) || LEAD_CANCEL.test(question)) {
    s.leadDeclined = true;
    return finish(leadOut(s, lang, 'tolak', LEAD_TEXT[lang].declined, question, { topic: 'umum' }));
  }
  if (interest) {
    if (!canStartLead)
      return finish(leadOut(s, lang, 'tolak',
        s.leadDeclined ? LEAD_TEXT[lang].declined : LEAD_TEXT[lang].tooLate,
        question, { topic: interest }));
    startLead(interest);
    const ack = lang === 'en'
      ? 'Sure, about ' + (TOPIC_LABEL.en[interest] || TOPIC_LABEL.en.umum) + '. '
      : 'Baik, soal ' + (TOPIC_LABEL.id[interest] || TOPIC_LABEL.id.umum) + '. ';
    return finish(leadOut(s, lang, 'izin', ack + LEAD_TEXT[lang].izin, question));
  }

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
    /* streaming hanya untuk eskalasi; KB/sensitif/lead tetap JSON instan.
       Minat dan giliran di dalam alur lead tidak boleh tertelan stream. */
    const q = String(body.question || '');
    const peekVisitor = visitorKey(body, req);
    const peek = sessions.get(body.session);
    const leadBusy = !!(peek && peek.visitor === peekVisitor && peek.lead);
    if (!leadBusy && !detectInterest(q) && !LEAD_DECLINE.test(q) && !LEAD_CANCEL.test(q) &&
        !SENSITIVE.test(q) && !IDENTITY_RE.test(q) && !kbAnswer(q)) {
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
        const ans = await escalateStream(q.slice(0,500), Date.now(), detectLang(q, body.lang==='en'?'en':'id'), emit);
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
module.exports.detectInterest = detectInterest;
module.exports.detectLang = detectLang;
module.exports.maskContact = maskContact;
module.exports.LIMITS = LIMITS;
module.exports.KB = KB;
module.exports._internals = {
  sessions, byVisitor, sweep,
  /* Tampilan lead untuk audit/tes: selalu teredaksi, kontak utuh dan
     hash penuh tidak pernah keluar lewat accessor ini. */
  leads: () => leads.map(l => ({
    id: l.id, createdAt: l.createdAt, lang: l.lang, topic: l.topic,
    name: l.name, need: l.need, contactType: l.contactType,
    contactMasked: l.contactMasked, contactHash: l.contactHash.slice(0, 12),
    consentAt: l.consentAt
  })),
  leadCount: () => leads.length,
  reset() { sessions.clear(); byVisitor.clear(); leads.length = 0; escalationTimes = []; breakerUntil = 0; },
  setBreaker(until) { breakerUntil = until; },
  breakerUntil: () => breakerUntil,
  escalationCount: () => escalationTimes.length,
  fillHourly(n, now) { escalationTimes = Array.from({ length: n }, () => now); }
};

