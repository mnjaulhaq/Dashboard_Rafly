(function(){
  /* ===== Integrasi backend =====
     Alamat /raka-naura?to=Budi  ->  SLUG="raka-naura", TO="Budi".
     Teks di index.html tetap berfungsi sebagai tampilan awal/cadangan;
     bila backend menjawab, teks itu diganti data dari database. */
  var SLUG=location.pathname.split('/').filter(Boolean)[0]||'';
  if(SLUG.indexOf('.')>-1)SLUG=''; /* "index.html" bukan slug undangan */
  var TO=(new URLSearchParams(location.search).get('to')||'').trim();
  var HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  var API='/api/public/'+encodeURIComponent(SLUG);
  function bind(k,v){document.querySelectorAll('[data-bind="'+k+'"]').forEach(function(el){el.textContent=v})}
  function fill(d){
    var p=d.tanggal.split('-'); /* [tahun,bulan,hari] */
    var dt=new Date(d.tanggal+'T12:00:00+07:00');
    var ia=d.pn.charAt(0).toUpperCase(),ib=d.pw.charAt(0).toUpperCase();
    bind('couple',d.pn+' & '+d.pw);bind('pn',d.pn);bind('pw',d.pw);
    bind('pria',d.pria);bind('wanita',d.wanita);
    bind('ini-pn',ia);bind('ini-pw',ib);
    bind('tgl',p[2]+' . '+p[1]+' . '+p[0]);
    bind('hari',HARI[dt.getDay()]);
    document.title='Undangan Pernikahan '+d.pn+' & '+d.pw;
    document.querySelectorAll('.mono').forEach(function(el){el.setAttribute('aria-label','Inisial '+ia+' dan '+ib)});
    target=new Date(d.tanggal+'T'+d.akad+':00+07:00').getTime(); /* hitung mundur ke jam akad */
    tick();
    if(d.guest){
      document.getElementById('guestname').textContent=d.guest.nama;
      document.getElementById('nm').value=d.guest.nama;
    }
  }
  /* tandai "sudah membuka" ke backend; hanya sekali per kunjungan */
  var sudahTanda=false;
  function tandaiBuka(){
    if(sudahTanda||!SLUG||!TO)return;
    sudahTanda=true;
    fetch(API+'/open',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nama:TO})}).catch(function(){});
  }
  /* link tanpa ?to= : tamu mengetik nama sendiri, jadi kolom nama ditampilkan */
  if(!TO)document.getElementById('nmwrap').hidden=false;
  /* slug tidak terdaftar: jangan tampilkan undangan contoh */
  function tidakAda(){
    document.body.innerHTML='<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:system-ui,sans-serif;color:#555"><div><h1 style="font-size:1.4rem;margin:0 0 8px">Undangan tidak ditemukan</h1><p style="margin:0">Periksa kembali link yang dikirim mempelai.</p></div></div>';
  }
  if(SLUG){
    fetch(API+(TO?'?to='+encodeURIComponent(TO):''))
      .then(function(r){if(r.status===404){tidakAda();return null}return r.ok?r.json():null})
      .then(function(d){if(d)fill(d)})
      .catch(function(){});
  }
  /* ornamen (bunga/batik) meluncur masuk dari pinggir + konten .rv muncul saat terlihat di layar */
  var fx=[].slice.call(document.querySelectorAll('.fl,.bt,.bq,.flowrow img,.lsphoto,.rv'));
  var reveal=function(){
    var vh=window.innerHeight||document.documentElement.clientHeight;
    fx=fx.filter(function(el){
      var r=el.getBoundingClientRect();
      if(r.height&&r.top<vh*.94&&r.bottom>0){el.classList.add('in');return false}
      return true;
    });
    if(!fx.length){window.removeEventListener('scroll',onS);window.removeEventListener('resize',onS)}
  };
  var tk=0,onS=function(){if(tk)return;tk=requestAnimationFrame(function(){tk=0;reveal()})};
  window.addEventListener('scroll',onS,{passive:true});
  window.addEventListener('resize',onS);
  setTimeout(reveal,120);
  var m=document.getElementById('music');
  var lagu=document.getElementById('lagu');
  var tanda=function(){var off=lagu.paused;m.classList.toggle('off',off);m.setAttribute('aria-pressed',off?'false':'true')};
  lagu.addEventListener('play',tanda);lagu.addEventListener('pause',tanda);
  m.addEventListener('click',function(){
    if(lagu.paused){var p=lagu.play();if(p)p.catch(tanda)}else lagu.pause();
  });
  /* nama tamu dari link: index.html?to=Nama+Tamu */
  var tamu=new URLSearchParams(location.search).get('to');
  if(tamu)document.getElementById('guestname').textContent=tamu.slice(0,80);
  /* kelopak bunga jatuh: sampul (depan) + section lain (belakang kartu) */
  (function(){
    if(window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    document.querySelectorAll('.petals').forEach(function(host){
      var n=host.classList.contains('bg')?9:14;
      /* jarak jatuh mengikuti tinggi section, diukur ulang saat ukurannya berubah */
      var sec=host.parentElement;
      var setFH=function(){var h=sec.getBoundingClientRect().height;if(h>0)host.style.setProperty('--fh',Math.ceil(h*1.1)+'px')};
      setFH();
      if(window.ResizeObserver)new ResizeObserver(setFH).observe(sec);
      else window.addEventListener('resize',setFH);
      for(var i=0;i<n;i++){
        var p=document.createElement('i');p.className='petal';
        p.style.left=(4+Math.random()*92)+'%';
        p.style.animationDelay=(-Math.random()*10)+'s';
        p.style.animationDuration=(8+Math.random()*7)+'s';
        p.style.setProperty('--s',(.6+Math.random()*.9).toFixed(2));
        p.style.setProperty('--o',(host.classList.contains('bg')?.25+Math.random()*.25:.35+Math.random()*.4).toFixed(2));
        host.appendChild(p);
      }
    });
  })();
  /* pintu: sentuh untuk memutar video, lalu undangan muncul dari layar putih */
  var pt=document.getElementById('pintu'),vd=pt.querySelector('video'),mulai=false,selesai=false;
  var buka=function(){
    if(selesai)return;selesai=true;
    tandaiBuka();
    document.body.classList.remove('locked');
    document.body.classList.add('opened');
    window.scrollTo(0,0);
    pt.classList.add('putih');
    setTimeout(function(){pt.hidden=true;pt.style.display='none'},1400);
  };
  var putar=function(){
    if(mulai)return;mulai=true;
    tandaiBuka();
    pt.classList.add('main');
    var s=lagu.play();if(s)s.catch(function(){});
    vd.currentTime=1.6; /* lewati jeda pintu tertutup */
    var p=vd.play();if(p)p.catch(buka);
  };
  pt.addEventListener('click',putar);
  pt.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();putar()}});
  vd.addEventListener('timeupdate',function(){if(vd.currentTime>=6)pt.classList.add('silau');if(vd.currentTime>=7.8)buka()});
  vd.addEventListener('ended',buka);
  vd.addEventListener('error',buka);
  /* tombol indikator scroll: gulir ke section setelah cover */
  var scBtn=document.querySelector('.scroll');
  if(scBtn)scBtn.addEventListener('click',function(){
    var next=document.getElementById('foto');
    if(next)next.scrollIntoView({behavior:'smooth',block:'start'});
  });
  var target=new Date('2026-12-26T00:00:00+07:00').getTime();
  var cd={d:document.getElementById('cd-d'),h:document.getElementById('cd-h'),m:document.getElementById('cd-m'),s:document.getElementById('cd-s')};
  function tick(){
    var d=Math.max(0,target-Date.now())/1000;
    var v={d:Math.floor(d/86400),h:Math.floor(d%86400/3600),m:Math.floor(d%3600/60),s:Math.floor(d%60)};
    for(var k in v){
      if(cd[k].textContent!=String(v[k])){
        cd[k].textContent=v[k];
        cd[k].classList.remove('pop');void cd[k].offsetWidth;cd[k].classList.add('pop');
      }
    }
  }
  tick();setInterval(tick,1000);
  var tr=document.getElementById('track'),dt=document.getElementById('dots');
  if(tr){
    var im=[].slice.call(tr.querySelectorAll('img')),cur=0;
    im.forEach(function(_,i){var d=document.createElement('i');dt.appendChild(d)});
    var dots=[].slice.call(dt.children);
    var mark=function(i){cur=i;im.forEach(function(x,k){x.classList.toggle('on',k===i);dots[k].classList.toggle('on',k===i)})};
    var near=function(){var c=tr.scrollLeft+tr.clientWidth/2,b=0,m=1e9;im.forEach(function(x,k){var d=Math.abs(x.offsetLeft+x.offsetWidth/2-c);if(d<m){m=d;b=k}});return b};
    var go=function(i){i=Math.max(0,Math.min(im.length-1,i));var x=im[i];tr.scrollTo({left:x.offsetLeft-(tr.clientWidth-x.offsetWidth)/2,behavior:'smooth'})};
    var halus=function(){var c=tr.scrollLeft+tr.clientWidth/2;im.forEach(function(x){var d=Math.min(1,Math.abs(x.offsetLeft+x.offsetWidth/2-c)/x.offsetWidth);x.style.opacity=(1-.5*d).toFixed(3);x.style.transform='scale('+(1-.08*d).toFixed(3)+')'});mark(near())};
    var raf=0;tr.addEventListener('scroll',function(){cancelAnimationFrame(raf);raf=requestAnimationFrame(halus)},{passive:true});
    window.addEventListener('resize',halus);setTimeout(halus,0);
    tr.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)}else if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}});
    /* geser dengan mouse (di HP otomatis pakai sentuhan) */
    var down=false,sx=0,sl=0,lx=0,v=0,lj=0;
    tr.addEventListener('pointerdown',function(e){cancelAnimationFrame(lj);if(e.pointerType!=='mouse')return;down=true;sx=lx=e.clientX;sl=tr.scrollLeft;v=0;tr.classList.add('drag')});
    window.addEventListener('pointermove',function(e){if(!down)return;v=lx-e.clientX;lx=e.clientX;tr.scrollLeft=sl-(e.clientX-sx)});
    window.addEventListener('pointerup',function(){if(!down)return;down=false;tr.classList.remove('drag');
      var pos=tr.scrollLeft;(function meluncur(){v*=.94;if(Math.abs(v)<.4)return;pos+=v;tr.scrollLeft=pos;lj=requestAnimationFrame(meluncur)})();
    });
    mark(0);
    tr.scrollLeft=0;
  }
  var gb=document.getElementById('giftbtn'),gw=document.getElementById('giftacc');
  gw.setAttribute('inert','');
  gb.addEventListener('click',function(){
    var o=gw.classList.toggle('open');
    gb.setAttribute('aria-expanded',o?'true':'false');
    if(o){gw.removeAttribute('inert');setTimeout(function(){gw.scrollIntoView({behavior:'smooth',block:'nearest'})},250)}else{gw.setAttribute('inert','')}
  });
  var note=document.getElementById('copied');
  document.querySelectorAll('.copy').forEach(function(b){
    b.addEventListener('click',function(){
      var val=b.getAttribute('data-v');
      var done=function(){note.textContent='Nomor rekening disalin.'};
      var fail=function(){note.textContent='Salin manual: '+val};
      try{navigator.clipboard.writeText(val).then(done,fail)}catch(e){fail()}
    });
  });
  document.getElementById('wishform').addEventListener('submit',function(e){
    e.preventDefault();
    var note=document.getElementById('rsvpnote'),btn=e.target.querySelector('button[type=submit]');
    if(!SLUG){note.textContent='Link undangan tidak valid. Buka undangan lewat link yang dikirim mempelai.';return}
    var nm=document.getElementById('nm').value.trim()||TO;
    btn.disabled=true;note.textContent='Mengirim…';
    fetch(API+'/rsvp',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        to:TO,
        nama:nm,
        ucapan:document.getElementById('ms').value.trim(),
        status:document.getElementById('att').value,
        pax:document.getElementById('pax').value
      })
    }).then(function(r){return r.json().catch(function(){return {}}).then(function(d){return {ok:r.ok,d:d}})})
    .then(function(x){
      if(!x.ok)throw new Error(x.d.error||'Gagal mengirim. Coba lagi.');
      document.getElementById('ms').value='';
      document.getElementById('att').selectedIndex=0;
      document.getElementById('pax').selectedIndex=0;
      note.textContent='Terima kasih. Ucapan dan konfirmasi Anda sudah kami terima.';
    })
    .catch(function(err){note.textContent=err.message})
    .then(function(){btn.disabled=false});
  });
})();
