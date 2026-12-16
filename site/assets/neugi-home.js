const PROJECTS=[
 {id:"mothership",name:"NeuGI MotherShip",dev:true,link:null,
  id_s:"Masih dipakai dan diuji sendiri",en_s:"Still used and tested in house",
  id_b:"MotherShip adalah tempat agen-agen saya bekerja. Di dalamnya ada pemeriksaan bukti, persetujuan sebelum tindakan penting, dan penyensoran rahasia. Saya belum membukanya untuk publik karena masih ada bagian yang menurut saya belum cukup rapi. Pada gate terakhir, 2.067 tes lolos.",
  en_b:"MotherShip is where my agents work. It has evidence checks, approval before consequential actions, and secret redaction. I have not opened it to the public yet because parts of it still do not meet my own standard. At the latest gate, 2,067 tests passed."},
 {id:"smar",name:"SMAR Zero",dev:false,link:"https://huggingface.co/neugi-com/smar-zero",linkLabel:"Hugging Face",
  id_s:"Sudah bisa diunduh",en_s:"Available to download",
  id_b:"SMAR Zero adalah model 8B berlisensi Apache 2.0 di Hugging Face. SMAR Atom, versi kecilnya untuk perangkat sederhana, masih saya latih. Saya belum merilisnya karena hasil terakhir belum membuat saya puas.",
  en_b:"SMAR Zero is an 8B model released under Apache 2.0 on Hugging Face. SMAR Atom, the smaller version for modest hardware, is still in training. I have not released it because I am not satisfied with the latest result."},
 {id:"swarai",name:"SWARAI",dev:false,link:"https://huggingface.co/neugi-com/swarai-asr",linkLabel:"Hugging Face",
  id_s:"Pengenalan suara live, Nano belum rilis",en_s:"Speech recognition live, Nano not released",
  id_b:"SWARAI saya buat untuk Bahasa Indonesia yang kadang bercampur Inggris, seperti cara orang di sini bicara. Pengenalan suaranya sudah live. Versi Nano berukuran 32,8 MB masih harus saya dengarkan sendiri sebelum dirilis.",
  en_b:"I built SWARAI for Indonesian speech that sometimes switches into English, the way people here actually talk. Speech recognition is live. The 32.8 MB Nano version still needs my own listening check before release."},
 {id:"digidam",name:"DigiDam",dev:false,link:"https://digidam.neugi.com",linkLabel:"digidam.neugi.com",
  id_s:"Bisa dimainkan, versi R143",en_s:"Playable, version R143",
  id_b:"DigiDam adalah game khodam digital 3D. Saya membuatnya karena riset yang hanya berhenti di dokumen terasa kurang. Ini salah satu cara saya menguji apakah teknologi kami enak dipakai orang.",
  en_b:"DigiDam is a 3D digital khodam game. I built it because research that only lives in documents feels unfinished to me. It is one way I test whether our technology is actually enjoyable to use."}
];
const T={
id:{tag:"Laboratorium Riset AI",theme:"Gelap",clock_label:"Indonesia",
kicker:"Indonesia · sejak 29 Juli 2025",
h1:"NeuGI adalah laboratorium riset AI dari Indonesia.",
lede:"Didirikan oleh Rangga Prayoga Hermawan dan dijalankan bersama armada agen. Produk kami meliputi model AI lokal, teknologi suara Bahasa Indonesia, MotherShip, dan DigiDam. Halaman ini memuat status produk, angka pengujian, dan tautan buktinya.",
cta1:"Lihat pekerjaan kami",cta2:"Lihat repo publik",
rail_h:"Pekerjaan",rail_note:"Pilih proyek untuk melihat status dan buktinya. Panel kanan bisa dilipat.",
key_proj:"pilih proyek",key_insp:"lipat panel bukti",
canvas_h:"ruang kerja agen",canvas_stat:"gate terakhir 2.067 tes",
node_founder:"Founder",node_founder_s:"keputusan akhir",node_build:"Membangun",node_build_s:"produk dan runtime",
node_audit:"Mengaudit",node_audit_s:"bukti dan keamanan",node_research:"Riset",node_research_s:"model dan suara",
node_content:"Konten",node_content_s:"berita dan tutorial",
tab_method:"Cara saya bekerja",tab_founder:"Founder",tab_open:"Yang terbuka",
method_h:"Cara saya mengambil keputusan",
m1h:"Saya cek angkanya dulu",m1:"Kalau ada angka di halaman ini, angka itu berasal dari pengujian yang kami jalankan. Kalau hasilnya belum bagus, saya tulis apa adanya. Saya tidak suka halaman perusahaan yang semuanya terdengar berhasil.",
m2h:"Saya lebih suka data tetap dekat",m2:"Sebisa mungkin model dan data berjalan di perangkat pengguna. Cloud tetap kami pakai untuk beberapa hal, tetapi bukan untuk semua hal dan bukan tanpa alasan.",
m3h:"Yang siap dibuka, saya buka",m3:"Beberapa perkakas audit kami sudah ada di GitHub. Bagian lain masih tertutup karena belum siap, masih berubah, atau memang bukan untuk publik. Saya lebih suka menjelaskan itu daripada menyebut semuanya terbuka.",
founder_p:"Nama saya Rangga Prayoga Hermawan. Saya peneliti independen dari Indonesia dan pendiri NeuGI. Agen-agen di sini punya tugas berbeda: ada yang membangun, ada yang mengaudit, ada yang mengurus konten dan riset. Saya yang menentukan arah, memeriksa hasil penting, dan mengambil keputusan akhir. Ramai, memang. Tetapi pekerjaan yang dulu harus menunggu satu orang sekarang bisa berjalan bersamaan.",
open_p:"Yang sudah terbuka: SMAR Zero dan SWARAI ASR di Hugging Face, perkakas audit di github.com/neugi-lab, dan DigiDam yang bisa dimainkan. MotherShip, SMAR Atom, dan SWARAI Nano belum dirilis. Statusnya saya tulis apa adanya di panel proyek.",
ledger_h:"Catatan terakhir",
l1:"Tes MotherShip yang lolos di gate Turn 5.2",l2:"File yang pernah diaudit dalam satu permintaan",l3:"Token prompt pada audit tersebut",
l4:"Ukuran kandidat SWARAI Nano",l5:"Versi DigiDam yang sedang live",l6:"NeuGI mulai berjalan",
f1:"Founder",f3:"Struktur",f3v:"Solo founder",
status_live:"Workspace hidup",status_note:"Halaman staging, belum produksi.",
insp_hide:"Lipat panel bukti",insp_show:"Buka panel bukti"},
en:{tag:"AI Research Laboratory",theme:"Dark",clock_label:"Indonesia",
kicker:"Indonesia · since 29 July 2025",
h1:"NeuGI is an AI research laboratory based in Indonesia.",
lede:"Founded by Rangga Prayoga Hermawan and operated with a fleet of agents. Our products include local AI models, Indonesian voice technology, MotherShip, and DigiDam. This page lists product status, test numbers, and links to the evidence.",
cta1:"See what we are building",cta2:"See the public repos",
rail_h:"Work",rail_note:"Pick a project to see its status and evidence. The right panel folds away.",
key_proj:"pick a project",key_insp:"fold evidence panel",
canvas_h:"agent workspace",canvas_stat:"latest gate 2,067 tests",
node_founder:"Founder",node_founder_s:"final decisions",node_build:"Building",node_build_s:"products and runtime",
node_audit:"Auditing",node_audit_s:"evidence and security",node_research:"Research",node_research_s:"models and voice",
node_content:"Content",node_content_s:"news and tutorials",
tab_method:"How I work",tab_founder:"Founder",tab_open:"What is open",
method_h:"How I make decisions",
m1h:"I check the numbers first",m1:"The numbers on this page come from tests we ran. When a result is not good enough, I say so. I do not like company pages where everything sounds successful.",
m2h:"I prefer data to stay close",m2:"Where possible, models and data should run on the user device. We still use cloud services for some work, but not for everything and not without a reason.",
m3h:"I open what is ready",m3:"Some of our audit tools are already on GitHub. Other parts remain closed because they are unfinished, changing quickly, or simply not meant for the public. I would rather explain that than call everything open.",
founder_p:"My name is Rangga Prayoga Hermawan. I am an independent researcher from Indonesia and the founder of NeuGI. The agents here have different jobs: some build, some audit, and some handle content and research. I set the direction, review the important results, and make the final decisions. It is busy, yes. But work that once had to wait for one person can now move in parallel.",
open_p:"Already open: SMAR Zero and SWARAI ASR on Hugging Face, audit tools at github.com/neugi-lab, and DigiDam, which you can play. MotherShip, SMAR Atom, and SWARAI Nano are not released yet. Their status is stated plainly in the project panel.",
ledger_h:"Latest notes",
l1:"MotherShip tests passing at the Turn 5.2 gate",l2:"Files audited in a single request",l3:"Prompt tokens in that audit",
l4:"Size of the SWARAI Nano candidate",l5:"DigiDam version currently live",l6:"NeuGI started",
f1:"Founder",f3:"Structure",f3v:"Solo founder",
status_live:"Live workspace",status_note:"Staging page, not production.",
insp_hide:"Fold evidence panel",insp_show:"Open evidence panel"}
};
let lang=localStorage.getItem("neugi-lang")||"id";
let theme=localStorage.getItem("neugi-theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
let current=0, inspectorOpen=innerWidth>1020;
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const shell=document.getElementById("shell");

function buildRail(){
  const list=document.getElementById("rail-list"); list.innerHTML="";
  PROJECTS.forEach((p,i)=>{
    const b=document.createElement("button");
    b.className="proj-btn"; b.setAttribute("role","tab");
    b.setAttribute("aria-selected",i===current);
    b.innerHTML=`<span class="name">${p.name}</span><span class="stat"><span class="dot${p.dev?" dev":""}"></span>${lang==="id"?p.id_s:p.en_s}</span>`;
    b.onclick=()=>selectProject(i,true);
    list.appendChild(b);
  });
}
function selectProject(i,scroll){
  current=i; const p=PROJECTS[i];
  document.querySelectorAll(".proj-btn").forEach((b,j)=>b.setAttribute("aria-selected",j===i));
  const detail=document.getElementById("detail");
  const apply=()=>{
    document.getElementById("d-status").textContent=lang==="id"?p.id_s:p.en_s;
    document.getElementById("d-name").textContent=p.name;
    document.getElementById("d-body").textContent=lang==="id"?p.id_b:p.en_b;
    const link=document.getElementById("d-link");
    if(p.link){link.href=p.link;link.textContent=p.linkLabel;link.style.display=""}
    else{link.style.display="none"}
  };
  if(reduced.matches){apply()}
  else{detail.style.opacity="0";detail.style.transform="translateY(6px)";
    setTimeout(()=>{apply();detail.style.transition="opacity .24s ease,transform .24s ease";
      detail.style.opacity="1";detail.style.transform="none"},110)}
  if(scroll&&innerWidth<=760)document.getElementById("detail").scrollIntoView({behavior:reduced.matches?"auto":"smooth",block:"start"});
}
function render(){
  document.documentElement.lang=lang;
  document.documentElement.dataset.theme=theme;
  document.querySelectorAll("[data-i18n]").forEach(el=>{el.textContent=T[lang][el.dataset.i18n]||""});
  document.getElementById("lang-id").setAttribute("aria-pressed",lang==="id");
  document.getElementById("lang-en").setAttribute("aria-pressed",lang==="en");
  const tb=document.getElementById("theme-btn");
  tb.textContent=theme==="dark"?(lang==="id"?"Terang":"Light"):T[lang].theme;
  tb.setAttribute("aria-pressed",theme==="dark");
  document.title=lang==="id"?"NeuGI · Laboratorium Riset AI":"NeuGI · AI Research Laboratory";
  const toggle=document.getElementById("inspector-toggle");
  toggle.textContent=inspectorOpen?T[lang].insp_hide:T[lang].insp_show;
  toggle.setAttribute("aria-expanded",inspectorOpen);
  buildRail(); selectProject(current,false);
}
function setInspector(open){
  inspectorOpen=open;
  shell.classList.toggle("inspector-open",open);
  shell.classList.toggle("inspector-closed",!open);
  render();
}
document.getElementById("lang-id").onclick=()=>{lang="id";localStorage.setItem("neugi-lang",lang);render()};
document.getElementById("lang-en").onclick=()=>{lang="en";localStorage.setItem("neugi-lang",lang);render()};
document.getElementById("theme-btn").onclick=()=>{theme=theme==="dark"?"light":"dark";localStorage.setItem("neugi-theme",theme);render()};
document.getElementById("inspector-toggle").onclick=()=>setInspector(!inspectorOpen);
document.querySelectorAll(".tabs button").forEach(btn=>{
  btn.onclick=()=>{
    document.querySelectorAll(".tabs button").forEach(b=>b.setAttribute("aria-selected",b===btn));
    ["method","founder","open"].forEach(t=>{
      const panel=document.getElementById("panel-"+t);
      panel.hidden=t!==btn.dataset.tab;
      if(!panel.hidden){panel.style.animation="none";void panel.offsetWidth;panel.style.animation=""}
    });
  };
});
addEventListener("keydown",e=>{
  if(e.target.matches("input,textarea"))return;
  if(e.key>="1"&&e.key<="4")selectProject(Number(e.key)-1,false);
  if(e.key==="[")setInspector(!inspectorOpen);
});
function tick(){
  document.getElementById("clock").textContent=new Intl.DateTimeFormat("id-ID",{timeZone:"Asia/Jakarta",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(new Date());
}
const orbit=document.getElementById("orbit");
if(!reduced.matches&&matchMedia("(pointer:fine)").matches){
  orbit.addEventListener("pointermove",e=>{
    const r=orbit.getBoundingClientRect();
    orbit.style.setProperty("--mx",((e.clientX-r.left)/r.width-.5)*14+"px");
    orbit.style.setProperty("--my",((e.clientY-r.top)/r.height-.5)*10+"px");
  });
  orbit.addEventListener("pointerleave",()=>{orbit.style.setProperty("--mx","0px");orbit.style.setProperty("--my","0px")});
}
tick(); setInterval(tick,1000);
shell.classList.toggle("inspector-open",inspectorOpen);
shell.classList.toggle("inspector-closed",!inspectorOpen);
render();
