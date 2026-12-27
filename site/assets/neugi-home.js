const CREW=[
 ["Rangga","#A3FF00","Owner","Owner"],["Oto","#EDE9E3","CEO / Orkestrator","CEO / Orchestrator"],
 ["Beto","#f97316","CTO","CTO"],["Deto","#64748b","Support","Support"],
 ["Zeto","#f87171","Keamanan","Security"],["Neto","#2dd4bf","Revenue","Revenue"],
 ["Geto","#9a9ab0","Tutorial & Riset","Tutorials & Research"],["Leto","#f472b6","Junior Builder","Junior Builder"],
 ["Ceto","#3b82c4","Sales","Sales"],["Seto","#ff7f50","Housekeeping","Housekeeping"],
 ["Meto","#16a34a","Lead Newsroom","Newsroom Lead"],["Atharia","#a855f7","Bounty & Audit","Bounty & Audit"],
 ["Reto","#ef4444","Builder","Builder"]];
const FAQ=[
 {id_q:"Apa itu NeuGI?",en_q:"What is NeuGI?",
  id_a:"NeuGI adalah Laboratorium Riset AI yang didirikan Rangga Prayoga Hermawan pada 2025. Fokusnya AI lokal dan terbuka untuk Indonesia: model, framework agen, suara, riset publik, dan produk yang bisa diperiksa buktinya. Prinsipnya sederhana, riset dulu, klaim belakangan.",
  en_a:"NeuGI is an AI Research Laboratory founded by Rangga Prayoga Hermawan in 2025. Its focus is local, open AI for Indonesia: models, agent frameworks, voice, public research, and products whose evidence can be checked. The principle is simple: research first, claims later."},
 {id_q:"Apa hubungan NeuGI, SMAR, dan SWARAI?",en_q:"How do NeuGI, SMAR, and SWARAI relate?",
  id_a:"SMAR adalah lini model dan framework agen NeuGI. SWARAI adalah lini suaranya, model suara Bahasa Indonesia dan Inggris. Keduanya bagian dari satu ekosistem: framework yang berpikir, model yang bisa diganti, dan suara yang bisa dipilih.",
  en_a:"SMAR is NeuGI's model and agent framework line. SWARAI is its voice line, an Indonesian and English voice model. Both are part of one ecosystem: a framework that thinks, a model that can be swapped, and a voice that can be chosen."},
 {id_q:"Apa beda SMAR Zero dan SMAR Atom?",en_q:"What is the difference between SMAR Zero and SMAR Atom?",
  id_a:"SMAR Zero adalah varian ringan sebesar 3,46 GB yang sudah bisa diunduh dan dijalankan di perangkat Anda sendiri. SMAR Atom adalah otak orchestrator di dalam framework agentic edge, dengan translator dua arah Indonesia-Inggris. Kandidat Atom sudah lolos gate internal, rilis publiknya menunggu keputusan.",
  en_a:"SMAR Zero is the lightweight 3.46 GB variant that can already be downloaded and run on your own device. SMAR Atom is the orchestrator brain inside the edge agentic framework, with a two-way Indonesian-English translator. The Atom candidate has passed its internal gate; public release awaits a decision."},
 {id_q:"SWARAI sekarang sampai mana?",en_q:"Where is SWARAI now?",
  id_a:"Satu suara utama SWARAI sudah berjalan. Training lanjutan sedang disiapkan untuk keluarga 18 suara unik, masing-masing dengan bahan sekitar 4 jam berlisensi bersih. Suara yang belum lolos QA tidak akan dirilis hanya demi mengejar jumlah.",
  en_a:"One main SWARAI voice is already running. Further training is being prepared for a family of 18 unique voices, each with about 4 hours of cleanly licensed material. Voices that have not passed QA will not be released just to chase numbers."},
 {id_q:"Apa saja yang sudah bisa dicoba publik?",en_q:"What can the public already try?",
  id_a:'DigiDam, game khodam digital 3D, live versi R143 di <a href="https://digidam.neugi.com">digidam.neugi.com</a>. Rekap 2026, alat rekap tahun untuk kreator dan UMKM, live di <a href="https://rekap-2026.netlify.app">rekap-2026.netlify.app</a>. Riset publik terbaru ada di halaman <a href="/riset">Riset</a>.',
  en_a:'DigiDam, a 3D digital khodam game, is live at version R143 on <a href="https://digidam.neugi.com">digidam.neugi.com</a>. Rekap 2026, a year-in-review tool for creators and small businesses, is live at <a href="https://rekap-2026.netlify.app">rekap-2026.netlify.app</a>. The latest public research is on the <a href="/riset">Research</a> page.'},
 {id_q:"Apakah kode NeuGI terbuka?",en_q:"Is NeuGI code open?",
  id_a:'Sebagian ya. Perkakas audit dengan bukti yang bisa diperiksa, termasuk Continuity Auditor, Squad Brain Audit, Sales History Auditor, dan Slippage Audit, terbuka di <a href="https://github.com/neugi-lab">github.com/neugi-lab</a> lengkap dengan hasil dan CI. Komponen yang belum siap dibuka tidak kami klaim terbuka.',
  en_a:'Partly, yes. Audit tools with checkable evidence, including Continuity Auditor, Squad Brain Audit, Sales History Auditor, and Slippage Audit, are open at <a href="https://github.com/neugi-lab">github.com/neugi-lab</a> complete with results and CI. Components not ready to open are not claimed as open.'},
 {id_q:"Apakah sistem agen di Kantor 3D itu berjalan sungguhan?",en_q:"Does the agent system in the 3D Office really run?",
  id_a:"Yang ditampilkan adalah cuplikan nyata aktivitas tim riset, diperbarui berkala, bukan siaran langsung. Viewer-nya read-only, jadi pengunjung bisa melihat tanpa bisa mengubah apa pun.",
  en_a:"What is shown is a real snapshot of research team activity, updated periodically, not a live broadcast. The viewer is read-only, so visitors can watch without changing anything."},
 {id_q:"Bagaimana NeuGI menjaga keamanan dan mencegah agen menyimpang?",en_q:"How does NeuGI keep agents safe and on course?",
  id_a:"Lewat pemisahan tugas yang ketat antar agen, audit berkala, gerbang persetujuan untuk tindakan berisiko, dan prinsip local-first. Klaim hasil kerja harus punya bukti yang bisa diperiksa, bukan sekadar laporan agen.",
  en_a:"Through strict separation of duties between agents, periodic audits, approval gates for risky actions, and the local-first principle. Claims of finished work must carry checkable evidence, not just an agent report."},
 {id_q:"Bagaimana cara berkolaborasi dengan NeuGI?",en_q:"How can I collaborate with NeuGI?",
  id_a:'Kami terbuka untuk kolaborasi riset dan diskusi. Hubungi founder lewat <a href="mailto:rangga@neugi.com">rangga@neugi.com</a> atau media sosial <a href="https://www.instagram.com/rangga.p.h">@rangga.p.h</a>.',
  en_a:'We are open to research collaboration and discussion. Contact the founder via <a href="mailto:rangga@neugi.com">rangga@neugi.com</a> or social media <a href="https://www.instagram.com/rangga.p.h">@rangga.p.h</a>.'}];
