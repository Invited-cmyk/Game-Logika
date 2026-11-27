/* Logika Seru v2 - mesin game: dunia, level, simulasi, error & penjelasan, kuis */
(function (root) {
  'use strict';

  var DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // kanan, bawah, kiri, atas
  var DIRNAME = ['kanan', 'bawah', 'kiri', 'atas'];
  var MAX_ACTIONS = 150;

  var ACTS = {
    fwd:   { icon: '🏃', label: 'Maju' },
    left:  { icon: '↩️', label: 'Belok kiri' },
    right: { icon: '↪️', label: 'Belok kanan' },
    jump:  { icon: '🦘', label: 'Lompat' }
  };

  var SENSORS = {
    wallAhead: { icon: '🌳', label: 'ada pohon/tembok di depan' },
    rockAhead: { icon: '🪨', label: 'ada batu di depan' },
    logAhead:  { icon: '🪵', label: 'ada kayu di depan' },
    lavaAhead: { icon: '🔥', label: 'ada lava di depan' },
    onRed:     { icon: '🟥', label: 'lantai merah' },
    onBlue:    { icon: '🟦', label: 'lantai biru' },
    onGreen:   { icon: '🟩', label: 'lantai hijau' },
    'true':    { icon: '✅', label: 'BENAR (true)' },
    'false':   { icon: '❌', label: 'SALAH (false)' }
  };

  var WORLDS = [
    { id: 1, title: 'Benar & Salah', sub: 'true / false', emoji: '✅', color: '#ffc933', bg: '#fff1b8' },
    { id: 2, title: 'JIKA', sub: 'if', emoji: '🔀', color: '#ff6fb5', bg: '#ffd9ec' },
    { id: 3, title: 'JIKA TIDAK', sub: 'else', emoji: '↔️', color: '#8b5cf6', bg: '#e3d9ff' },
    { id: 4, title: 'JIKA TIDAK, JIKA', sub: 'else if', emoji: '🪜', color: '#3b82f6', bg: '#d3e6ff' },
    { id: 5, title: 'PILIH', sub: 'switch / case', emoji: '🎨', color: '#10b981', bg: '#cdf5e6' },
    { id: 6, title: 'DAN', sub: 'and', emoji: '🤝', color: '#fb923c', bg: '#ffe2c7' },
    { id: 7, title: 'ATAU', sub: 'or', emoji: '🔔', color: '#f43f5e', bg: '#ffd6dd' },
    { id: 8, title: 'BUKAN', sub: 'not', emoji: '🔄', color: '#14b8a6', bg: '#c9f3ee' },
    { id: 9, title: 'Bersarang', sub: 'nested', emoji: '🪆', color: '#a855f7', bg: '#ecd9ff' },
    { id: 10, title: 'Raja Logika', sub: 'tantangan akhir', emoji: '👑', color: '#eab308', bg: '#fff0a8' },
    { id: 11, title: 'Pseudocode', sub: 'menulis kode', emoji: '📝', color: '#0ea5e9', bg: '#d6f0ff' }
  ];

  /* ---------- peta ---------- */
  function inB(L, x, y) { return y >= 0 && y < L.map.length && x >= 0 && x < L.map[0].length; }
  function cellAt(L, x, y) { return inB(L, x, y) ? L.map[y][x] : '#'; }
  function walkable(ch) { return ch !== '#' && ch !== 'R' && ch !== 'L'; }
  function floorColor(ch) { return ch === 'r' ? 'red' : ch === 'b' ? 'blue' : ch === 'g' ? 'green' : null; }
  var COLORNAME = { red: '🟥 merah', blue: '🟦 biru', green: '🟩 hijau' };

  function sensor(name, st, L) {
    var d = DIRS[st.dir];
    var ahead = cellAt(L, st.x + d[0], st.y + d[1]);
    var here = cellAt(L, st.x, st.y);
    switch (name) {
      case 'true': return true;
      case 'false': return false;
      case 'wallAhead': return ahead === '#';
      case 'rockAhead': return ahead === 'R';
      case 'logAhead': return ahead === 'L';
      case 'lavaAhead': return ahead === 'V';
      case 'onRed': return here === 'r';
      case 'onBlue': return here === 'b';
      case 'onGreen': return here === 'g';
    }
    return false;
  }
  function evOperand(o, st, L) {
    if (!o || !o.s) return false;
    var v = sensor(o.s, st, L);
    return o.neg ? !v : v;
  }
  function evalCond(c, st, L) {
    if (!c || !c.a) return false;
    var a = evOperand(c.a, st, L);
    if (c.op === 'and' && c.b && c.b.s) return a && evOperand(c.b, st, L);
    if (c.op === 'or' && c.b && c.b.s) return a || evOperand(c.b, st, L);
    return a;
  }
  function condText(c) {
    function t(o) {
      var m = SENSORS[o.s] || { icon: '?', label: o.s };
      return (o.neg ? 'BUKAN ' : '') + m.icon + ' ' + m.label;
    }
    if (!c || !c.a) return '...';
    var s = t(c.a);
    if (c.op === 'and' && c.b && c.b.s) s += '  DAN  ' + t(c.b);
    if (c.op === 'or' && c.b && c.b.s) s += '  ATAU  ' + t(c.b);
    return s;
  }
  function bs(v) { return v ? 'BENAR' : 'SALAH'; }

  /* ---------- pemeriksaan sebelum jalan (seperti syntax error) ---------- */
  function lint(prog) {
    var found = null;
    function chk(list, hid, where) {
      if (found) return;
      if (!list || !list.length) { found = { kind: 'empty', hid: String(hid), where: where }; return; }
      walk(list);
    }
    function walk(list) {
      for (var i = 0; i < list.length && !found; i++) {
        var n = list[i];
        if (n.t === 'if') {
          chk(n.then, n.id, 'JIKA');
          (n.elifs || []).forEach(function (e) { chk(e.body, e.id, 'JIKA TIDAK, JIKA'); });
          if (n.else) chk(n.else, n.id + 'e', 'JIKA TIDAK');
        } else if (n.t === 'switch') {
          if (!(n.cases || []).length && !n.def) { found = { kind: 'empty', hid: String(n.id), where: 'PILIH' }; return; }
          (n.cases || []).forEach(function (c) { chk(c.body, c.id, 'kasus ' + COLORNAME[c.v]); });
          if (n.def) chk(n.def, n.id + 'd', 'LAINNYA');
        }
      }
    }
    walk(prog);
    return found;
  }

  /* ---------- simulasi ---------- */
  function simulate(L, prog) {
    var st = { x: L.start.x, y: L.start.y, dir: L.start.dir };
    var steps = [], actions = 0, done = null, error = null, round = 0;
    var roundNodes = [], roundChecks = [], lastNodes = [];

    function snap(type, hid, msg, extra) {
      var s = { type: type, hid: hid == null ? null : String(hid), x: st.x, y: st.y, dir: st.dir, msg: msg, round: round };
      if (extra) for (var k in extra) s[k] = extra[k];
      steps.push(s);
      return s;
    }
    function pre() { return { x: st.x, y: st.y, dir: st.dir, floor: cellAt(L, st.x, st.y) }; }

    function fail(type, kind, n, ctx, extra, msg) {
      var p = extra.pre;
      error = { kind: kind, nodeId: String(n.id), act: n.a, round: round, pre: p, ctx: ctx.slice() };
      for (var k in extra) if (k !== 'pre') error[k] = extra[k];
      snap(type, n.id, msg);
      done = 'crash';
    }

    function act(n, ctx) {
      var d = DIRS[st.dir];
      var p = pre();
      var label = ACTS[n.a].icon + ' ' + ACTS[n.a].label;
      actions++;
      roundNodes.push(String(n.id));
      if (n.a === 'fwd') {
        var nx = st.x + d[0], ny = st.y + d[1], t = cellAt(L, nx, ny);
        if (t === '#' || t === 'R' || t === 'L') {
          fail('bump', 'bump', n, ctx, { pre: p, target: t, edge: !inB(L, nx, ny) }, label + ' → ❌ menabrak ' + (t === 'R' ? 'batu' : t === 'L' ? 'kayu' : inB(L, nx, ny) ? 'pohon' : 'tepi peta'));
        } else {
          st.x = nx; st.y = ny;
          if (t === 'V') { fail('lava', 'lava', n, ctx, { pre: p, via: 'fwd' }, label + ' → ❌ jatuh ke lava'); }
          else snap('move', n.id, label + ' → kolom ' + (st.x + 1) + ', baris ' + (st.y + 1));
        }
      } else if (n.a === 'left') {
        st.dir = (st.dir + 3) % 4;
        snap('turn', n.id, label + ' → sekarang menghadap ' + DIRNAME[st.dir], { turn: -1 });
      } else if (n.a === 'right') {
        st.dir = (st.dir + 1) % 4;
        snap('turn', n.id, label + ' → sekarang menghadap ' + DIRNAME[st.dir], { turn: 1 });
      } else if (n.a === 'jump') {
        var c1 = cellAt(L, st.x + d[0], st.y + d[1]);
        var x2 = st.x + 2 * d[0], y2 = st.y + 2 * d[1];
        var c2 = cellAt(L, x2, y2);
        if (c1 === '#') {
          fail('bump', 'jump_front', n, ctx, { pre: p, target: c1, edge: !inB(L, st.x + d[0], st.y + d[1]) }, label + ' → ❌ tidak bisa melompati ' + (inB(L, st.x + d[0], st.y + d[1]) ? 'pohon' : 'tepi peta'));
        } else if (c2 === '#' || c2 === 'R' || c2 === 'L') {
          fail('bump', 'jump_land', n, ctx, { pre: p, target: c2, edge: !inB(L, x2, y2) }, label + ' → ❌ tempat mendarat terhalang');
        } else {
          st.x = x2; st.y = y2;
          if (c2 === 'V') { fail('lava', 'lava', n, ctx, { pre: p, via: 'jump' }, label + ' → ❌ mendarat di lava'); }
          else snap('jump', n.id, label + ' → mendarat di kolom ' + (st.x + 1) + ', baris ' + (st.y + 1));
        }
      }
      if (!done) {
        if (cellAt(L, st.x, st.y) === '*') { done = 'win'; steps[steps.length - 1].win = true; steps[steps.length - 1].msg += '  ⭐ SAMPAI!'; }
        else if (actions >= MAX_ACTIONS) done = 'toolong';
      }
    }

    function execList(list, ctx) {
      for (var i = 0; i < list.length; i++) {
        if (done) return;
        execNode(list[i], ctx);
      }
    }
    function execNode(n, ctx) {
      if (done) return;
      if (n.t === 'act') { act(n, ctx); return; }
      if (n.t === 'if') {
        var prev = [];
        var txt = condText(n.cond), v = evalCond(n.cond, st, L);
        snap('check', n.id, 'JIKA ' + txt + ' ? → ' + bs(v), { value: v });
        roundChecks.push({ hid: String(n.id), text: txt, value: v });
        if (v) { execList(n.then, ctx.concat([{ k: 'if', text: txt, value: true }])); return; }
        prev.push({ k: 'if', text: txt, value: false });
        var elifs = n.elifs || [];
        for (var i = 0; i < elifs.length; i++) {
          var et = condText(elifs[i].cond), ev = evalCond(elifs[i].cond, st, L);
          snap('check', elifs[i].id, 'JIKA TIDAK, JIKA ' + et + ' ? → ' + bs(ev), { value: ev });
          roundChecks.push({ hid: String(elifs[i].id), text: et, value: ev });
          if (ev) { execList(elifs[i].body, ctx.concat(prev, [{ k: 'elif', text: et, value: true }])); return; }
          prev.push({ k: 'elif', text: et, value: false });
        }
        if (n.else) {
          snap('check', n.id + 'e', 'JIKA TIDAK → semua syarat di atas SALAH, bagian ini dijalankan', { value: true });
          execList(n.else, ctx.concat(prev, [{ k: 'else', text: 'semua syarat di atas SALAH', value: true }]));
        }
        return;
      }
      if (n.t === 'switch') {
        var col = floorColor(cellAt(L, st.x, st.y));
        var cname = col ? COLORNAME[col] : 'bukan merah/biru/hijau';
        snap('check', n.id, 'PILIH lantai → warna lantai: ' + cname, { value: true });
        roundChecks.push({ hid: String(n.id), text: 'warna lantai = ' + cname, value: true });
        var cs = n.cases || [];
        for (var j = 0; j < cs.length; j++) {
          if (cs[j].v === col) {
            snap('check', cs[j].id, 'Kasus ' + COLORNAME[col] + ' cocok ✔', { value: true });
            execList(cs[j].body, ctx.concat([{ k: 'switch', text: 'warna lantai = ' + cname, value: true }]));
            return;
          }
        }
        if (n.def) {
          snap('check', n.id + 'd', 'Tidak ada kasus yang cocok → LAINNYA dijalankan', { value: true });
          execList(n.def, ctx.concat([{ k: 'switch', text: 'warna lantai = ' + cname + ' (tidak ada kasus cocok)', value: true }]));
        } else {
          snap('check', n.id, 'Tidak ada kasus yang cocok → tidak ada yang dijalankan', { value: false });
        }
      }
    }

    var seen = {};
    while (!done) {
      round++;
      var key = st.x + ',' + st.y + ',' + st.dir;
      if (seen[key] !== undefined) {
        done = 'loop';
        error = { kind: 'loop', round: round, firstRound: seen[key], pre: pre(), nodes: lastNodes.slice() };
        snap('end', null, '🔁 Putaran ' + round + ' mulai di posisi & arah yang sama seperti putaran ' + seen[key] + ' → akan berulang selamanya');
        break;
      }
      seen[key] = round;
      roundNodes = []; roundChecks = [];
      var before = actions;
      execList(prog, []);
      if (done) break;
      if (actions === before) {
        done = 'idle';
        error = { kind: 'idle', round: round, pre: pre(), checks: roundChecks.slice(), nodes: roundChecks.map(function (c) { return c.hid; }) };
        snap('end', null, '😴 Satu putaran selesai tanpa satu pun blok aksi dijalankan');
        break;
      }
      lastNodes = roundNodes.slice();
    }
    if (done === 'toolong') {
      error = { kind: 'toolong', round: round, pre: pre(), nodes: lastNodes.concat(roundNodes) };
      snap('end', null, '⏱️ Terlalu banyak langkah tapi belum sampai ⭐');
    }
    return { ok: done === 'win', reason: done, steps: steps, actions: actions, error: error };
  }

  /* ---------- penjelasan error untuk anak (memberi pengertian, bukan jawaban) ---------- */
  var ARROW = ['➡️', '⬇️', '⬅️', '⬆️'];
  function cellEmoji(ch, edge) {
    if (ch === '#') return edge ? '🚧' : '🌳';
    if (ch === 'R') return '🪨';
    if (ch === 'L') return '🪵';
    if (ch === 'V') return '🔥';
    if (ch === '*') return '⭐';
    return '▫️';
  }
  function cellName(ch, edge) {
    if (ch === '#') return edge ? 'tepi peta' : 'pohon';
    if (ch === 'R') return 'batu';
    if (ch === 'L') return 'kayu';
    if (ch === 'V') return 'lava';
    if (ch === '*') return 'bintang';
    return 'petak kosong';
  }
  function kidTrace(ctx) {
    if (!ctx || !ctx.length) return ['Blok ini ada di luar semua kotak JIKA, jadi selalu dijalankan setiap putaran.'];
    return ctx.map(function (c) {
      if (c.k === 'if') return '🔀 JIKA ' + c.text + ' → ' + (c.value ? '✅ BENAR' : '❌ SALAH');
      if (c.k === 'elif') return '🔀 JIKA TIDAK, JIKA ' + c.text + ' → ' + (c.value ? '✅ BENAR' : '❌ SALAH');
      if (c.k === 'else') return '↔️ JIKA TIDAK → jalan, karena semua syarat di atas ❌ SALAH';
      return '🎨 PILIH ' + c.text;
    });
  }
  function kidState(e, L) {
    var p = e.pre, d = DIRS[p.dir];
    var ch = cellAt(L, p.x + d[0], p.y + d[1]), edge = !inB(L, p.x + d[0], p.y + d[1]);
    return [
      'Putaran program ke-' + e.round,
      'Jagoan ada di kolom ' + (p.x + 1) + ', baris ' + (p.y + 1),
      'Dia menghadap ke ' + ARROW[p.dir] + ' ' + DIRNAME[p.dir],
      'Di depannya ada: ' + cellEmoji(ch, edge) + ' ' + cellName(ch, edge)
    ];
  }

  function explainError(e, L) {
    var blk = e.act ? ACTS[e.act].icon + ' ' + ACTS[e.act].label : '';
    var out = { kind: e.kind, nodes: e.nodeId ? [e.nodeId] : (e.nodes || []), sections: [] };
    var S = out.sections;
    var p = e.pre, d = p ? DIRS[p.dir] : [0, 0];
    var ar = p ? ARROW[p.dir] : '➡️';

    if (e.kind === 'bump') {
      var em = cellEmoji(e.target, e.edge), nm = cellName(e.target, e.edge);
      out.icon = '💥'; out.title = 'Aduh, menabrak ' + nm + '!';
      out.short = 'Jagoan menabrak ' + nm + ' ' + em;
      out.scene = '{H} ' + ar + ' ' + em + ' 💥';
      S.push({ h: 'Apa yang terjadi?', pic: '{H} ' + ar + ' ' + em, t: 'Jagoan mau maju, tapi di depannya ada ' + nm + ' ' + em + '. Duk! Jagoan tidak bisa lewat.' });
      S.push({ h: 'Kenapa bisa begitu?', pic: '🏃 = 🙈', t: 'Blok Maju itu seperti jalan sambil menutup mata. Dia langsung melangkah. Komputer tidak bisa melihat sendiri apa yang ada di depannya.' });
      S.push({ h: 'Contoh lain yang sama', rows: [
        { pic: '{H} ' + ar + ' 🌳 💥', t: 'Pohon: tidak bisa ditembus' },
        { pic: '{H} ' + ar + ' 🪨 💥', t: 'Batu: tidak bisa ditembus' },
        { pic: '{H} ' + ar + ' 🪵 💥', t: 'Kayu: tidak bisa ditembus' },
        { pic: '{H} ' + ar + ' ▫️ ✅', t: 'Petak kosong: bisa dilewati' }
      ] });
    } else if (e.kind === 'lava') {
      out.icon = '🔥'; out.title = 'Aduh, kena lava!';
      out.short = 'Jagoan masuk ke lava 🔥';
      out.scene = '{H} ' + ar + ' 🔥 😵';
      S.push({ h: 'Apa yang terjadi?', pic: '{H} ' + ar + ' 🔥', t: (e.via === 'jump' ? 'Jagoan melompat dan mendarat tepat di lava' : 'Jagoan melangkah masuk ke lava') + ' 🔥. Panas sekali!' });
      S.push({ h: 'Kenapa bisa begitu?', pic: '🔥 ≠ 🪨', t: 'Lava tidak menghalangi jalan seperti batu. Jagoan bisa masuk ke dalamnya. Komputer tidak tahu lava itu berbahaya, dia hanya menuruti perintah.' });
      S.push({ h: 'Bandingkan', rows: [
        { pic: '🏃 ' + ar + ' 🪨 💥', t: 'Batu: jagoan terhenti' },
        { pic: '🏃 ' + ar + ' 🔥 😵', t: 'Lava: jagoan masuk dan celaka' },
        { pic: '🏃 ' + ar + ' ▫️ ✅', t: 'Petak kosong: aman' }
      ] });
    } else if (e.kind === 'jump_front') {
      var em2 = cellEmoji(e.target, e.edge), nm2 = cellName(e.target, e.edge);
      out.icon = '🦘'; out.title = 'Lompatannya gagal!';
      out.short = 'Jagoan tidak bisa melompati ' + nm2 + ' ' + em2;
      out.scene = '{H} 🦘 ' + em2 + ' ❌';
      S.push({ h: 'Apa yang terjadi?', pic: '{H} ' + ar + ' ' + em2, t: 'Jagoan mau melompat, tapi di depannya ada ' + nm2 + ' ' + em2 + '. Terlalu tinggi untuk dilewati!' });
      S.push({ h: 'Kenapa bisa begitu?', pic: '▫️ → 🦘 → ▫️', t: 'Lompat itu terbang melewati 1 petak, lalu mendarat di petak ke-2. Pohon dan tepi peta terlalu tinggi, tidak bisa dilompati.' });
      S.push({ h: 'Contoh lain yang sama', rows: [
        { pic: '{H} 🦘 🌳 ❌', t: 'Pohon: terlalu tinggi' },
        { pic: '{H} 🦘 🚧 ❌', t: 'Tepi peta: tidak ada jalan' },
        { pic: '{H} 🦘 🪨 ✅', t: 'Batu: bisa dilompati' }
      ] });
    } else if (e.kind === 'jump_land') {
      var c1 = cellAt(L, p.x + d[0], p.y + d[1]), edge1 = !inB(L, p.x + d[0], p.y + d[1]);
      var em3 = cellEmoji(e.target, e.edge), nm3 = cellName(e.target, e.edge);
      out.icon = '🦘'; out.title = 'Tidak bisa mendarat!';
      out.short = 'Tempat mendarat ada ' + nm3 + ' ' + em3;
      out.scene = '{H} ' + cellEmoji(c1, edge1) + ' ' + em3 + ' ❌';
      S.push({ h: 'Apa yang terjadi?', pic: '{H} ' + cellEmoji(c1, edge1) + ' ' + em3, t: 'Jagoan sudah terbang, tapi tempat mendaratnya ada ' + nm3 + ' ' + em3 + '. Tidak ada tempat untuk mendarat!' });
      S.push({ h: 'Kenapa bisa begitu?', pic: '1️⃣ → 2️⃣ 🦘', t: 'Lompat selalu mendarat di petak ke-2 di depan jagoan. Kalau petak itu penuh, lompatan gagal.' });
      S.push({ h: 'Contoh lain yang sama', rows: [
        { pic: '{H} ▫️ 🪨 ❌', t: 'Mendarat di batu: gagal' },
        { pic: '{H} ▫️ 🌳 ❌', t: 'Mendarat di pohon: gagal' },
        { pic: '{H} 🪨 ▫️ ✅', t: 'Mendarat di petak kosong: berhasil' }
      ] });
    } else if (e.kind === 'loop') {
      out.icon = '🔁'; out.title = 'Berputar-putar terus!';
      out.short = 'Jagoan berputar-putar di tempat yang sama';
      out.scene = '{H} 🔁 {H} 🔁 {H}';
      S.push({ h: 'Apa yang terjadi?', pic: '{H} ' + ARROW[p.dir] + ' → … → {H} ' + ARROW[p.dir], t: 'Sekarang jagoan berada di tempat yang sama dan menghadap arah yang sama seperti tadi (putaran ke-' + e.firstRound + ').' });
      S.push({ h: 'Kenapa bisa begitu?', pic: '🎠', t: 'Komputer selalu melakukan hal yang sama kalau keadaannya sama. Jadi jagoan akan mengulang terus, tidak ada habisnya. Seperti naik komidi putar yang tidak pernah berhenti!' });
      S.push({ h: 'Keadaan sekarang', list: ['Jagoan ada di kolom ' + (p.x + 1) + ', baris ' + (p.y + 1), 'Dia menghadap ke ' + ARROW[p.dir] + ' ' + DIRNAME[p.dir]] });
    } else if (e.kind === 'idle') {
      out.icon = '😴'; out.title = 'Jagoan diam saja';
      out.short = 'Tidak ada aksi yang dijalankan, jagoan tertidur 😴';
      out.scene = '{H} 😴 💤';
      S.push({ h: 'Apa yang terjadi?', pic: '{H} 💤', t: 'Satu putaran program sudah selesai, tapi tidak ada satu pun aksi (🏃 ↩️ ↪️ 🦘) yang jalan. Jagoan diam di tempat.' });
      S.push({ h: 'Kenapa bisa begitu?', pic: '✅ = jalan, ❌ = diam', t: 'Blok di dalam JIKA hanya jalan kalau syaratnya BENAR ✅. Semua syarat tadi SALAH ❌. Keadaan tidak berubah, jadi putaran berikutnya juga sama.' });
      if (e.checks && e.checks.length) S.push({ h: 'Hasil pengecekan tadi', list: e.checks.map(function (c) { return c.text + ' → ' + (c.value ? '✅ BENAR' : '❌ SALAH'); }) });
    } else if (e.kind === 'toolong') {
      out.icon = '⏱️'; out.title = 'Terlalu lama jalan';
      out.short = 'Jagoan sudah jalan jauh tapi belum sampai ⭐';
      out.scene = '{H} 🏃💨 ⭐ ❓';
      S.push({ h: 'Apa yang terjadi?', pic: '🏃💨💨💨 ⭐ ❓', t: 'Jagoan sudah melakukan ' + MAX_ACTIONS + ' aksi tapi belum sampai ke ⭐. Komputer menghentikannya.' });
      S.push({ h: 'Kenapa bisa begitu?', pic: '🗺️ ❓', t: 'Biasanya jagoan berjalan menjauh dari tujuan atau berputar-putar. Komputer perlu batas supaya tidak berjalan selamanya.' });
    } else if (e.kind === 'empty') {
      out.icon = '📦'; out.title = 'Ada kotak yang kosong';
      out.short = 'Bagian "' + e.where + '" belum ada isinya';
      out.scene = '📦 ❓ 🤔';
      out.nodes = [e.hid];
      S.push({ h: 'Apa yang terjadi?', pic: '📦 ❓', t: 'Bagian "' + e.where + '" belum berisi blok apa pun, jadi program belum bisa dijalankan.' });
      S.push({ h: 'Kenapa bisa begitu?', pic: '🗣️ "Kalau hujan, …" 🤐', t: 'Seperti ada yang bilang "Kalau hujan, ..." lalu diam. Komputer bingung, tidak tahu harus melakukan apa.' });
    }
    if (e.ctx !== undefined && e.pre) {
      S.push({ h: 'Kejadian saat itu', list: kidState(e, L) });
      S.push({ h: 'Kenapa blok itu sampai jalan?', list: kidTrace(e.ctx) });
    }
    return out;
  }

  /* ---------- hitung blok & pemakaian fitur ---------- */
  function countBlocks(list) {
    var n = 0;
    (list || []).forEach(function (b) {
      n++;
      if (b.t === 'if') {
        n += countBlocks(b.then);
        (b.elifs || []).forEach(function (e) { n += countBlocks(e.body); });
        if (b.else) n += countBlocks(b.else);
      } else if (b.t === 'switch') {
        (b.cases || []).forEach(function (c) { n += countBlocks(c.body); });
        if (b.def) n += countBlocks(b.def);
      }
    });
    return n;
  }
  function uses(list, what) {
    var found = false;
    function chk(c) {
      if (!c) return;
      if (what === 'not' && ((c.a && c.a.neg) || (c.b && c.b.neg && c.op !== 'none'))) found = true;
      if (what === 'and' && c.op === 'and') found = true;
      if (what === 'or' && c.op === 'or') found = true;
    }
    function hasBlock(l) { return (l || []).some(function (b) { return b.t === 'if' || b.t === 'switch'; }); }
    (list || []).forEach(function (b) {
      if (b.t === 'if') {
        if (what === 'if') found = true;
        chk(b.cond);
        if (what === 'nest' && (hasBlock(b.then) || (b.elifs || []).some(function (e) { return hasBlock(e.body); }) || hasBlock(b.else))) found = true;
        if (uses(b.then, what)) found = true;
        (b.elifs || []).forEach(function (e) { chk(e.cond); if (uses(e.body, what)) found = true; });
        if (b.else && uses(b.else, what)) found = true;
      } else if (b.t === 'switch') {
        if (what === 'default' && b.def) found = true;
        (b.cases || []).forEach(function (c) { if (uses(c.body, what)) found = true; });
        if (b.def && uses(b.def, what)) found = true;
      }
    });
    return found;
  }

  /* ---------- level ---------- */
  var FULL = { 'if': true, 'elif': true, 'else': true, 'switch': true, andor: true, not: true };
  var ALL_ACTS = ['fwd', 'right', 'left', 'jump'];
  var ALL_SENS = ['wallAhead', 'rockAhead', 'logAhead', 'lavaAhead', 'onRed', 'onBlue', 'onGreen'];

  var LEVELS = [
    /* ===== Dunia 1: Benar & Salah ===== */
    { id: 1, world: 1, type: 'quiz', quiz: 'tf', title: 'Benar atau Salah?', concept: 'true / false', icon: '✅',
      lesson: { title: 'True / False = Benar / Salah',
        body: 'Komputer hanya mengerti dua jawaban: <b>BENAR ✅</b> (<i>true</i>) dan <b>SALAH ❌</b> (<i>false</i>).<br><br>Contoh: <b>5 &gt; 3</b> itu BENAR. <b>2 = 7</b> itu SALAH.<br><br>Jawab 5 pertanyaan. Dapat 4 benar untuk lanjut!' } },
    { id: 2, world: 1, type: 'puzzle', title: 'Lampu BENAR', concept: 'true / false', icon: '💡',
      map: ['#######', '......*', '#######'], start: { x: 0, y: 1, dir: 0 },
      acts: ['fwd'], sensors: ['true', 'false'], features: { 'if': true }, par: 2, need: 'if',
      goal: 'Antarkan jagoan ke ⭐ dengan blok JIKA.',
      hint: 'Blok JIKA hanya dijalankan kalau syaratnya BENAR. Pilih syarat yang selalu BENAR ✅ lalu isi dengan 🏃 Maju.',
      lesson: { title: 'JIKA dan BENAR/SALAH',
        body: 'Setiap syarat di blok <b>JIKA</b> bernilai <b>BENAR</b> atau <b>SALAH</b>.<br><br>JIKA ✅ BENAR → isinya <b>selalu</b> dijalankan.<br>JIKA ❌ SALAH → isinya <b>tidak pernah</b> dijalankan.<br><br>Ketuk kotak syarat di dalam blok JIKA untuk mengubahnya.' } },
    { id: 3, world: 1, type: 'quiz', quiz: 'tf2', title: 'Fakta atau Bukan?', concept: 'true / false', icon: '🧠',
      lesson: { title: 'Menilai pernyataan',
        body: 'Pernyataan bisa kamu nilai: <b>BENAR</b> kalau sesuai fakta, <b>SALAH</b> kalau tidak.<br><br>Komputer juga menilai syarat seperti ini sebelum memutuskan apa yang dikerjakan.' } },

    /* ===== Dunia 2: JIKA ===== */
    { id: 4, world: 2, type: 'puzzle', title: 'Lompati batu', concept: 'if (jika)', icon: '🪨',
      map: ['########', '..R..R.*', '########'], start: { x: 0, y: 1, dir: 0 },
      acts: ['fwd', 'jump'], sensors: ['rockAhead', 'true'], features: { 'if': true }, par: 3,
      goal: 'Antarkan jagoanmu ke ⭐ tanpa menabrak batu.',
      hint: 'Pakai blok JIKA: jika 🪨 ada batu di depan, maka 🦘 lompat. Jangan lupa blok 🏃 maju!',
      lesson: { title: 'JIKA (if)',
        body: '<b>JIKA</b> (<i>if</i>) artinya: <i>kalau</i> sesuatu BENAR, <i>maka</i> lakukan sesuatu.<br><br>Contoh: <b>JIKA</b> 🪨 ada batu di depan <b>MAKA</b> 🦘 lompat.<br><br>Programmu dijalankan <b>berulang-ulang</b> sampai jagoan tiba di ⭐.' } },
    { id: 5, world: 2, type: 'puzzle', title: 'Awas lava!', concept: 'if (jika)', icon: '🔥',
      map: ['#########', '..V..V..*', '#########'], start: { x: 0, y: 1, dir: 0 },
      acts: ['fwd', 'jump'], sensors: ['lavaAhead', 'rockAhead'], features: { 'if': true }, par: 3,
      goal: 'Jangan sampai jatuh ke lava 🔥!',
      hint: 'Lava tidak menghalangi, jadi jagoan akan masuk kalau kamu menyuruh maju. Cek dulu sebelum melangkah.',
      lesson: { title: 'Lava berbahaya',
        body: 'Lava 🔥 tidak menghalangi jalan seperti batu. Jagoan akan <b>melangkah masuk</b> kalau diperintah maju, dan program berhenti dengan error.<br><br>🦘 Lompat berpindah 2 petak ke depan sehingga bisa melewati satu petak di antaranya.' } },
    { id: 6, world: 2, type: 'puzzle', title: 'Dua jenis rintangan', concept: 'if (jika)', icon: '🪵',
      map: ['##########', '.R..L..R.*', '##########'], start: { x: 0, y: 1, dir: 0 },
      acts: ['fwd', 'jump'], sensors: ['rockAhead', 'logAhead'], features: { 'if': true }, par: 5,
      goal: 'Ada batu 🪨 dan kayu 🪵. Hadapi keduanya!',
      hint: 'Kamu boleh memakai lebih dari satu blok JIKA, satu untuk tiap jenis rintangan.' },

    /* ===== Dunia 3: JIKA TIDAK ===== */
    { id: 7, world: 3, type: 'quiz', quiz: 'ifelse', title: 'Jika … jika tidak …', concept: 'if – else', icon: '🔀',
      lesson: { title: 'JIKA TIDAK (else)',
        body: '<b>JIKA</b> hujan <b>MAKA</b> bawa payung ☂️, <b>JIKA TIDAK</b> pakai topi 🧢.<br><br><b>Else</b> = pilihan kedua kalau syaratnya tidak terpenuhi. Hanya SATU dari dua pilihan yang dijalankan.' } },
    { id: 8, world: 3, type: 'puzzle', title: 'Belok di tikungan', concept: 'if – else', icon: '↪️',
      map: ['......', '#####.', '#####.', '#####.', '*.....'], start: { x: 0, y: 0, dir: 0 },
      acts: ['fwd', 'right', 'left'], sensors: ['wallAhead'], features: { 'if': true, 'else': true }, par: 3,
      goal: 'Ikuti jalan berbelok sampai ⭐.',
      hint: 'JIKA 🌳 ada pohon di depan MAKA belok kanan, JIKA TIDAK maju.',
      lesson: { title: 'JIKA … JIKA TIDAK …',
        body: 'Blok <b>JIKA</b> bisa punya bagian <b>JIKA TIDAK</b> (else).<br><br>JIKA 🌳 di depan → belok kanan<br>JIKA TIDAK → maju<br><br>Tekan tombol <b>+ jika tidak</b> di dalam blok JIKA.' } },
    { id: 9, world: 3, type: 'puzzle', title: 'Putar ke kiri', concept: 'if – else', icon: '↩️',
      map: ['*.....', '#####.', '#####.', '#####.', '......'], start: { x: 0, y: 4, dir: 0 },
      acts: ['fwd', 'right', 'left'], sensors: ['wallAhead'], features: { 'if': true, 'else': true }, par: 3,
      goal: 'Kali ini jalan berbelok ke arah yang berbeda.',
      hint: 'Perhatikan arah putaran jalannya sebelum memilih belok kiri atau kanan.' },
    { id: 10, world: 3, type: 'puzzle', title: 'Jalan siput', concept: 'if – else', icon: '🐌',
      map: ['.......', '######.', '.....#.', '.###.#.', '.#*..#.', '.#####.', '.......'], start: { x: 0, y: 0, dir: 0 },
      acts: ['fwd', 'right', 'left'], sensors: ['wallAhead'], features: { 'if': true, 'else': true }, par: 3,
      goal: 'Ikuti jalan melingkar ke dalam menuju ⭐ di tengah.',
      hint: 'Jalannya memutar ke dalam. Aturan sederhana yang sama bisa dipakai berkali-kali.' },

    /* ===== Dunia 4: JIKA TIDAK, JIKA ===== */
    { id: 11, world: 4, type: 'quiz', quiz: 'elseif', title: 'Baca aturannya', concept: 'else if', icon: '📜',
      lesson: { title: 'Membaca JIKA TIDAK, JIKA',
        body: 'Aturan dicek dari <b>atas ke bawah</b>. Begitu ada yang BENAR, dikerjakan, dan sisanya <b>dilewati</b>.<br><br>Kalau tidak ada yang BENAR, bagian <b>JIKA TIDAK</b> (paling bawah) yang dikerjakan.' } },
    { id: 12, world: 4, type: 'puzzle', title: 'Banyak rintangan', concept: 'else if', icon: '🪜',
      map: ['..R...', '#####.', '#####R', '#####.', '*..R..'], start: { x: 0, y: 0, dir: 0 },
      acts: ALL_ACTS, sensors: ['wallAhead', 'rockAhead'], features: { 'if': true, 'elif': true, 'else': true }, par: 4,
      goal: 'Ada pohon dan batu! Cek satu per satu.',
      hint: 'JIKA 🌳 → belok kanan. JIKA TIDAK, JIKA 🪨 → lompat. JIKA TIDAK → maju.',
      lesson: { title: 'JIKA TIDAK, JIKA (else if)',
        body: 'Kalau ada <b>banyak pilihan</b>, pakai <b>JIKA TIDAK, JIKA</b> (<i>else if</i>).<br><br>1️⃣ JIKA 🌳 → belok<br>2️⃣ JIKA TIDAK, JIKA 🪨 → lompat<br>3️⃣ JIKA TIDAK → maju<br><br>Komputer mengecek dari atas ke bawah, berhenti di yang pertama BENAR.' } },
    { id: 13, world: 4, type: 'puzzle', title: 'Rantai pengecekan', concept: 'else if', icon: '⛓️',
      map: ['.R..V..', '######.', '######L', '######.', '*.R....'], start: { x: 0, y: 0, dir: 0 },
      acts: ALL_ACTS, sensors: ['wallAhead', 'rockAhead', 'logAhead', 'lavaAhead'], features: { 'if': true, 'elif': true, 'else': true }, par: 6,
      goal: 'Pohon, batu, kayu, dan lava. Satu per satu!',
      hint: 'Kamu bisa menambah beberapa "jika tidak, jika" dalam satu blok JIKA.' },
    { id: 14, world: 4, type: 'puzzle', title: 'Putaran kiri berbahaya', concept: 'else if', icon: '🌋',
      map: ['*..V...', '######.', '######R', '######.', '.R..V..'], start: { x: 0, y: 4, dir: 0 },
      acts: ALL_ACTS, sensors: ['wallAhead', 'rockAhead', 'logAhead', 'lavaAhead'], features: { 'if': true, 'elif': true, 'else': true }, par: 5,
      goal: 'Jalan melingkar ke arah sebaliknya, dengan batu dan lava.',
      hint: 'Perhatikan arah putaran jalan dan jenis rintangan di setiap bagian.' },

    /* ===== Dunia 5: PILIH ===== */
    { id: 15, world: 5, type: 'quiz', quiz: 'switch', title: 'Pilih sesuai warna', concept: 'switch / case', icon: '🎯',
      lesson: { title: 'Membaca PILIH (switch)',
        body: 'Blok <b>PILIH</b> melihat <b>satu hal</b> (misalnya warna lantai), lalu mengerjakan <b>kasus</b> yang cocok.<br><br>Kalau tidak ada kasus yang cocok, tidak ada yang dikerjakan (kecuali ada <b>LAINNYA</b>).' } },
    { id: 16, world: 5, type: 'puzzle', title: 'Lantai warna-warni', concept: 'switch / case', icon: '🎨',
      map: ['...r##', '###.##', '###b.r', '#####.', '#####*'], start: { x: 0, y: 0, dir: 0 },
      acts: ['fwd', 'right', 'left'], sensors: [], features: { 'switch': true }, par: 4,
      goal: 'Lantai warna memberi tahu kemana harus belok.',
      hint: 'Pilih lantai: 🟥 merah → belok kanan, 🟦 biru → belok kiri. Lalu maju terus!',
      lesson: { title: 'PILIH (switch / case)',
        body: '<b>Switch</b> dipakai kalau ada <b>banyak kemungkinan</b> dari satu hal, misalnya warna lantai.<br><br>PILIH warna lantai:<br>🟥 kasus merah → belok kanan<br>🟦 kasus biru → belok kiri<br>lainnya → tidak ngapa-ngapain<br><br>Tekan <b>+ kasus</b> untuk menambah warna.' } },
    { id: 17, world: 5, type: 'puzzle', title: 'Papan loncat', concept: 'switch / case', icon: '🟩',
      map: ['..gR.r#', '#####.#', '#####b*'], start: { x: 0, y: 0, dir: 0 },
      acts: ALL_ACTS, sensors: [], features: { 'switch': true }, par: 5,
      goal: 'Lantai hijau 🟩 adalah papan loncat.',
      hint: 'Tambahkan satu kasus untuk setiap warna yang kamu temui di jalan.' },
    { id: 18, world: 5, type: 'puzzle', title: 'Satu blok saja', concept: 'switch + lainnya', icon: '🧩',
      map: ['..r####', '##.####', '##b.r##', '####.##', '####b.*'], start: { x: 0, y: 0, dir: 0 },
      acts: ['fwd', 'right', 'left'], sensors: [], features: { 'switch': true }, par: 6, need: 'default', rootMax: 1,
      goal: 'Programmu hanya boleh berisi 1 blok PILIH.',
      hint: 'Isi tiap kasus dengan lebih dari satu aksi. Bagian LAINNYA dijalankan untuk lantai yang tidak punya kasus.',
      lesson: { title: 'LAINNYA (default)',
        body: 'Bagian <b>LAINNYA</b> dikerjakan kalau <b>tidak ada kasus yang cocok</b>.<br><br>Di level ini hanya boleh ada <b>1 blok PILIH</b> di luar, jadi semua gerakan harus ada di dalamnya. Tekan <b>+ lainnya</b> untuk menambahkannya.' } },

    /* ===== Dunia 6: DAN ===== */
    { id: 19, world: 6, type: 'quiz', quiz: 'and', title: 'Kuis DAN', concept: 'and', icon: '🤝',
      lesson: { title: 'DAN (and)',
        body: '<b>DAN</b> hanya BENAR kalau <b>dua-duanya</b> BENAR.<br><br>☀️ siang <b>DAN</b> 🔋 baterai penuh<br>✅ + ✅ = ✅<br>✅ + ❌ = ❌<br>❌ + ❌ = ❌' } },
    { id: 20, world: 6, type: 'puzzle', title: 'Tikungan spesial', concept: 'and', icon: '🤝',
      map: ['....###', '###.###', '###b...', '######.', '######*'], start: { x: 0, y: 0, dir: 0 },
      acts: ['fwd', 'right', 'left'], sensors: ['wallAhead', 'onBlue'], features: { 'if': true, 'elif': true, 'else': true, andor: true }, par: 4, need: 'and',
      goal: 'Tikungan di lantai 🟦 biru belok KIRI, tikungan biasa belok KANAN.',
      hint: 'JIKA 🌳 di depan DAN 🟦 lantai biru → kiri. JIKA TIDAK, JIKA 🌳 → kanan. JIKA TIDAK → maju. Ketuk kondisi untuk memilih DAN.',
      lesson: { title: 'Pakai DAN',
        body: 'Kadang syaratnya harus <b>dua-duanya</b> terpenuhi.<br><br>JIKA 🌳 ada pohon di depan <b>DAN</b> 🟦 lantai biru → belok kiri.<br><br>Ketuk kotak kondisi, lalu pilih <b>DAN</b> untuk memasang dua pengecekan.' } },
    { id: 21, world: 6, type: 'puzzle', title: 'Zig-zag', concept: 'and', icon: '⚡',
      map: ['...####', '##.####', '##b..##', '####.##', '####b.*'], start: { x: 0, y: 0, dir: 0 },
      acts: ['fwd', 'right', 'left'], sensors: ['wallAhead', 'onBlue'], features: { 'if': true, 'elif': true, 'else': true, andor: true }, par: 4, need: 'and',
      goal: 'Jalan zig-zag: tikungan 🟦 ke kiri, tikungan biasa ke kanan.',
      hint: 'Urutan pengecekan penting: syarat yang lebih spesifik (pakai DAN) dicek lebih dulu.' },

    /* ===== Dunia 7: ATAU ===== */
    { id: 22, world: 7, type: 'quiz', quiz: 'or', title: 'Kuis ATAU', concept: 'or', icon: '🔔',
      lesson: { title: 'ATAU (or)',
        body: '<b>ATAU</b> BENAR kalau <b>salah satu</b> (atau dua-duanya) BENAR.<br><br>✅ + ✅ = ✅<br>✅ + ❌ = ✅<br>❌ + ✅ = ✅<br>❌ + ❌ = ❌' } },
    { id: 23, world: 7, type: 'puzzle', title: 'Batu atau kayu', concept: 'or', icon: '🪵',
      map: ['..L...', '#####.', '#####R', '#####.', '*.L...'], start: { x: 0, y: 0, dir: 0 },
      acts: ALL_ACTS, sensors: ['wallAhead', 'rockAhead', 'logAhead'], features: { 'if': true, 'elif': true, 'else': true, andor: true }, par: 4, need: 'or',
      goal: 'Ada batu 🪨 dan kayu 🪵. Keduanya bisa dilompati!',
      hint: 'JIKA 🌳 → kanan. JIKA TIDAK, JIKA 🪨 ATAU 🪵 → lompat. JIKA TIDAK → maju.',
      lesson: { title: 'Pakai ATAU',
        body: 'Batu 🪨 <b>ATAU</b> kayu 🪵 sama-sama bisa dilompati.<br><br>Daripada membuat dua blok, cukup satu: JIKA 🪨 <b>ATAU</b> 🪵 → lompat.' } },
    { id: 24, world: 7, type: 'puzzle', title: 'Batu atau lava', concept: 'or', icon: '🔥',
      map: ['.R..V..', '######.', '######V', '######.', '*.R.V..'], start: { x: 0, y: 0, dir: 0 },
      acts: ALL_ACTS, sensors: ['wallAhead', 'rockAhead', 'lavaAhead'], features: { 'if': true, 'elif': true, 'else': true, andor: true }, par: 4, need: 'or',
      goal: 'Rintangan batu 🪨 dan lava 🔥 punya penyelesaian yang sama.',
      hint: 'Gabungkan dua rintangan yang butuh aksi sama dalam satu kondisi dengan ATAU.' },
    { id: 25, world: 7, type: 'puzzle', title: 'Tepi bahaya', concept: 'or', icon: '🚧',
      map: ['.....V#', '####.##', '####.##', '*....##'], start: { x: 0, y: 0, dir: 0 },
      acts: ['fwd', 'right', 'left'], sensors: ['wallAhead', 'lavaAhead'], features: { 'if': true, 'else': true, andor: true }, par: 3, need: 'or',
      goal: 'Belok sebelum bertemu pohon ATAU lava.',
      hint: 'Jagoan harus belok kalau di depan ada pohon atau lava.' },

    /* ===== Dunia 8: BUKAN ===== */
    { id: 26, world: 8, type: 'quiz', quiz: 'not', title: 'Kuis BUKAN', concept: 'not', icon: '🔄',
      lesson: { title: 'BUKAN (not)',
        body: '<b>BUKAN</b> membalik jawaban.<br><br>BUKAN ✅ = ❌<br>BUKAN ❌ = ✅<br><br>Contoh: <i>Sedang hujan</i> = ❌ maka <i>BUKAN sedang hujan</i> = ✅.' } },
    { id: 27, world: 8, type: 'puzzle', title: 'Maju kalau aman', concept: 'not', icon: '🔄',
      map: ['..R....', '######.', '######L', '######.', '*..R...'], start: { x: 0, y: 0, dir: 0 },
      acts: ALL_ACTS, sensors: ['wallAhead', 'rockAhead', 'logAhead'], features: { 'if': true, andor: true, not: true }, par: 6, need: 'not', rootNoActs: ['fwd'],
      goal: 'Level ini tanpa JIKA TIDAK. Pakai BUKAN! (🏃 Maju harus ada di dalam blok JIKA)',
      hint: 'Buat 3 blok JIKA: (1) 🌳 → kanan. (2) 🪨 ATAU 🪵 → lompat. (3) BUKAN 🌳 → maju.',
      lesson: { title: 'Pakai BUKAN',
        body: 'Di level ini tidak ada JIKA TIDAK, tapi kamu punya <b>BUKAN</b>.<br><br>JIKA <b>BUKAN</b> 🌳 di depan → maju.<br><br>Ketuk kondisi lalu nyalakan tombol <b>BUKAN</b>.' } },
    { id: 28, world: 8, type: 'puzzle', title: 'Maju kalau bukan lava', concept: 'not', icon: '🌋',
      map: ['##########', '..V...V..*', '##########'], start: { x: 0, y: 1, dir: 0 },
      acts: ['fwd', 'jump'], sensors: ['lavaAhead', 'rockAhead'], features: { 'if': true, not: true }, par: 4, need: 'not', rootNoActs: ['fwd'],
      goal: 'Maju hanya boleh di dalam blok JIKA, dan tanpa JIKA TIDAK.',
      hint: 'Syarat "BUKAN lava di depan" cocok untuk memutuskan kapan aman maju.' },
    { id: 29, world: 8, type: 'puzzle', title: 'Aman dari semuanya', concept: 'not + dan', icon: '🛡️',
      map: ['.R...L.', '######.', '######R', '######.', '*.L....'], start: { x: 0, y: 0, dir: 0 },
      acts: ALL_ACTS, sensors: ['wallAhead', 'rockAhead', 'logAhead'], features: { 'if': true, andor: true, not: true }, par: 6, need: 'not', rootNoActs: ['fwd'],
      goal: 'Maju hanya kalau BUKAN pohon DAN BUKAN batu.',
      hint: 'Kondisi bisa berisi dua pengecekan yang masing-masing diberi BUKAN.' },

    /* ===== Dunia 9: Bersarang ===== */
    { id: 30, world: 9, type: 'quiz', quiz: 'logic', title: 'Logika campuran', concept: 'dan / atau / bukan', icon: '🧮',
      lesson: { title: 'Kurung dulu!',
        body: 'Kalau ada tanda kurung, hitung <b>yang di dalam kurung dulu</b>.<br><br>(☀️ ATAU 🔋) DAN 🔑<br>1️⃣ hitung ☀️ ATAU 🔋<br>2️⃣ hasilnya DAN 🔑' } },
    { id: 31, world: 9, type: 'puzzle', title: 'JIKA di dalam JIKA', concept: 'nested if', icon: '🪆',
      map: ['....####', '###.####', '###b..##', '#####.##', '#####b..', '#######*'], start: { x: 0, y: 0, dir: 0 },
      acts: ['fwd', 'right', 'left'], sensors: ['wallAhead', 'onBlue'], features: { 'if': true, 'else': true }, par: 5, need: 'nest',
      goal: 'Pakai JIKA bersarang: JIKA di dalam JIKA.',
      hint: 'Saat di tikungan, ada keputusan kedua: belok ke mana. Taruh JIKA kedua di dalam bagian JIKA pertama.',
      lesson: { title: 'Bersarang (nested)',
        body: 'Blok JIKA boleh ditaruh <b>di dalam</b> blok JIKA lain.<br><br>JIKA 🌳 di depan:<br>&nbsp;&nbsp;JIKA 🟦 lantai biru → kiri<br>&nbsp;&nbsp;JIKA TIDAK → kanan<br>JIKA TIDAK → maju<br><br>Ketuk tempat <b>⬇ Blok baru masuk di sini</b> di dalam sebuah JIKA, lalu pilih blok JIKA lagi.' } },
    { id: 32, world: 9, type: 'puzzle', title: 'PILIH di dalam JIKA', concept: 'nested', icon: '🎁',
      map: ['####r.*', '####.##', '##r.b##', '##.####', '..b####'], start: { x: 0, y: 4, dir: 0 },
      acts: ['fwd', 'right', 'left'], sensors: ['wallAhead'], features: { 'if': true, 'else': true, 'switch': true }, par: 5, need: 'nest',
      goal: 'Di tikungan, warna lantai menentukan arah belok.',
      hint: 'Taruh blok PILIH di dalam bagian JIKA 🌳. 🟥 → kanan, 🟦 → kiri.' },

    /* ===== Dunia 10: Raja Logika ===== */
    { id: 33, world: 10, type: 'puzzle', title: 'Tantangan Raja Logika', concept: 'semua!', icon: '👑',
      map: ['..R..###', '####.###', '####.###', '####b.L.', '#######.', '#######*'], start: { x: 0, y: 0, dir: 0 },
      acts: ALL_ACTS, sensors: ['wallAhead', 'rockAhead', 'logAhead', 'onBlue'], features: FULL, par: 5,
      goal: 'Gabungkan semua ilmumu untuk sampai ke ⭐!',
      hint: '🌳 DAN 🟦 → kiri. Lalu 🌳 → kanan. Lalu 🪨 ATAU 🪵 → lompat. Selain itu → maju.',
      lesson: { title: 'Tantangan terakhir',
        body: 'Ada batu, kayu, pohon, dan tikungan biru. Gunakan <b>JIKA</b>, <b>JIKA TIDAK, JIKA</b>, <b>DAN</b>, <b>ATAU</b>, <b>BUKAN</b> sesukamu. Kamu pasti bisa! 👑' } },
    { id: 34, world: 10, type: 'puzzle', title: 'Gunung Lava', concept: 'semua!', icon: '🌋',
      map: ['.R..V.##', '#####.##', '#####L##', '#####.##', '#####b..', '#######V', '#######*'], start: { x: 0, y: 0, dir: 0 },
      acts: ALL_ACTS, sensors: ALL_SENS, features: FULL, par: 7,
      goal: 'Rintangan beragam sepanjang jalan, termasuk lava di dekat ⭐.',
      hint: 'Tikungan biasa → kanan, tikungan 🟦 → kiri. Batu dan kayu dilompati, lava juga bisa dilompati.' },
    { id: 35, world: 10, type: 'puzzle', title: 'Labirin Raja', concept: 'semua!', icon: '🏰',
      map: ['#######*#', '#######.#', '####..Lb#', '####.####', '####V####', '####.####', '.R..b####'], start: { x: 0, y: 6, dir: 0 },
      acts: ALL_ACTS, sensors: ALL_SENS, features: FULL, par: 7,
      goal: 'Labirin terakhir! Mulai dari kiri bawah menuju ⭐ di kanan atas.',
      hint: 'Ada tikungan ke kiri (lantai 🟦) dan ke kanan (lantai biasa), serta batu, lava, dan kayu.' },
    { id: 36, world: 10, type: 'quiz', quiz: 'mix', title: 'Kuis Raja Logika', concept: 'semua!', icon: '🏆',
      lesson: { title: 'Ujian akhir',
        body: 'Campuran semua konsep: <b>logika</b>, <b>PILIH</b>, <b>JIKA TIDAK, JIKA</b>, dan <b>BUKAN</b>.<br><br>Dapat 4 benar atau lebih untuk menjadi Raja Logika 👑' } },

    /* ===== Dunia 11: Pseudocode ===== */
    { id: 37, world: 11, type: 'quiz', quiz: 'pcread', title: 'Baca kodenya', concept: 'pseudocode', icon: '📝', unlockAfter: 12,
      lesson: { title: 'Apa itu pseudocode?',
        body: '<b>Pseudocode</b> = "kode pura-pura": resep untuk komputer yang ditulis dengan kata biasa.<br><br><code>JIKA hujan MAKA<br>&nbsp;&nbsp;&nbsp;bawa payung<br>JIKA TIDAK<br>&nbsp;&nbsp;&nbsp;pakai topi</code><br><br>Bacanya dari <b>atas ke bawah</b>. Blok yang kamu susun selama ini sebenarnya sama dengan tulisan ini!' } },
    { id: 38, world: 11, type: 'puzzle', title: 'Kode jadi blok', concept: 'pseudocode → blok', icon: '🔧',
      map: ['#########', '..R..R..*', '#########'], start: { x: 0, y: 1, dir: 0 },
      acts: ['fwd', 'jump'], sensors: ['rockAhead'], features: { 'if': true, 'else': true }, par: 3,
      code: ['ULANGI sampai di ⭐:', '   JIKA ada batu di depan MAKA', '      lompat', '   JIKA TIDAK', '      maju'],
      goal: 'Ubah kode di bawah ini menjadi blok, lalu jalankan!',
      hint: 'Satu baris kode = satu blok. JIKA … MAKA → blok JIKA. JIKA TIDAK → tombol "＋ jika tidak". Baris yang menjorok masuk ke dalam blok.',
      lesson: { title: 'Dari kode ke blok',
        body: 'Di level ini kamu diberi <b>kode</b>. Tugasmu menyusun <b>blok</b> yang artinya sama.<br><br>Baris yang <b>menjorok ke dalam</b> berada di dalam blok di atasnya.<br><br>"ULANGI sampai di ⭐" artinya programmu otomatis berulang, jadi tidak perlu blok khusus.' } },
    { id: 39, world: 11, type: 'quiz', quiz: 'pcvar', title: 'Kotak angka', concept: 'variabel', icon: '📦',
      lesson: { title: 'Variabel = kotak angka',
        body: '<b>Variabel</b> itu seperti kotak bernama 📦 yang menyimpan angka.<br><br><code>poin = 3</code> → kotak "poin" diisi 3.<br><code>poin = poin + 2</code> → ambil isi kotak (3), tambah 2, simpan lagi (5).<br><br>Ikuti baris demi baris dari atas!' } },
    { id: 40, world: 11, type: 'puzzle', title: 'Kode jadi blok 2', concept: 'pseudocode → blok', icon: '🔧',
      map: ['..V...', '#####.', '#####.', '*.....'], start: { x: 0, y: 0, dir: 0 },
      acts: ['fwd', 'right', 'jump'], sensors: ['wallAhead', 'lavaAhead'], features: { 'if': true, 'elif': true, 'else': true }, par: 4,
      code: ['ULANGI sampai di ⭐:', '   JIKA ada pohon di depan MAKA', '      belok kanan', '   JIKA TIDAK, JIKA ada lava di depan MAKA', '      lompat', '   JIKA TIDAK', '      maju'],
      goal: 'Terjemahkan kode ini menjadi blok.',
      hint: 'Tiga cabang: JIKA, JIKA TIDAK JIKA, dan JIKA TIDAK. Ketuk "＋ jika tidak, jika" untuk cabang kedua.' },
    { id: 41, world: 11, type: 'quiz', quiz: 'pcloop', title: 'Ulangi!', concept: 'perulangan', icon: '🔁',
      lesson: { title: 'ULANGI = loop',
        body: '<b>ULANGI 3 KALI</b> artinya perintah di bawahnya dijalankan <b>3 kali</b>.<br><br><code>ULANGI 3 KALI<br>&nbsp;&nbsp;&nbsp;maju 2 langkah</code><br><br>Jagoan maju 2, 2, 2 = <b>6 langkah</b>. Dengan loop kamu tidak perlu menulis perintah yang sama berkali-kali.' } },
    { id: 42, world: 11, type: 'quiz', quiz: 'pcfill', title: 'Lengkapi kode', concept: 'kata kunci', icon: '🧩',
      lesson: { title: 'Kata kunci pseudocode',
        body: 'Ada kata-kata khusus: <b>JIKA</b>, <b>MAKA</b>, <b>JIKA TIDAK</b>, <b>DAN</b>, <b>ATAU</b>, <b>BUKAN</b>, <b>ULANGI</b>, <b>PILIH</b>.<br><br>Di kuis ini ada bagian kode yang hilang (____). Baca tujuannya, lalu pilih kata yang cocok.' } },
    { id: 43, world: 11, type: 'puzzle', title: 'Kode jadi blok 3', concept: 'pseudocode → blok', icon: '🔧',
      map: ['...####', '##.####', '##b..##', '####.##', '####b.*'], start: { x: 0, y: 0, dir: 0 },
      acts: ['fwd', 'right', 'left'], sensors: ['wallAhead', 'onBlue'], features: { 'if': true, 'elif': true, 'else': true, andor: true }, par: 4,
      code: ['ULANGI sampai di ⭐:', '   JIKA ada pohon di depan DAN lantai biru MAKA', '      belok kiri', '   JIKA TIDAK, JIKA ada pohon di depan MAKA', '      belok kanan', '   JIKA TIDAK', '      maju'],
      goal: 'Terjemahkan kode ini, termasuk kata DAN.',
      hint: 'Ketuk kotak syarat di blok JIKA, lalu pilih DAN untuk memasang dua pengecekan.' },
    { id: 44, world: 11, type: 'quiz', quiz: 'pcbug', title: 'Cari si kutu', concept: 'debug', icon: '🐛',
      lesson: { title: 'Debug = cari kutu 🐛',
        body: 'Kesalahan pada kode disebut <b>bug</b> (kutu). Mencarinya disebut <b>debug</b>.<br><br>Caranya: baca <b>tujuan</b> program, lalu periksa baris demi baris. Baris yang tidak cocok dengan tujuan adalah bug-nya.' } },
    { id: 45, world: 11, type: 'quiz', quiz: 'pcorder', title: 'Urutkan kode', concept: 'urutan', icon: '🔢',
      lesson: { title: 'Urutan itu penting',
        body: 'Komputer mengerjakan baris dari <b>atas ke bawah</b>. Kalau urutannya salah, hasilnya bisa berantakan!<br><br>Contoh: memakai sepatu 👟 sebelum kaus kaki 🧦 itu aneh, kan?' } },
    { id: 46, world: 11, type: 'quiz', quiz: 'pcmix', title: 'Ujian Pseudocode', concept: 'semua!', icon: '🏅',
      lesson: { title: 'Ujian akhir pseudocode',
        body: 'Campuran semua: baca kode, variabel, ulangi, lengkapi, dan cari bug. Dapat 4 benar atau lebih untuk menjadi <b>Juru Kode</b> 🏅' } }

  ];

  /* ---------- generator kuis ---------- */
  var FACTS = [
    { t: 'Sedang hujan', i: '☔' }, { t: 'Hari siang', i: '☀️' }, { t: 'Baterai penuh', i: '🔋' },
    { t: 'Punya kunci', i: '🔑' }, { t: 'Robot lapar', i: '🍔' }, { t: 'Bintang ketemu', i: '⭐' }
  ];
  var STATEMENTS = [
    ['Matahari terbit di timur', true], ['Es itu dingin', true], ['Seminggu ada 7 hari', true],
    ['Kucing bisa mengeong', true], ['Bola berbentuk bulat', true], ['Segitiga punya 3 sisi', true],
    ['Satu jam ada 60 menit', true], ['Air laut rasanya asin', true],
    ['Ikan hidup di atas pohon', false], ['Kucing punya 6 kaki', false], ['Seminggu ada 9 hari', false],
    ['Es itu panas', false], ['Segitiga punya 5 sisi', false], ['Batu bisa berbicara', false],
    ['Bulan lebih panas dari matahari', false], ['Sapi bisa terbang', false]
  ];
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function nFacts(n) {
    return shuffle(FACTS.slice()).slice(0, n).map(function (f) { return { i: f.i, t: f.t, v: Math.random() < 0.5 }; });
  }
  function nm(f) { return f.i + ' ' + f.t; }

  function qNumber() {
    var a = 1 + rnd(9), b = Math.random() < 0.3 ? a : 1 + rnd(9);
    var ops = [
      ['>', 'lebih besar dari', function (x, y) { return x > y; }],
      ['<', 'lebih kecil dari', function (x, y) { return x < y; }],
      ['=', 'sama dengan', function (x, y) { return x === y; }]
    ];
    var o = ops[rnd(3)], ans = o[2](a, b);
    return { kind: 'bool', facts: [], expr: a + ' ' + o[0] + ' ' + b, answer: ans,
      explain: 'Apakah ' + a + ' ' + o[1] + ' ' + b + '? ' + (ans ? 'Ya' : 'Tidak') + ', jadi ' + bs(ans) + '.' };
  }
  function qFact() {
    var f = nFacts(1)[0];
    return { kind: 'bool', facts: [f], expr: nm(f), answer: f.v, explain: 'Faktanya "' + f.t + '" = ' + bs(f.v) + '.' };
  }
  function qStatement() {
    var s = STATEMENTS[rnd(STATEMENTS.length)];
    return { kind: 'bool', facts: [], expr: s[0], answer: s[1], explain: '"' + s[0] + '" itu ' + bs(s[1]) + '.' };
  }
  function qNot() {
    var f = nFacts(1)[0], ans = !f.v;
    return { kind: 'bool', facts: [f], expr: 'BUKAN ' + nm(f), answer: ans,
      explain: '"' + f.t + '" ' + bs(f.v) + '. BUKAN membaliknya jadi ' + bs(ans) + '.' };
  }
  function qAnd(withNot) {
    var f = nFacts(2), a = f[0], b = f[1], bv = withNot ? !b.v : b.v, ans = a.v && bv;
    return { kind: 'bool', facts: f, expr: nm(a) + '  DAN  ' + (withNot ? 'BUKAN ' : '') + nm(b), answer: ans,
      explain: (withNot ? 'BUKAN "' + b.t + '" = ' + bs(bv) + '. ' : '') + 'DAN hanya BENAR kalau dua-duanya BENAR. Di sini ' + bs(a.v) + ' dan ' + bs(bv) + ' → ' + bs(ans) + '.' };
  }
  function qOr(withNot) {
    var f = nFacts(2), a = f[0], b = f[1], bv = withNot ? !b.v : b.v, ans = a.v || bv;
    return { kind: 'bool', facts: f, expr: nm(a) + '  ATAU  ' + (withNot ? 'BUKAN ' : '') + nm(b), answer: ans,
      explain: (withNot ? 'BUKAN "' + b.t + '" = ' + bs(bv) + '. ' : '') + 'ATAU BENAR kalau salah satu BENAR. Di sini ' + bs(a.v) + ' dan ' + bs(bv) + ' → ' + bs(ans) + '.' };
  }
  function qLogic() {
    var f = nFacts(3), A = f[0], B = f[1], C = f[2], t = rnd(5), expr, ans, ex;
    if (t === 0) { var s0 = A.v || B.v; ans = s0 && C.v; expr = '(' + nm(A) + ' ATAU ' + nm(B) + ')  DAN  ' + nm(C); ex = 'Kurung dulu: ' + bs(A.v) + ' ATAU ' + bs(B.v) + ' = ' + bs(s0) + '. Lalu ' + bs(s0) + ' DAN ' + bs(C.v) + ' = ' + bs(ans) + '.'; }
    else if (t === 1) { var s1 = B.v || C.v; ans = A.v && s1; expr = nm(A) + '  DAN  (' + nm(B) + ' ATAU ' + nm(C) + ')'; ex = 'Kurung dulu: ' + bs(B.v) + ' ATAU ' + bs(C.v) + ' = ' + bs(s1) + '. Lalu ' + bs(A.v) + ' DAN ' + bs(s1) + ' = ' + bs(ans) + '.'; }
    else if (t === 2) { var s2 = A.v && B.v; ans = !s2; expr = 'BUKAN (' + nm(A) + ' DAN ' + nm(B) + ')'; ex = 'Kurung dulu: ' + bs(A.v) + ' DAN ' + bs(B.v) + ' = ' + bs(s2) + '. BUKAN membaliknya jadi ' + bs(ans) + '.'; }
    else if (t === 3) { var s3 = B.v && C.v; ans = A.v || s3; expr = nm(A) + '  ATAU  (' + nm(B) + ' DAN ' + nm(C) + ')'; ex = 'Kurung dulu: ' + bs(B.v) + ' DAN ' + bs(C.v) + ' = ' + bs(s3) + '. Lalu ' + bs(A.v) + ' ATAU ' + bs(s3) + ' = ' + bs(ans) + '.'; }
    else { var s4 = !A.v; ans = s4 || B.v; expr = '(BUKAN ' + nm(A) + ')  ATAU  ' + nm(B); ex = 'BUKAN ' + bs(A.v) + ' = ' + bs(s4) + '. Lalu ' + bs(s4) + ' ATAU ' + bs(B.v) + ' = ' + bs(ans) + '.'; }
    var used = t === 2 ? [A, B] : t === 4 ? [A, B] : [A, B, C];
    return { kind: 'bool', facts: used, expr: expr, answer: ans, explain: ex };
  }
  function qIfElse() {
    var f = nFacts(1)[0];
    var pairs = [['bawa payung ☂️', 'pakai topi 🧢'], ['makan 🍔', 'minum 🥤'], ['lompat 🦘', 'jalan 🚶'], ['main ⚽', 'baca 📖']];
    var p = pairs[rnd(pairs.length)], correct = f.v ? p[0] : p[1];
    return { kind: 'choice', facts: [f], expr: 'JIKA ' + f.t.toLowerCase() + ' MAKA ' + p[0] + ', JIKA TIDAK ' + p[1],
      choices: shuffle([p[0], p[1]]), answer: correct,
      explain: '"' + f.t + '" ' + bs(f.v) + ', jadi ' + (f.v ? 'bagian JIKA' : 'bagian JIKA TIDAK') + ' yang dijalankan: ' + correct + '.' };
  }
  function qSwitch() {
    var acts = shuffle(['Belok kanan', 'Belok kiri', 'Lompat', 'Maju']).slice(0, 3);
    var cols = ['🟥 merah', '🟦 biru', '🟩 hijau'];
    var table = cols.map(function (c, i) { return ['Lantai ' + c, acts[i]]; });
    table.push(['Lantai warna lain', 'tidak ada yang dijalankan']);
    var pick = rnd(4), ans, floor;
    if (pick === 3) { floor = '🟨 kuning'; ans = 'Tidak ada yang dijalankan'; }
    else { floor = cols[pick]; ans = acts[pick]; }
    var ch = acts.concat(['Tidak ada yang dijalankan']);
    return { kind: 'choice', facts: [], table: table, expr: 'Jagoan berdiri di lantai ' + floor, choices: shuffle(ch), answer: ans,
      explain: ans === 'Tidak ada yang dijalankan' ? 'Tidak ada kasus untuk warna ' + floor + ', jadi tidak ada yang dijalankan.' : 'Kasus untuk lantai ' + floor + ' adalah "' + ans + '".' };
  }
  function qElseIf() {
    var items = shuffle([['🌳', 'pohon', 'Belok kanan'], ['🪨', 'batu', 'Lompat'], ['🪵', 'kayu', 'Belok kiri']]);
    var table = items.map(function (it, i) { return [(i === 0 ? 'JIKA ' : 'JIKA TIDAK, JIKA ') + it[0] + ' di depan', it[2]]; });
    table.push(['JIKA TIDAK', 'Maju']);
    var pick = rnd(4), ans, scene;
    if (pick === 3) { scene = 'jalan kosong'; ans = 'Maju'; }
    else { scene = items[pick][0] + ' ' + items[pick][1]; ans = items[pick][2]; }
    var ch = shuffle(['Belok kanan', 'Belok kiri', 'Lompat', 'Maju']);
    return { kind: 'choice', facts: [], table: table, expr: 'Di depan jagoan: ' + scene, choices: ch, answer: ans,
      explain: pick === 3 ? 'Tidak ada syarat yang BENAR, jadi bagian JIKA TIDAK dijalankan: Maju.' : 'Dicek dari atas, syarat "' + items[pick][0] + ' di depan" BENAR di baris ke-' + (pick + 1) + ', jadi dijalankan: ' + ans + '.' };
  }


  /* ---------- soal pseudocode (untuk anak SD) ---------- */
  var ACT_POOL = ['bertepuk tangan 👏', 'melompat 🦘', 'bernyanyi 🎤', 'makan apel 🍎', 'minum susu 🥛', 'menggambar 🎨', 'membaca buku 📖', 'bermain bola ⚽'];
  function lcf(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function uniqNums(arr) { var seen = {}, out = []; arr.forEach(function (x) { if (!seen[x]) { seen[x] = 1; out.push(x); } }); return out; }

  function qPcRead() {
    var t = rnd(4), acts = shuffle(ACT_POOL.slice()).slice(0, 3), f = nFacts(2), A = f[0], B = f[1], code, ans, ex, used = [A];
    if (t === 0) {
      code = ['JIKA ' + lcf(A.t) + ' MAKA', '   ' + acts[0], 'JIKA TIDAK', '   ' + acts[1]];
      ans = A.v ? acts[0] : acts[1];
      ex = '"' + A.t + '" ' + bs(A.v) + ', jadi bagian ' + (A.v ? 'JIKA' : 'JIKA TIDAK') + ' yang jalan: ' + ans + '.';
    } else if (t === 1) {
      used = [A, B];
      code = ['JIKA ' + lcf(A.t) + ' MAKA', '   ' + acts[0], 'JIKA TIDAK, JIKA ' + lcf(B.t) + ' MAKA', '   ' + acts[1], 'JIKA TIDAK', '   ' + acts[2]];
      ans = A.v ? acts[0] : (B.v ? acts[1] : acts[2]);
      ex = A.v ? '"' + A.t + '" BENAR, jadi baris pertama jalan dan sisanya dilewati: ' + ans + '.'
        : (B.v ? '"' + A.t + '" SALAH, lalu "' + B.t + '" BENAR, jadi yang jalan: ' + ans + '.'
          : 'Dua syarat di atas SALAH, jadi bagian JIKA TIDAK yang jalan: ' + ans + '.');
    } else if (t === 2) {
      used = [A, B];
      code = ['JIKA ' + lcf(A.t) + ' DAN ' + lcf(B.t) + ' MAKA', '   ' + acts[0], 'JIKA TIDAK', '   ' + acts[1]];
      var r = A.v && B.v; ans = r ? acts[0] : acts[1];
      ex = 'DAN: ' + bs(A.v) + ' dan ' + bs(B.v) + ' → ' + bs(r) + '. Jadi yang jalan: ' + ans + '.';
    } else {
      used = [A, B];
      code = ['JIKA ' + lcf(A.t) + ' ATAU ' + lcf(B.t) + ' MAKA', '   ' + acts[0], 'JIKA TIDAK', '   ' + acts[1]];
      var r2 = A.v || B.v; ans = r2 ? acts[0] : acts[1];
      ex = 'ATAU: ' + bs(A.v) + ' dan ' + bs(B.v) + ' → ' + bs(r2) + '. Jadi yang jalan: ' + ans + '.';
    }
    return { kind: 'choice', facts: used, code: code, expr: 'Apa yang dijalankan?', qq: 'Baca kode dari atas ke bawah', choices: shuffle(acts.slice()), answer: ans, explain: ex };
  }

  function numChoices(val) {
    var c = uniqNums([val, val + 1, val + 2, val - 1, val - 2, val + 3].filter(function (x) { return x >= 0; }));
    var others = c.filter(function (x) { return x !== val; });
    return shuffle([val].concat(shuffle(others).slice(0, 3))).map(String);
  }
  function qPcVar() {
    var start = 1 + rnd(6), val = start, lines = ['poin = ' + start], trace = [String(start)], n = 2 + rnd(2), i;
    for (i = 0; i < n; i++) {
      var k = 1 + rnd(4), op = rnd(2) ? '+' : '-';
      if (op === '-' && val - k < 0) op = '+';
      val = op === '+' ? val + k : val - k;
      lines.push('poin = poin ' + op + ' ' + k);
      trace.push(String(val));
    }
    var ex = 'Mulai dari ' + trace.join(' → ') + '.';
    if (rnd(2)) {
      var X = val - 1 + rnd(3);
      lines.push('JIKA poin > ' + X + ' MAKA', '   poin = poin - 1');
      var big = val > X;
      ex += ' Lalu cek: ' + val + ' lebih besar dari ' + X + '? ' + (big ? 'Ya, jadi dikurangi 1 → ' + (val - 1) : 'Tidak, jadi tetap ' + val) + '.';
      if (big) val -= 1;
    }
    return { kind: 'choice', facts: [], code: lines, expr: 'Berapa nilai poin di akhir?', qq: 'Ikuti baris demi baris', choices: numChoices(val), answer: String(val), explain: ex };
  }
  function qPcLoop() {
    var k = 2 + rnd(4), s = 1 + rnd(3), t = rnd(2), code, ans, expr, ex;
    if (t === 0) {
      code = ['posisi = 0', 'ULANGI ' + k + ' KALI', '   maju ' + s + ' langkah'];
      ans = k * s; expr = 'Jagoan ada di petak berapa?';
      ex = 'Maju ' + s + ' langkah sebanyak ' + k + ' kali: ' + k + ' × ' + s + ' = ' + ans + '.';
    } else {
      code = ['poin = 0', 'ULANGI ' + k + ' KALI', '   poin = poin + ' + s];
      ans = k * s; expr = 'Berapa nilai poin di akhir?';
      ex = 'Setiap putaran poin bertambah ' + s + '. Setelah ' + k + ' putaran: ' + k + ' × ' + s + ' = ' + ans + '.';
    }
    return { kind: 'choice', facts: [], code: code, expr: expr, qq: 'Hitung berapa kali diulang', choices: numChoices(ans), answer: String(ans), explain: ex };
  }

  var PCFILL = [
    { sent: 'Robot berhenti kalau lampu merah ATAU ada orang menyeberang.', lines: ['JIKA lampu merah ____ ada orang menyeberang MAKA', '   berhenti'], answer: 'ATAU', opts: ['ATAU', 'DAN', 'BUKAN'], ex: 'Cukup salah satu yang BENAR, jadi dipakai ATAU.' },
    { sent: 'Boleh main kalau PR selesai DAN sudah makan.', lines: ['JIKA PR selesai ____ sudah makan MAKA', '   boleh main'], answer: 'DAN', opts: ['DAN', 'ATAU', 'BUKAN'], ex: 'Dua-duanya harus BENAR, jadi dipakai DAN.' },
    { sent: 'Pakai topi kalau hujan. Kalau tidak hujan, pakai kacamata.', lines: ['JIKA hujan MAKA', '   pakai topi', '____', '   pakai kacamata'], answer: 'JIKA TIDAK', opts: ['JIKA TIDAK', 'ULANGI', 'DAN'], ex: 'Pilihan kedua yang dipakai kalau syarat pertama SALAH adalah JIKA TIDAK.' },
    { sent: 'Maju hanya kalau di depan tidak ada pohon.', lines: ['JIKA ____ ada pohon di depan MAKA', '   maju'], answer: 'BUKAN', opts: ['BUKAN', 'DAN', 'ATAU'], ex: 'BUKAN membalik syarat: tidak ada pohon → BENAR.' },
    { sent: 'Bertepuk tangan sebanyak 3 kali.', lines: ['____ 3 KALI', '   bertepuk tangan'], answer: 'ULANGI', opts: ['ULANGI', 'JIKA', 'PILIH'], ex: 'Untuk mengulang perintah dipakai ULANGI.' },
    { sent: 'Pilih tindakan sesuai warna lantai.', lines: ['____ warna lantai', '   kasus merah: belok kanan', '   kasus biru: belok kiri'], answer: 'PILIH', opts: ['PILIH', 'ULANGI', 'BUKAN'], ex: 'PILIH (switch) dipakai untuk banyak kemungkinan dari satu hal.' },
    { sent: 'Kalau hujan, bawa payung.', lines: ['____ hujan MAKA', '   bawa payung'], answer: 'JIKA', opts: ['JIKA', 'ULANGI', 'BUKAN'], ex: 'Syarat dimulai dengan kata JIKA.' },
    { sent: 'Mulai dari poin 0, lalu tambah 2.', lines: ['poin = 0', 'poin = ____ + 2'], answer: 'poin', opts: ['poin', '0', '2'], ex: 'Kita ambil isi kotak poin, ditambah 2, lalu disimpan lagi.' },
    { sent: 'Jagoan melompat kalau ada batu ATAU kayu di depan.', lines: ['JIKA ada batu di depan ____ ada kayu di depan MAKA', '   lompat'], answer: 'ATAU', opts: ['ATAU', 'DAN', 'BUKAN'], ex: 'Batu atau kayu: salah satu saja sudah cukup, jadi ATAU.' }
  ];
  function qPcFill(t) {
    return { kind: 'choice', facts: [], code: t.lines, expr: '🎯 ' + t.sent, qq: 'Apa yang cocok untuk ____ ?', choices: shuffle(t.opts.slice()), answer: t.answer, explain: t.ex };
  }

  var PCBUG = [
    { goal: 'Poin mulai 0, ditambah 2 sebanyak 3 kali (hasil 6).', lines: ['poin = 0', 'ULANGI 3 KALI', '   poin = poin - 2', 'tampilkan poin'], bug: 3, ex: 'Tujuannya menambah, tapi baris 3 malah mengurangi (−).' },
    { goal: 'Bertepuk tangan 4 kali.', lines: ['ULANGI 3 KALI', '   bertepuk tangan'], bug: 1, ex: 'Tujuannya 4 kali, tapi baris 1 menulis 3 kali.' },
    { goal: 'Pakai jaket kalau hujan DAN dingin.', lines: ['JIKA hujan ATAU dingin MAKA', '   pakai jaket'], bug: 1, ex: 'Tujuannya dua-duanya harus BENAR (DAN), tapi baris 1 memakai ATAU.' },
    { goal: 'Kalau lampu hijau, jalan.', lines: ['JIKA lampu merah MAKA', '   jalan'], bug: 1, ex: 'Baris 1 mengecek lampu merah, padahal tujuannya lampu hijau.' },
    { goal: 'Kalau poin lebih dari 5, tampilkan "menang".', lines: ['poin = 8', 'JIKA poin < 5 MAKA', '   tampilkan menang'], bug: 2, ex: 'Tanda < artinya lebih kecil. Tujuannya lebih besar dari 5.' },
    { goal: 'Jagoan maju 3 kali.', lines: ['ULANGI 3 KALI', '   belok kanan'], bug: 2, ex: 'Baris 2 membuat jagoan belok, bukan maju.' },
    { goal: 'Mulai dari poin 10, kurangi 4, hasilnya 6.', lines: ['poin = 10', 'poin = poin + 4', 'tampilkan poin'], bug: 2, ex: 'Baris 2 menambah (+), padahal tujuannya mengurangi.' },
    { goal: 'Makan kalau lapar, kalau tidak minum.', lines: ['JIKA lapar MAKA', '   makan', 'JIKA TIDAK', '   makan'], bug: 4, ex: 'Baris 4 seharusnya berbeda dari baris 2: kalau tidak lapar, yang dilakukan minum.' }
  ];
  function qPcBug(t) {
    var ch = t.lines.map(function (_, i) { return 'Baris ' + (i + 1); });
    return { kind: 'choice', facts: [], code: t.lines, numbered: true, expr: '🎯 ' + t.goal, qq: 'Baris mana yang salah (bug)?', choices: ch, answer: 'Baris ' + t.bug, explain: t.ex };
  }

  var PCORDER = [
    ['bangun tidur 😴', 'mandi 🚿', 'sarapan 🍞', 'berangkat sekolah 🎒'],
    ['poin = 0', 'ULANGI 3 KALI', '   poin = poin + 2', 'tampilkan poin'],
    ['menanam bibit 🌱', 'menyiram 💧', 'menunggu tumbuh ⏳', 'memetik bunga 🌸'],
    ['pakai kaus kaki 🧦', 'pakai sepatu 👟', 'berjalan 🚶'],
    ['poin = 5', 'poin = poin + 3', 'tampilkan poin'],
    ['cek apakah hujan ☔', 'JIKA hujan MAKA', '   bawa payung ☂️']
  ];
  function qPcOrder(correct) {
    var n = correct.length, letters = 'ABCDEF'.slice(0, n).split('');
    var idx = shuffle(correct.map(function (_, i) { return i; }));
    var shown = idx.map(function (ci, p) { return letters[p] + '.  ' + correct[ci]; });
    var letterOf = {};
    idx.forEach(function (ci, p) { letterOf[ci] = letters[p]; });
    var ans = correct.map(function (_, ci) { return letterOf[ci]; }).join(' → ');
    var choices = [ans], tries = 0;
    while (choices.length < 3 && tries < 80) {
      tries++;
      var perm = shuffle(letters.slice()).join(' → ');
      if (choices.indexOf(perm) < 0) choices.push(perm);
    }
    return { kind: 'choice', facts: [], code: shown, expr: 'Susun baris-baris ini dengan urutan yang benar', qq: 'Mana urutan yang paling masuk akal?', choices: shuffle(choices), answer: ans,
      explain: 'Urutan yang benar: ' + correct.map(function (l) { return l.replace(/^\s+/, ''); }).join(' → ') + '.' };
  }

  /* ---------- pseudocode dari blok ---------- */
  var PLAIN = { wallAhead: 'ada pohon di depan', rockAhead: 'ada batu di depan', logAhead: 'ada kayu di depan', lavaAhead: 'ada lava di depan', onRed: 'lantai merah', onBlue: 'lantai biru', onGreen: 'lantai hijau', 'true': 'BENAR', 'false': 'SALAH' };
  var ACTP = { fwd: 'maju', left: 'belok kiri', right: 'belok kanan', jump: 'lompat' };
  function plainOp(o) { return (o.neg ? 'BUKAN ' : '') + (PLAIN[o.s] || o.s); }
  function plainCond(c) {
    if (!c || !c.a) return '...';
    var s = plainOp(c.a);
    if (c.op === 'and' && c.b && c.b.s) s += ' DAN ' + plainOp(c.b);
    if (c.op === 'or' && c.b && c.b.s) s += ' ATAU ' + plainOp(c.b);
    return s;
  }
  function toPseudo(prog) {
    var out = ['ULANGI sampai di ⭐:'];
    function pad(n) { return new Array(n * 3 + 1).join(' '); }
    function emit(list, ind) {
      (list || []).forEach(function (n) {
        if (n.t === 'act') out.push(pad(ind) + ACTP[n.a]);
        else if (n.t === 'if') {
          out.push(pad(ind) + 'JIKA ' + plainCond(n.cond) + ' MAKA');
          emit(n.then, ind + 1);
          (n.elifs || []).forEach(function (e) { out.push(pad(ind) + 'JIKA TIDAK, JIKA ' + plainCond(e.cond) + ' MAKA'); emit(e.body, ind + 1); });
          if (n.else) { out.push(pad(ind) + 'JIKA TIDAK'); emit(n.else, ind + 1); }
        } else if (n.t === 'switch') {
          out.push(pad(ind) + 'PILIH warna lantai:');
          (n.cases || []).forEach(function (c) { out.push(pad(ind + 1) + 'kasus ' + ({ red: 'merah', blue: 'biru', green: 'hijau' })[c.v] + ':'); emit(c.body, ind + 2); });
          if (n.def) { out.push(pad(ind + 1) + 'lainnya:'); emit(n.def, ind + 2); }
        }
      });
    }
    emit(prog, 1);
    return out;
  }

  function makeQuiz(kind) {
    var q = [], i;
    if (kind === 'tf') { for (i = 0; i < 3; i++) q.push(qNumber()); for (i = 0; i < 2; i++) q.push(qFact()); }
    else if (kind === 'tf2') { for (i = 0; i < 4; i++) q.push(qStatement()); q.push(qNot()); }
    else if (kind === 'ifelse') { for (i = 0; i < 5; i++) q.push(qIfElse()); }
    else if (kind === 'elseif') { for (i = 0; i < 5; i++) q.push(qElseIf()); }
    else if (kind === 'switch') { for (i = 0; i < 5; i++) q.push(qSwitch()); }
    else if (kind === 'and') { for (i = 0; i < 5; i++) q.push(qAnd(false)); }
    else if (kind === 'or') { for (i = 0; i < 5; i++) q.push(qOr(false)); }
    else if (kind === 'not') { for (i = 0; i < 3; i++) q.push(qNot()); q.push(qAnd(true)); q.push(qOr(true)); }
    else if (kind === 'logic') { for (i = 0; i < 5; i++) q.push(qLogic()); }
    else if (kind === 'pcread') { for (i = 0; i < 5; i++) q.push(qPcRead()); }
    else if (kind === 'pcvar') { for (i = 0; i < 5; i++) q.push(qPcVar()); }
    else if (kind === 'pcloop') { for (i = 0; i < 5; i++) q.push(qPcLoop()); }
    else if (kind === 'pcfill') { shuffle(PCFILL.slice()).slice(0, 5).forEach(function (t) { q.push(qPcFill(t)); }); }
    else if (kind === 'pcbug') { shuffle(PCBUG.slice()).slice(0, 5).forEach(function (t) { q.push(qPcBug(t)); }); }
    else if (kind === 'pcorder') { shuffle(PCORDER.slice()).slice(0, 5).forEach(function (t) { q.push(qPcOrder(t)); }); }
    else if (kind === 'pcmix') { q.push(qPcRead()); q.push(qPcVar()); q.push(qPcLoop()); q.push(qPcFill(PCFILL[rnd(PCFILL.length)])); q.push(qPcBug(PCBUG[rnd(PCBUG.length)])); }
    else if (kind === 'mix') { q.push(qLogic()); q.push(qLogic()); q.push(qSwitch()); q.push(qElseIf()); q.push(qNot()); }
    return shuffle(q);
  }

  root.Engine = {
    LEVELS: LEVELS, WORLDS: WORLDS, ACTS: ACTS, SENSORS: SENSORS, DIRS: DIRS,
    cellAt: cellAt, simulate: simulate, evalCond: evalCond, condText: condText, lint: lint,
    explainError: explainError, toPseudo: toPseudo, countBlocks: countBlocks, uses: uses, makeQuiz: makeQuiz, MAX_ACTIONS: MAX_ACTIONS
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Engine;
})(typeof window !== 'undefined' ? window : globalThis);
