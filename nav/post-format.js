(function () {
  function bind() {
    document.querySelectorAll(".efb-msteps").forEach(function (box) {
      if (box.getAttribute("data-pf") === "1") return;
      var t = box.querySelector(".efb-mt"); if (!t) return;
      box.setAttribute("data-pf", "1");
      t.addEventListener("click", function () { var o = box.classList.toggle("open"); t.setAttribute("aria-expanded", o ? "true" : "false"); });
      box.querySelectorAll(".efb-mbody a").forEach(function (a) {
        a.addEventListener("click", function (e) {
          e.preventDefault();
          var tg = document.querySelector(a.getAttribute("href"));
          box.classList.remove("open"); t.setAttribute("aria-expanded", "false");
          if (tg) { try { tg.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (x) { tg.scrollIntoView(); } }
        });
      });
    });
  }
  window.CWPostFormat = { bind: bind };
  bind();
})();
