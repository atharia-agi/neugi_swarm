/* Office viewport: bilingual status text + telemetry labels.
   Does not touch viewer data or logic; only relabels DOM text the
   showcase already rendered, and demotes stale-snapshot wording
   from the main status line to a small muted note. */
(function () {
  "use strict";
  function lang() {
    return localStorage.getItem("neugi-ship-lang") || document.documentElement.lang || "en";
  }
  var T = {
    en: {
      deck: "CREW DECK", view: "VIEW ONLY", loading: "Loading crew deck snapshot",
      snapshot: "Snapshot", working: "agents working", refresh: "refresh 60s",
      stale: "snapshot may be stale", mins: "min old", failed: "Snapshot failed to load",
      retry: "Try again", fs: "Full screen",
      hintTouch: "Tap the room for full screen · tap an agent to follow · drag to orbit, pinch to zoom",
      hintDesk: "Click the room for full screen · click an agent to follow · drag to orbit, scroll to zoom"
    },
    id: {
      deck: "DEK KRU", view: "LIHAT SAJA", loading: "Memuat cuplikan dek kru",
      snapshot: "Cuplikan", working: "agen bekerja", refresh: "muat ulang 60 dtk",
      stale: "cuplikan mungkin basi", mins: "mnt lalu", failed: "Cuplikan gagal dimuat",
      retry: "Coba lagi", fs: "Layar penuh",
      hintTouch: "Klik ruangan untuk layar penuh · klik agen untuk mengikuti · seret untuk orbit, cubit untuk zoom",
      hintDesk: "Klik ruangan untuk layar penuh · klik agen untuk mengikuti · seret untuk orbit, scroll untuk zoom"
    }
  };
  function t() { return T[lang() === "id" ? "id" : "en"]; }

  function telemetry() {
    var stage = document.getElementById("stageHero");
    if (!stage) return;
    var el = stage.querySelector(".office-telemetry");
    if (!el) {
      el = document.createElement("div");
      el.className = "office-telemetry";
      el.setAttribute("aria-hidden", "true");
      stage.appendChild(el);
    }
    var label = t().deck + " · " + t().view;
    if (el.textContent !== label) el.textContent = label;
    var bot = stage.querySelector(".office-telemetry-bottom");
    if (!bot) {
      bot = document.createElement("div");
      bot.className = "office-telemetry office-telemetry-bottom";
      bot.setAttribute("aria-hidden", "true");
      stage.appendChild(bot);
    }
    var bl = lang() === "id" ? "DEK 01 · TELEMETRI" : "DECK 01 · TELEMETRY";
    if (bot.textContent !== bl) bot.textContent = bl;
  }

  function relabel() {
    telemetry();
    var status = document.getElementById("roomStatus");
    if (status) {
      var span = status.querySelector("span") || status;
      var raw = span.getAttribute("data-raw") || span.textContent || "";
      var m = raw.match(/Cuplikan per ([\d:]+) · (\d+) agen bekerja(?: · polling 60 detik)?(?: · cuplikan basi \((\d+) mnt\))?(?: · (.+))?/);
      var next = null, note = null;
      if (m) {
        next = t().snapshot + " " + m[1] + " · " + m[2] + " " + t().working + " · " + t().refresh;
        if (m[3]) note = t().stale + " (" + m[3] + " " + t().mins + ")";
        if (m[4]) next += " · " + m[4];
      } else if (/Memuat cuplikan/.test(raw)) {
        next = t().loading + "…";
      } else if (/Cuplikan gagal dimuat/.test(raw)) {
        next = raw.replace("Cuplikan gagal dimuat", t().failed).replace("coba lagi", t().retry.toLowerCase());
      }
      if (next && span.textContent !== next) {
        span.setAttribute("data-raw", raw);
        span.textContent = next;
      }
      var noteEl = status.querySelector(".stale-note");
      if (note) {
        if (!noteEl) {
          noteEl = document.createElement("small");
          noteEl.className = "stale-note";
          status.appendChild(noteEl);
        }
        if (noteEl.textContent !== note) noteEl.textContent = note;
      } else if (noteEl) {
        noteEl.remove();
      }
      var retryBtn = status.querySelector("button");
      if (retryBtn && /Coba lagi|Try again/.test(retryBtn.textContent)) {
        retryBtn.textContent = t().retry;
      }
    }
    var btn = document.getElementById("btnEnterFs");
    if (btn && /Layar penuh|Full screen/.test(btn.textContent)) btn.textContent = t().fs;
    var hint = document.querySelector(".hero-actions .hint");
    if (hint) {
      var touch = ("ontouchstart" in window) || navigator.maxTouchPoints > 0;
      var h = touch ? t().hintTouch : t().hintDesk;
      if (hint.textContent !== h) hint.textContent = h;
    }
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(function () { scheduled = false; relabel(); });
  }
  function start() {
    relabel();
    var root = document.getElementById("office-viewer-slot") || document.getElementById("hero") || document.body;
    new MutationObserver(schedule).observe(root, { childList: true, subtree: true, characterData: true });
    document.addEventListener("neugi-lang", schedule);
    var langBtn = document.getElementById("lang-btn");
    if (langBtn) langBtn.addEventListener("click", function () { setTimeout(schedule, 30); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
