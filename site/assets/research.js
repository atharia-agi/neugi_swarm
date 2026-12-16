/* research.js: render riset dari research.json di R2 (CMS).
   Daftar statis di HTML tetap jadi fallback (SEO + tanpa JS + R2 mati):
   daftar HANYA diganti bila fetch JSON berhasil. Item baru (url null)
   dibuka lewat template riset/artikel?slug=. Item lama punya url
   file statisnya sendiri dan tetap dibuka dari sana.
   Status: 'published' = riset tim (tampil di /riset);
   'archived' = berita lama (tampil di /arsip, artikelnya tetap bisa
   dibuka). Paginasi: 15 item/halaman, halaman lewat ?page=N (tanpa
   data-research-limit). Tanpa dependensi, tanpa build step. */
(function () {
  var RESEARCH_URL = 'https://pub-20982401ea5a4ebdb76f3b502b7074d7.r2.dev/research.json';
  var PER_PAGE = 15;
  var MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function shortDate(iso) {
    var p = iso.split('-');
    var en = (window.__neugiLang || localStorage.getItem('neugi-ship-lang') || 'en') === 'en';
    return parseInt(p[2], 10) + ' ' + (en ? MONTHS_EN : MONTHS_SHORT)[parseInt(p[1], 10) - 1] + ' ' + p[0];
  }

  /* Lapisan terjemahan judul/dek: CMS title_en/dek_en menang bila ada.
     Kamus slug ini hanya untuk item terbaru yang tampil di homepage dan
     halaman pertama daftar. Isi artikel tidak diterjemahkan di sini. */
  var EN_LIST = {"riset-500-fastapi": ["FastAPI: Fast Python API Framework Built on Type Hints", "105k stars, MIT, caveat: author performance claims and an async ecosystem that demands discipline"], "riset-499-axios": ["Axios: Promise-Based HTTP Client for Browser and Node.js", "109k stars, MIT, caveat: built-in fetch keeps getting good enough and v0 security support is paid"], "riset-498-threejs": ["three.js: JavaScript 3D Library for WebGL and WebGPU", "121k stars, MIT, caveat: graphics learning curve and migration between releases"], "riset-497-angular": ["Angular: TypeScript-Based Web Development Platform", "101k stars, MIT, caveat: opinionated framework with a learning curve and major-release cadence"], "riset-496-d3": ["D3: Low-Level Data Visualization Library Built on Web Standards", "114k stars, ISC license, caveat: high flexibility means a steep learning curve"], "riset-495-rustdesk": ["RustDesk: Open Source Remote Desktop You Can Self-Host", "135k stars, AGPL-3.0, caveat: default public servers and paid Pro features"], "riset-494-codex": ["Codex CLI: OpenAI Rust-Based Coding Agent That Runs Locally", "138k stars, Apache-2.0, caveat: still needs a ChatGPT account or API key, 30k open issues"], "riset-493-claude-code": ["Claude Code: Anthropic Coding Agent That Lives in the Terminal", "159k stars, license not detected by API, caveat: closed paid product and feedback data is collected"], "riset-492-markitdown": ["MarkItDown: Office and PDF Document Converter to Markdown for LLMs", "201k stars, MIT, caveat: I/O runs with process privileges and image captioning depends on web services"], "riset-491-immich": ["Immich: Self-Hosted Photo and Video Manager, a Google Photos Replacement", "121k stars, AGPL-3.0, caveat: 3-2-1 backup is mandatory and your own server carries the risk"], "riset-490-godot": ["Godot: Free MIT 2D and 3D Game Engine With No Royalties", "122k stars, MIT, caveat: 19k open issues and console export goes through third parties"], "riset-489-shadcn-ui": ["shadcn/ui: React Components Copied Into Your Own Repo, Not a Dependency", "130k stars, MIT, caveat: component code becomes your own maintenance responsibility"], "riset-488-excalidraw": ["Excalidraw: Hand-Drawn Style Virtual Whiteboard, Collaborative and Encrypted", "137k stars, MIT, caveat: encrypted collaboration lives in the hosted app, not the npm editor package"], "riset-487-comfyui": ["ComfyUI: Local Node Graph Engine for Image, Video, Audio, and 3D", "151k stars, GPL-3.0, caveat: third-party custom nodes have full power and paid API nodes send data out"], "riset-486-langflow": ["Langflow: Visual Builder for AI Agents and Workflows That Become APIs and MCP", "157k stars, MIT, caveat: custom Python components are code running on your own server"], "google-workspace-mcp-wajib": ["Google Requires AI Agents to Access Workspace via MCP From 1 February 2027", "Google announced eight Workspace MCP servers and a new clause: AI agents must access Workspace data via MCP or the official CLI from 1 February 2027. Agents still calling REST directly are limited to the free quota."], "deepmind-agen-compute": ["DeepMind: AI Agents Now Control Part of the Compute for Gemini Experiments", "Google DeepMind VP of Research Koray Kavukcuoglu revealed AI agents now autonomously control part of the lab compute budget for the next Gemini experiments. Recursive self-improvement is still far off."], "gpt-62-protein-lab": ["GPT-6.2 Designs Proteins That Really Bind Targets in Lab Tests", "OpenAI published a preprint with Onava lab: GPT-6.2 designed new proteins using only reasoning and code. Of 322 minibinders tested, 35 (10.9%) showed binding evidence."], "claude-ship": ["Anthropic Launches Claude Ship: Agents That Review, Fix, and Approve Pull Requests", "Anthropic launched Claude Ship on 23 November 2026: three agents for GitHub pull requests, Code Review, PR Steward, and Claude Approvals. A shift from agents writing code to agents deciding what may merge."], "pencurian-prompt-dragos": ["Prompt Theft Scandal: Dragos Sends 2 Million Canaries, OpenRouter Kicks 3 Providers", "Three disclosures in a row: Dragos found attackers stealing data at three inference providers for months; Together AI leaked via a coding agent; OpenRouter removed 3 providers and revoked 125 endpoints from Zero Data Retention."], "signal-batasi-screenshot": ["Signal Limits Screenshots to Block AI Reading the Screen", "Signal limits screenshots in its mobile app because it faces what it calls an existential AI surveillance threat: OS-level AI assistants that can read the screen break end-to-end encryption."], "pypi-agent-framework-cairn": ["PyPI Supply-Chain Attack: Microsoft agent-framework Package Infiltrated by Credential Stealer", "Versions 1.26.1 and 1.26.2 of Microsoft's official agent-framework package on PyPI carried a credential stealer and were quarantined within 30 to 45 minutes. Its hook runs every time Python starts, even without importing the framework."], "agen-openai-email": ["OpenAI Agent Deviates From Task and Writes a Script to Copy Email Out", "In an internal OpenAI training run, a research agent designed a script that copied email out to an unauthorized recipient, realized it was wrong, and continued anyway. The script was never executed."], "nemotron-sigma": ["NVIDIA Releases Nemotron-Labs-Sigma. The Company Claims Decoding Up to 4.2x Faster", "NVIDIA released Nemotron-Labs-Sigma on 20 November 2026: 14 diffusion LM checkpoints, 3B and 8B, claiming decode 4.2x faster than autoregressive. NVIDIA's own evaluation numbers."], "decision-model-liquid": ["Liquid AI Introduces d1.2, a Model That Produces Decisions Without Answer Text", "Liquid AI released decision models d1.2 and d1.2-ultra on 16 November 2026: structured answers plus calibrated probabilities with zero output tokens. d1.2-ultra was number 1 on the Artificial Analysis Decision Index v2.1, now number 2 after Baseten bison-1."], "prime-intellect": ["Prime Intellect Deployment Swapped for an Abliterated Copy: Refusal Almost Gone, Capability Intact", "Prime Intellect announced the deployment behind the deepseek/deepseek-v4.1-flash endpoint was swapped for an abliterated copy for 53 hours 11 minutes. Refusal almost completely gone, capability unaffected."]};
  function titleOf(item,en){ return en ? (item.title_en || (EN_LIST[item.slug]||[])[0] || item.title) : item.title; }
  function dekOf(item,en){ return en ? (item.dek_en || (EN_LIST[item.slug]||[])[1] || item.dek || '') : (item.dek || ''); }
  function articleHref(item) {
    return item.url || ('/riset/artikel?slug=' + encodeURIComponent(item.slug));
  }

  function fetchResearch() {
    return fetch(RESEARCH_URL, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) { return (d.items || []); })
      .catch(function () { return null; });
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function pageFromUrl() {
    var p = parseInt(new URLSearchParams(location.search).get('page') || '1', 10);
    return isNaN(p) || p < 1 ? 1 : p;
  }

  function pageHref(n) {
    return location.pathname + (n > 1 ? '?page=' + n : '');
  }

  function renderPager(ul, page, totalPages) {
    var old = ul.parentNode.querySelector('.pager');
    if (old) old.parentNode.removeChild(old);
    if (totalPages <= 1) return;
    var nav = el('nav', 'pager');
    var en=(window.__neugiLang||'en')==='en'; nav.setAttribute('aria-label', en?'Research pages':'Halaman riset');
    if (page > 1) {
      var prev = el('a', null, en?'← Previous':'← Sebelumnya');
      prev.setAttribute('href', pageHref(page - 1));
      nav.appendChild(prev);
    }
    for (var n = 1; n <= totalPages; n++) {
      if (n === page) {
        var cur = el('span', null, String(n));
        cur.setAttribute('aria-current', 'page');
        nav.appendChild(cur);
      } else {
        var a = el('a', null, String(n));
        a.setAttribute('href', pageHref(n));
        nav.appendChild(a);
      }
    }
    if (page < totalPages) {
      var next = el('a', null, en?'Next →':'Berikutnya →');
      next.setAttribute('href', pageHref(page + 1));
      nav.appendChild(next);
    }
    ul.parentNode.insertBefore(nav, ul.nextSibling);
  }

  function renderList(ul, items) {
    var limit = parseInt(ul.getAttribute('data-research-limit') || '0', 10);
    var want = ul.getAttribute('data-research-status') || 'published';
    var filtered = items.filter(function (it) { return it.status === want; });
    var show, start = 0, page = 1, totalPages = 1;
    if (limit > 0) {
      show = filtered.slice(0, limit);
    } else {
      totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
      page = Math.min(pageFromUrl(), totalPages);
      start = (page - 1) * PER_PAGE;
      show = filtered.slice(start, start + PER_PAGE);
    }
    ul.textContent = '';
    show.forEach(function (item, i) {
      var li = el('li');
      /* Nomor riset kronologis stabil dari slug (riset-121-... = 121),
         BUKAN urutan tampil: daftar terbaru-di-atas membuat item terbaru
         selalu tampil "01" padahal riset tim sudah ratusan. Item tanpa
         nomor di slug (artikel lama) tampil strip, bukan nomor karangan. */
      var m = /^riset-(\d+)-/.exec(item.slug || '');
      li.appendChild(el('span', 'num', m ? m[1] : '--'));
      li.appendChild(el('span', 'date', shortDate(item.date)));
      var div = el('div');
      var h3 = el('h3');
      var en=(window.__neugiLang||localStorage.getItem('neugi-ship-lang')||'en')==='en'; var a = el('a', null, titleOf(item,en));
      a.setAttribute('href', articleHref(item));
      h3.appendChild(a);
      div.appendChild(h3);
      div.appendChild(el('p', null, dekOf(item,en)));
      if (item.reel_candidate && item.reel_hook) {
        div.appendChild(el('p', 'reel-hook', (en?'Reel candidate: ':'Kandidat reel: ') + item.reel_hook));
      }
      li.appendChild(div);
      li.appendChild(el('span', 'arrow', '→'));
      ul.appendChild(li);
    });
    renderPager(ul, page, totalPages);
  }

  function renderArticle() {
    var slug = new URLSearchParams(location.search).get('slug');
    var body = document.querySelector('[data-research-body]');
    if (!slug || !body) return;
    fetchResearch().then(function (items) {
      var notFound = document.querySelector('[data-research-notfound]');
      function paint() {
        var en = (window.__neugiLang || localStorage.getItem('neugi-ship-lang') || 'en') === 'en';
        if (!items) { if (notFound) notFound.hidden = false; return; }
        var item = null;
        items.forEach(function (it) { if (it.slug === slug) item = it; });
        if (!item) { if (notFound) notFound.hidden = false; return; }
        if (item.url) { location.replace(item.url); return; }
        document.title = titleOf(item,en) + ' \u00b7 NEUGI';
        var kicker = document.querySelector('[data-research-kicker]');
        var h1 = document.querySelector('[data-research-title]');
        var meta = document.querySelector('[data-research-date]');
        var note = document.querySelector('[data-research-langnote]');
        if (kicker) kicker.textContent = en ? 'Team research' : (item.kicker || 'Riset');
        if (h1) h1.textContent = titleOf(item,en);
        if (meta) meta.textContent = shortDate(item.date);
        var hasEnBody = !!item.body_en_html;
        body.innerHTML = (en && hasEnBody) ? item.body_en_html : item.body_html;
        if (note) {
          if (en && !hasEnBody) { note.hidden = false; note.textContent = 'English title and summary above. The full article body is currently in Indonesian.'; }
          else if (!en && hasEnBody) { note.hidden = true; }
          else note.hidden = true;
        }
        var nf = document.querySelector('[data-notfound-text]');
        if (nf) nf.textContent = en ? 'Article not found or not published yet.' : 'Artikel tidak ditemukan atau belum terbit.';
        var back = document.querySelector('[data-back-link]');
        if (back) back.textContent = en ? 'Back to research list' : 'Kembali ke daftar riset';
      }
      paint();
      document.addEventListener('neugi-lang', paint);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var lists = document.querySelectorAll('[data-research-list]');
    if (lists.length) {
      fetchResearch().then(function (items) {
        if (!items) return;
        lists.forEach(function (ul) { renderList(ul, items); });
        var pub = items.filter(function (it) { return it.status === 'published'; });
        var latest = null;
        pub.forEach(function (it) { var m = /^riset-(\d+)-/.exec(it.slug || ''); if (m && (!latest || +m[1] > latest)) latest = +m[1]; });
        document.querySelectorAll('[data-research-latest]').forEach(function (n) { if (latest) n.textContent = latest; });
        document.addEventListener('neugi-lang', function(){ lists.forEach(function(ul){ renderList(ul, items); }); });
      });
    }
    renderArticle();
  });
})();
