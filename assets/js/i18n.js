/* ============================================================
   i18n.js — lightweight EN/AR toggle with RTL switching
   Usage: any element with a data-ar="..." attribute will be
   translated. English text is captured automatically from the
   element's initial textContent the first time the page loads.
   Placeholders: add data-ar-placeholder="..." on the input.
   ============================================================ */

function getLang(){ return localStorage.getItem("lf_lang") || "en"; }

function setLang(lang){
  localStorage.setItem("lf_lang", lang);
  applyLang(lang);
}

function toggleLang(){
  setLang(getLang() === "ar" ? "en" : "ar");
}

function applyLang(lang){
  document.documentElement.setAttribute("lang", lang);
  document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");

  document.querySelectorAll("[data-ar]").forEach(function(el){
    if(el.dataset.en === undefined){ el.dataset.en = el.textContent; }
    el.textContent = lang === "ar" ? el.dataset.ar : el.dataset.en;
  });

  document.querySelectorAll("[data-ar-placeholder]").forEach(function(el){
    if(el.dataset.enPlaceholder === undefined){ el.dataset.enPlaceholder = el.getAttribute("placeholder") || ""; }
    el.setAttribute("placeholder", lang === "ar" ? el.dataset.arPlaceholder : el.dataset.enPlaceholder);
  });

  var rtlCss = document.getElementById("bs-rtl-css");
  if(rtlCss) rtlCss.disabled = lang !== "ar";

  document.querySelectorAll(".lang-toggle-label").forEach(function(el){
    el.textContent = lang === "ar" ? "English" : "العربية";
  });

  document.body.classList.toggle("font-ar", lang === "ar");
  document.dispatchEvent(new CustomEvent("lf:langchanged", { detail:{ lang: lang } }));
}

document.addEventListener("DOMContentLoaded", function(){
  applyLang(getLang());
  document.querySelectorAll(".lang-toggle-btn").forEach(function(btn){
    btn.addEventListener("click", toggleLang);
  });
});
