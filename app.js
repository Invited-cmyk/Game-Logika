/* Logika Seru v2 - tampilan & interaksi */
(function () {
  'use strict';
  var E = window.Engine, S = window.Sound;
  var app = document.getElementById('app');
  var uid = 1000;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  /* ---------- simpan ---------- */
  var save = loadSave();
  function loadSave() {
    var d = { char: 'bolt', done: {}, openAll: false, sound: true, seen: {} };
    try { var s = JSON.parse(localStorage.getItem('logika-seru') || '{}'); for (var k in s) d[k] = s[k]; } catch (e) {}
    return d;
  }
  function persist() { try { localStorage.setItem('logika-seru', JSON.stringify(save)); } catch (e) {} }
  S.setOn(save.sound);
  document.addEventListener('pointerdown', function () { S.unlock(); });
  function totalStars() { var n = 0; for (var k in save.done) n += save.done[k]; return n; }

  /* ---------- karakter orisinal ---------- */
  var CHARS = {
    bolt: { name: 'Bolt', desc: 'Robot jagoan', svg:
      '<svg viewBox="0 0 100 100"><circle cx="50" cy="8" r="5" fill="#ffd166"/><rect x="48" y="11" width="4" height="11" fill="#8d99ae"/>' +
      '<rect x="22" y="22" width="56" height="42" rx="14" fill="#3a86ff" stroke="#1d4ed8" stroke-width="3"/>' +
      '<rect x="30" y="31" width="40" height="22" rx="9" fill="#0b1d3a"/><circle cx="41" cy="42" r="5" fill="#7df9ff"/><circle cx="59" cy="42" r="5" fill="#7df9ff"/>' +
      '<rect x="38" y="57" width="24" height="3" rx="1.5" fill="#bde0fe"/><rect x="13" y="34" width="9" height="17" rx="4" fill="#ff9f1c"/><rect x="78" y="34" width="9" height="17" rx="4" fill="#ff9f1c"/>' +
      '<rect x="28" y="66" width="44" height="26" rx="10" fill="#ff6b35" stroke="#c2410c" stroke-width="3"/><circle cx="50" cy="79" r="7" fill="#ffd166"/><path d="M50 74 L52 78 L56 78.5 L53 81.5 L54 86 L50 83.5 L46 86 L47 81.5 L44 78.5 L48 78Z" fill="#ff6b35"/></svg>' },
    nova: { name: 'Nova', desc: 'Jagoan bertopeng', svg:
      '<svg viewBox="0 0 100 100"><path d="M18 62 Q50 108 82 62 L84 92 Q50 104 16 92Z" fill="#ef476f"/>' +
      '<circle cx="50" cy="48" r="31" fill="#ffd8b5" stroke="#e0a875" stroke-width="2"/><path d="M19 44 Q22 14 50 14 Q78 14 81 44 Q50 28 19 44Z" fill="#3d2c8d"/>' +
      '<rect x="19" y="36" width="62" height="22" rx="11" fill="#7b2cbf"/><ellipse cx="38" cy="47" rx="8" ry="7" fill="#fff"/><ellipse cx="62" cy="47" rx="8" ry="7" fill="#fff"/>' +
      '<circle cx="39" cy="48" r="4" fill="#1c2541"/><circle cx="61" cy="48" r="4" fill="#1c2541"/><path d="M41 66 Q50 74 59 66" stroke="#b5453a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<polygon points="50,16 52,22 58,22 53,26 55,32 50,28 45,32 47,26 42,22 48,22" fill="#ffd166"/></svg>' },
    mochi: { name: 'Mochi', desc: 'Si bulat lucu', svg:
      '<svg viewBox="0 0 100 100"><ellipse cx="50" cy="62" rx="38" ry="31" fill="#fff" stroke="#f4a6c0" stroke-width="3"/>' +
      '<ellipse cx="50" cy="14" rx="8" ry="5" fill="#6ee7a0" transform="rotate(-25 50 14)"/><rect x="49" y="15" width="3" height="10" fill="#4cc38a"/>' +
      '<circle cx="36" cy="58" r="5" fill="#1c2541"/><circle cx="64" cy="58" r="5" fill="#1c2541"/><circle cx="37.5" cy="56" r="1.6" fill="#fff"/><circle cx="65.5" cy="56" r="1.6" fill="#fff"/>' +
      '<ellipse cx="26" cy="68" rx="7" ry="4" fill="#ffb3c7"/><ellipse cx="74" cy="68" rx="7" ry="4" fill="#ffb3c7"/><path d="M44 68 Q50 75 56 68" stroke="#1c2541" stroke-width="3" fill="none" stroke-linecap="round"/></svg>' },
    pipi: { name: 'Pipi', desc: 'Anak ayam ceria', svg:
      '<svg viewBox="0 0 100 100"><path d="M46 16 Q50 4 54 16 Q58 6 60 18Z" fill="#ffb703"/><circle cx="50" cy="54" r="33" fill="#ffd23f" stroke="#f2a900" stroke-width="3"/>' +
      '<ellipse cx="20" cy="58" rx="9" ry="14" fill="#ffc300" transform="rotate(20 20 58)"/><ellipse cx="80" cy="58" rx="9" ry="14" fill="#ffc300" transform="rotate(-20 80 58)"/>' +
      '<circle cx="38" cy="48" r="5" fill="#1c2541"/><circle cx="62" cy="48" r="5" fill="#1c2541"/><circle cx="39.5" cy="46.5" r="1.7" fill="#fff"/><circle cx="63.5" cy="46.5" r="1.7" fill="#fff"/>' +
      '<polygon points="43,58 57,58 50,68" fill="#ff7b00"/><ellipse cx="29" cy="62" rx="5" ry="3" fill="#ff9e7a"/><ellipse cx="71" cy="62" rx="5" ry="3" fill="#ff9e7a"/>' +
      '<rect x="38" y="86" width="4" height="9" fill="#ff7b00"/><rect x="58" y="86" width="4" height="9" fill="#ff7b00"/></svg>' }
  };
  function charSvg() { return CHARS[save.char].svg; }

  /* ---------- util UI ---------- */
  function clear() { app.innerHTML = ''; }
  function topbar(title, onBack) {
    var b = el('div', 'topbar');
    var back = el('button', 'icbtn', '⬅️');
    back.onclick = function () { S.play('click'); onBack(); };
    b.appendChild(back);
    b.appendChild(el('h2', null, title));
    return b;
  }
  function modal(build, center) {
    var ov = el('div', 'overlay' + (center ? ' center' : ''));
    var card = el('div', 'sheet');
    ov.appendChild(card);
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    build(card, close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    document.body.appendChild(ov);
    return close;
  }
  function msgModal(icon, title, text, btn) {
    modal(function (c, close) {
      if (icon) c.appendChild(el('div', 'bigemoji', icon));
      c.appendChild(el('h3', null, title));
      if (text) c.appendChild(el('p', null, text));
      var b = el('button', 'btn', btn || 'Oke'); b.onclick = function () { S.play('click'); close(); };
      c.appendChild(b);
    }, true);
  }
  function showLesson(L, then) {
    if (!L.lesson) { if (then) then(); return; }
    modal(function (c, close) {
      c.appendChild(el('h3', null, L.icon + ' ' + L.lesson.title));
      c.appendChild(el('p', null, L.lesson.body));
      var b = el('button', 'btn', 'Mengerti! 👍');
      b.onclick = function () { S.play('click'); close(); if (then) then(); };
      c.appendChild(b);
    }, true);
  }
  function starsStr(n) { var s = ''; for (var i = 0; i < 3; i++) s += i < n ? '⭐' : '☆'; return s; }
  function confetti() {
    var cols = ['#ff6fb5', '#ffc933', '#7c3aed', '#22c55e', '#3b82f6', '#ff9f1c'];
    for (var i = 0; i < 70; i++) {
      var p = el('div', 'confetti');
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = cols[i % cols.length];
      p.style.animationDuration = (1.8 + Math.random() * 1.6) + 's';
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      p.style.borderRadius = Math.random() < 0.4 ? '50%' : '2px';
      document.body.appendChild(p);
      (function (n) { setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 4200); })(p);
    }
  }
  function codeHtml(lines, numbered) {
    var kw = /\b(JIKA TIDAK, JIKA|JIKA TIDAK|JIKA|MAKA|DAN|ATAU|BUKAN|ULANGI|KALI|PILIH|kasus|lainnya|tampilkan)\b/g;
    return lines.map(function (ln, i) {
      var h = esc(ln).replace(/____/g, '<span class="blank">&nbsp;?&nbsp;</span>').replace(kw, '<span class="kwd">$1</span>');
      return '<div class="cl">' + (numbered ? '<span class="ln">' + (i + 1) + '</span>' : '') + '<span class="ct">' + h.replace(/^( +)/, function (m) { return new Array(m.length + 1).join('&nbsp;'); }) + '</span></div>';
    }).join('');
  }

  /* ---------- pengenalan fitur & cara main ---------- */
  var TIPS = {
    basic: { icon: '🧩', title: 'Menyusun program', body: 'Ketuk tombol di kotak <b>Perintah</b> untuk menambah blok. Blok baru masuk ke tempat yang bertanda <b>⬇</b>; ketuk <b>＋ taruh blok di sini</b> untuk memilih tempat lain.<br>▲ ▼ menggeser blok, ✕ menghapusnya.' },
    run: { icon: '▶️', title: 'Main, Langkah, Ulang', body: '▶ <b>Main</b> menjalankan programmu terus-menerus.<br>⏭ <b>Langkah</b> menjalankan <b>satu blok</b> tiap diketuk, cocok untuk mencari kesalahan. Blok yang sedang jalan menyala, dan keterangannya muncul di bawah papan (ketuk untuk melihat riwayatnya).<br>⟲ <b>Ulang</b> mengembalikan jagoan ke awal. 🐇/🐢 mengatur kecepatan Main.' },
    error: { icon: '❓', title: 'Kalau ada error', body: 'Kalau jagoan menabrak atau programnya salah, blok yang bermasalah <b>menyala merah</b>. Ketuk <b>❓ Penjelasan</b> untuk tahu kenapa terjadi. Penjelasannya tidak memberi jawaban, hanya membantumu mengerti.' },
    'if': { icon: '🔀', title: 'Blok JIKA', body: 'Ketuk kotak syarat di dalam blok JIKA untuk memilih syaratnya. Blok di dalam JIKA hanya jalan kalau syaratnya <b>BENAR ✅</b>.' },
    'else': { icon: '↔️', title: 'JIKA TIDAK', body: 'Tekan <b>＋ jika tidak</b> di dalam blok JIKA. Bagian ini jalan kalau syarat di atasnya <b>SALAH ❌</b>.' },
    elif: { icon: '🪜', title: 'JIKA TIDAK, JIKA', body: 'Tekan <b>＋ jika tidak, jika</b> untuk menambah syarat kedua, ketiga, dan seterusnya. Dicek dari atas ke bawah, dan yang pertama BENAR yang dijalankan.' },
    'switch': { icon: '🎨', title: 'Blok PILIH lantai', body: 'Blok <b>PILIH</b> memilih aksi berdasarkan warna lantai. Tekan <b>＋ kasus</b> untuk tiap warna, dan <b>＋ lainnya</b> untuk warna yang tidak punya kasus.' },
    andor: { icon: '🤝', title: 'DAN / ATAU', body: 'Di kotak syarat, pilih <b>DAN</b> (dua-duanya harus BENAR) atau <b>ATAU</b> (salah satu cukup) untuk menggabungkan dua pengecekan.' },
    not: { icon: '🔄', title: 'BUKAN', body: 'Di kotak syarat ada tombol <b>🔄 BUKAN</b> yang membalik syarat: BENAR jadi SALAH, dan SALAH jadi BENAR.' },
    nest: { icon: '🪆', title: 'Blok di dalam blok', body: 'Blok JIKA boleh ditaruh <b>di dalam</b> blok lain. Ketuk tempat <b>⬇</b> di dalam sebuah blok, lalu pilih JIKA atau PILIH.' },
    code: { icon: '📝', title: 'Kode & tombol Lihat kode', body: 'Di level ini ada <b>kode</b> yang harus kamu terjemahkan menjadi blok. Kotak kodenya bisa dilipat dengan mengetuk judulnya, dan menutup otomatis saat kamu mengetuk perintah supaya layar lega.<br>Tombol 📝 <b>Lihat kode</b> menampilkan blok-blokmu sebagai kode.' }
  };
  var TIP_ORDER = ['basic', 'run', 'error', 'if', 'else', 'elif', 'switch', 'andor', 'not', 'nest', 'code'];
  var GENERAL = [
    { icon: '🎯', title: 'Tujuan permainan', body: 'Antarkan jagoan ke ⭐ dengan menyusun program dari blok. Programmu dijalankan <b>berulang-ulang</b> dari atas ke bawah sampai jagoan tiba di ⭐.' },
    { icon: '🗺️', title: 'Membaca papan', body: '🌳 pohon (menghalangi) • 🪨 batu dan 🪵 kayu (bisa dilompati) • 🔥 lava (berbahaya!) • 🟥🟦🟩 lantai berwarna • ⭐ tujuan.<br>Segitiga oranye di jagoan menunjukkan ke mana dia <b>menghadap</b>.' },
    { icon: '⭐', title: 'Bintang & level', body: '1 bintang kalau sampai ke ⭐. 2 dan 3 bintang kalau programmu singkat dan memakai konsep yang diminta. Level baru terbuka setelah level sebelumnya selesai.' },
    { icon: '🧠', title: 'Kuis', body: 'Jawab 5 soal. Dapat 4 benar atau lebih untuk lanjut. Setelah menjawab ada penjelasannya.' },
    { icon: '📝', title: 'Dunia Pseudocode', body: 'Pseudocode adalah kode yang ditulis dengan kata biasa. Dunianya terbuka setelah level 12. Isinya baca kode, variabel, perulangan, mencari bug, dan menerjemahkan kode menjadi blok.' },
    { icon: '🔊', title: 'Suara & pengaturan', body: 'Tombol <b>Suara</b> di beranda menyalakan atau mematikan suara. Di ⚙️ Pengaturan kamu bisa membuka semua level atau menghapus kemajuan.' }
  ];
  function accordion(items, openFirst) {
    var w = el('div', 'accs');
    items.forEach(function (t, i) {
      var d = document.createElement('details');
      if (openFirst && i === 0) d.open = true;
      d.innerHTML = '<summary><span class="ai">' + t.icon + '</span>' + t.title + '</summary><div class="ab">' + t.body + '</div>';
      d.addEventListener('toggle', function () { S.play('click'); });
      w.appendChild(d);
    });
    return w;
  }
  function showHowTo() {
    S.play('click');
    modal(function (c, close) {
      c.appendChild(el('h3', null, '📖 Cara main'));
      c.appendChild(el('p', null, 'Ketuk judul untuk membuka penjelasannya.'));
      c.appendChild(accordion(GENERAL.concat(TIP_ORDER.map(function (id) { return TIPS[id]; })), true));
      var row = el('div', 'stack');
      var again = el('button', 'btn alt', '🔁 Tampilkan lagi pengenalan fitur');
      again.onclick = function () { save.seen = {}; persist(); S.play('click'); again.innerHTML = '✅ Akan muncul lagi di level berikutnya'; };
      var b = el('button', 'btn', 'Mengerti 👍'); b.onclick = function () { S.play('click'); close(); };
      row.appendChild(again); row.appendChild(b);
      c.appendChild(row);
    });
  }
  function tipsFor(L) {
    var ids = [];
    if (L.type !== 'puzzle') return ids;
    var f = L.features || {};
    ids.push('basic', 'run', 'error');
    if (f['if']) ids.push('if');
    if (f['else']) ids.push('else');
    if (f.elif) ids.push('elif');
    if (f['switch']) ids.push('switch');
    if (f.andor) ids.push('andor');
    if (f.not) ids.push('not');
    if (L.need === 'nest') ids.push('nest');
    if (L.code) ids.push('code');
    return ids.filter(function (id) { return !save.seen[id]; });
  }
  function introTips(L) {
    var ids = tipsFor(L);
    if (!ids.length) return;
    ids.forEach(function (id) { save.seen[id] = 1; });
    persist();
    modal(function (c, close) {
      c.appendChild(el('h3', null, '✨ ' + (ids.length > 1 ? 'Fitur baru di level ini' : 'Fitur baru')));
      c.appendChild(accordion(ids.map(function (id) { return TIPS[id]; }), true));
      var b = el('button', 'btn ok', 'Siap main! 🚀'); b.style.width = '100%'; b.onclick = function () { S.play('click'); close(); };
      c.appendChild(b);
    });
  }

  function picHtml(s) {
    return esc(s).replace(/\{H\}/g, '<span class="hmini">' + charSvg() + '</span>');
  }
  function showExplain(ex) {
    S.play('click');
    modal(function (c, close) {
      c.appendChild(el('h3', null, ex.icon + ' ' + ex.title));
      if (ex.scene) c.appendChild(el('div', 'scene', picHtml(ex.scene)));
      ex.sections.forEach(function (sec) {
        c.appendChild(el('div', 'lab', sec.h));
        if (sec.pic) c.appendChild(el('div', 'bigpic', picHtml(sec.pic)));
        if (sec.t) c.appendChild(el('p', 'exp', esc(sec.t)));
        if (sec.rows) {
          var pr = el('div', 'picrows');
          sec.rows.forEach(function (r) {
            pr.appendChild(el('div', 'picrow', '<span class="pp">' + picHtml(r.pic) + '</span><span class="pt">' + esc(r.t) + '</span>'));
          });
          c.appendChild(pr);
        }
        if (sec.list) {
          var ul = el('ul', 'exlist');
          sec.list.forEach(function (li) { ul.appendChild(el('li', null, esc(li))); });
          c.appendChild(ul);
        }
      });
      var b = el('button', 'btn', 'Mengerti 👍'); b.onclick = function () { S.play('click'); close(); };
      c.appendChild(b);
    });
  }

  /* ---------- level terbuka? ---------- */
  function isUnlocked(i) {
    if (save.openAll || i === 0) return true;
    var L = E.LEVELS[i];
    if (L.unlockAfter && save.done[L.unlockAfter]) return true;
    return !!save.done[E.LEVELS[i - 1].id];
  }
  function levelsOf(wid) { return E.LEVELS.filter(function (l) { return l.world === wid; }); }
  function idxOf(L) { return E.LEVELS.indexOf(L); }

  /* ================= BERANDA ================= */
  var deferredInstall = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredInstall = e; });
  var homeScroll = 0;

  function pickChar() {
    modal(function (c, close) {
      c.appendChild(el('h3', null, '🦸 Pilih jagoanmu'));
      var g = el('div', 'chargrid');
      Object.keys(CHARS).forEach(function (id) {
        var ch = CHARS[id];
        var b = el('button', 'char' + (save.char === id ? ' sel' : ''), '<div class="cs">' + ch.svg + '</div><b>' + ch.name + '</b><small>' + ch.desc + '</small>');
        b.onclick = function () { save.char = id; persist(); S.play('correct'); close(); showHome(); };
        g.appendChild(b);
      });
      c.appendChild(g);
    });
  }
  function settings(after) {
    modal(function (c, close) {
      c.appendChild(el('h3', null, '⚙️ Pengaturan'));
      var a = el('button', 'btn alt', save.openAll ? '🔒 Kunci level lagi' : '🔓 Buka semua level');
      a.onclick = function () { save.openAll = !save.openAll; persist(); close(); after(); };
      var sd = el('button', 'btn alt', save.sound ? '🔊 Suara: nyala' : '🔇 Suara: mati');
      sd.onclick = function () { save.sound = !save.sound; S.setOn(save.sound); persist(); S.play('click'); close(); after(); };
      var r = el('button', 'btn bad', '🗑️ Hapus kemajuan');
      r.onclick = function () { if (confirm('Hapus semua bintang dan kemajuan?')) { save.done = {}; persist(); close(); after(); } };
      var hw = el('button', 'btn', '📖 Cara main'); hw.onclick = function () { close(); showHowTo(); };
      var d = el('div', 'stack'); d.appendChild(hw); d.appendChild(sd); d.appendChild(a); d.appendChild(r);
      c.appendChild(d);
    }, true);
  }

  function showHome() {
    clear();
    var s = el('div', 'screen');
    var head = el('div', 'hhead');
    var av = el('button', 'avatar', charSvg());
    av.onclick = function () { S.play('click'); pickChar(); };
    head.appendChild(av);
    head.appendChild(el('div', 'greet', '<small>Halo, jagoan!</small><b>Logika Seru</b><span class="starchip">⭐ ' + totalStars() + ' / ' + (E.LEVELS.length * 3) + '</span>'));
    var nav = el('div', 'nav');
    var t1 = el('button', 'tile t1', '<i>🦸</i>Jagoan'); t1.onclick = function () { S.play('click'); pickChar(); };
    var t2 = el('button', 'tile t2', '<i>' + (save.sound ? '🔊' : '🔇') + '</i>Suara');
    t2.onclick = function () { save.sound = !save.sound; S.setOn(save.sound); persist(); S.play('click'); showHome(); };
    var t3 = el('button', 'tile t3', '<i>⚙️</i>Atur'); t3.onclick = function () { S.play('click'); settings(showHome); };
    nav.appendChild(t1); nav.appendChild(t2); nav.appendChild(t3);
    head.appendChild(nav);
    s.appendChild(head);

    s.appendChild(el('div', 'hint-top', 'Pilih dunia petualangan 🌍'));
    var car = el('div', 'carousel');
    var dots = el('div', 'dots');
    E.WORLDS.forEach(function (w, wi) {
      var lv = levelsOf(w.id);
      var first = idxOf(lv[0]);
      var open = isUnlocked(first);
      var done = lv.filter(function (l) { return save.done[l.id]; }).length;
      var card = el('button', 'wcard' + (open ? '' : ' locked'));
      card.style.background = w.bg;
      card.innerHTML =
        '<div class="wart" style="background:' + w.color + '33"><div class="wemoji">' + (open ? w.emoji : '🔒') + '</div><div class="wchar">' + charSvg() + '</div><div class="heart">' + done + '/' + lv.length + '</div></div>' +
        '<b>' + w.title + '</b><small>' + w.sub + '</small><div class="bar"><i style="width:' + Math.round(done / lv.length * 100) + '%"></i></div>';
      card.onclick = function () {
        if (!open) { S.play('no'); card.classList.add('shake'); setTimeout(function () { card.classList.remove('shake'); }, 300); return; }
        S.play('click'); homeScroll = car.scrollLeft; showWorld(w.id);
      };
      car.appendChild(card);
      dots.appendChild(el('div', 'dot' + (wi === 0 ? ' on' : '')));
    });
    s.appendChild(car);
    s.appendChild(dots);
    car.addEventListener('scroll', function () {
      var cards = car.children, mid = car.scrollLeft + car.clientWidth / 2, best = 0, bd = 1e9;
      for (var i = 0; i < cards.length; i++) {
        var cx = cards[i].offsetLeft + cards[i].offsetWidth / 2, d = Math.abs(cx - mid);
        if (d < bd) { bd = d; best = i; }
      }
      for (var j = 0; j < dots.children.length; j++) dots.children[j].classList.toggle('on', j === best);
    });

    var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    if (!standalone) {
      var tip = el('div', 'install');
      tip.innerHTML = '📲 <b>Pasang di HP:</b> Android (Chrome) menu ⋮ → <i>Instal aplikasi</i>. iPhone (Safari) tombol Bagikan → <i>Tambah ke Layar Utama</i>.';
      if (deferredInstall) {
        var ib = el('button', 'btn sm', '📲 Pasang aplikasi');
        ib.style.marginTop = '6px';
        ib.onclick = function () { deferredInstall.prompt(); deferredInstall = null; ib.remove(); };
        tip.appendChild(ib);
      }
      s.appendChild(tip);
    }
    var foot = el('div', 'foot', '<div class="band"></div><div class="cloud c1"></div><div class="cloud c2"></div><div class="mascot">' + charSvg() + '</div>');
    var g = el('button', 'icbtn gear', '⚙️'); g.onclick = function () { S.play('click'); settings(showHome); };
    foot.appendChild(g);
    s.appendChild(foot);
    app.appendChild(s);
    car.scrollLeft = homeScroll;
  }

  /* ================= DUNIA: jalur + buku ================= */
  function showWorld(wid) {
    var W = E.WORLDS[wid - 1], lv = levelsOf(wid);
    clear();
    var s = el('div', 'screen');
    s.appendChild(topbar(W.title, showHome));
    var tr = el('div', 'track');
    var curSet = false;
    lv.forEach(function (L, i) {
      if (i) tr.appendChild(el('div', 'tbar' + (save.done[lv[i - 1].id] ? ' done' : '')));
      var done = !!save.done[L.id], open = isUnlocked(idxOf(L));
      var cls = 'tnode' + (done ? ' done' : '');
      if (!done && open && !curSet) { cls += ' cur'; curSet = true; }
      var n = el('div', cls, done ? '✓' : (open ? String(i + 1) : '🔒'));
      tr.appendChild(n);
    });
    s.appendChild(tr);
    s.appendChild(el('div', 'wtitle', '<span class="em">' + W.emoji + '</span><div><b>' + W.sub + '</b><small>' + lv.length + ' level • ketuk buku untuk main</small></div>'));
    var books = el('div', 'books');
    lv.forEach(function (L) {
      var open = isUnlocked(idxOf(L)), st = save.done[L.id] || 0;
      var b = el('button', 'book' + (L.type === 'quiz' ? ' quizb' : '') + (open ? '' : ' locked'));
      b.style.background = L.type === 'quiz' ? '#8b5cf6' : W.color;
      b.innerHTML = '<span class="bn">' + L.id + '</span><div class="lab2">' + L.title + '</div><div class="bi">' + L.icon + '</div><small>' + L.concept + (L.type === 'quiz' ? ' • kuis' : ' • puzzle') + '</small>' +
        '<div class="bs">' + starsStr(st) + '</div>' + (open ? '' : '<div class="lock">🔒</div>');
      b.onclick = function () {
        if (!open) { S.play('no'); b.classList.add('shake'); setTimeout(function () { b.classList.remove('shake'); }, 300); return; }
        S.play('click'); showLevel(idxOf(L));
      };
      books.appendChild(b);
    });
    s.appendChild(books);
    app.appendChild(s);
    var cur = books.querySelector('.book:not(.locked)');
    var all = books.querySelectorAll('.book:not(.locked)');
    for (var i = 0; i < all.length; i++) { if (!save.done[lv[i].id]) { cur = all[i]; break; } if (i === all.length - 1) cur = all[i]; }
    if (cur) books.scrollLeft = cur.offsetLeft - (books.clientWidth - cur.offsetWidth) / 2;
  }

  function showLevel(i) {
    var L = E.LEVELS[i];
    if (L.type === 'quiz') showQuiz(i); else showPuzzle(i);
  }
  function finishLevel(i, stars) {
    var L = E.LEVELS[i], was = save.done[L.id] || 0;
    if (was < stars) save.done[L.id] = stars;
    persist();
  }
  function afterWin(i, stars, extraMsg) {
    var L = E.LEVELS[i];
    var next = i + 1 < E.LEVELS.length ? i + 1 : -1;
    confetti();
    modal(function (c, close) {
      c.appendChild(el('div', 'bigemoji', next < 0 ? '👑' : '🎉'));
      c.appendChild(el('h3', null, next < 0 ? 'Kamu Raja Logika!' : 'Hebat!'));
      var st = el('div', 'stars'); for (var k = 0; k < 3; k++) st.appendChild(el('span', null, k < stars ? '⭐' : '☆'));
      c.appendChild(st);
      if (extraMsg) c.appendChild(el('p', null, extraMsg));
      var row = el('div', 'row');
      var again = el('button', 'btn alt', '🔁 Ulangi');
      again.onclick = function () { S.play('click'); close(); showLevel(i); };
      var nb = el('button', 'btn ok', next < 0 ? '🏠 Ke beranda' : (E.LEVELS[next].world !== L.world ? 'Dunia baru ➡️' : 'Lanjut ➡️'));
      nb.onclick = function () { S.play('click'); close(); if (next < 0) showHome(); else if (E.LEVELS[next].world !== L.world) showWorld(E.LEVELS[next].world); else showLevel(next); };
      row.appendChild(again); row.appendChild(nb);
      c.appendChild(row);
    }, true);
  }

  /* ================= PUZZLE ================= */
  function showPuzzle(idx) {
    var L = E.LEVELS[idx];
    var prog = [], active = prog;
    var angle = L.start.dir * 90;
    var f = L.features || {};
    var sim = null, pos = 0, playing = false, finished = false, token = 0, slow = false;
    var logLines = [];

    clear();
    var s = el('div', 'screen puz');
    var bar = topbar(L.id + '. ' + L.title, function () { token++; playing = false; showWorld(L.world); });
    var learn = el('button', 'icbtn', '📖');
    learn.onclick = function () { S.play('click'); showLesson(L); };
    bar.appendChild(learn);
    var help = el('button', 'icbtn', '❔'); help.onclick = showHowTo;
    bar.appendChild(help);
    s.appendChild(bar);

    var goal = el('div', 'goal', '<span>🎯 ' + L.goal + '</span>');
    var hintBtn = el('button', 'icbtn', '💡');
    hintBtn.style.cssText = 'width:36px;height:36px;font-size:17px;border-radius:13px';
    hintBtn.onclick = function () { S.play('click'); msgModal('💡', 'Petunjuk', L.hint); };
    goal.appendChild(hintBtn);
    s.appendChild(goal);
    var codeCard = null;
    if (L.code) {
      codeCard = el('div', 'acc open');
      var chd = el('button', 'acchd', '<span>📝 Kode yang harus kamu ubah jadi blok</span><i>▾</i>');
      chd.onclick = function () { S.play('click'); codeCard.classList.toggle('open'); };
      codeCard.appendChild(chd);
      codeCard.appendChild(el('pre', 'code given', codeHtml(L.code)));
      s.appendChild(codeCard);
    }

    /* papan */
    var W = L.map[0].length, H = L.map.length;
    var maxH = Math.max(190, window.innerHeight * 0.27);
    var cs = Math.floor(Math.min((Math.min(window.innerWidth, 640) - 36) / W, maxH / H, 64));
    var wrap = el('div', 'boardwrap');
    var board = el('div', 'board');
    board.style.gridTemplateColumns = 'repeat(' + W + ',' + cs + 'px)';
    board.style.gridAutoRows = cs + 'px';
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var ch = L.map[y][x], cls = 'cell ', ct = '';
      if (ch === '#') { cls += 'wall'; ct = '🌳'; }
      else if (ch === '*') { cls += 'path goalc'; ct = '⭐'; }
      else if (ch === 'R') { cls += 'path'; ct = '🪨'; }
      else if (ch === 'L') { cls += 'path'; ct = '🪵'; }
      else if (ch === 'V') { cls += 'lava'; ct = '🔥'; }
      else if (ch === 'r') cls += 'red';
      else if (ch === 'b') cls += 'blue';
      else if (ch === 'g') cls += 'green';
      else cls += 'path';
      var cell = el('div', cls, ct);
      cell.style.fontSize = Math.floor(cs * 0.6) + 'px';
      board.appendChild(cell);
    }
    var hero = el('div', 'hero');
    hero.style.width = hero.style.height = cs + 'px';
    var hbody = el('div', 'hbody');
    var ring = el('div', 'dirring');
    var sprite = el('div', 'sprite', charSvg());
    hbody.appendChild(ring); hbody.appendChild(sprite); hero.appendChild(hbody);
    board.appendChild(hero);
    wrap.appendChild(board);
    s.appendChild(wrap);

    function setHero(x, y, dir) {
      hero.style.transform = 'translate(' + (x * cs) + 'px,' + (y * cs) + 'px)';
      ring.style.transform = 'rotate(' + angle + 'deg)';
      sprite.style.transform = dir === 2 ? 'scaleX(-1)' : '';
    }
    function resetBoard() {
      angle = L.start.dir * 90;
      hbody.className = 'hbody';
      hero.style.transition = 'none';
      setHero(L.start.x, L.start.y, L.start.dir);
      void hero.offsetWidth;
      hero.style.transition = '';
    }
    resetBoard();

    /* kontrol: tiga tombol utama seukuran + tombol kecepatan */
    function bt(i, t) { return '<span class="bi">' + i + '</span><span>' + t + '</span>'; }
    var ctrl = el('div', 'ctrl');
    var resetBtn = el('button', 'btn alt', bt('⟲', 'Ulang'));
    var stepBtn = el('button', 'btn warn', bt('⏭', 'Langkah'));
    var runBtn = el('button', 'btn ok', bt('▶', 'Main'));
    var spdBtn = el('button', 'btn alt spd', '🐇');
    spdBtn.title = 'Kecepatan';
    ctrl.appendChild(resetBtn); ctrl.appendChild(stepBtn); ctrl.appendChild(runBtn); ctrl.appendChild(spdBtn);

    /* catatan langkah: satu baris tipis di bawah papan (kosong kalau belum jalan) */
    var cap = el('button', 'caption empty', '·');
    cap.onclick = function () {
      if (!logLines.length) return;
      S.play('click');
      modal(function (c, close) {
        c.appendChild(el('h3', null, '📟 Catatan langkah'));
        var ul = el('div', 'loglist');
        logLines.forEach(function (l, i) { ul.appendChild(el('div', 'lg ' + (l.c || ''), '<b>' + (i + 1) + '</b> ' + esc(l.t))); });
        c.appendChild(ul);
        var b = el('button', 'btn', 'Tutup'); b.onclick = function () { S.play('click'); close(); };
        c.appendChild(b);
        setTimeout(function () { ul.scrollTop = ul.scrollHeight; }, 30);
      });
    };
    s.appendChild(cap);
    var errbar = el('div', 'errbar');
    s.appendChild(errbar);

    function drawLog() {
      var l = logLines[logLines.length - 1];
      if (!l) { cap.className = 'caption empty'; cap.textContent = '·'; return; }
      cap.className = 'caption ' + (l.c || '');
      cap.textContent = l.t;
    }
    drawLog();

    /* editor */
    var edh = el('div', 'edhead', '<span>Programmu (diulang sampai ⭐):</span>');
    var codeBtn = el('button', 'codebtn', '📝 Lihat kode');
    codeBtn.onclick = function () {
      S.play('click');
      modal(function (c, close) {
        c.appendChild(el('h3', null, '📝 Programmu dalam bentuk kode'));
        c.appendChild(el('p', null, 'Ini <b>pseudocode</b>: tulisan yang artinya sama dengan blok-blokmu.'));
        var lines = prog.length ? E.toPseudo(prog) : ['(belum ada blok)'];
        c.appendChild(el('pre', 'code', codeHtml(lines)));
        var b = el('button', 'btn', 'Mengerti 👍'); b.onclick = function () { S.play('click'); close(); };
        c.appendChild(b);
      });
    };
    edh.appendChild(codeBtn);
    s.appendChild(edh);
    var editor = el('div', 'editor');
    s.appendChild(editor);

    function inTree(list, target) {
      if (list === target) return true;
      for (var i = 0; i < list.length; i++) {
        var n = list[i];
        if (n.t === 'if') {
          if (inTree(n.then, target)) return true;
          for (var j = 0; j < (n.elifs || []).length; j++) if (inTree(n.elifs[j].body, target)) return true;
          if (n.else && inTree(n.else, target)) return true;
        } else if (n.t === 'switch') {
          for (var k = 0; k < (n.cases || []).length; k++) if (inTree(n.cases[k].body, target)) return true;
          if (n.def && inTree(n.def, target)) return true;
        }
      }
      return false;
    }
    function render() {
      if (!inTree(prog, active)) active = prog;
      editor.innerHTML = '';
      editor.appendChild(renderList(prog));
    }
    function changed() { resetRun(); render(); }

    function renderList(list) {
      var w = el('div', 'blist');
      list.forEach(function (n, i) { w.appendChild(renderNode(n, list, i)); });
      var isActive = active === list;
      var slot = el('button', 'slot' + (isActive ? ' active' : ''), isActive ? '⬇ Blok baru masuk di sini' : '＋ taruh blok di sini');
      slot.onclick = function () { S.play('click'); active = list; render(); };
      w.appendChild(slot);
      return w;
    }
    function ctl(list, i, onDel) {
      var c = el('div', 'ctl');
      var x = el('button', 'x', '✕');
      x.onclick = function () { S.play('click'); if (onDel) onDel(); else { list.splice(i, 1); changed(); } };
      if (list) {
        var up = el('button', null, '▲'), dn = el('button', null, '▼');
        up.onclick = function () { if (i > 0) { var t = list[i]; list[i] = list[i - 1]; list[i - 1] = t; S.play('click'); changed(); } };
        dn.onclick = function () { if (i < list.length - 1) { var t = list[i]; list[i] = list[i + 1]; list[i + 1] = t; S.play('click'); changed(); } };
        c.appendChild(up); c.appendChild(dn);
      }
      c.appendChild(x);
      return c;
    }
    function condBtn(c) {
      var b = el('button', 'cond', E.condText(c));
      b.onclick = function () { S.play('click'); openCond(c); };
      return b;
    }
    function hdrEl(hid, html) { var h = el('div', 'hdr', html); h.dataset.hid = hid; return h; }
    function renderNode(n, list, i) {
      var box = el('div', 'blk ' + n.t);
      box.dataset.hid = n.id;
      if (n.t === 'act') {
        var a = E.ACTS[n.a];
        box.innerHTML = '<span class="ic">' + a.icon + '</span><b>' + a.label + '</b>';
        box.appendChild(ctl(list, i));
        return box;
      }
      if (n.t === 'if') {
        var h = hdrEl(n.id, '<span class="kw">JIKA</span>');
        h.appendChild(condBtn(n.cond)); h.appendChild(ctl(list, i));
        box.appendChild(h);
        var body = el('div', 'sub-body'); body.appendChild(renderList(n.then)); box.appendChild(body);
        (n.elifs || []).forEach(function (e, ei) {
          var h2 = hdrEl(e.id, '<span class="kw">JIKA TIDAK, JIKA</span>');
          h2.appendChild(condBtn(e.cond));
          h2.appendChild(ctl(null, 0, function () { n.elifs.splice(ei, 1); changed(); }));
          box.appendChild(h2);
          var b2 = el('div', 'sub-body'); b2.appendChild(renderList(e.body)); box.appendChild(b2);
        });
        if (n.else) {
          var h3 = hdrEl(n.id + 'e', '<span class="kw">JIKA TIDAK</span>');
          h3.appendChild(ctl(null, 0, function () { n.else = null; changed(); }));
          box.appendChild(h3);
          var b3 = el('div', 'sub-body'); b3.appendChild(renderList(n.else)); box.appendChild(b3);
        }
        var add = el('div', 'addrow');
        if (f.elif && !n.else) {
          var be = el('button', 'mini', '＋ jika tidak, jika');
          be.onclick = function () { S.play('click'); var nb = { id: ++uid, cond: newCond(), body: [] }; n.elifs.push(nb); active = nb.body; changed(); };
          add.appendChild(be);
        }
        if (f['else'] && !n.else) {
          var bl = el('button', 'mini', '＋ jika tidak');
          bl.onclick = function () { S.play('click'); n.else = []; active = n.else; changed(); };
          add.appendChild(bl);
        }
        if (add.children.length) box.appendChild(add);
        return box;
      }
      if (n.t === 'switch') {
        var hs = hdrEl(n.id, '<span class="kw">PILIH</span><b>🎨 warna lantai</b>');
        hs.appendChild(ctl(list, i));
        box.appendChild(hs);
        n.cases.forEach(function (c, ci) {
          var hc = hdrEl(c.id, '<span class="casehdr">Kasus ' + ({ red: '🟥 merah', blue: '🟦 biru', green: '🟩 hijau' })[c.v] + '</span>');
          hc.appendChild(ctl(null, 0, function () { n.cases.splice(ci, 1); changed(); }));
          box.appendChild(hc);
          var bc = el('div', 'sub-body'); bc.appendChild(renderList(c.body)); box.appendChild(bc);
        });
        if (n.def) {
          var hd = hdrEl(n.id + 'd', '<span class="casehdr">Lainnya</span>');
          hd.appendChild(ctl(null, 0, function () { n.def = null; changed(); }));
          box.appendChild(hd);
          var bd = el('div', 'sub-body'); bd.appendChild(renderList(n.def)); box.appendChild(bd);
        }
        var ad = el('div', 'addrow');
        var used = n.cases.map(function (c) { return c.v; });
        [['red', '🟥 merah'], ['blue', '🟦 biru'], ['green', '🟩 hijau']].forEach(function (cc) {
          if (used.indexOf(cc[0]) >= 0) return;
          var bb = el('button', 'mini', '＋ kasus ' + cc[1]);
          bb.onclick = function () { S.play('click'); var nc = { id: ++uid, v: cc[0], body: [] }; n.cases.push(nc); active = nc.body; changed(); };
          ad.appendChild(bb);
        });
        if (!n.def) {
          var bd2 = el('button', 'mini', '＋ lainnya');
          bd2.onclick = function () { S.play('click'); n.def = []; active = n.def; changed(); };
          ad.appendChild(bd2);
        }
        box.appendChild(ad);
      }
      return box;
    }
    function newCond() { return { op: 'none', a: { s: L.sensors[0] || 'true', neg: false }, b: null }; }

    function openCond(c) {
      modal(function (card, close) {
        function operand(label, o) {
          var w = el('div');
          w.appendChild(el('div', 'lab', label));
          var row = el('div', 'row optgrid');
          if (f.not) {
            var nb = el('button', 'opt neg' + (o.neg ? ' sel' : ''), '🔄 BUKAN');
            nb.onclick = function () { S.play('click'); o.neg = !o.neg; draw(); };
            row.appendChild(nb);
          }
          L.sensors.forEach(function (sn) {
            var m = E.SENSORS[sn];
            var b = el('button', 'opt' + (o.s === sn ? ' sel' : ''), m.icon + ' ' + m.label);
            b.onclick = function () { S.play('click'); o.s = sn; draw(); };
            row.appendChild(b);
          });
          w.appendChild(row);
          return w;
        }
        function draw() {
          card.innerHTML = '';
          card.appendChild(el('h3', null, 'Atur kondisi'));
          card.appendChild(operand('Cek pertama', c.a));
          if (f.andor) {
            card.appendChild(el('div', 'lab', 'Gabungkan dengan cek lain?'));
            var row = el('div', 'row optgrid');
            [['none', 'Tidak'], ['and', 'DAN 🤝'], ['or', 'ATAU 🔔']].forEach(function (p) {
              var b = el('button', 'opt' + (c.op === p[0] ? ' sel' : ''), p[1]);
              b.onclick = function () {
                S.play('click'); c.op = p[0];
                if (p[0] !== 'none' && !c.b) c.b = { s: L.sensors[1] || L.sensors[0], neg: false };
                draw();
              };
              row.appendChild(b);
            });
            card.appendChild(row);
            if (c.op !== 'none') card.appendChild(operand('Cek kedua', c.b));
          }
          card.appendChild(el('div', 'preview', E.condText(c)));
          var done = el('button', 'btn ok', 'Selesai ✔️');
          done.onclick = function () { S.play('click'); close(); changed(); };
          card.appendChild(done);
        }
        draw();
      });
    }

    /* palet */
    var palette = el('div', 'palette');
    function addNode(n) {
      S.play('click');
      if (codeCard) codeCard.classList.remove('open');
      active.push(n);
      if (n.t === 'if') active = n.then;
      changed();
      editor.scrollTop = editor.scrollHeight;
    }
    L.acts.forEach(function (a) {
      var b = el('button', 'chip', E.ACTS[a].icon + ' ' + E.ACTS[a].label);
      b.onclick = function () { addNode({ t: 'act', a: a, id: ++uid }); };
      palette.appendChild(b);
    });
    if (f['if']) {
      var bi = el('button', 'chip logic', '🔀 JIKA');
      bi.onclick = function () { addNode({ t: 'if', cond: newCond(), then: [], elifs: [], 'else': null, id: ++uid }); };
      palette.appendChild(bi);
    }
    if (f['switch']) {
      var bsw = el('button', 'chip sw', '🎨 PILIH lantai');
      bsw.onclick = function () { addNode({ t: 'switch', cases: [], def: null, id: ++uid }); };
      palette.appendChild(bsw);
    }
    var pbox = el('div', 'pbox');
    pbox.appendChild(el('div', 'plabel', '🧩 Perintah <small>— ketuk untuk menambah blok</small>'));
    var nch = palette.children.length;
    var cols = nch <= 3 ? Math.max(nch, 1) : (nch === 4 ? 2 : 3);
    palette.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)';
    pbox.appendChild(palette);
    s.insertBefore(pbox, errbar);
    s.appendChild(ctrl);
    app.appendChild(s);
    render();

    /* ---------- sorotan blok ---------- */
    function clearMarks() {
      var h = app.querySelectorAll('.hl,.errhl');
      for (var i = 0; i < h.length; i++) h[i].classList.remove('hl', 't', 'f', 'errhl');
    }
    function mark(hid, cls) {
      if (hid == null) return;
      var e = app.querySelector('[data-hid="' + hid + '"]');
      if (e) {
        e.classList.add(cls);
        return e;
      }
    }
    function showErr(ex) {
      errbar.style.display = 'flex';
      errbar.innerHTML = '<div class="ei">' + ex.icon + '</div><div class="et">' + esc(ex.short) + '</div>';
      var eb = el('button', 'btn bad', '❓ Penjelasan');
      eb.onclick = function () { showExplain(ex); };
      errbar.appendChild(eb);
      (ex.nodes || []).forEach(function (h) { var e = mark(h, 'errhl'); if (e && !errbar.dataset.sc) { errbar.dataset.sc = 1; try { e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (_) {} } });
    }
    function hideErr() { errbar.style.display = 'none'; errbar.innerHTML = ''; delete errbar.dataset.sc; }

    function updateButtons() {
      runBtn.innerHTML = playing ? bt('⏸', 'Jeda') : bt('▶', 'Main');
      editor.classList.toggle('running', playing);
    }
    function resetRun() {
      token++; playing = false; sim = null; pos = 0; finished = false;
      logLines = []; clearMarks(); hideErr(); resetBoard(); drawLog(); updateButtons();
      board.classList.remove('hit');
    }

    /* ---------- pemeriksaan sebelum jalan ---------- */
    function ruleCheck() {
      if (L.rootMax && prog.length > L.rootMax) {
        return { icon: '📏', title: 'Ada aturan di level ini', short: 'Di luar hanya boleh ada ' + L.rootMax + ' blok (sekarang ada ' + prog.length + ')', nodes: [], scene: '📦 × ' + L.rootMax + ' ✅   📦 × ' + prog.length + ' ❌',
          sections: [{ h: 'Aturannya', pic: '📦', t: 'Program utama hanya boleh punya ' + L.rootMax + ' blok. Blok lain boleh ada, tapi harus berada di dalam blok itu.' }, { h: 'Kenapa ada aturan?', pic: '🎯', t: 'Aturan membuat kamu belajar memakai satu blok dengan baik, seperti permainan dengan peraturan khusus.' }] };
      }
      if (L.rootNoActs) {
        var bad = prog.filter(function (b) { return b.t === 'act' && L.rootNoActs.indexOf(b.a) >= 0; });
        if (bad.length) {
          var nm = E.ACTS[bad[0].a].icon + ' ' + E.ACTS[bad[0].a].label;
          return { icon: '📏', title: 'Ada aturan di level ini', short: 'Blok ' + nm + ' tidak boleh berdiri sendiri di luar', nodes: bad.map(function (b) { return b.id; }), scene: nm + ' 🚫 di luar',
            sections: [{ h: 'Aturannya', pic: nm, t: 'Di level ini blok ' + nm + ' hanya boleh ada di dalam blok JIKA, tidak boleh berdiri sendiri di luar.' }, { h: 'Kenapa ada aturan?', pic: '🚪 → 🏃', t: 'Blok yang berdiri sendiri di luar selalu dijalankan setiap putaran tanpa syarat. Aturan ini melatihmu memakai syarat dulu.' }] };
        }
      }
      return null;
    }
    function startSim() {
      clearMarks(); hideErr();
      if (!prog.length) {
        S.play('error');
        var ex0 = { icon: '📭', title: 'Programnya masih kosong', short: 'Belum ada blok sama sekali, jagoan belum tahu harus apa', nodes: [], scene: '{H} 📭 ❓',
          sections: [{ h: 'Apa yang terjadi?', pic: '📭', t: 'Belum ada blok di programmu, jadi tidak ada yang bisa dijalankan.' }, { h: 'Kenapa bisa begitu?', pic: '🤖 + 📭 = 😴', t: 'Komputer hanya mengerjakan perintah yang kamu berikan. Kalau tidak ada perintah, jagoan diam saja.' }] };
        showErr(ex0); return false;
      }
      var lint = E.lint(prog);
      if (lint) {
        S.play('error');
        var ex1 = E.explainError(lint, L);
        showErr(ex1); return false;
      }
      var rc = ruleCheck();
      if (rc) { S.play('error'); showErr(rc); return false; }
      resetBoard();
      sim = E.simulate(L, prog); pos = 0; finished = false; logLines = [];
      drawLog();
      return true;
    }

    function applyNext() {
      if (!sim || pos >= sim.steps.length) { finish(); return null; }
      var st = sim.steps[pos++];
      clearMarks();
      var cls = 'hl';
      var lc = '';
      if (st.type === 'check') { cls = 'hl ' + (st.value ? 't' : 'f'); lc = st.value ? 't' : 'f'; }
      if (st.type === 'bump' || st.type === 'lava') lc = 'e';
      if (st.win) lc = 'w';
      if (st.type === 'end') lc = 'e';
      if (st.hid != null && st.type !== 'bump' && st.type !== 'lava' && st.type !== 'end') {
        var parts = cls.split(' '); var e = null;
        parts.forEach(function (p) { e = mark(st.hid, p) || e; });
        if (e) { try { e.scrollIntoView({ block: 'nearest' }); } catch (_) {} }
      }
      if (st.type === 'turn') angle += 90 * st.turn;
      if (st.type !== 'check' && st.type !== 'end') setHero(st.x, st.y, st.dir);
      if (st.type === 'move') S.play('step');
      else if (st.type === 'turn') S.play('turn');
      else if (st.type === 'jump') { S.play('jump'); hbody.classList.add('jump'); setTimeout(function () { hbody.classList.remove('jump'); }, 420); }
      else if (st.type === 'bump') { S.play('bump'); board.classList.add('hit'); hbody.classList.add('shake'); setTimeout(function () { hbody.classList.remove('shake'); board.classList.remove('hit'); }, 520); }
      else if (st.type === 'lava') { S.play('lava'); board.classList.add('hit'); hbody.classList.add('burn'); }
      else if (st.type === 'check') S.play(st.value ? 'yes' : 'no');
      else if (st.type === 'end') S.play('error');
      logLines.push({ t: st.msg, c: lc });
      drawLog();
      if (pos >= sim.steps.length) finish();
      return st;
    }

    function finish() {
      if (finished) return;
      finished = true; playing = false; updateButtons();
      var my = token;
      if (sim.ok) {
        S.play('win'); hbody.classList.add('cheer');
        var blocks = E.countBlocks(prog), stars = 1;
        if (blocks <= L.par + 2) stars = 2;
        var needOk = !L.need || E.uses(prog, L.need);
        if (blocks <= L.par + 1 && needOk) stars = 3;
        var msg = '';
        if (L.need && !needOk) {
          msg = 'Tantangan bintang 3: coba pakai ' + ({ and: 'DAN', or: 'ATAU', not: 'BUKAN', nest: 'JIKA di dalam JIKA', 'if': 'blok JIKA', 'default': 'bagian LAINNYA' })[L.need] + ' dalam programmu!';
          if (stars > 2) stars = 2;
        } else if (stars < 3) msg = 'Untuk 3 bintang, buat programmu lebih singkat (maksimal ' + (L.par + 1) + ' blok).';
        finishLevel(idx, stars);
        setTimeout(function () { if (my === token) afterWin(idx, stars, msg); }, 900);
      } else {
        var ex = E.explainError(sim.error, L);
        setTimeout(function () { if (my === token) showErr(ex); }, 350);
        if (my === token && ex.nodes) ex.nodes.forEach(function (h) { mark(h, 'errhl'); });
      }
    }

    function delayFor(st) {
      var m = slow ? 1.8 : 1;
      if (st.type === 'check') return 420 * m;
      if (st.type === 'end') return 300;
      return 620 * m;
    }
    async function play() {
      if (playing) { playing = false; token++; updateButtons(); return; }
      if (!sim || finished) { if (!startSim()) return; }
      playing = true; updateButtons();
      var my = ++token;
      while (playing && my === token && sim && pos < sim.steps.length) {
        var st = applyNext();
        if (!st) break;
        await sleep(delayFor(st));
      }
      if (my === token) { playing = false; updateButtons(); }
    }
    function stepOnce() {
      if (playing) { playing = false; token++; updateButtons(); return; }
      if (!sim || finished) { if (!startSim()) return; }
      applyNext();
    }
    runBtn.onclick = function () { S.play('click'); play(); };
    stepBtn.onclick = function () { S.play('click'); stepOnce(); };
    resetBtn.onclick = function () { S.play('click'); resetRun(); };
    spdBtn.onclick = function () { slow = !slow; spdBtn.innerHTML = slow ? '🐢' : '🐇'; S.play('click'); };

    showLesson(L, function () { introTips(L); });
  }

  /* ================= KUIS ================= */
  function showQuiz(idx) {
    var L = E.LEVELS[idx];
    var qs = E.makeQuiz(L.quiz);
    var cur = 0, score = 0, marks = [];
    clear();
    var s = el('div', 'screen');
    var bar = topbar(L.id + '. ' + L.title, function () { showWorld(L.world); });
    var learn = el('button', 'icbtn', '📖');
    learn.onclick = function () { S.play('click'); showLesson(L); };
    bar.appendChild(learn);
    s.appendChild(bar);
    var body = el('div');
    s.appendChild(body);
    app.appendChild(s);

    function draw() {
      body.innerHTML = '';
      var dots = el('div', 'qdots');
      qs.forEach(function (q, i) {
        dots.appendChild(el('div', 'qdot' + (marks[i] === true ? ' g' : marks[i] === false ? ' r' : '') + (i === cur ? ' c' : '')));
      });
      body.appendChild(dots);
      var q = qs[cur];
      if (q.facts && q.facts.length) {
        var fr = el('div', 'facts');
        q.facts.forEach(function (fa) {
          fr.appendChild(el('div', 'fact', '<div class="fi">' + fa.i + '</div><div>' + fa.t + '</div><div class="fv">' + (fa.v ? '✅' : '❌') + '</div>'));
        });
        body.appendChild(fr);
      }
      var card = el('div', 'qcard');
      if (q.code) card.appendChild(el('pre', 'code', codeHtml(q.code, q.numbered)));
      if (q.table) {
        var t = '<table class="rules">';
        q.table.forEach(function (r) { t += '<tr><td>' + r[0] + '</td><td>→ ' + r[1] + '</td></tr>'; });
        card.innerHTML = t + '</table>';
      }
      card.appendChild(el('div', 'qexpr', q.expr));
      card.appendChild(el('div', 'qq', q.qq || (q.kind === 'bool' ? 'Hasilnya BENAR atau SALAH?' : 'Apa yang dijalankan?')));
      body.appendChild(card);
      var ans = el('div', 'ans');
      var qcols = q.kind === 'bool' ? 2 : ((q.choices.length === 4 && q.choices.every(function (c) { return c.length <= 14; })) ? 2 : 1);
      ans.style.gridTemplateColumns = 'repeat(' + qcols + ',1fr)';
      var answered = false;
      function pick(val, btn) {
        if (answered) return;
        answered = true;
        var ok = val === q.answer;
        marks[cur] = ok;
        if (ok) score++;
        S.play(ok ? 'correct' : 'wrong');
        btn.classList.add(ok ? 'ok' : 'bad');
        body.appendChild(el('div', 'fb ' + (ok ? 'good' : 'wrong'), (ok ? '🎉 Betul! ' : '😅 Belum tepat. ') + esc(q.explain)));
        var nx = el('button', 'btn', cur + 1 < qs.length ? 'Lanjut ➡️' : 'Lihat hasil 🏁');
        nx.style.cssText = 'margin-top:10px;width:100%';
        nx.onclick = function () { S.play('click'); cur++; if (cur < qs.length) draw(); else result(); };
        body.appendChild(nx);
      }
      if (q.kind === 'bool') {
        [[true, '✅ BENAR'], [false, '❌ SALAH']].forEach(function (p) {
          var b = el('button', 'btn', p[1]);
          b.onclick = function () { pick(p[0], b); };
          ans.appendChild(b);
        });
      } else {
        q.choices.forEach(function (c) {
          var b = el('button', 'btn', c);
          b.onclick = function () { pick(c, b); };
          ans.appendChild(b);
        });
      }
      body.appendChild(ans);
    }
    function result() {
      var stars = score >= 5 ? 3 : score >= 4 ? 2 : 0;
      if (stars) { S.play('win'); finishLevel(idx, stars); afterWin(idx, stars, 'Skor: ' + score + ' dari ' + qs.length + '.'); }
      else {
        S.play('wrong');
        modal(function (c, close) {
          c.appendChild(el('div', 'bigemoji', '💪'));
          c.appendChild(el('h3', null, 'Skor ' + score + ' dari ' + qs.length));
          c.appendChild(el('p', null, 'Butuh minimal 4 benar. Baca pelajarannya lagi (📖) lalu coba lagi ya!'));
          var r = el('button', 'btn', '🔁 Coba lagi'); r.onclick = function () { S.play('click'); close(); showQuiz(idx); };
          c.appendChild(r);
        }, true);
      }
    }
    draw();
    showLesson(L);
  }

  /* ---------- mulai ---------- */
  showHome();
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
