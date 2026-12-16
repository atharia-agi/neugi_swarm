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
      var en=(window.__neugiLang||localStorage.getItem('neugi-ship-lang')||'en')==='en'; var a = el('a', null, en && item.title_en ? item.title_en : item.title);
      a.setAttribute('href', articleHref(item));
      h3.appendChild(a);
      div.appendChild(h3);
      div.appendChild(el('p', null, en && item.dek_en ? item.dek_en : (item.dek || '')));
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
      if (!items) {
        if (notFound) notFound.hidden = false;
        return;
      }
      var item = null;
      items.forEach(function (it) { if (it.slug === slug) item = it; });
      if (!item) {
        if (notFound) notFound.hidden = false;
        return;
      }
      if (item.url) { location.replace(item.url); return; }
      document.title = (item.short_title || item.title) + ' · NEUGI';
      var kicker = document.querySelector('[data-research-kicker]');
      var h1 = document.querySelector('[data-research-title]');
      var meta = document.querySelector('[data-research-date]');
      if (kicker) kicker.textContent = item.kicker || 'Riset';
      if (h1) h1.textContent = item.title;
      if (meta) meta.textContent = item.date_label || shortDate(item.date);
      /* body_html berasal dari JSON yang ditulis Oto sendiri (sama
         tingkat kepercayaannya dengan file statis), sengaja innerHTML. */
      body.innerHTML = item.body_html;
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
