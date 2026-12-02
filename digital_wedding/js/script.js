(function(){
  // Slug diambil dari alamat: /raka-naura?to=Budi  -> SLUG="raka-naura", TO="Budi"
  var SLUG=location.pathname.split('/').filter(Boolean)[0]||'';
  var TO=(new URLSearchParams(location.search).get('to')||'').trim();
  var HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  var target=new Date('2026-06-20T08:00:00+07:00').getTime();
  function bind(k,v){document.querySelectorAll('[data-bind="'+k+'"]').forEach(function(el){el.textContent=v})}
  function fill(d){
    var p=d.tanggal.split('-');                       // [tahun,bulan,hari]
    var dt=new Date(d.tanggal+'T12:00:00+07:00');
    var BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
    var jam=function(t){return t.replace(':','.')};
    bind('couple',d.pn+' & '+d.pw); bind('pn',d.pn); bind('pw',d.pw);
    bind('pria',d.pria); bind('wanita',d.wanita);
    bind('tgl',p[2]+' . '+p[1]+' . '+p[0]);
    bind('hari',HARI[dt.getDay()]);
    bind('akadtxt','Pukul '+jam(d.akad)+' WIB – Selesai');
    bind('resepsitxt','Pukul '+jam(d.resepsi)+' – '+jam(d.selesai)+' WIB');
    bind('cdnote','Hitung mundur menuju '+parseInt(p[2],10)+' '+BLN[parseInt(p[1],10)-1]+' '+p[0]+', '+jam(d.akad)+' WIB.');
    bind('title','Undangan '+d.pn+' & '+d.pw);
    document.title='Undangan '+d.pn+' & '+d.pw;
    target=new Date(d.tanggal+'T'+d.akad+':00+07:00').getTime();
    tick();
    if(d.guest){
      document.getElementById('guestname').textContent=d.guest.nama;
      document.getElementById('nm').value=d.guest.nama;
    }
  }
  if(SLUG){
    fetch('/api/public/'+encodeURIComponent(SLUG)+(TO?'?to='+encodeURIComponent(TO):''))
      .then(function(r){return r.ok?r.json():null})
      .then(function(d){if(d)fill(d)})
      .catch(function(){});
  }
  var m=document.getElementById('music');
  m.addEventListener('click',function(){
    var off=m.classList.toggle('off');
    m.setAttribute('aria-pressed',off?'false':'true');
  });
  var sp=document.getElementById('sampul');
  document.getElementById('open').addEventListener('click',function(){
    if(SLUG&&TO){fetch('/api/public/'+encodeURIComponent(SLUG)+'/open',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nama:TO})}).catch(function(){})}
    document.body.classList.remove('locked');
    window.scrollTo(0,0);
    var done=function(){sp.hidden=true};
    if(window.matchMedia('(prefers-reduced-motion:reduce)').matches){done();return}
    sp.classList.add('open');
    sp.addEventListener('transitionend',function(e){if(e.propertyName==='transform')done()},{once:false});
    setTimeout(done,1300);
  });
  function tick(){
    var d=Math.max(0,target-Date.now())/1000;
    document.getElementById('cd-d').textContent=Math.floor(d/86400);
    document.getElementById('cd-h').textContent=Math.floor(d%86400/3600);
    document.getElementById('cd-m').textContent=Math.floor(d%3600/60);
    document.getElementById('cd-s').textContent=Math.floor(d%60);
  }
  tick();setInterval(tick,1000);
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
    var nm=document.getElementById('nm').value.trim();
    btn.disabled=true;note.textContent='Mengirim…';
    fetch('/api/public/'+encodeURIComponent(SLUG)+'/rsvp',{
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
      note.textContent='Terima kasih'+(nm?', '+nm:'')+'. Ucapan dan konfirmasi Anda sudah kami terima.';
    })
    .catch(function(err){note.textContent=err.message})
    .then(function(){btn.disabled=false});
  });
})();
