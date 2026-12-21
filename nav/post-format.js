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
  function askPicture(file, o) {
    o = o || {};
    var old = document.getElementById("flyer-ask"); if (old) old.remove();
    if (!o.before || !o.before.parentNode) return;
    var box = document.createElement("div");
    box.id = "flyer-ask"; box.className = "field";
    var card = document.createElement("div");
    card.style.cssText = "padding:14px;border:1.5px solid #C9DFF3;border-radius:14px;background:#fff;";
    var top = document.createElement("div");
    top.style.cssText = "display:flex;gap:12px;align-items:flex-start;margin:0 0 12px;";
    var url = ""; try { url = URL.createObjectURL(file); } catch (e) {}
    if (url) {
      var a = document.createElement("a");
      a.href = url; a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-label", "View your flyer");
      a.style.cssText = "flex:0 0 auto;display:block;width:72px;height:72px;border-radius:10px;overflow:hidden;border:1.5px solid #C9DFF3;background:#fff;";
      var im = document.createElement("img"); im.alt = ""; im.src = url; im.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;";
      a.appendChild(im); top.appendChild(a);
    }
    var q = document.createElement("p");
    q.style.cssText = "font-size:14px;color:#2F3D4F;line-height:1.5;margin:0;flex:1;";
    q.textContent = "Use your flyer as a picture for this event?";
    top.appendChild(q); card.appendChild(top);
    var row = document.createElement("div");
    row.style.cssText = "display:flex;flex-wrap:wrap;gap:12px;";
    [["Main picture", "main"], ["Second picture", "second"], ["No thanks", ""]].forEach(function (x) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "btn"; b.textContent = x[0];
      b.style.cssText = "background:#fff;color:#1F699E;border:1.5px solid #1F699E;border-radius:18px;font-weight:700;padding:0 16px;cursor:pointer;";
      b.addEventListener("click", function () { if (x[1] && o.onPick) o.onPick(x[1], file); box.remove(); });
      row.appendChild(b);
    });
    card.appendChild(row); box.appendChild(card);
    o.before.parentNode.insertBefore(box, o.before);
  }
  window.CWPostFormat = { bind: bind, askPicture: askPicture };
  bind();
})();
