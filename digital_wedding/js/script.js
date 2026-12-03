(function () {
  /* ornamen (bunga/batik) meluncur masuk dari pinggir + konten .rv muncul saat terlihat di layar */
  var fx = [].slice.call(
    document.querySelectorAll(".fl,.bt,.bq,.flowrow img,.lsphoto,.rv"),
  );
  var reveal = function () {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    fx = fx.filter(function (el) {
      var r = el.getBoundingClientRect();
      if (r.height && r.top < vh * 0.94 && r.bottom > 0) {
        el.classList.add("in");
        return false;
      }
      return true;
    });
    if (!fx.length) {
      window.removeEventListener("scroll", onS);
      window.removeEventListener("resize", onS);
    }
  };
  var tk = 0,
    onS = function () {
      if (tk) return;
      tk = requestAnimationFrame(function () {
        tk = 0;
        reveal();
      });
    };
  window.addEventListener("scroll", onS, { passive: true });
  window.addEventListener("resize", onS);
  setTimeout(reveal, 120);
  var m = document.getElementById("music");
  m.addEventListener("click", function () {
    var off = m.classList.toggle("off");
    m.setAttribute("aria-pressed", off ? "false" : "true");
  });
  /* kelopak bunga jatuh: sampul (depan) + section lain (belakang kartu) */
  (function () {
    if (window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    document.querySelectorAll(".petals").forEach(function (host) {
      var n = host.classList.contains("bg") ? 9 : 14;
      /* jarak jatuh mengikuti tinggi section, diukur ulang saat ukurannya berubah */
      var sec = host.parentElement;
      var setFH = function () {
        var h = sec.getBoundingClientRect().height;
        if (h > 0) host.style.setProperty("--fh", Math.ceil(h * 1.1) + "px");
      };
      setFH();
      if (window.ResizeObserver) new ResizeObserver(setFH).observe(sec);
      else window.addEventListener("resize", setFH);
      for (var i = 0; i < n; i++) {
        var p = document.createElement("i");
        p.className = "petal";
        p.style.left = 4 + Math.random() * 92 + "%";
        p.style.animationDelay = -Math.random() * 10 + "s";
        p.style.animationDuration = 8 + Math.random() * 7 + "s";
        p.style.setProperty("--s", (0.6 + Math.random() * 0.9).toFixed(2));
        p.style.setProperty(
          "--o",
          (host.classList.contains("bg")
            ? 0.25 + Math.random() * 0.25
            : 0.35 + Math.random() * 0.4
          ).toFixed(2),
        );
        host.appendChild(p);
      }
    });
  })();
  var sp = document.getElementById("sampul");
  document.getElementById("open").addEventListener("click", function () {
    document.body.classList.remove("locked");
    document.body.classList.add("opened");
    window.scrollTo(0, 0);
    var done = function () {
      sp.hidden = true;
    };
    if (window.matchMedia("(prefers-reduced-motion:reduce)").matches) {
      done();
      return;
    }
    sp.classList.add("open");
    sp.addEventListener(
      "transitionend",
      function (e) {
        if (e.propertyName === "transform") done();
      },
      { once: false },
    );
    setTimeout(done, 1300);
  });
  /* tombol indikator scroll: gulir ke section setelah cover */
  var scBtn = document.querySelector(".scroll");
  if (scBtn)
    scBtn.addEventListener("click", function () {
      var next = document.getElementById("foto");
      if (next) next.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  var target = new Date("2026-12-26T00:00:00+07:00").getTime();
  var cd = {
    d: document.getElementById("cd-d"),
    h: document.getElementById("cd-h"),
    m: document.getElementById("cd-m"),
    s: document.getElementById("cd-s"),
  };
  function tick() {
    var d = Math.max(0, target - Date.now()) / 1000;
    var v = {
      d: Math.floor(d / 86400),
      h: Math.floor((d % 86400) / 3600),
      m: Math.floor((d % 3600) / 60),
      s: Math.floor(d % 60),
    };
    for (var k in v) {
      if (cd[k].textContent != String(v[k])) {
        cd[k].textContent = v[k];
        cd[k].classList.remove("pop");
        void cd[k].offsetWidth;
        cd[k].classList.add("pop");
      }
    }
  }
  tick();
  setInterval(tick, 1000);
  var tr = document.getElementById("track"),
    dt = document.getElementById("dots");
  if (tr) {
    var im = [].slice.call(tr.querySelectorAll("img")),
      cur = 0;
    im.forEach(function (_, i) {
      var d = document.createElement("i");
      dt.appendChild(d);
    });
    var dots = [].slice.call(dt.children);
    var mark = function (i) {
      cur = i;
      im.forEach(function (x, k) {
        x.classList.toggle("on", k === i);
        dots[k].classList.toggle("on", k === i);
      });
    };
    var near = function () {
      var c = tr.scrollLeft + tr.clientWidth / 2,
        b = 0,
        m = 1e9;
      im.forEach(function (x, k) {
        var d = Math.abs(x.offsetLeft + x.offsetWidth / 2 - c);
        if (d < m) {
          m = d;
          b = k;
        }
      });
      return b;
    };
    var go = function (i) {
      i = Math.max(0, Math.min(im.length - 1, i));
      var x = im[i];
      tr.scrollTo({
        left: x.offsetLeft - (tr.clientWidth - x.offsetWidth) / 2,
        behavior: "smooth",
      });
    };
    var raf = 0;
    tr.addEventListener(
      "scroll",
      function () {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          mark(near());
        });
      },
      { passive: true },
    );
    tr.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(cur + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(cur - 1);
      }
    });
    /* geser dengan mouse (di HP otomatis pakai sentuhan) */
    var down = false,
      sx = 0,
      sl = 0;
    tr.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse") return;
      down = true;
      sx = e.clientX;
      sl = tr.scrollLeft;
      tr.classList.add("drag");
    });
    window.addEventListener("pointermove", function (e) {
      if (down) tr.scrollLeft = sl - (e.clientX - sx);
    });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false;
      tr.classList.remove("drag");
      go(near());
    });
    window.addEventListener("resize", function () {
      go(cur);
    });
    mark(0);
    tr.scrollLeft = 0;
  }
  var gb = document.getElementById("giftbtn"),
    gw = document.getElementById("giftacc");
  gw.setAttribute("inert", "");
  gb.addEventListener("click", function () {
    var o = gw.classList.toggle("open");
    gb.setAttribute("aria-expanded", o ? "true" : "false");
    if (o) {
      gw.removeAttribute("inert");
      setTimeout(function () {
        gw.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 250);
    } else {
      gw.setAttribute("inert", "");
    }
  });
  var note = document.getElementById("copied");
  document.querySelectorAll(".copy").forEach(function (b) {
    b.addEventListener("click", function () {
      var val = b.getAttribute("data-v");
      var done = function () {
        note.textContent = "Nomor rekening disalin.";
      };
      var fail = function () {
        note.textContent = "Salin manual: " + val;
      };
      try {
        navigator.clipboard.writeText(val).then(done, fail);
      } catch (e) {
        fail();
      }
    });
  });
  document.getElementById("wishform").addEventListener("submit", function (e) {
    e.preventDefault();
    document.getElementById("ms").value = "";
    document.getElementById("att").selectedIndex = 0;
    document.getElementById("pax").selectedIndex = 0;
    document.getElementById("rsvpnote").textContent =
      "Terima kasih. Ucapan dan konfirmasi Anda sudah kami terima.";
  });
})();
