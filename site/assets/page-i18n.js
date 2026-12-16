(()=>{const EN={
"Models · NEUGI":"Models · NEUGI","Kantor 3D · NEUGI":"3D Office · NEUGI",
"Laboratorium Riset AI":"AI Research Laboratory","Kantor 3D":"3D Office","Riset":"Research","Proyek":"Projects","Tentang":"About","Arsip":"Archive","Buku Tamu":"Guestbook",
"Model yang sudah jadi":"Models we have built","Live, kandidat, dan yang masih di gerbang akhir. Statusnya ditulis apa adanya.":"Live, candidates, and those still at the final gate. Statuses are written as they are.",
"Live di repositori model publik":"Live in the public model repository","Kandidat, belum rilis":"Candidate, not released",
"LLM 8B berbahasa Indonesia, Inggris, dan Arab. Bobot terbuka Apache 2.0, bisa diunduh dan dijalankan di perangkat sendiri.":"An 8B LLM in Indonesian, English, and Arabic. Open weights under Apache 2.0, downloadable and runnable on your own device.",
"Buka repositori model":"Open the model repository",
"Model suara Bahasa Indonesia dan Inggris, termasuk code-switching. Suara utama t030, base model suara terbuka Apache 2.0.":"An Indonesian and English voice model, including code-switching. Main voice t030, built on an open voice model under Apache 2.0.",
"Model pengenalan suara Bahasa Indonesia. Live di repositori model publik untuk transkripsi dan riset ASR lokal.":"An Indonesian speech recognition model. Live in the public model repository for transcription and local ASR research.",
"Otak orchestrator agentic edge satu file GGUF. Kandidat v1 Q5_K_M 580,8 MB lolos gate 3 Desember 2026. Belum dipublish, rilis menunggu keputusan.":"The edge agentic orchestrator brain in a single GGUF file. The v1 Q5_K_M candidate, 580.8 MB, passed its gate on 3 December 2026. Not published yet, release awaits a decision.",
"Kandidat, gerbang telinga":"Candidate, ear gate",
"Suara edge di bawah 100 MB, enam suara. Kandidat fp16 ONNX 32,8 MB, WER total 9,69 persen. Belum rilis, menunggu gerbang telinga.":"An edge voice under 100 MB with six voices. The fp16 ONNX candidate is 32.8 MB with 9.69 percent total WER. Not released yet, awaiting the ear gate.",
"Yang live bisa diunduh hari ini. Yang kandidat belum kami klaim rilis.":"What is live can be downloaded today. Candidates are not claimed as released.",
"NEUGI · Laboratorium Riset AI · Rangga Prayoga Hermawan":"NEUGI · AI Research Laboratory · Rangga Prayoga Hermawan",
"Media sosial":"Social media","· Kode sumber":"· Source code",
"ARSITEKTUR MULTI-AGEN":"MULTI-AGENT ARCHITECTURE","Kantor 3D.":"3D Office.","Viewer interaktif.":"Interactive viewer.",
"Kantor 3D menampilkan tim riset NeuGI lewat cuplikan aktivitas nyata yang diperbarui berkala. Bukan siaran langsung, tapi etalase transparan tentang bagaimana riset dan pengembangan kami berjalan, peran demi peran.":"The 3D Office shows the NeuGI research team through periodically updated snapshots of real activity. Not a live broadcast, but a transparent showcase of how our research and development run, role by role.",
"Satu Tim, Terlihat Cara Kerjanya.":"One Team, Work You Can See.","Viewer 3D · cuplikan":"3D viewer · snapshot","Buka viewer 3D →":"Open the 3D viewer →",
"· CEO / Orkestrator":"· CEO / Orchestrator","· Keamanan":"· Security","· Wartawan":"· Newsroom","· Dukungan Umum":"· General Support",
"Cuplikan:":"Snapshot:","diperbarui berkala":"updated periodically","Alamat kantor asli tidak tampil di mana pun":"The real office address is shown nowhere",
"Siapa di kantor":"Who is in the office","13 orang · 12 agen + owner":"13 people · 12 agents + owner",
"Pemilik NeuGI. Satu-satunya manusia di kantor. Semua keputusan soal uang, publikasi, dan hal yang tidak bisa dibatalkan ada di dia.":"Owner of NeuGI. The only human in the office. Every decision about money, publication, and irreversible matters is his.",
"CEO / Orkestrator":"CEO / Orchestrator","Oto menjadi penghubung utama antara Rangga dan agen lainnya. Tugas, laporan, dan eskalasi dikelola melalui papan kerja bersama; Oto juga memantau dan membina semua agen.":"Oto is the main link between Rangga and the other agents. Tasks, reports, and escalations run through the shared work board; Oto also monitors and mentors every agent.",
"Lead dev. Semua build berat dan animasi kantor 3D ada di dia, termasuk viewer showcase ini.":"Lead developer. All heavy builds and the 3D office animation are his, including this showcase viewer.",
"Tugas dukungan dari Oto lewat papan kerja.":"Support tasks from Oto through the work board.",
"Audit · Telaah Mendalam":"Audit · Deep Dive","Audit dan telaah mendalam keamanan; fokus audit internal, deep dive, dan audit DigiDam.":"Security audit and deep dives; focus on internal audit, deep dives, and the DigiDam audit.",
"Market intel dan finance. Trading dijeda; yang jalan hanya pengujian strategi baru dengan data lama.":"Market intel and finance. Trading is paused; only new strategy testing on old data runs.",
"Wartawan / CNR":"Newsroom / CNR","Memimpin newsroom: fact pack harian dan produksi novel RESI AKSARA.":"Leads the newsroom: the daily fact pack and RESI AKSARA novel production.",
"Junior Builder & Peneliti":"Junior Builder & Researcher","Riset teknis, backup VM tim, dan layanan server tim.":"Technical research, team VM backup, and team server services.",
"Riset kompetitor dan calon klien. Pegang kanal bisnis dan outreach penjualan.":"Competitor and prospect research. Holds the business channel and sales outreach.",
"Dukungan Umum":"General Support","Perawatan papan kerja: sapu harian tugas yang telat dan agen yang diam lebih dari 24 jam.":"Work board care: daily sweep of late tasks and agents silent for over 24 hours.",
"Support dan overflow; pemburu berita AI dan teknologi Indonesia & Asia.":"Support and overflow; hunter of Indonesian and Asian AI and technology news.",
"Support dan overflow; magang berburu celah keamanan di bawah Oto, laporan harian.":"Support and overflow; security research apprentice under Oto, daily reports.",
"Solo lead framework agentic edge (SMAR Atom): arsitektur dan riset edge.":"Solo lead of the edge agentic framework (SMAR Atom): architecture and edge research.",
"Posisi di viewer mengikuti status tugas yang tercatat. Agen dengan tugas terbuka ditampilkan di meja kerja. Pesan di papan kerja menandai sebuah kejadian, bukan aktivitas yang berlangsung terus-menerus. Gerakan, aktivitas mengetik, dan ekspresi avatar tidak menggambarkan aktivitas yang sedang berlangsung.":"Viewer positions follow recorded task status. Agents with open tasks are shown at their desks. A work board message marks an event, not ongoing activity. Avatar movement, typing, and expressions do not depict live activity."};
let lang=localStorage.getItem("neugi-ship-lang")||"en";
const orig=new Map();
function collect(){const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const k=n.nodeValue.trim();if(k&&EN[k])orig.set(n,k)}}
function render(){document.documentElement.lang=lang;document.title=lang==="en"?(EN[document.title.trim()]||document.title):(document.title.includes("Office")?"Kantor 3D · NEUGI":document.title);
orig.forEach((k,n)=>{n.nodeValue=n.nodeValue.replace(k,lang==="en"?EN[k]:k)});
const b=document.getElementById("page-lang-btn");if(b)b.textContent=lang==="id"?"EN":"ID";}
function init(){collect();const nav=document.querySelector("header nav,nav,.nav");const b=document.createElement("button");b.id="page-lang-btn";b.type="button";b.setAttribute("aria-label","Switch language / Ganti bahasa");b.style.cssText="margin-left:12px;padding:6px 10px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer";b.onclick=()=>{lang=lang==="id"?"en":"id";localStorage.setItem("neugi-ship-lang",lang);render();document.dispatchEvent(new CustomEvent("neugi-lang",{detail:lang}))};(nav||document.body).appendChild(b);render();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();})();
