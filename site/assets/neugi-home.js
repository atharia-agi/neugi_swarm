const CREW=[
 ["Rangga","#A3FF00","Owner","Owner"],["Oto","#EDE9E3","CEO / Orkestrator","CEO / Orchestrator"],
 ["Beto","#f97316","CTO","CTO"],["Deto","#64748b","Support","Support"],
 ["Zeto","#f87171","Keamanan","Security"],["Neto","#2dd4bf","Revenue","Revenue"],
 ["Geto","#9a9ab0","Tutorial & Riset","Tutorials & Research"],["Leto","#f472b6","Junior Builder","Junior Builder"],
 ["Ceto","#3b82c4","Sales","Sales"],["Seto","#ff7f50","Housekeeping","Housekeeping"],
 ["Meto","#16a34a","Lead Newsroom","Newsroom Lead"],["Atharia","#a855f7","Bounty & Audit","Bounty & Audit"],
 ["Reto","#ef4444","Builder","Builder"]];
const POSTS=[
 {num:"122",id_d:"13 Des 2026",en_d:"13 Dec 2026",href:"/riset/artikel?slug=riset-122-idroid",
  id_t:"iDroid: iOS Jalan Native di Dalam Aplikasi Android, Tanpa Emulator",
  en_t:"iDroid: iOS Running Natively Inside an Android App, No Emulator",
  id_p:"10.095 bintang dalam empat hari dan GPL-3.0, tetapi firmware iOS-nya tetap milik Apple dan lisensinya hanya untuk perangkat Apple.",
  en_p:"10,095 stars in four days and GPL-3.0, but the iOS firmware still belongs to Apple and its license covers Apple devices only."},
 {num:"121",id_d:"13 Des 2026",en_d:"13 Dec 2026",href:"/riset/artikel?slug=riset-121-openbot",
  id_t:"OpenBot: Workspace AI Coworker Self-Hosted dengan Audit dan Policy Fail-Closed",
  en_t:"OpenBot: A Self-Hosted AI Coworker Workspace with Audit and Fail-Closed Policy",
  id_p:"15.508 bintang dan MIT untuk templatenya, tetapi Intelligence di belakangnya berlisensi terpisah dan produksi Kubernetes berbayar.",
  en_p:"15,508 stars and MIT for the template, but the Intelligence behind it is separately licensed and Kubernetes production is paid."},
 {num:"120",id_d:"12 Des 2026",en_d:"12 Dec 2026",href:"/riset/artikel?slug=riset-120-awesome-design-md",
  id_t:"awesome-design-md: Design System Merek Terkenal dalam Satu File Markdown",
  en_t:"awesome-design-md: Famous Brand Design Systems in a Single Markdown File",
  id_p:"Koleksi 134 DESIGN.md dari merek terkenal dengan 139.387 bintang: salin satu file ke proyek dan agen coding langsung tahu gaya visualnya, dengan caveat merek dan akurasi yang perlu dibaca.",
  en_p:"A collection of 134 DESIGN.md files from famous brands with 139,387 stars: copy one file into a project and a coding agent knows the visual style, with brand and accuracy caveats worth reading."}];
