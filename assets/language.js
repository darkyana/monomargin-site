(function () {
  "use strict";
  var KEY = "monomargin-language";
  var root = document.documentElement;
  var current = "en";

  function valid(value) { return value === "zh" || value === "en"; }
  function readSaved() {
    try { var value = window.localStorage.getItem(KEY); return valid(value) ? value : null; }
    catch (e) { return null; }
  }
  function save(value) {
    try { window.localStorage.setItem(KEY, value); } catch (e) {}
  }
  function apply(lang) {
    current = lang;
    root.lang = lang === "zh" ? "zh-Hans" : "en";
    var meta = document.querySelector('meta[name="title-' + lang + '"]');
    if (meta) document.title = meta.getAttribute("content");
    if (document.body) render();
  }
  function render() {
    var title = document.body.getAttribute("data-title-" + current);
    if (title) document.title = title;
    var buttons = document.querySelectorAll("[data-set-lang]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", String(buttons[i].getAttribute("data-set-lang") === current));
    }
    var links = document.querySelectorAll("a[data-internal]");
    for (var j = 0; j < links.length; j++) {
      var base = links[j].getAttribute("data-internal");
      links[j].setAttribute("href", base + "?lang=" + current);
    }
    var nav = document.querySelector(".lang");
    if (nav) nav.setAttribute("aria-label", current === "zh" ? "语言" : "Language");
  }

  var query = null;
  try { query = new URLSearchParams(window.location.search).get("lang"); } catch (e) {}
  var initial;
  if (valid(query)) {
    initial = query;
    save(initial);
  } else {
    initial = readSaved();
    if (!initial) {
      var browser = (navigator.language || "").toLowerCase();
      initial = browser.indexOf("zh") === 0 ? "zh" : "en";
    }
  }
  root.classList.add("js");
  apply(initial);

  function init() {
    render();
    document.addEventListener("click", function (event) {
      var button = event.target.closest ? event.target.closest("[data-set-lang]") : null;
      if (!button) return;
      var lang = button.getAttribute("data-set-lang");
      if (!valid(lang)) return;
      save(lang);
      apply(lang);
      try {
        var url = new URL(window.location.href);
        url.searchParams.set("lang", lang);
        window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
      } catch (e) {}
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.addEventListener("pageshow", function (event) {
    if (!event.persisted) return;
    var q = null;
    try { q = new URLSearchParams(window.location.search).get("lang"); } catch (e) {}
    apply(valid(q) ? q : (readSaved() || current));
  });
})();
