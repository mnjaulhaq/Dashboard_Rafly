(function () {
  "use strict";
  var P = {
    file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M9 14h6M9 17h4"/>',
    tick: '<path d="m5 12 5 5 9-10"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/>',
    users:
      '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    check: '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
    msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    layout:
      '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
    image:
      '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    sliders:
      '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chevd: '<path d="m6 9 6 6 6-6"/>',
    chevu: '<path d="m18 15-6-6-6 6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    pin: '<path d="M12 17v5M9 3h6l-1 7 3 3v2H7v-2l3-3z"/>',
    eyeoff:
      '<path d="M17.94 17.94A10.9 10.9 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.1 9.1 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22"/>',
    upload:
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  };
  function ic(n, s) {
    s = s || 18;
    return (
      '<svg class="ic" width="' +
      s +
      '" height="' +
      s +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      P[n] +
      "</svg>"
    );
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[c];
    });
  }
  function $(s, r) {
    return (r || document).querySelector(s);
  }
  function $$(s, r) {
    return Array.prototype.slice.call((r || document).querySelectorAll(s));
  }
  var DAY = 864e5;

  var KAT = ["Keluarga Pria", "Keluarga Wanita", "Teman", "Rekan Kerja", "Lainnya"];
  var SAP = ["", "Bapak", "Ibu", "Saudara", "Saudari", "Keluarga Besar"];
  var S = {
    set: {
      pn: "", pw: "", pria: "", wanita: "", tanggal: "2000-01-01",
      akad: "09:00", resepsi: "11:00", selesai: "14:00",
      lokasi: "", alamat: "", peta: "", slug: "", kapasitas: 0, email: "", wa: "",
      notif: { rsvp: true, ucapan: true, mingguan: false },
    },
    guests: [],
    wishes: [],
    tpl: 0,
    acc: null,
    font: "modern",
    sec: { cerita: true, acara: true, galeri: true, rsvp: true, ucapan: true },
    photos: [0, 1, 2, 3, 4, 5].map(function (i) {
      return { h: 150 + i * 38 };
    }),
    waTpl:
      "Assalamu’alaikum Wr. Wb.\n\nYth. {nama},\n\nDengan penuh sukacita, kami mengundang Anda ke pernikahan {pasangan} pada {tanggal}.\n\nBuka undangan dan konfirmasi kehadiran di sini:\n{link}\n\nTerima kasih.",
    f: {
      q: "",
      kat: "",
      st: "",
      rsvp: "semua",
      wish: "semua",
      wq: "",
      faq: "",
      range: 14,
    },
    editing: null,
    adding: false,
    delArm: null,
    bulk: [],
    pv: 1,
    route: "overview",
    ctTab: "satu",
    tplDone: false,
    keep: false,
    resetArm: false,
  };
  var TPL = [
    { n: "Taman Pagi", bg: "#F2F6F1", fg: "#1B3A2F", acc: "#3E7B5C" },
    { n: "Senja", bg: "#2A1F2D", fg: "#F4E8DF", acc: "#E59A6A" },
    { n: "Batik Biru", bg: "#EDF1F7", fg: "#1A2B4C", acc: "#8F6A1E" },
    { n: "Putih Minimal", bg: "#FFFFFF", fg: "#111111", acc: "#111111" },
    { n: "Lembayung", bg: "#F3EFF8", fg: "#3A2A55", acc: "#7A4FB5" },
    { n: "Samudra", bg: "#0F2A33", fg: "#E3F2F1", acc: "#5FC4B8" },
  ];
  var FONTS = {
    modern: { n: "Modern", d: "'Instrument Serif',Georgia,serif", sz: "48px" },
    klasik: { n: "Klasik", d: "'Playfair Display',Georgia,serif", sz: "38px" },
    romantis: {
      n: "Romantis",
      d: "'Great Vibes','Brush Script MT',cursive",
      sz: "54px",
    },
  };
  var SW = [
    "#3E7B5C",
    "#8F6A1E",
    "#C45B7A",
    "#4F76C0",
    "#7A4FB5",
    "#E59A6A",
    "#111111",
  ];
  var ROUTES = [
    [
      "overview",
      "Dashboard Overview",
      "grid",
      "Ringkasan tamu, RSVP, dan ucapan yang masuk.",
    ],
    ["tamu", "Daftar Tamu", "users", "Catat siapa saja yang Anda undang."],
    [
      "custom-tamu",
      "Kirim Undangan",
      "send",
      "Salin pesan siap kirim ke WhatsApp tamu.",
    ],
    [
      "rsvp",
      "Data RSVP",
      "check",
      "Kehadiran dan ucapan dari semua tamu dalam satu tabel.",
    ],
    ["bantuan", "Bantuan", "help", "Panduan singkat dan hubungi tim kami."],
  ];
  var GROUPS = [
    [null, ["overview"]],
    ["Langkah-langkah", ["tamu", "custom-tamu", "rsvp"]],
    ["Lainnya", ["bantuan"]],
  ];
  var TOPACT = {
    tamu: ["btn pri", "plus", "Tambah tamu", "#custom-tamu"],
  };

  /* ---- komunikasi dengan server ---- */
  // Satu pintu untuk semua panggilan API. Cookie login ikut otomatis (same-origin).
  function api(method, url, body) {
    return fetch(url, {
      method: method,
      headers: body ? { "Content-Type": "application/json" } : {},
      credentials: "same-origin",
      body: body ? JSON.stringify(body) : undefined,
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (res.status === 401 && url.indexOf("/api/auth/login") !== 0) {
          S.authed = false;
          showLogin();
        }
        if (!res.ok) throw new Error(data.error || "Terjadi kesalahan. Coba lagi.");
        return data;
      });
    });
  }
  // Ambil tamu, ucapan, dan data acara dari database
  function loadData() {
    return api("GET", "/api/dashboard").then(function (d) {
      S.set = d.set;
      S.guests = d.guests;
      S.wishes = d.wishes;
      S.pv = S.guests.length ? S.guests[0].id : 0;
    });
  }
  /* helpers */
  function enc(s) {
    return encodeURIComponent(s).replace(/%20/g, "+");
  }
  function baseLink() {
    return location.origin + "/" + S.set.slug;
  }
  function gLink(n) {
    return baseLink() + "?to=" + enc(n);
  }
  function fmtDate(iso) {
    return new Date(iso + "T12:00:00+07:00").toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Jakarta",
    });
  }
  function daysLeft() {
    return Math.ceil(
      (new Date(S.set.tanggal + "T" + S.set.akad + ":00+07:00") - Date.now()) /
        DAY,
    );
  }
  function ago(d) {
    return d == null
      ? ""
      : d === 0
        ? "Hari ini"
        : d === 1
          ? "Kemarin"
          : d + " hari lalu";
  }
  function ini(n) {
    var w = n
      .replace(/^(Bapak|Ibu|Keluarga Besar|Saudara|Saudari|Tim)\s+/, "")
      .split(/\s+/);
    return (
      ((w[0] || "")[0] || "").toUpperCase() +
      (w[1] ? w[1][0].toUpperCase() : "")
    );
  }
  function couple() {
    return S.set.pn + " & " + S.set.pw;
  }
  function pill(st) {
    var m = {
      hadir: ["ok", "Hadir"],
      tidak: ["bad", "Tidak hadir"],
    }[st];
    if (!m) return '<span class="muted">–</span>';
    return '<span class="pill ' + m[0] + '">' + m[1] + "</span>";
  }
  function guest(id) {
    return S.guests.filter(function (g) {
      return g.id === id;
    })[0];
  }
  function stats() {
    var g = S.guests;
    function by(k) {
      return g.filter(function (x) {
        return x.st === k;
      });
    }
    function sum(a) {
      return a.reduce(function (n, x) {
        return n + x.pax;
      }, 0);
    }
    var h = by("hadir"),
      t = by("tidak"),
      b = by("belum");
    return {
      n: g.length,
      pax: sum(g),
      h: h,
      t: t,
      b: b,
      hp: sum(h),
      tp: sum(t),
      bp: sum(b),
      open: g.filter(function (x) {
        return x.buka;
      }).length,
    };
  }
  function msgText(tpl, nama) {
    return tpl
      .replace(/\{nama\}/g, nama)
      .replace(/\{pasangan\}/g, couple())
      .replace(/\{tanggal\}/g, fmtDate(S.set.tanggal))
      .replace(/\{link\}/g, gLink(nama));
  }
  var toastT;
  function toast(m) {
    var t = $("#toast");
    t.textContent = m;
    t.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(function () {
      t.classList.remove("on");
    }, 2400);
  }
  function copy(txt, msg) {
    var ok = function () {
      toast(msg || "Tersalin");
    };
    var fb = function () {
      var ta = document.createElement("textarea");
      ta.value = txt;
      ta.style.cssText = "position:fixed;opacity:0;top:0";
      document.body.appendChild(ta);
      ta.select();
      var r = false;
      try {
        r = document.execCommand("copy");
      } catch (e) {}
      ta.remove();
      if (r) ok();
      else toast("Gagal menyalin. Salin manual dari kolom teks.");
    };
    try {
      navigator.clipboard.writeText(txt).then(ok, fb);
    } catch (e) {
      fb();
    }
  }
  function fld(id, label, val, type, extra) {
    return (
      '<div class="fld"><label class="lbl" for="' +
      id +
      '">' +
      label +
      '</label><input class="in" id="' +
      id +
      '" type="' +
      (type || "text") +
      '" value="' +
      esc(val) +
      '" ' +
      (extra || "") +
      "></div>"
    );
  }
  function sel(id, label, opts, val) {
    return (
      '<div class="fld"><label class="lbl" for="' +
      id +
      '">' +
      label +
      '</label><select class="in" id="' +
      id +
      '">' +
      opts
        .map(function (o) {
          var v = Array.isArray(o) ? o[0] : o,
            l = Array.isArray(o) ? o[1] : o || "(tanpa sapaan)";
          return (
            '<option value="' +
            esc(v) +
            '"' +
            (v === val ? " selected" : "") +
            ">" +
            esc(l) +
            "</option>"
          );
        })
        .join("") +
      "</select></div>"
    );
  }
  function tog(id, val) {
    return (
      '<label class="sw"><input type="checkbox" id="' +
      id +
      '"' +
      (val ? " checked" : "") +
      "><span></span></label>"
    );
  }

  /* views */
  function vOverview() {
    var s = stats(),
      n = s.n,
      r = s.h.length + s.t.length,
      dl = daysLeft();
    var hr = parseInt(
      new Date().toLocaleString("en-GB", {
        hour: "numeric",
        hour12: false,
        timeZone: "Asia/Jakarta",
      }),
      10,
    );
    var sal = hr < 11 ? "pagi" : hr < 15 ? "siang" : hr < 18 ? "sore" : "malam";
    var today = new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Jakarta",
    });
    function pc(x) {
      return n ? (x / n) * 100 : 0;
    }
    var recent = S.guests
      .filter(function (g) {
        return g.st !== "belum";
      })
      .sort(function (a, b) {
        return a.d - b.d;
      })
      .slice(0, 5);
    var rw = S.wishes
      .slice()
      .sort(function (a, b) {
        return a.d - b.d;
      })
      .filter(function (w) {
        return w.vis;
      })
      .slice(0, 3);
    return (
      '<div class="ov">' +
      '<header class="ov-hero"><div><span class="chip-d">' +
      esc(today) +
      '</span><h2 class="greet">Selamat ' +
      sal +
      ", ini kondisi undangan " +
      esc(couple()) +
      ' hari ini</h2><p class="muted">Ringkasan tamu, jawaban RSVP, dan ucapan terbaru.</p></div>' +
      '<div class="row"><a class="btn pri" href="#custom-tamu">' +
      ic("plus", 18) +
      ' Tambah tamu</a><a class="btn" href="#custom-tamu">' +
      ic("send", 18) +
      " Kirim undangan</a></div></header>" +
      '<section class="card sgrp"><div class="sbar">' +
      '<a class="sb" href="#tamu"><span>Tamu diundang</span><b>' +
      n +
      "</b><small>" +
      s.pax +
      " orang</small></a>" +
      '<button class="sb" data-act="go-rsvp" data-v="hadir"><span>Akan hadir</span><b>' +
      s.hp +
      "</b><small>dari " +
      s.h.length +
      " undangan</small></button>" +
      '<button class="sb" data-act="go-rsvp" data-v="tidak"><span>Tidak hadir</span><b>' +
      s.tp +
      "</b><small>dari " +
      s.t.length +
      " undangan</small></button>" +
      '<div class="sb"><span>Menuju acara</span><b>' +
      (dl > 0 ? dl : 0) +
      "</b><small>" +
      (dl > 0 ? "hari lagi" : "acara sudah lewat") +
      "</small></div></div></section>" +
      '<div class="ov-grid"><div class="ov-col">' +
      '<section class="osec"><div class="osec-h"><h2>Update kehadiran</h2><a class="lnk" href="#rsvp">Lihat semua</a></div>' +
      '<div class="rl">' +
      (recent.length
        ? recent
            .map(function (g) {
              var w = wishOf(g),
                op = !!(w && S.wopen && S.wopen[g.id]);
              return (
                '<div class="rl-r"><div class="rl-i"><div><div class="nmrow"><b>' +
                esc(g.nama) +
                "</b>" +
                (w
                  ? '<button type="button" class="wchev" data-act="wish-toggle" data-id="' +
                    g.id +
                    '" aria-expanded="' +
                    op +
                    '" aria-label="' +
                    (op ? "Sembunyikan ucapan" : "Lihat ucapan") +
                    '">' +
                    ic(op ? "chevu" : "chevd", 16) +
                    "</button>"
                  : "") +
                "</div><small>" +
                esc(g.kat) +
                " · " +
                (g.st === "hadir" ? g.pax + " orang · " : "") +
                ago(g.d) +
                "</small></div>" +
                pill(g.st) +
                "</div>" +
                (op ? '<p class="wtxt">' + esc(w.t) + "</p>" : "") +
                "</div>"
              );
            })
            .join("")
        : '<p class="muted" style="padding:10px 0">Belum ada jawaban masuk.</p>') +
      "</div>" +
      "</section></div>" +
      '<aside class="ov-col">' +
      '<section class="card"><h2 class="h2" style="margin-bottom:10px">Acara</h2>' +
      '<p><b style="font-weight:700">' +
      esc(couple()) +
      '</b></p><p class="muted">' +
      esc(fmtDate(S.set.tanggal)) +
      "<br>" +
      esc(S.set.lokasi) +
      "</p>" +
      '<label class="lbl" for="ov-link" style="margin-top:14px">Link undangan utama</label><div class="copybox"><input class="in" id="ov-link" readonly value="' +
      esc(baseLink()) +
      '"><button class="btn ib" data-act="copy-id" data-id="ov-link" aria-label="Salin link">' +
      ic("copy", 16) +
      "</button></div></section>" +
      '<section class="osec"><div class="osec-h"><h2>Mulai dalam 3 langkah</h2></div>' +
      stepsList() +
      "</section>" +
      ovTrend() +
      "</aside></div></div>"
    );
  }

  /* Daftar 3 langkah: dipakai bersama oleh Overview dan Bantuan agar tampilannya selalu sama */
  function stepsList() {
    return (
      '<ol class="steps">' +
      "<li><div><b>Isi daftar tamu</b><small>Tambah satu per satu di Daftar Tamu.</small></div></li>" +
      "<li><div><b>Kirim undangan</b><small>Di Kirim Undangan, isi nama tamu lalu salin pesan atau buka WhatsApp.</small></div></li>" +
      "<li><div><b>Pantau jawaban</b><small>Lihat kehadiran dan ucapan tamu di RSVP &amp; Ucapan.</small></div></li></ol>"
    );
  }

  /* Analisis jawaban RSVP per periode. Nilai 0 = semua waktu. */
  var RANGES = [
    [1, "1 hari"],
    [7, "7 hari"],
    [14, "14 hari"],
    [30, "30 hari"],
    [0, "Semua"],
  ];
  function pad2(x) {
    return ("0" + x).slice(-2);
  }
  function ovTrend() {
    var rg = S.f.range;
    // hanya tamu yang sudah menjawab (d = berapa hari lalu, 0 = hari ini)
    var ans = S.guests.filter(function (g) {
      return g.st !== "belum" && g.d !== null && g.d !== undefined;
    });
    var oldest = ans.reduce(function (m, g) {
      return Math.max(m, g.d);
    }, 0);
    var span = rg || oldest + 1; // jumlah hari yang dicakup
    var list = ans.filter(function (g) {
      return g.d < span;
    });
    // Rentang panjang dikelompokkan supaya batang tidak kebanyakan
    var b = span <= 30 ? 1 : span <= 210 ? 7 : 30;
    var nb = Math.ceil(span / b);
    var cnt = [];
    for (var i = 0; i < nb; i++) cnt.push(0);
    list.forEach(function (g) {
      cnt[nb - 1 - Math.floor(g.d / b)]++;
    });
    var mx = Math.max(1, Math.max.apply(null, cnt));
    var every = b === 1 ? 1 : Math.ceil(nb / 8);
    var bars = cnt
      .map(function (v, idx) {
        var k = nb - 1 - idx;
        var d = Math.min(k * b + b - 1, span - 1);
        var dt = new Date(Date.now() - d * DAY);
        var lbl =
          b === 1 ? dt.getDate() : pad2(dt.getDate()) + "/" + pad2(dt.getMonth() + 1);
        return (
          '<div class="bar"><div class="plot"><span class="bv">' +
          (v || "") +
          '</span><i class="' +
          (v ? "" : "z") +
          '" style="height:calc((100% - 16px)*' +
          (v / mx).toFixed(3) +
          ')"></i></div><span class="bl">' +
          (k % every === 0 ? lbl : "") +
          "</span></div>"
        );
      })
      .join("");
    var yes = list.filter(function (g) {
      return g.st === "hadir";
    });
    var no = list.filter(function (g) {
      return g.st === "tidak";
    });
    var people = yes.reduce(function (t, g) {
      return t + g.pax;
    }, 0);
    var label = rg === 1 ? "Hari ini" : rg === 0 ? "Semua waktu" : rg + " hari terakhir";
    var gran = b === 7 ? " · per minggu" : b === 30 ? " · per bulan" : "";
    return (
      '<section class="osec" id="ov-trend"><div class="osec-h"><h2>Jawaban per hari</h2><span class="muted">' +
      label +
      gran +
      "</span></div>" +
      '<div class="chips ov-rg" role="group" aria-label="Pilih rentang waktu">' +
      RANGES.map(function (r) {
        return (
          '<button class="chip' +
          (rg === r[0] ? " on" : "") +
          '" data-act="ov-range" data-v="' +
          r[0] +
          '" aria-pressed="' +
          (rg === r[0]) +
          '">' +
          r[1] +
          "</button>"
        );
      }).join("") +
      "</div>" +
      '<div class="ov-sum"><div><b>' +
      list.length +
      "</b><span>Jawaban</span></div><div><b>" +
      yes.length +
      "</b><span>Hadir</span></div><div><b>" +
      no.length +
      "</b><span>Tidak hadir</span></div><div><b>" +
      people +
      "</b><span>Orang hadir</span></div></div>" +
      '<div class="bars' +
      (nb === 1 ? " one" : "") +
      '" role="img" aria-label="Jumlah jawaban RSVP, ' +
      label +
      '">' +
      bars +
      "</div></section>"
    );
  }

  var WAT = [
    {
      n: "Islami",
      t: "Assalamu’alaikum Wr. Wb.\n\nYth. {nama},\n\nDengan penuh sukacita, kami mengundang Anda ke pernikahan {pasangan} pada {tanggal}.\n\nBuka undangan dan konfirmasi kehadiran di sini:\n{link}\n\nMerupakan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.\n\nWassalamu’alaikum Wr. Wb.",
    },
    {
      n: "Formal",
      t: "Yth. {nama},\n\nKami mengundang Anda untuk hadir di acara pernikahan {pasangan} pada {tanggal}.\n\nDetail acara dan konfirmasi kehadiran dapat dilihat melalui tautan berikut:\n{link}\n\nAtas kehadiran dan doa restu Anda, kami ucapkan terima kasih.",
    },
    {
      n: "Santai",
      t: "Halo {nama} 👋\n\nKami {pasangan} akan menikah pada {tanggal}! Kami berharap kamu bisa hadir dan ikut berbahagia bersama kami.\n\nBuka undangan dan konfirmasi kehadiranmu di sini ya:\n{link}\n\nDitunggu kehadirannya 🤍",
    },
  ];
  function waText(nama) {
    return msgText(WAT[S.waIdx || 0].t, nama);
  }
  function vCustom() {
    return (
      '<div class="stack" style="max-width:720px">' +
      '<p class="muted">Isi data tamu, pilih gaya pesan, lalu salin atau kirim langsung ke WhatsApp. Link di dalam pesan sudah memuat nama tamu.</p>' +
      '<section class="card"><div class="ct-h"><span class="sn">1</span><h2>Siapa yang diundang?</h2></div><div class="fgrid">' +
      sel("ct-sap", "Sapaan", SAP, "") +
      fld(
        "ct-nama",
        "Nama tamu",
        "",
        "text",
        'placeholder="Contoh: Hendra Wijaya" autocomplete="off"',
      ) +
      '<div class="full">' +
      sel("ct-kat", "Kelompok", KAT, "Teman") +
      "</div></div></section>" +
      '<section class="card"><div class="ct-h"><span class="sn">2</span><h2>Pilih gaya pesan</h2></div><div class="chips" style="margin-bottom:14px">' +
      WAT.map(function (w, i) {
        return (
          '<button class="chip' +
          ((S.waIdx || 0) === i ? " on" : "") +
          '" data-act="wa-pick" data-i="' +
          i +
          '">' +
          w.n +
          "</button>"
        );
      }).join("") +
      '</div><label class="lbl" for="ct-msg">Pesan siap kirim</label><textarea class="in" id="ct-msg" rows="10" readonly></textarea>' +
      '<div class="row ct-act" style="margin-top:14px"><button class="btn pri" data-act="copy-id" data-id="ct-msg">' +
      ic("copy", 16) +
      " Salin pesan</button>" +
      '<button class="btn" data-act="wa-open">' +
      ic("send", 16) +
      " Buka WhatsApp</button>" +
      '<button class="btn ct-save" data-act="ct-add">' +
      ic("plus", 16) +
      " Simpan</button></div>" +
      '<p class="muted" style="margin-top:10px;font-size:13px">Tombol Simpan memasukkan tamu ini ke menu Daftar Tamu.</p></section></div>'
    );
  }
  function ctRead() {
    var sap = $("#ct-sap").value,
      nm = $("#ct-nama").value.trim();
    return {
      nama: ((sap ? sap + " " : "") + nm).trim(),
      kat: $("#ct-kat").value,
      pax: 1,
    };
  }
  function ctUpdate() {
    if (!$("#ct-sap")) return;
    $("#ct-msg").value = waText(ctRead().nama || "Nama Tamu");
  }

  function filteredGuests() {
    var f = S.f,
      q = f.q.toLowerCase();
    return S.guests.filter(function (g) {
      return (
        (!q || g.nama.toLowerCase().indexOf(q) > -1) &&
        (!f.kat || g.kat === f.kat) &&
        (!f.st || g.st === f.st)
      );
    });
  }
  function tamuPanel() {
    var g = S.editing ? guest(S.editing) : null;
    if (!S.adding && !g) return "";
    var d = g || {
      nama: "",
      kat: "Teman",
      pax: 1,
      st: "belum",
      sesi: "Resepsi",
    };
    return (
      '<section class="card" style="margin-bottom:16px"><div class="ct-h"><h2>' +
      (g ? "Edit data tamu" : "Tambah tamu baru") +
      '</h2></div><div class="fgrid">' +
      fld(
        "tm-nama",
        "Nama tamu",
        d.nama,
        "text",
        'placeholder="Contoh: Ibu Ani Rahayu"',
      ) +
      sel("tm-kat", "Kelompok", KAT, d.kat) +
      fld("tm-pax", "Jumlah orang", d.pax, "number", 'min="1" max="20"') +
      '</div><div class="row" style="margin-top:14px"><button class="btn pri" data-act="tm-save">Simpan</button><button class="btn" data-act="tm-cancel">Batal</button></div></section>'
    );
  }

  function tamuRows() {
    var a = filteredGuests();
    if (!S.guests.length)
      return (
        '<div class="empty">Belum ada tamu.<br><br><a class="btn pri" href="#custom-tamu">' +
        ic("plus", 16) +
        " Tambah tamu pertama</a></div>"
      );
    if (!a.length)
      return '<div class="empty">Tidak ada tamu yang cocok.<br><br><button class="btn" data-act="tm-clear">Hapus filter</button></div>';
    return (
      '<div class="scroll"><table class="tbl" style="min-width:480px"><thead><tr><th>Nama</th><th>Kelompok</th><th>Link undangan</th><th></th></tr></thead><tbody>' +
      a
        .map(function (g) {
          var arm = S.delArm === g.id,
            lk = gLink(g.nama);
          return (
            "<tr><td><b>" +
            esc(g.nama) +
            "</b></td><td>" +
            esc(g.kat) +
            "</td>" +
            '<td><div class="lk"><span class="lk-pill" tabindex="0" title="Geser untuk melihat link lengkap"><span>' +
            esc(lk) +
            '</span></span><button class="btn ib sm ghost" data-act="tm-copy" data-id="' +
            g.id +
            '" aria-label="Salin link">' +
            ic("copy", 15) +
            "</button></div></td>" +
            '<td class="acts"><button class="btn sm ghost" data-act="tm-edit" data-id="' +
            g.id +
            '">Edit</button>' +
            (arm
              ? '<button class="btn sm danger" data-act="tm-del" data-id="' +
                g.id +
                '">Yakin hapus?</button>'
              : '<button class="btn sm ghost dg" data-act="tm-del" data-id="' +
                g.id +
                '">Hapus</button>') +
            "</td></tr>"
          );
        })
        .join("") +
      "</tbody></table></div>"
    );
  }
  function vTamu() {
    return (
      '<div><div id="tm-panel">' +
      tamuPanel() +
      '</div><section class="card"><div class="ct-h"><h2>Daftar tamu</h2></div>' +
      '<div class="row" style="margin-bottom:14px"><div style="flex:1;min-width:180px"><input class="in" id="tm-q" placeholder="Cari nama tamu" value="' +
      esc(S.f.q) +
      '" data-in="tq" aria-label="Cari nama tamu"></div>' +
      '<select class="in" id="tm-fk" data-in="tk" style="width:auto" aria-label="Filter kelompok"><option value="">Semua kelompok</option>' +
      KAT.map(function (k) {
        return (
          "<option" + (S.f.kat === k ? " selected" : "") + ">" + k + "</option>"
        );
      }).join("") +
      '</select></div><div id="tm-rows">' +
      tamuRows() +
      "</div></section></div>"
    );
  }

  function rsvpData() {
    var q = S.f.wq.toLowerCase();
    return S.guests
      .filter(function (g) {
        var w = wishOf(g);
        return (
          (S.f.rsvp === "semua" || g.st === S.f.rsvp) &&
          (!q ||
            g.nama.toLowerCase().indexOf(q) > -1 ||
            (w && w.t.toLowerCase().indexOf(q) > -1))
        );
      })
      .sort(function (a, b) {
        return (a.d == null ? 99 : a.d) - (b.d == null ? 99 : b.d);
      });
  }
  function wishOf(g) {
    return S.wishes.filter(function (w) {
      return w.gid === g.id;
    })[0];
  }
  function vRsvp() {
    var s = stats();
    var tabs = [
      ["semua", "Semua", s.n],
      ["hadir", "Hadir", s.h.length],
      ["tidak", "Tidak hadir", s.t.length],
    ];
    return (
      '<div class="stack"><section class="card"><div class="ct-h"><h2>RSVP &amp; Ucapan Tamu</h2></div>' +
      '<div class="rs-bar"><input class="in" id="rs-q" placeholder="Cari nama atau isi ucapan" value="' +
      esc(S.f.wq) +
      '" data-in="rq" aria-label="Cari">' +
      '<button type="button" class="btn pdfb" data-act="rsvp-pdf">' +
      ic("file", 16) +
      "<span>Convert PDF</span></button></div>" +
      '<div class="chips" style="margin-bottom:14px">' +
      tabs
        .map(function (t) {
          return (
            '<button class="chip' +
            (S.f.rsvp === t[0] ? " on" : "") +
            '" data-act="rsvp-tab" data-v="' +
            t[0] +
            '">' +
            t[1] +
            "<span>" +
            t[2] +
            "</span></button>"
          );
        })
        .join("") +
      '</div><div id="rs-rows">' +
      rsvpRows() +
      "</div></section></div>"
    );
  }
  function rsvpRows() {
    var a = rsvpData();
    if (!a.length) return '<div class="empty">Tidak ada data yang cocok.</div>';
    return (
      '<div class="scroll"><table class="tbl" style="min-width:560px"><thead><tr><th>Nama</th><th>Status</th><th>Orang</th><th>Ucapan &amp; doa</th><th class="c-time">Waktu</th></tr></thead><tbody>' +
      a
        .map(function (g) {
          var w = wishOf(g);
          return (
            '<tr><td style="min-width:170px"><b>' +
            esc(g.nama) +
            "</b></td><td>" +
            pill(g.st) +
            '</td><td class="num">' +
            (g.st === "tidak" ? "–" : g.pax) +
            '</td><td style="white-space:normal;min-width:260px">' +
            (w ? esc(w.t) : '<span class="muted">–</span>') +
            '</td><td class="muted c-time">' +
            (ago(g.d) || "–") +
            "</td></tr>"
          );
        })
        .join("") +
      "</tbody></table></div>"
    );
  }
  function rsvpPdf() {
    var a = rsvpData(),
      s = stats(),
      lbl = { hadir: "Hadir", tidak: "Tidak hadir", belum: "–" };
    var old = $("#print-area");
    if (old) old.remove();
    var el = document.createElement("div");
    el.id = "print-area";
    el.innerHTML =
      "<h1>Daftar RSVP &amp; Ucapan</h1><p>" +
      esc(couple()) +
      " · " +
      esc(fmtDate(S.set.tanggal)) +
      "</p><p>Hadir: " +
      s.h.length +
      " tamu (" +
      s.hp +
      " orang) · Tidak hadir: " +
      s.t.length +
      " tamu</p>" +
      "<table><thead><tr><th>No</th><th>Nama</th><th>Kelompok</th><th>Status</th><th>Orang</th><th>Ucapan &amp; doa</th></tr></thead><tbody>" +
      a
        .map(function (g, i) {
          var w = wishOf(g);
          return (
            "<tr><td>" +
            (i + 1) +
            "</td><td>" +
            esc(g.nama) +
            "</td><td>" +
            esc(g.kat) +
            "</td><td>" +
            lbl[g.st] +
            "</td><td>" +
            (g.st === "tidak" ? "–" : g.pax) +
            "</td><td>" +
            (w ? esc(w.t) : "–") +
            "</td></tr>"
          );
        })
        .join("") +
      "</tbody></table>";
    document.body.appendChild(el);
    document.body.classList.add("printing");
    window.addEventListener(
      "afterprint",
      function () {
        document.body.classList.remove("printing");
        el.remove();
      },
      { once: true },
    );
    toast("Pada dialog cetak, pilih “Simpan sebagai PDF”");
    setTimeout(function () {
      window.print();
    }, 300);
  }

  var FAQ = [
    [
      "Bagaimana cara mengirim undangan ke tamu?",
      "Buka Kirim Undangan, isi nama tamu, pilih gaya pesan, lalu salin pesan atau tekan Buka WhatsApp. Setiap link memuat nama tamu.",
    ],
    [
      "Apakah tamu perlu membuat akun untuk mengisi RSVP?",
      "Tidak. Tamu cukup membuka link, mengisi nama, kehadiran, jumlah orang, dan ucapan.",
    ],
    [
      "Di mana saya melihat ucapan tamu?",
      "Di menu RSVP & Ucapan. Kehadiran dan ucapan setiap tamu tampil di satu tabel yang sama.",
    ],
    [
      "Bagaimana jika jumlah tamu berubah?",
      "Edit di Daftar Tamu. Angka di Beranda dan RSVP & Ucapan ikut menyesuaikan.",
    ],
  ];
  function faqList() {
    var q = S.f.faq.toLowerCase();
    var a = FAQ.filter(function (x) {
      return (
        !q ||
        x[0].toLowerCase().indexOf(q) > -1 ||
        x[1].toLowerCase().indexOf(q) > -1
      );
    });
    if (!a.length)
      return '<div class="empty">Tidak ada pertanyaan yang cocok. Coba kata lain atau kirim tiket.</div>';
    return a
      .map(function (x) {
        return (
          '<details class="faq"><summary>' +
          esc(x[0]) +
          "</summary><p>" +
          esc(x[1]) +
          "</p></details>"
        );
      })
      .join("");
  }
  function vBantuan() {
    return (
      '<div class="gs"><div class="stack"><section class="card"><div class="ct-h"><h2>Mulai dalam 3 langkah</h2></div>' +
      stepsList() +
      "</section>" +
      '<section class="card"><div class="ct-h"><h2>Pertanyaan umum</h2></div><input class="in" id="faq-q" data-in="faq" placeholder="Cari pertanyaan" value="' +
      esc(S.f.faq) +
      '" aria-label="Cari pertanyaan" style="margin-bottom:6px"><div id="faq-l">' +
      faqList() +
      "</div></section></div>" +
      '<div class="stack"><section class="card"><div class="ct-h"><h2>Hubungi kami</h2></div><p class="muted" style="font-size:13px;margin-bottom:12px">Setiap hari, 08.00–21.00 WIB</p>' +
      '<label class="lbl" for="sp-wa">WhatsApp support</label><div class="copybox"><input class="in" id="sp-wa" readonly value="0812-0000-0000"><button class="btn" data-act="copy-id" data-id="sp-wa">' +
      ic("copy", 16) +
      "</button></div>" +
      '<label class="lbl" for="sp-em" style="margin-top:12px">Email</label><div class="copybox"><input class="in" id="sp-em" readonly value="support@domain-anda.com"><button class="btn" data-act="copy-id" data-id="sp-em">' +
      ic("copy", 16) +
      "</button></div></section>" +
      '<section class="card"><div class="ct-h"><h2>Kirim tiket</h2></div><div class="stack" style="gap:12px">' +
      sel(
        "tk-sub",
        "Topik",
        [
          "Daftar tamu & RSVP",
          "Tampilan undangan",
          "Akun & kata sandi",
          "Lainnya",
        ],
        "Daftar tamu & RSVP",
      ) +
      '<div class="fld"><label class="lbl" for="tk-msg">Pesan</label><textarea class="in" id="tk-msg" rows="5" placeholder="Ceritakan kendalanya"></textarea></div>' +
      '<button class="btn pri" data-act="tk-send">' +
      ic("send", 16) +
      " Kirim tiket</button></div></section></div></div>"
    );
  }

  var VIEWS = {
    overview: vOverview,
    "custom-tamu": vCustom,
    tamu: vTamu,
    rsvp: vRsvp,
    bantuan: vBantuan,
  };

  /* shell */
  function renderSide() {
    var s = S.set,
      cnt = { tamu: S.guests.length };
    var h = '<div class="brand">NANTIKITA.</div><nav class="navs">';
    GROUPS.forEach(function (gr) {
      if (gr[0]) h += '<div class="ngrp">' + gr[0] + "</div>";
      gr[1].forEach(function (id) {
        var r = ROUTES.filter(function (x) {
          return x[0] === id;
        })[0];
        h +=
          '<a class="nav' +
          (S.route === id ? " on" : "") +
          '" href="#' +
          id +
          '"' +
          (S.route === id ? ' aria-current="page"' : "") +
          ">" +
          ic(r[2], 19) +
          r[1] +
          (cnt[id] ? '<span class="ct">' + cnt[id] + "</span>" : "") +
          "</a>";
      });
    });
    h +=
      '</nav><div class="usr"><div class="usr-h"><span class="av">' +
      esc(s.pn[0]) +
      "</span><div><b>" +
      esc(couple()) +
      '</b><small>Client</small></div></div><button class="btn lo" data-act="logout">Log Out</button><small class="ver">V.1.0 © 2026 NantiKita.</small></div>';
    $("#side").innerHTML = h;
  }
  function render(keepScroll) {
    var r = ROUTES.filter(function (x) {
      return x[0] === S.route;
    })[0];
    $("#ttl").textContent = r[1];
    $("#sub").textContent = r[3];
    document.body.dataset.route = S.route;
    $("#main").innerHTML = VIEWS[S.route]();
    renderSide();
    if (S.route === "custom-tamu") {
      ctUpdate();
    }
    var ta = TOPACT[S.route],
      te = $("#top-act");
    te.innerHTML = ta
      ? (ta[3].charAt(0) === "#"
          ? '<a class="' + ta[0] + '" href="' + ta[3] + '">'
          : '<button class="' + ta[0] + '" data-act="' + ta[3] + '">') +
        ic(ta[1], 16) +
        "<span>" +
        ta[2] +
        "</span>" +
        (ta[3].charAt(0) === "#" ? "</a>" : "</button>")
      : "";
    if (S.route === "tamu" && (S.adding || S.editing)) {
      var nf = $("#tm-nama");
      if (nf) nf.focus();
    }
    if (!keepScroll) window.scrollTo(0, 0);
  }
  function go() {
    if (!authed()) return;
    var h = location.hash.slice(1);
    S.route = VIEWS[h] ? h : "overview";
    if (!S.keep) {
      S.adding = false;
      S.editing = null;
    }
    S.keep = false;
    S.resetArm = false;
    S.delArm = null;
    closeNav();
    render();
  }
  function openNav() {
    $("#side").classList.add("open");
    $("#scrim").hidden = false;
  }
  function closeNav() {
    $("#side").classList.remove("open");
    $("#scrim").hidden = true;
  }

  /* actions */
  document.addEventListener("click", async function (e) {
    if (e.target.closest(".nav")) closeNav();
    var t = e.target.closest("[data-act]");
    if (!t) return;
    var a = t.dataset.act,
      id = parseInt(t.dataset.id, 10);
    if (a === "wish-toggle") {
      S.wopen = S.wopen || {};
      S.wopen[id] = !S.wopen[id];
      render(true);
      return;
    }
    if (a === "nav-open") {
      openNav();
      return;
    }
    if (a === "nav-close") {
      closeNav();
      return;
    }
    if (a === "ct-tab") {
      S.ctTab = t.dataset.v;
      render(true);
      return;
    }
    if (a === "go-add") {
      S.adding = true;
      S.editing = null;
      S.keep = true;
      if (location.hash === "#tamu") render();
      else location.hash = "#tamu";
      return;
    }
    if (a === "go-rsvp") {
      S.f.rsvp = t.dataset.v;
      if (location.hash === "#rsvp") render();
      else location.hash = "#rsvp";
      return;
    }
    if (a === "copy-base") {
      copy(baseLink(), "Link undangan tersalin");
      return;
    }
    if (a === "tm-st") {
      S.f.st = t.dataset.v;
      render(true);
      return;
    }
    if (a === "tm-clear") {
      S.f.q = "";
      S.f.kat = "";
      S.f.st = "";
      render(true);
      return;
    }
    if (a === "cancel-set") {
      render(true);
      return;
    }
    if (a === "logout") {
      doLogout();
      return;
    }
    if (a === "copy-id") {
      var el = document.getElementById(t.dataset.id);
      copy(el.value);
      if (el.select) el.select();
      return;
    }
    if (a === "ct-add") {
      var v = ctRead();
      if (!$("#ct-nama").value.trim()) {
        toast("Isi nama tamu dulu");
        return;
      }
      if (
        S.guests.some(function (g) {
          return g.nama.toLowerCase() === v.nama.toLowerCase();
        })
      ) {
        toast("Tamu ini sudah ada di daftar tamu");
        return;
      }
      try {
        var made = await api("POST", "/api/guests", { nama: v.nama, kat: v.kat, pax: v.pax });
        S.guests.push(made.guest);
      } catch (err) {
        toast(err.message);
        return;
      }
      renderSide();
      $("#ct-nama").value = "";
      ctUpdate();
      toast("Tersimpan, tamu masuk ke Daftar Tamu");
      return;
    }
    if (a === "tm-new") {
      S.adding = true;
      S.editing = null;
      $("#tm-panel").innerHTML = tamuPanel();
      $("#tm-nama").focus();
      return;
    }
    if (a === "tm-edit") {
      S.editing = id;
      S.adding = false;
      $("#tm-panel").innerHTML = tamuPanel();
      $("#tm-nama").focus();
      return;
    }
    if (a === "tm-cancel") {
      S.editing = null;
      S.adding = false;
      $("#tm-panel").innerHTML = "";
      return;
    }
    if (a === "tm-save") {
      var nm = $("#tm-nama").value.trim();
      if (!nm) {
        toast("Nama tamu wajib diisi");
        return;
      }
      var data = {
        nama: nm,
        kat: $("#tm-kat").value,
        pax: Math.max(1, parseInt($("#tm-pax").value, 10) || 1),
      };
      try {
        if (S.editing) {
          var upd = await api("PUT", "/api/guests/" + S.editing, data);
          var g = guest(S.editing);
          Object.keys(upd.guest).forEach(function (k) {
            g[k] = upd.guest[k];
          });
        } else {
          var add = await api("POST", "/api/guests", data);
          S.guests.push(add.guest);
        }
      } catch (err) {
        toast(err.message);
        return;
      }
      S.editing = null;
      S.adding = false;
      $("#tm-panel").innerHTML = "";
      $("#tm-rows").innerHTML = tamuRows();
      renderSide();
      toast("Data tamu disimpan");
      return;
    }
    if (a === "tm-del") {
      if (S.delArm === id) {
        try {
          await api("DELETE", "/api/guests/" + id);
        } catch (err) {
          toast(err.message);
          return;
        }
        S.guests = S.guests.filter(function (g) {
          return g.id !== id;
        });
        S.wishes = S.wishes.filter(function (w) {
          return w.gid !== id;
        });
        S.delArm = null;
        renderSide();
        toast("Tamu dihapus");
      } else S.delArm = id;
      $("#tm-rows").innerHTML = tamuRows();
      return;
    }
    if (a === "tm-copy") {
      copy(gLink(guest(id).nama), "Link tamu tersalin");
      return;
    }
    if (a === "tm-copylist") {
      copy(
        filteredGuests()
          .map(function (g) {
            return g.nama + "\t" + g.kat + "\t" + g.pax + "\t" + gLink(g.nama);
          })
          .join("\n"),
        "Daftar tamu tersalin",
      );
      return;
    }
    if (a === "ov-range") {
      S.f.range = parseInt(t.dataset.v, 10);
      var trend = $("#ov-trend");
      if (trend) trend.outerHTML = ovTrend(); // ganti bagian grafik saja, halaman tidak loncat
      return;
    }
    if (a === "rsvp-tab") {
      S.f.rsvp = t.dataset.v;
      render(true);
      return;
    }
    if (a === "tk-send") {
      if (!$("#tk-msg").value.trim()) {
        toast("Tulis pesan dulu");
        return;
      }
      $("#tk-msg").value = "";
      toast("Tiket dicatat (contoh tampilan)");
      return;
    }
  });
  document.addEventListener("input", function (e) {
    var t = e.target,
      k = t.dataset && t.dataset.in;
    if (t.id === "ct-sap" || t.id === "ct-nama") {
      ctUpdate();
      return;
    }
    if (k === "tq") {
      S.f.q = t.value;
      $("#tm-rows").innerHTML = tamuRows();
    } else if (k === "rq") {
      S.f.wq = t.value;
      $("#rs-rows").innerHTML = rsvpRows();
    } else if (k === "faq") {
      S.f.faq = t.value;
      $("#faq-l").innerHTML = faqList();
    }
  });
  document.addEventListener("change", function (e) {
    var t = e.target,
      k = t.dataset && t.dataset.in;
    if (t.id === "ct-sap") {
      ctUpdate();
      return;
    }
    if (k === "tk") {
      S.f.kat = t.value;
      $("#tm-rows").innerHTML = tamuRows();
    }
  });
  $("#btn-menu").innerHTML = ic("menu", 20);
  /* login */
  function authed() {
    return S.authed === true;
  }
  function showApp() {
    $("#login").hidden = true;
    $("#dash").hidden = false;
    document.body.classList.remove("is-login");
    go();
  }
  function showLogin() {
    $("#dash").hidden = true;
    $("#login").hidden = false;
    document.body.classList.add("is-login");
    window.scrollTo(0, 0);
  }
  function doLogout() {
    api("POST", "/api/auth/logout").catch(function () {}).then(function () {
      S.authed = false;
      S.guests = [];
      S.wishes = [];
      history.replaceState(null, "", location.pathname);
      showLogin();
      toast("Anda sudah keluar");
    });
  }
  function lgErr(m) {
    var el = $("#lg-err");
    el.textContent = m;
    el.hidden = !m;
    ["#lg-email", "#lg-pass"].forEach(function (s) {
      if (m) $(s).setAttribute("aria-invalid", "true");
      else $(s).removeAttribute("aria-invalid");
    });
  }
  document.addEventListener("submit", function (e) {
    if (!e.target.matches("[data-form=login]")) return;
    e.preventDefault();
    var em = $("#lg-email").value.trim().toLowerCase(),
      pw = $("#lg-pass").value;
    if (!em || !pw) {
      lgErr("Isi email dan kata sandi terlebih dahulu.");
      return;
    }
    lgErr("");
    var b = $("#lg-submit");
    b.disabled = true;
    b.textContent = "Memproses…";
    api("POST", "/api/auth/login", {
      email: em,
      password: pw,
      remember: $("#lg-remember").checked,
    })
      .then(function () {
        return loadData();
      })
      .then(function () {
        S.authed = true;
        $("#lg-pass").value = "";
        showApp();
      })
      .catch(function (err) {
        lgErr(err.message);
        $("#lg-pass").select();
      })
      .then(function () {
        b.disabled = false;
        b.textContent = "Masuk";
      });
  });
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-act]");
    if (!t) return;
    var a = t.dataset.act;
    if (a === "lg-eye") {
      var p = $("#lg-pass"),
        show = p.type === "password";
      p.type = show ? "text" : "password";
      t.innerHTML = ic(show ? "eyeoff" : "eye", 18);
      t.setAttribute(
        "aria-label",
        show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi",
      );
      return;
    }
    if (a === "lg-forgot") {
      toast("Hubungi admin NantiKita untuk mengatur ulang kata sandi");
      return;
    }
    if (a === "lg-signup") {
      toast("Akun dibuat oleh admin NantiKita");
      return;
    }
    if (a === "wa-pick") {
      S.waIdx = +t.dataset.i;
      $$("[data-act=wa-pick]").forEach(function (c) {
        c.classList.toggle("on", c === t);
      });
      ctUpdate();
      return;
    }
    if (a === "wa-open") {
      var v = ctRead();
      if (!v.nama) {
        toast("Isi nama tamu dulu");
        return;
      }
      window.open(
        "https://wa.me/?text=" + encodeURIComponent(waText(v.nama)),
        "_blank",
        "noopener",
      );
      return;
    }
    if (a === "rsvp-pdf") {
      rsvpPdf();
      return;
    }
  });
  $("#lg-eye").innerHTML = ic("eye", 18);
  window.addEventListener("hashchange", go);
  // Saat halaman dibuka: tanya server apakah cookie login masih berlaku
  api("GET", "/api/auth/me")
    .then(function () {
      return loadData();
    })
    .then(function () {
      S.authed = true;
      showApp();
    })
    .catch(function () {
      showLogin();
    });
})();