const T={
id:{tagline:"Laboratorium Riset AI",nav_kantor:"Kantor 3D",nav_riset:"Riset",nav_proyek:"Proyek",nav_tentang:"Tentang",nav_arsip:"Arsip",nav_tamu:"Buku Tamu",
h1:'Kecerdasan Otonom Generasi Baru, <span class="hl">Sepenuhnya dalam Kendali Anda.</span>',
lede:"Kami meriset dan membangun ekosistem agentic AI local-first, dari agen otonom hingga model multibahasa SMAR, agar kecerdasan buatan bisa berjalan di perangkat Anda tanpa bergantung pada cloud pihak ketiga.",
hero_sub:"Riset terbuka: SMAR Zero 3,46 GB yang berjalan di perangkat, SWARAI suara Bahasa Indonesia, dan kantor 3D tim riset kami.",
cta_kantor:"Jelajahi Kantor 3D",cta_riset:"Baca Riset",t_riset:"Riset publik",t_crew:"Kru di kantor",t_since:"Didirikan",
viewer_chip:"Kantor 3D · hanya bisa dilihat",viewer_link:"Lihat halaman kantor",
eco_kicker:"EKOSISTEM & RISET",eco_h2:"Dari Riset Fundamental Menuju Infrastruktur AI Mandiri.",
proj1_h:"LLM yang Sedang Kami Bangun",
proj1_p:"SMAR dirancang untuk memahami bahasa Indonesia, Inggris, dan Arab dengan konteks lokal. Versi risetnya masih dikembangkan, sementara SMAR Zero, varian ringannya sebesar 3,46 GB, sudah bisa diunduh dan dijalankan di perangkat Anda.",
proj2_h:"Orkestrasi Agen untuk Riset dan Operasional",
proj2_p:"Laboratorium Riset AI menjalankan tim agen otonom dengan pembagian peran yang jelas, dari riset harian sampai audit keamanan, di bawah prinsip local-first dan kendali penuh pengguna.",
link_smar:"Lihat Models",link_riset_smar:"Baca Riset",
jurnal_kicker:"JURNAL & TELAAH HARIAN",jurnal_h2:"Riset AI, Ditampilkan Apa Adanya.",semua_riset:"Semua riset",
about_h2:"Riset dulu, klaim belakangan.",
about_p:"NEUGI (Neu General Intelligence) didirikan oleh Rangga Prayoga Hermawan tahun 2025, berangkat dari keyakinan bahwa masa depan kecerdasan buatan tidak boleh dimonopoli segelintir infrastruktur tertutup. Lewat laboratorium riset kami dan pengembangan SMAR, kami membangun fondasi AI yang terbuka untuk diuji, tangguh secara teknis, dan berdaulat di tangan penggunanya. Kami masih di awal jalan: yang kami janjikan adalah riset yang bisa diperiksa, bukan klaim yang tidak bisa dibuktikan.",
callout:"Didirikan 2025 · Solo founder · SMAR Zero 3,46 GB · SWARAI · DigiDam · webiz.id",
link_email:"Hubungi lewat email (rangga@neugi.com)",
smar_size:"3,46 GB",founder_role:"Pendiri · NEUGI",prog_aws_title:"AWS Activate Founders",prog_aws_sub:"Startup Program",prog_sec_title:"Keamanan",prog_repo_title:"Repositori Model",prog_amp_title:"Amplitude",prog_amp_sub:"Startup Program",foot_social:"Media sosial",foot_source:"Kode sumber",foot_source_caps:"KODE SUMBER",prog_h:"Program dan keanggotaan",prog_sub:"Hanya program yang sudah resmi diterima. Klaim mengikuti bukti, bukan sebaliknya.",
prog_aws:"NeuGI anggota AWS Activate Founders, program startup AWS untuk founder tahap awal. Programnya memberi akses infrastruktur cloud, panduan arsitektur, dukungan teknis, dan materi pelatihan buat membangun dan menskalakan produk. Di NeuGI, jalur ini menopang eksperimen agen lokal dan layanan riset kami.",prog_aws_proof:"Aktif sejak Desember 2026",
prog_sparcle:"Atharia tercatat di Hall of Fame keamanan untuk temuan pada ekstensi peramban.",prog_sparcle_proof:"Lihat Hall of Fame",
prog_hf:"Model NeuGI terbit publik: SMAR Zero, SWARAI, dan SWARAI ASR.",prog_hf_proof:"Lihat model publik",
prog_amp:"Member of the Amplitude Startup Program",prog_amp_proof:"Aktif sejak Desember 2026",prog_hoody:"Tested with Hoody. Agen NeuGI memakai komputer Linux Hoody untuk kerja desktop dan browser, infrastruktur yang match dengan riset agen otonom kami. Tautan referral: NeuGI bisa mendapat kredit server bila kamu daftar lewat tautan ini.",prog_hoody_proof:"Coba Hoody, tautan referral",prog_subq_sub:"MotherShip terkirim",prog_subq:"MotherShip terkirim ke SubQ pada 19 Desember 2026. Match karena otak agen lokal adalah inti riset NeuGI.",prog_subq_proof:"Lihat repositori",
founder_p:"Peneliti independen di balik SMAR dan NeuGI."},
en:{tagline:"AI Research Laboratory",nav_kantor:"3D Office",nav_riset:"Research",nav_proyek:"Projects",nav_tentang:"About",nav_arsip:"Archive",nav_tamu:"Guestbook",
h1:'Next-Generation Autonomous Intelligence, <span class="hl">Fully Under Your Control.</span>',
lede:"We research and build a local-first agentic AI ecosystem, from autonomous agents to the multilingual SMAR model, so artificial intelligence can run on your device without depending on third-party clouds.",
hero_sub:"Open research: SMAR Zero 3.46 GB running on-device, SWARAI Indonesian voice, and our research team's 3D office.",
cta_kantor:"Explore the 3D Office",cta_riset:"Read the Research",t_riset:"Public research",t_crew:"Office crew",t_since:"Founded",
viewer_chip:"3D Office · view only",viewer_link:"See the office page",
eco_kicker:"ECOSYSTEM & RESEARCH",eco_h2:"From Fundamental Research Toward Independent AI Infrastructure.",
proj1_h:"The LLM We Are Building",
proj1_p:"SMAR is designed to understand Indonesian, English, and Arabic with local context. Its research version is still in development, while SMAR Zero, the lightweight 3.46 GB variant, can already be downloaded and run on your device.",
proj2_h:"Agent Orchestration for Research and Operations",
proj2_p:"The AI Research Laboratory runs a team of autonomous agents with clear roles, from daily research to security audits, under local-first principles and full user control.",
link_smar:"See Models",link_riset_smar:"Read Research",
jurnal_kicker:"DAILY JOURNAL & REVIEWS",jurnal_h2:"AI Research, Shown As It Is.",semua_riset:"All research",
about_h2:"Research first, claims later.",
about_p:"NEUGI (Neu General Intelligence) was founded by Rangga Prayoga Hermawan in 2025, out of the conviction that the future of artificial intelligence must not be monopolized by a handful of closed infrastructures. Through our research laboratory and the development of SMAR, we build an AI foundation that is open to testing, technically resilient, and sovereign in its users' hands. We are still at the beginning: what we promise is research that can be checked, not claims that cannot be proven.",
callout:"Founded 2025 · Solo founder · SMAR Zero 3.46 GB · SWARAI · DigiDam · webiz.id",
link_email:"Contact by email (rangga@neugi.com)",
smar_size:"3.46 GB",founder_role:"Founder · NEUGI",prog_aws_title:"AWS Activate Founders",prog_aws_sub:"Startup Program",prog_sec_title:"Security",prog_repo_title:"Model Repository",prog_amp_title:"Amplitude",prog_amp_sub:"Startup Program",foot_social:"Social media",foot_source:"Source code",foot_source_caps:"SOURCE CODE",prog_h:"Programs and memberships",prog_sub:"Only programs officially accepted. Claims follow proof, never the reverse.",
prog_aws:"NeuGI is a member of AWS Activate Founders, the AWS startup program for early-stage founders. It provides cloud infrastructure access, architecture guidance, technical support, and training resources for building and scaling products. At NeuGI it supports our local agent experiments and research services.",prog_aws_proof:"Active since December 2026",
prog_sparcle:"Atharia is listed in a security Hall of Fame for a finding in a browser extension.",prog_sparcle_proof:"View the Hall of Fame",
prog_hf:"NeuGI models are published in public: SMAR Zero, SWARAI, and SWARAI ASR.",prog_hf_proof:"View public models",
prog_amp:"Member of the Amplitude Startup Program",prog_amp_proof:"Active since December 2026",prog_hoody:"Tested with Hoody. NeuGI agents use a Hoody Linux computer for desktop and browser work, infrastructure that matches our autonomous agent research. Referral link: NeuGI may earn server credit if you sign up through it.",prog_hoody_proof:"Try Hoody, referral link",prog_subq_sub:"MotherShip submitted",prog_subq:"MotherShip was submitted to SubQ on 19 December 2026. It matches because a local agent brain is the core of NeuGI research.",prog_subq_proof:"Open repository",
founder_p:"Independent researcher behind SMAR and NeuGI."}};
let lang=localStorage.getItem("neugi-ship-lang")||"en";
let theme=localStorage.getItem("neugi-ship-theme")||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");
function render(){
 document.documentElement.lang=lang;window.__neugiLang=lang;
 document.title=lang==="id"?"NEUGI (Neu General Intelligence) · Riset AI & Ekosistem Agen Otonom":"NEUGI (Neu General Intelligence) · AI Research & Autonomous Agent Ecosystem";
 var md=document.querySelector('meta[name="description"]');if(md)md.content=lang==="id"?md.dataset.id||md.content:"NeuGI is an AI research laboratory: local-first models, autonomous agents, Indonesian voice, and public research with checkable evidence.";
 document.querySelectorAll("[data-aria-id]").forEach(el=>el.setAttribute("aria-label",lang==="id"?el.dataset.ariaId:el.dataset.ariaEn));
 var tb=document.getElementById("theme-btn");if(tb){tb.setAttribute("aria-label",lang==="id"?"Mode gelap / terang":"Dark / light mode");tb.title=tb.getAttribute("aria-label")}
 document.documentElement.dataset.theme=theme;
 document.querySelectorAll("[data-i18n]").forEach(el=>{el.textContent=T[lang][el.dataset.i18n]||""});
 document.getElementById("h1").innerHTML=T[lang].h1;
 document.getElementById("lang-label").textContent=lang==="id"?"EN":"ID";
 document.querySelector("#theme-btn use").setAttribute("href",theme==="dark"?"#i-sun":"#i-moon");
 document.getElementById("crew").innerHTML=CREW.map(c=>
  `<div class="who"><span class="hex" style="background:${c[1]}"></span><strong>${c[0]}</strong><span class="role">· ${lang==="id"?c[2]:c[3]}</span></div>`).join("");
 document.getElementById("faq").innerHTML=FAQ.map((f,i)=>
  `<details class="faq-item"${i===0?" open":""}><summary><svg class="ic"><use href="#i-chev"/></svg>${lang==="id"?f.id_q:f.en_q}</summary><p>${lang==="id"?f.id_a:f.en_a}</p></details>`).join("");
 const nav=[["/kantor","nav_kantor"],["/riset","nav_riset"],["/models",null],["/proyek","nav_proyek"],["/tentang","nav_tentang"],["/arsip","nav_arsip"],["guestbook/","nav_tamu"]];
 document.getElementById("footer-nav").innerHTML=nav.map(n=>
  `<a href="${n[0]}">${n[1]?T[lang][n[1]]:"Models"}</a>`).join(" · ");
}
document.getElementById("lang-btn").onclick=()=>{lang=lang==="id"?"en":"id";localStorage.setItem("neugi-ship-lang",lang);render();document.dispatchEvent(new CustomEvent("neugi-lang",{detail:lang}))};
const menuBtn=document.getElementById("menu-btn"),mainNav=document.getElementById("main-nav");
function setMenu(open){mainNav.classList.toggle("open",open);menuBtn.setAttribute("aria-expanded",open)}
menuBtn.onclick=()=>setMenu(!mainNav.classList.contains("open"));
mainNav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>setMenu(false)));
document.addEventListener("keydown",e=>{if(e.key==="Escape")setMenu(false)});
document.getElementById("theme-btn").onclick=()=>{theme=theme==="dark"?"light":"dark";localStorage.setItem("neugi-ship-theme",theme);render()};
function tick(){document.getElementById("clock").textContent=new Intl.DateTimeFormat(lang==="id"?"id-ID":"en-GB",{timeZone:"Asia/Jakarta",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(new Date())}
tick();setInterval(tick,1000);render();
