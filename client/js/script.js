(function () {
  /* ===== Integrasi backend =====
     Alamat /raka-naura?to=Budi  ->  SLUG="raka-naura", TO="Budi".
     Teks di index.html tetap berfungsi sebagai tampilan awal/cadangan;
     bila backend menjawab, teks itu diganti data dari database. */
  var SLUG = location.pathname.split("/").filter(Boolean)[0] || "";
  if (SLUG.indexOf(".") > -1) SLUG = ""; /* "index.html" bukan slug undangan */
  var TO = (new URLSearchParams(location.search).get("to") || "").trim();
  var HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  var API = "/api/public/" + encodeURIComponent(SLUG);
  function bind(k, v) {
    document.querySelectorAll('[data-bind="' + k + '"]').forEach(function (el) {
      el.textContent = v;
    });
  }
  function fill(d) {
    var p = d.tanggal.split("-"); /* [tahun,bulan,hari] */
    var dt = new Date(d.tanggal + "T12:00:00+07:00");
    var ia = d.pn.charAt(0).toUpperCase(),
      ib = d.pw.charAt(0).toUpperCase();
    bind("couple", d.pn + " & " + d.pw);
    bind("pn", d.pn);
    bind("pw", d.pw);
    bind("pria", d.pria);
    bind("wanita", d.wanita);
    bind("ini-pn", ia);
    bind("ini-pw", ib);
    bind("tgl", p[2] + " . " + p[1] + " . " + p[0]);
    bind("hari", HARI[dt.getDay()]);
    document.title = "Undangan Pernikahan " + d.pn + " & " + d.pw;
    document.querySelectorAll(".mono").forEach(function (el) {
      el.setAttribute("aria-label", "Inisial " + ia + " dan " + ib);
    });
    target = new Date(
      d.tanggal + "T" + d.akad + ":00+07:00",
    ).getTime(); /* hitung mundur ke jam akad */
    tick();
    if (d.guest) {
      document.getElementById("guestname").textContent = d.guest.nama;
      document.getElementById("nm").value = d.guest.nama;
    }
  }
  /* tandai "sudah membuka" ke backend; hanya sekali per kunjungan */
  var sudahTanda = false;
  function tandaiBuka() {
    if (sudahTanda || !SLUG || !TO) return;
    sudahTanda = true;
    fetch(API + "/open", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nama: TO }),
    }).catch(function () {});
  }
  /* link tanpa ?to= : tamu mengetik nama sendiri, jadi kolom nama ditampilkan */
  if (!TO) document.getElementById("nmwrap").hidden = false;
  if (SLUG) {
    fetch(API + (TO ? "?to=" + encodeURIComponent(TO) : ""))
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (d) {
        if (d) fill(d);
      })
      .catch(function () {});
  }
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
  var lagu = document.getElementById("lagu");
  var tanda = function () {
    var off = lagu.paused;
    m.classList.toggle("off", off);
    m.setAttribute("aria-pressed", off ? "false" : "true");
  };
  lagu.addEventListener("play", tanda);
  lagu.addEventListener("pause", tanda);
  m.addEventListener("click", function () {
    if (lagu.paused) {
      var p = lagu.play();
      if (p) p.catch(tanda);
    } else lagu.pause();
  });
  /* nama tamu dari link: index.html?to=Nama+Tamu */
  var tamu = new URLSearchParams(location.search).get("to");
  if (tamu)
    document.getElementById("guestname").textContent = tamu.slice(0, 80);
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
  /* pintu: sentuh untuk memutar video, lalu undangan muncul dari layar putih */
  var pt = document.getElementById("pintu"),
    vd = pt.querySelector("video"),
    mulai = false,
    selesai = false;
  var buka = function () {
    if (selesai) return;
    selesai = true;
    document.body.classList.remove("locked");
    document.body.classList.add("opened");
    window.scrollTo(0, 0);
    pt.classList.add("putih");
    /* buang pintu + video dari halaman, supaya frame terakhir tidak nyangkut di iPhone */
    setTimeout(function () {
      vd.pause();
      vd.removeAttribute("src");
      vd.load();
      if (pt.parentNode) pt.parentNode.removeChild(pt);
    }, 1400);
    try {
      tandaiBuka();
    } catch (e) {}
  };
  /* cadangan: tetap buka undangan walau event video di HP tidak terkirim atau videonya macet */
  var jaga = function () {
    var terakhir = -1,
      sejak = Date.now();
    var iv = setInterval(function () {
      if (selesai) return clearInterval(iv);
      var t = vd.currentTime;
      if (t !== terakhir) {
        terakhir = t;
        sejak = Date.now();
      }
      if (t >= 7.05 || vd.ended || Date.now() - sejak > 4000) buka();
    }, 250);
  };
  var putar = function () {
    if (mulai) return buka(); /* sentuh lagi = lewati video */
    mulai = true;
    try {
      tandaiBuka();
    } catch (e) {}
    pt.classList.add("main");
    /* musik dan video diputar langsung di dalam sentuhan supaya tidak diblokir HP.
       Video mulai dari awal: pintu masih tertutup selama elemen keluar, baru terbuka */
    var s = lagu.play();
    if (s) s.catch(function () {});
    /* tanpa lompat waktu: lompat bikin layar sempat kosong di HP */
    var p = vd.play();
    if (p) p.catch(buka);
    jaga();
    setTimeout(buka, 11000); /* batas paling lama */
  };
  /* buka link dengan &debug=1 untuk melihat status di layar */
  if (/[?&]debug=1/.test(location.search)) {
    var dbg = document.createElement("pre"),
      galat = "";
    dbg.style.cssText =
      "position:fixed;left:0;top:0;z-index:99999;margin:0;padding:6px;background:#000;color:#0f0;font:11px monospace;pointer-events:none;white-space:pre-wrap";
    document.body.appendChild(dbg);
    window.addEventListener("error", function (e) {
      galat = e.message;
    });
    setInterval(function () {
      dbg.textContent =
        "v4 t=" + vd.currentTime.toFixed(2) + " paused=" + vd.paused +
        " selesai=" + selesai + " pintu=" + (pt.parentNode ? pt.className : "dibuang") +
        " body=" + document.body.className + " " + galat;
    }, 250);
  }
  pt.addEventListener("click", putar);
  pt.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      putar();
    }
  });
  vd.addEventListener("timeupdate", function () {
    if (vd.currentTime >= 5.25) pt.classList.add("silau");
    if (vd.currentTime >= 7.05) buka();
  });
  vd.addEventListener("ended", buka);
  vd.addEventListener("error", buka);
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
      cur = -1;
    im.forEach(function () {
      dt.appendChild(document.createElement("i"));
    });
    var dots = [].slice.call(dt.children);
    var mark = function (i) {
      if (i === cur) return;
      cur = i;
      im.forEach(function (x, k) {
        x.classList.toggle("on", k === i);
        dots[k].classList.toggle("on", k === i);
      });
    };
    /* ukuran/posisi foto disimpan sekali (bukan dibaca ulang tiap frame) supaya geseran ringan */
    var ctr = [],
      wid = 1,
      cw = 1;
    var measure = function () {
      cw = tr.clientWidth;
      wid = im[0].offsetWidth || 1;
      ctr = im.map(function (x) {
        return x.offsetLeft + x.offsetWidth / 2;
      });
    };
    var posOf = function (i) {
      return ctr[i] - cw / 2; /* scrollLeft yang menaruh foto i tepat di tengah */
    };
    var nearest = function (pos) {
      var c = pos + cw / 2,
        b = 0,
        m = 1e9;
      for (var k = 0; k < ctr.length; k++) {
        var d = Math.abs(ctr[k] - c);
        if (d < m) {
          m = d;
          b = k;
        }
      }
      return b;
    };
    /* foto di tengah paling terang & besar, makin jauh makin redup & kecil */
    var paint = function () {
      var c = tr.scrollLeft + cw / 2,
        b = 0,
        m = 1e9;
      for (var k = 0; k < im.length; k++) {
        var d = Math.abs(ctr[k] - c),
          q = Math.min(1, d / wid);
        im[k].style.opacity = (1 - 0.5 * q).toFixed(3);
        im[k].style.transform = "scale(" + (1 - 0.08 * q).toFixed(3) + ")";
        if (d < m) {
          m = d;
          b = k;
        }
      }
      mark(b);
    };
    var raf = 0,
      animT = 0,
      pid = null;
    var stopAnim = function () {
      cancelAnimationFrame(animT);
      animT = 0;
    };
    /* gerak pegas ke posisi T (dipakai mouse & keyboard). Snap bawaan dimatikan selama bergerak (.free) */
    var spring = function (T, v0) {
      stopAnim();
      var x0 = tr.scrollLeft,
        reduce = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
      if (Math.abs(x0 - T) < 0.5 || reduce) {
        tr.scrollLeft = T;
        tr.classList.remove("free");
        return;
      }
      tr.classList.add("free");
      var w = 10 /* makin kecil makin pelan */,
        y0 = x0 - T,
        v = v0;
      /* batasi kecepatan awal supaya tidak melewati tujuan lalu mundur */
      var lim = w * Math.abs(y0) * 0.95;
      if (v * y0 < 0 && Math.abs(v) > lim) v = v < 0 ? -lim : lim;
      var B = v + w * y0,
        t0 = performance.now();
      (function step(now) {
        var t = Math.max(0, (now - t0) / 1000),
          e = Math.exp(-w * t),
          y = (y0 + B * t) * e,
          vy = (B - w * (y0 + B * t)) * e;
        if (t > 2 || (t > 0.15 && Math.abs(y) < 0.3 && Math.abs(vy) < 8)) {
          tr.scrollLeft = T;
          animT = 0;
          tr.classList.remove("free");
          return;
        }
        tr.scrollLeft = T + y;
        animT = requestAnimationFrame(step);
      })(t0);
    };
    var settle = function (v) {
      var x = tr.scrollLeft,
        n = nearest(x),
        i = nearest(x + v * 0.18);
      i = Math.max(n - 2, Math.min(n + 2, i));
      i = Math.max(0, Math.min(im.length - 1, i));
      spring(Math.max(0, Math.min(tr.scrollWidth - cw, posOf(i))), v);
    };
    var go = function (i) {
      i = Math.max(0, Math.min(im.length - 1, i));
      spring(Math.max(0, Math.min(tr.scrollWidth - cw, posOf(i))), 0);
    };
    /* di HP: geser pakai jari = scroll bawaan + snap CSS (paling halus). JS hanya mewarnai foto terpilih */
    tr.addEventListener(
      "scroll",
      function () {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          paint();
        });
      },
      { passive: true },
    );
    window.addEventListener("resize", function () {
      if (tr.clientWidth === cw) return; /* resize karena bar browser HP naik/turun: abaikan */
      stopAnim();
      tr.classList.remove("free");
      measure();
      tr.scrollLeft = posOf(Math.max(0, cur));
      paint();
    });
    tr.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(cur + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(cur - 1);
      }
    });
    /* geser dengan MOUSE (desktop): tarik, lepas, lalu meluncur pelan ke satu foto */
    var sx = 0,
      sl = 0,
      moved = false,
      smp = [];
    tr.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      stopAnim();
      pid = e.pointerId;
      sx = e.clientX;
      sl = tr.scrollLeft;
      moved = false;
      smp = [{ t: e.timeStamp, x: e.clientX }];
    });
    tr.addEventListener("pointermove", function (e) {
      if (e.pointerId !== pid) return;
      var dx = e.clientX - sx;
      if (!moved) {
        if (Math.abs(dx) < 4) return;
        moved = true;
        tr.classList.add("free", "drag");
        try {
          tr.setPointerCapture(pid);
        } catch (_) {}
      }
      tr.scrollLeft = sl - dx;
      smp.push({ t: e.timeStamp, x: e.clientX });
      while (smp.length > 2 && e.timeStamp - smp[0].t > 100) smp.shift();
    });
    var lepas = function (e) {
      if (e.pointerId !== pid) return;
      pid = null;
      tr.classList.remove("drag");
      if (!moved) {
        if (tr.classList.contains("free")) settle(0); /* klik menghentikan luncuran */
        return;
      }
      var v = 0,
        a = smp[0],
        b = smp[smp.length - 1];
      if (b.t > a.t && e.timeStamp - b.t < 80)
        v = (-(b.x - a.x) / (b.t - a.t)) * 1000;
      settle(v);
    };
    tr.addEventListener("pointerup", lepas);
    tr.addEventListener("pointercancel", lepas);
    measure();
    paint();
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
    var note = document.getElementById("rsvpnote"),
      btn = e.target.querySelector("button[type=submit]");
    if (!SLUG) {
      note.textContent =
        "Link undangan tidak valid. Buka undangan lewat link yang dikirim mempelai.";
      return;
    }
    var nm = document.getElementById("nm").value.trim() || TO;
    btn.disabled = true;
    note.textContent = "Mengirim…";
    fetch(API + "/rsvp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: TO,
        nama: nm,
        ucapan: document.getElementById("ms").value.trim(),
        status: document.getElementById("att").value,
        pax: document.getElementById("pax").value,
      }),
    })
      .then(function (r) {
        return r
          .json()
          .catch(function () {
            return {};
          })
          .then(function (d) {
            return { ok: r.ok, d: d };
          });
      })
      .then(function (x) {
        if (!x.ok) throw new Error(x.d.error || "Gagal mengirim. Coba lagi.");
        document.getElementById("ms").value = "";
        document.getElementById("att").selectedIndex = 0;
        document.getElementById("pax").selectedIndex = 0;
        note.textContent = "";
        /* form diganti animasi ceklis; judul "Best Wishes" tetap */
        var done = document.getElementById("wishdone");
        e.target.hidden = true;
        done.hidden = false;
        done.classList.remove("play");
        void done.offsetWidth; /* restart animasi */
        done.classList.add("play");
      })
      .catch(function (err) {
        note.textContent = err.message;
      })
      .then(function () {
        btn.disabled = false;
      });
  });
})();