const FAQ=[
 {id_q:"Apa itu NeuGI?",en_q:"What is NeuGI?",
  id_a:"NeuGI adalah Laboratorium Riset AI yang didirikan Rangga Prayoga Hermawan pada 29 Juli 2025. Fokusnya AI lokal dan terbuka untuk Indonesia: model, framework agen, suara, riset publik, dan produk yang bisa diperiksa buktinya. Prinsipnya sederhana, riset dulu, klaim belakangan.",
  en_a:"NeuGI is an AI Research Laboratory founded by Rangga Prayoga Hermawan on 29 July 2025. Its focus is local, open AI for Indonesia: models, agent frameworks, voice, public research, and products whose evidence can be checked. The principle is simple: research first, claims later."},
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
  id_a:'DigiDam, game khodam digital 3D, live versi R143 di <a href="https://digidam.neugi.com">digidam.neugi.com</a>. Rekap 2026, alat rekap tahun untuk kreator dan UMKM, live di <a href="https://rekap-2026.netlify.app">rekap-2026.netlify.app</a>. Riset publik sudah sampai Riset 122 di halaman <a href="/riset">Riset</a>.',
  en_a:'DigiDam, a 3D digital khodam game, is live at version R143 on <a href="https://digidam.neugi.com">digidam.neugi.com</a>. Rekap 2026, a year-in-review tool for creators and small businesses, is live at <a href="https://rekap-2026.netlify.app">rekap-2026.netlify.app</a>. Public research has reached Research 122 on the <a href="/riset">Research</a> page.'},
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
  id_a:'Kami terbuka untuk kolaborasi riset dan diskusi. Hubungi founder lewat <a href="mailto:rangga@neugi.com">rangga@neugi.com</a> atau Instagram <a href="https://www.instagram.com/rangga.p.h">@rangga.p.h</a>.',
  en_a:'We are open to research collaboration and discussion. Contact the founder via <a href="mailto:rangga@neugi.com">rangga@neugi.com</a> or Instagram <a href="https://www.instagram.com/rangga.p.h">@rangga.p.h</a>.'}];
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
link_smar:"Pelajari SMAR Zero",link_riset_smar:"Baca Riset SMAR",
jurnal_kicker:"JURNAL & TELAAH HARIAN",jurnal_h2:"Riset AI, Ditampilkan Apa Adanya.",semua_riset:"Semua riset",
about_h2:"Riset dulu, klaim belakangan.",
about_p:"NEUGI (Neu General Intelligence) didirikan oleh Rangga Prayoga Hermawan tahun 2025, berangkat dari keyakinan bahwa masa depan kecerdasan buatan tidak boleh dimonopoli segelintir infrastruktur tertutup. Lewat laboratorium riset kami dan pengembangan SMAR, kami membangun fondasi AI yang terbuka untuk diuji, tangguh secara teknis, dan berdaulat di tangan penggunanya. Kami masih di awal jalan: yang kami janjikan adalah riset yang bisa diperiksa, bukan klaim yang tidak bisa dibuktikan.",
callout:"Didirikan 2025 · Solo founder · SMAR Zero 3,46 GB · SWARAI · DigiDam · webiz.id",
link_email:"Hubungi lewat email (rangga@neugi.com)",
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
link_smar:"Learn about SMAR Zero",link_riset_smar:"Read SMAR Research",
jurnal_kicker:"DAILY JOURNAL & REVIEWS",jurnal_h2:"AI Research, Shown As It Is.",semua_riset:"All research",
about_h2:"Research first, claims later.",
about_p:"NEUGI (Neu General Intelligence) was founded by Rangga Prayoga Hermawan in 2025, out of the conviction that the future of artificial intelligence must not be monopolized by a handful of closed infrastructures. Through our research laboratory and the development of SMAR, we build an AI foundation that is open to testing, technically resilient, and sovereign in its users' hands. We are still at the beginning: what we promise is research that can be checked, not claims that cannot be proven.",
callout:"Founded 2025 · Solo founder · SMAR Zero 3.46 GB · SWARAI · DigiDam · webiz.id",
link_email:"Contact by email (rangga@neugi.com)",
founder_p:"Independent researcher behind SMAR and NeuGI."}};
let lang=localStorage.getItem("neugi-ship-lang")||"id";
let theme=localStorage.getItem("neugi-ship-theme")||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");
function render(){
 document.documentElement.lang=lang;
 document.documentElement.dataset.theme=theme;
 document.querySelectorAll("[data-i18n]").forEach(el=>{el.textContent=T[lang][el.dataset.i18n]||""});
 document.getElementById("h1").innerHTML=T[lang].h1;
 document.getElementById("lang-btn").textContent=lang==="id"?"EN":"ID";
 document.querySelector("#theme-btn use").setAttribute("href",theme==="dark"?"#i-sun":"#i-moon");
 document.getElementById("crew").innerHTML=CREW.map(c=>
  `<div class="who"><span class="hex" style="background:${c[1]}"></span><strong>${c[0]}</strong><span class="role">· ${lang==="id"?c[2]:c[3]}</span></div>`).join("");
 document.getElementById("post-list").innerHTML=POSTS.map(p=>
  `<li><span class="num">${p.num}</span><span class="date">${lang==="id"?p.id_d:p.en_d}</span>
   <div class="post-body"><h3><a href="${p.href}">${lang==="id"?p.id_t:p.en_t}</a></h3><p>${lang==="id"?p.id_p:p.en_p}</p></div>
   <span class="arrow"><svg class="ic"><use href="#i-arrow"/></svg></span></li>`).join("");
 document.getElementById("faq").innerHTML=FAQ.map((f,i)=>
  `<details class="faq-item"${i===0?" open":""}><summary><svg class="ic"><use href="#i-chev"/></svg>${lang==="id"?f.id_q:f.en_q}</summary><p>${lang==="id"?f.id_a:f.en_a}</p></details>`).join("");
 const nav=[["/kantor","nav_kantor"],["/riset","nav_riset"],["/smar",null],["/proyek","nav_proyek"],["/tentang","nav_tentang"],["/arsip","nav_arsip"],["guestbook/","nav_tamu"]];
 document.getElementById("footer-nav").innerHTML=nav.map(n=>
  `<a href="${n[0]}">${n[1]?T[lang][n[1]]:"SMAR"}</a>`).join(" · ");
}
document.getElementById("lang-btn").onclick=()=>{lang=lang==="id"?"en":"id";localStorage.setItem("neugi-ship-lang",lang);render()};
const menuBtn=document.getElementById("menu-btn"),mainNav=document.getElementById("main-nav");
function setMenu(open){mainNav.classList.toggle("open",open);menuBtn.setAttribute("aria-expanded",open)}
menuBtn.onclick=()=>setMenu(!mainNav.classList.contains("open"));
mainNav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>setMenu(false)));
document.addEventListener("keydown",e=>{if(e.key==="Escape")setMenu(false)});
document.getElementById("theme-btn").onclick=()=>{theme=theme==="dark"?"light":"dark";localStorage.setItem("neugi-ship-theme",theme);render()};
function tick(){document.getElementById("clock").textContent=new Intl.DateTimeFormat("id-ID",{timeZone:"Asia/Jakarta",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(new Date())}
tick();setInterval(tick,1000);render();
