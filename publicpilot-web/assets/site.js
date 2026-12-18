(function () {
  "use strict";

  // Mobilné menu
  var nav = document.querySelector(".nav");
  var menuBtn = document.querySelector(".menu-btn");
  if (nav && menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll(".nav-links a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // "Pilot": šípka mieri na kurzor, kurz sa vypisuje v stupňoch
  var pilot = document.querySelector(".pilot");
  var arrow = pilot && pilot.querySelector(".arrow");
  var out = pilot && pilot.querySelector("[data-heading]");
  if (pilot && arrow) {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var current = 45; // stupne, 0 = sever
    var lastMove = 0;

    function setHeading(deg) {
      // najkratšia cesta k novému uhlu, aby sa šípka netočila dokola
      var diff = ((deg - current + 540) % 360) - 180;
      current += diff;
      arrow.style.setProperty("--h", current + "deg");
      if (out) {
        var d = Math.round(((current % 360) + 360) % 360);
        out.textContent = ("00" + d).slice(-3) + "°";
      }
    }

    var labels = Array.prototype.slice.call(pilot.querySelectorAll("[data-t]"));

    function center(el) {
      var r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    function bearing(x, y) {
      var c = center(arrow);
      return Math.atan2(x - c.x, c.y - y) * 180 / Math.PI;
    }
    function angleTo(el) {
      var c = center(el);
      return bearing(c.x, c.y);
    }
    // zvýrazni cieľ, na ktorý šípka práve mieri (tolerancia 25°)
    function highlight() {
      var h = ((current % 360) + 360) % 360;
      labels.forEach(function (el) {
        var a = ((angleTo(el) % 360) + 360) % 360;
        var d = Math.abs(((a - h + 540) % 360) - 180);
        el.classList.toggle("on", d < 25);
      });
    }
    var baseSet = setHeading;
    setHeading = function (deg) { baseSet(deg); highlight(); };

    function aim(x, y) { setHeading(bearing(x, y)); }

    if (!reduce) {
      window.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        lastMove = Date.now();
        aim(e.clientX, e.clientY);
      }, { passive: true });

      pilot.addEventListener("pointerdown", function (e) {
        lastMove = Date.now();
        aim(e.clientX, e.clientY);
      });

      // Bez pohybu myši (a na mobile) pilot sám prechádza ciele
      var i = 0;
      setInterval(function () {
        if (Date.now() - lastMove < 4000 || !labels.length) return;
        i = (i + 1) % labels.length;
        setHeading(angleTo(labels[i]));
      }, 2400);
    }
    if (labels.length) setHeading(angleTo(labels[0])); else setHeading(45);
  }

  // Kopírovanie e-mailu
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    var label = btn.textContent;
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      function done() {
        btn.textContent = btn.getAttribute("data-done") || "OK";
        setTimeout(function () { btn.textContent = label; }, 1800);
      }
      function fallback() {
        var el = document.querySelector(".mail");
        if (!el) return;
        var range = document.createRange();
        range.selectNodeContents(el);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
      try {
        navigator.clipboard.writeText(text).then(done, fallback);
      } catch (err) {
        fallback();
      }
    });
  });
})();
