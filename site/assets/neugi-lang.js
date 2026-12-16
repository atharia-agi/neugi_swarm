/* Shared language switcher: one button, default English, stored choice. */
(function(){
"use strict";
var lang=localStorage.getItem("neugi-ship-lang")||"en";
window.__neugiLang=lang;
var T={
"Kantor 3D":"3D Office","Riset":"Research","Proyek":"Projects","Tentang":"About","Arsip":"Archive","Buku Tamu":"Guestbook",
"Laboratorium Riset AI":"AI Research Laboratory",
"Riset tim · hasil kerja kami sendiri":"Team research · our own work",
"Riset tim,":"Team research,","dengan bukti.":"with evidence.",
"Setiap artikel di sini adalah hasil kerja tim NeuGI: benchmark yang kami jalankan sendiri, deep dive yang kami verifikasi ke sumber primer, dan model yang kami latih. Bukan kurasi berita. Berita AI harian kami arsipkan di":"Every article here is NeuGI team work: benchmarks we ran ourselves, deep dives verified against primary sources, and models we trained. Not news curation. Daily AI news is archived on the",
"halaman Arsip":"Archive page",
"Artikel adalah rumahnya: lengkap dan permanen. Yang angle-nya paling kuat kami jadikan reel, dan reel selalu mengarah kembali ke artikel lengkap di sini. Kami menggunakan Bahasa Indonesia, dengan istilah teknis dipertahankan jika terjemahannya justru membingungkan.":"Articles are the home: complete and permanent. The strongest angles become reels, and reels always point back to the full article here. Full article bodies are currently in Indonesian; English titles and summaries appear where the CMS provides them."
};
var orig=new Map();
function apply(){
 document.documentElement.lang=lang; window.__neugiLang=lang;
 var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 var nodes=[]; while(walker.nextNode())nodes.push(walker.currentNode);
 nodes.forEach(function(n){ if(!orig.has(n))orig.set(n,n.textContent); var id=orig.get(n).trim();
   n.textContent=(lang==="en"&&T[id])?orig.get(n).replace(id,T[id]):orig.get(n); });
 document.querySelectorAll("header a,header .tagline,footer a,footer span,main .kicker,main h1,main .lede,main .small").forEach(function(el){
  if(el.children.length && !el.classList.contains("lede")) return;
  if(!orig.has(el)) orig.set(el,el.textContent);
  var id=orig.get(el).trim();
  if(lang==="en" && T[id]) el.textContent=orig.get(el).replace(id,T[id]);
  else el.textContent=orig.get(el);
 });
 var b=document.getElementById("lang-btn"); if(b)b.textContent=lang==="en"?"ID":"EN";
 document.dispatchEvent(new CustomEvent("neugi-lang",{detail:lang}));
}
function init(){
 var head=document.querySelector(".masthead-in"); if(!head)return;
 var b=document.createElement("button"); b.id="lang-btn"; b.type="button";
 b.setAttribute("aria-label","Switch language / Ganti bahasa");
 b.onclick=function(){lang=lang==="en"?"id":"en";localStorage.setItem("neugi-ship-lang",lang);apply();};
 var theme=localStorage.getItem("neugi-ship-theme")||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");
 document.documentElement.dataset.theme=theme;
 var tb=document.createElement("button"); tb.id="theme-btn"; tb.type="button"; tb.textContent=theme==="dark"?"Light":"Dark";
 tb.setAttribute("aria-label","Theme / Tema");
 tb.onclick=function(){theme=theme==="dark"?"light":"dark";localStorage.setItem("neugi-ship-theme",theme);document.documentElement.dataset.theme=theme;tb.textContent=theme==="dark"?"Light":"Dark";};
 var toggle=head.querySelector(".nav-toggle");
 var wrap=document.createElement("span"); wrap.className="toggles";
 wrap.appendChild(b); wrap.appendChild(tb);
 if(toggle){head.insertBefore(wrap,toggle); wrap.appendChild(toggle);} else head.appendChild(wrap);
 apply();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
