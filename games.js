// فريج الظفرة: eight 45-second heritage games (Al Dhafra edition). Own code and drawings, no external assets.
(function () {
  const W = 360, H = 480, TAU = Math.PI * 2;
  const R = (a, b) => a + Math.random() * (b - a), RI = (a, b) => Math.floor(R(a, b + 1)), pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sp = (c, k, x, y, s, a) => FD_SPR.draw(c, k, x, y, s, a, performance.now() / 1000);
  const txt = (c, t, x, y, s, col, w) => { c.save(); c.fillStyle = col || "#fff"; c.font = (w || "700") + " " + s + "px Tajawal,Tahoma,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, x, y); c.restore(); };
  const grad = (c, top, bot, y0, y1) => { const g = c.createLinearGradient(0, y0 || 0, 0, y1 || H); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, y0 || 0, W, (y1 || H) - (y0 || 0)); };
  const duneLayer = (c, off, base, amp, col, sc) => { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 12) c.lineTo(x, base + Math.sin((x + off) * (sc || 0.012)) * amp + Math.sin((x + off) * 0.031) * amp * 0.3); c.lineTo(W, H); c.closePath(); c.fillStyle = col; c.fill(); };
  const pop = (h, x, y, t, col) => h.pops.push({ x, y, t, col: col || "#fff", life: 0.8 });
  const games = [], def = (g) => games.push(g);

  def({ id: "camel-race", name: "سباق الهجن", icon: "camel", desc: "اركض بهجينك أسرع من المنافسين", how: "المس يمين وشمال الشاشة بالتبادل وبسرعة. كل ما كان إيقاعك أسرع، ركض الهجين أسرع.",
    make(h) { let sp0 = 0, dist = 0, last = 0; const riv = [{ d: 0, v: 9.5, c: "#3d7ab8" }, { d: 0, v: 10.5, c: "#2e8b57" }, { d: 0, v: 8.5, c: "#a23b72" }];
      return { update(dt) { sp0 *= Math.exp(-dt * 0.9); dist += sp0 * dt * 1.2; h.score = Math.floor(dist); riv.forEach((r) => { r.d += (r.v + Math.sin(performance.now() / 900 + r.v) * 2) * dt * 1.2; }); },
        tap(x) { const s = x < W / 2 ? -1 : 1; if (s !== last) { sp0 += 1.7; h.sfx && h.sfx("tap"); } else sp0 += 0.4; last = s; sp0 = Math.min(sp0, 22); },
        draw(c) { grad(c, "#f6d8a0", "#fbe9c6", 0, 260); const off = dist * 3; duneLayer(c, off * 0.3, 190, 18, "#e6b878", 0.01); duneLayer(c, off * 0.6, 235, 14, "#d8a35f", 0.014); grad(c, "#c98f4f", "#b27a3c", 280, H);
          for (let i = 0; i < 12; i++) { const x = ((i * 97 - off) % 460 + 460) % 460 - 50; c.fillStyle = "rgba(80,50,20,.25)"; c.fillRect(x, 330 + (i % 4) * 30, 40, 3); }
          sp(c, "palm", ((300 - off * 0.5) % 520 + 520) % 520 - 80, 215, 70);
          const LY = [268, 316, 364, 412]; riv.forEach((r, i) => { const x = clamp(150 + (r.d - dist) * 0.7 + (i - 1) * 24, 36, 324); sp(c, "camel", x, LY[i], 60); c.fillStyle = r.c; c.fillRect(x - 12, LY[i] - 20, 24, 5); });
          sp(c, "camel", 150, LY[3], 70); c.fillStyle = "#ffd54a"; c.fillRect(138, LY[3] - 26, 24, 6); txt(c, "أنت", 60, LY[3], 14, "#7a1a14"); c.fillStyle = "rgba(0,0,0,.4)"; c.fillRect(20, H - 22, W - 40, 8); c.fillStyle = "#ffd54a"; c.fillRect(20, H - 22, (W - 40) * clamp(sp0 / 22, 0, 1), 8); txt(c, "السرعة", W / 2, H - 34, 12, "#fff"); } }; } });

  def({ id: "date-pick", name: "جني الرطب", icon: "date", desc: "اجمع الرطب وتجنّب الشوك", how: "المس الرطب النازل قبل ما يسقط. الذهبي بـ٥ نقاط. لا تلمس الشوك!",
    make(h) { const it = []; let sp0 = 0, gap = 0.7, t0 = 0;
      return { update(dt, t) { t0 += dt; sp0 -= dt; if (sp0 <= 0) { sp0 = Math.max(0.28, gap - t * 0.008); const k = Math.random(); it.push({ x: R(30, W - 30), y: 90, v: R(130, 190) + t * 2.5, k: k < 0.14 ? "golddate" : k < 0.34 ? "thorn" : "date", r: 0 }); } it.forEach((i) => { i.y += i.v * dt; i.r += dt * 3; }); for (let i = it.length - 1; i >= 0; i--) if (it[i].y > H + 30) it.splice(i, 1); },
        tap(x, y) { let b = -1, bd = 1e9; it.forEach((o, i) => { const d = Math.hypot(o.x - x, o.y - y); if (d < 36 && d < bd) { bd = d; b = i; } }); if (b < 0) return; const o = it.splice(b, 1)[0]; if (o.k === "thorn") { h.add(-3); pop(h, o.x, o.y, "-٣", "#ff8a80"); h.sfx && h.sfx("bad"); } else { const p = o.k === "golddate" ? 5 : 1; h.add(p); pop(h, o.x, o.y, "+" + p, "#ffe082"); h.sfx && h.sfx("good"); } },
        draw(c) { grad(c, "#9fd6f0", "#f6e4b8", 0, 300); grad(c, "#e0bb78", "#c99a58", 300, H); sp(c, "palm", 70, 150, 190); sp(c, "palm", 290, 160, 210); sp(c, "palm", 180, 120, 150); it.forEach((o) => sp(c, o.k, o.x, o.y, o.k === "thorn" ? 40 : 44, 1)); } }; } });

  def({ id: "moreeb-climb", name: "تل مرعب", icon: "dune", desc: "اصعد الكثيب الشاهق بقوة مضبوطة", how: "المس الشاشة لحظة ما يصير المؤشر في المنطقة الخضراء بالنص. الضبط الدقيق يصعدك أعلى، والغلط ينزلك.",
    make(h) { let m = 0, ph = 0, hgt = 0, flash = null, speed = 1.7, bz = 0.22;
      return { update(dt, t) { ph += dt * (speed + t * 0.04); m = Math.sin(ph); if (flash) { flash.t -= dt; if (flash.t <= 0) flash = null; } h.score = Math.floor(hgt); },
        tap() { const e = Math.abs(m); let d; if (e < 0.1) { d = 11; flash = { t: 0.5, c: "#69f0ae", s: "ممتاز +١١" }; h.sfx && h.sfx("good"); } else if (e < bz) { d = 5; flash = { t: 0.5, c: "#ffe082", s: "جيد +٥" }; h.sfx && h.sfx("tap"); } else { d = -4; flash = { t: 0.5, c: "#ff8a80", s: "زلق! -٤" }; h.sfx && h.sfx("bad"); } hgt = Math.max(0, hgt + d); },
        draw(c) { grad(c, "#f3c98a", "#fbe6c0", 0, H); const p = (hgt % 120) / 120; c.beginPath(); c.moveTo(0, H - 90); c.lineTo(W, 120); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); const g = c.createLinearGradient(0, 120, W, H); g.addColorStop(0, "#f0b25e"); g.addColorStop(1, "#b9692c"); c.fillStyle = g; c.fill(); c.strokeStyle = "rgba(120,60,20,.25)"; c.lineWidth = 2; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(0, H - 60 - i * 40); c.quadraticCurveTo(W / 2, H - 100 - i * 38, W, H - 280 - i * 25); c.stroke(); }
          const cx = 40 + p * 270, cy = H - 100 - p * 250; c.save(); c.translate(cx, cy); c.rotate(-0.6); c.fillStyle = "#c62828"; c.beginPath(); c.roundRect(-22, -12, 44, 18, 6); c.fill(); c.fillStyle = "#222"; c.beginPath(); c.arc(-13, 8, 7, 0, TAU); c.arc(13, 8, 7, 0, TAU); c.fill(); c.fillStyle = "#9ad0f5"; c.fillRect(2, -20, 14, 10); c.restore();
          txt(c, "الارتفاع " + Math.floor(hgt) + " م", W / 2, 70, 20, "#7a3b12"); c.fillStyle = "rgba(0,0,0,.5)"; c.beginPath(); c.roundRect(30, 420, 300, 26, 13); c.fill(); c.fillStyle = "rgba(255,213,74,.5)"; c.fillRect(30 + 150 - 150 * bz, 420, 300 * bz, 26); c.fillStyle = "#43c463"; c.fillRect(30 + 150 - 15, 420, 30, 26); c.fillStyle = "#fff"; c.beginPath(); c.roundRect(30 + 150 + m * 145 - 5, 414, 10, 38, 5); c.fill();
          if (flash) txt(c, flash.s, W / 2, 385, 24, flash.c); } }; } });

  def({ id: "fort-memory", name: "أبراج الحصن", icon: "fort", desc: "احفظ ترتيب إضاءة الأبراج وكرّره", how: "شاهد الأبراج وهي تضيء، ثم المسها بنفس الترتيب. كل مستوى أطول من اللي قبله.",
    make(h) { const cols = ["#2e8b57", "#c8742a", "#e0b020", "#3d7ab8"], pos = [[100, 190], [260, 190], [100, 340], [260, 340]]; let seq = [RI(0, 3)], phase = "show", i = 0, tm = 0.8, lit = -1, litT = 0, inp = 0, lvl = 1;
      const next = () => { phase = "show"; i = 0; tm = 0.7; lit = -1; inp = 0; };
      return { update(dt) { litT -= dt; if (litT <= 0 && phase !== "show") lit = -1; if (phase === "show") { tm -= dt; if (tm <= 0) { if (lit >= 0) { lit = -1; tm = 0.22; } else if (i < seq.length) { lit = seq[i]; i++; tm = Math.max(0.3, 0.6 - lvl * 0.02); h.sfx && h.sfx("t" + lit); } else { phase = "input"; inp = 0; lit = -1; } } } },
        tap(x, y) { if (phase !== "input") return; let k = -1; pos.forEach((p, j) => { if (Math.abs(x - p[0]) < 62 && Math.abs(y - p[1]) < 78) k = j; }); if (k < 0) return; lit = k; litT = 0.25; h.sfx && h.sfx("t" + k); if (k === seq[inp]) { inp++; h.add(1); if (inp >= seq.length) { h.add(seq.length * 2); lvl++; seq.push(RI(0, 3)); phase = "wait"; setTimeout(next, 600); } } else { h.add(-2); pop(h, x, y, "غلط", "#ff8a80"); h.sfx && h.sfx("bad"); phase = "wait"; setTimeout(next, 900); } },
        draw(c) { grad(c, "#2b2140", "#4a3358", 0, H); for (let q = 0; q < 30; q++) { c.fillStyle = "rgba(255,255,255," + (0.2 + (q % 4) * 0.12) + ")"; c.fillRect((q * 71) % W, (q * 37) % 120, 2, 2); } sp(c, "moon", 300, 50, 36);
          pos.forEach((p, j) => { const on = lit === j; if (on) { const g = c.createRadialGradient(p[0], p[1], 10, p[0], p[1], 100); g.addColorStop(0, cols[j]); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.globalAlpha = 0.8; c.fillRect(p[0] - 100, p[1] - 100, 200, 200); c.globalAlpha = 1; } c.globalAlpha = on ? 1 : 0.55; FD_SPR.draw(c, "tower", p[0], p[1], 130, 1, 0); c.fillStyle = cols[j]; c.beginPath(); c.roundRect(p[0] - 22, p[1] - 10, 44, 18, 6); c.fill(); c.globalAlpha = 1; });
          txt(c, "المستوى " + lvl, W / 2, 80, 20, "#ffe082"); txt(c, phase === "show" ? "شاهد..." : phase === "input" ? "دورك!" : "", W / 2, 440, 22, "#fff"); } }; } });

  def({ id: "honey-bees", name: "نحّال الظفرة", icon: "jar", desc: "اجمع النحل وتجنّب الدبابير", how: "المس النحلات الذهبية لتملأ جرّة العسل. لا تلمس الدبابير الحمراء!",
    make(h) { const bz = []; let sp0 = 0.2, fill = 0;
      return { update(dt, t) { sp0 -= dt; if (sp0 <= 0) { sp0 = Math.max(0.3, 0.7 - t * 0.008); const left = Math.random() < 0.5; bz.push({ x: left ? -20 : W + 20, y: R(100, 380), vx: (left ? 1 : -1) * R(60, 110), ph: R(0, 6), life: R(3, 4.2), w: Math.random() < 0.22 }); } bz.forEach((b) => { b.life -= dt; b.x += b.vx * dt; b.y += Math.sin(performance.now() / 400 + b.ph) * 50 * dt; }); for (let i = bz.length - 1; i >= 0; i--) if (bz[i].life <= 0 || bz[i].x < -40 || bz[i].x > W + 40) bz.splice(i, 1); },
        tap(x, y) { let b = -1, bd = 1e9; bz.forEach((o, i) => { const d = Math.hypot(o.x - x, o.y - y); if (d < 38 && d < bd) { bd = d; b = i; } }); if (b < 0) return; const o = bz.splice(b, 1)[0]; if (o.w) { h.add(-4); pop(h, o.x, o.y, "-٤", "#ff8a80"); h.sfx && h.sfx("bad"); } else { h.add(2); fill = Math.min(1, fill + 0.04); pop(h, o.x, o.y, "+٢", "#ffe082"); h.sfx && h.sfx("good"); } },
        draw(c) { grad(c, "#bfe3a0", "#e7d18a", 0, 340); grad(c, "#caa35a", "#a9803f", 340, H); sp(c, "tent", 70, 300, 120); [[250, 330], [300, 370]].forEach((p) => { c.fillStyle = "#7a9a3a"; c.beginPath(); c.arc(p[0], p[1], 26, 0, TAU); c.fill(); }); for (let k = 0; k < 8; k++) { c.fillStyle = ["#ffd54a", "#fff", "#f48fb1"][k % 3]; c.beginPath(); c.arc(30 + k * 44, 410 + (k % 3) * 12, 5, 0, TAU); c.fill(); }
          sp(c, "jar", 310, 70, 70); c.fillStyle = "rgba(255,193,7,.9)"; const fh = 40 * (fill % 1 || (fill >= 1 ? 1 : 0)); c.fillRect(296, 100 - fh, 28, fh); bz.forEach((b) => sp(c, b.w ? "wasp" : "bee", b.x, b.y, 50, clamp(b.life * 1.5, 0, 1))); } }; } });

  def({ id: "falcon-catch", name: "حلقات الصقر", icon: "falcon", desc: "الصقر يعبر الحلقات الذهبية", how: "المس الحلقة قبل ما تختفي. كل ما صغرت الحلقة قبل لمستك، زادت النقاط. الحلقة اللي تضيع تخسّرك.",
    make(h) { const rg = []; let sp0 = 0.3, fx = 180, fy = 380, tx = 180, ty = 380;
      return { update(dt, t) { sp0 -= dt; if (sp0 <= 0 && rg.length < 3) { sp0 = Math.max(0.5, 1.0 - t * 0.012); rg.push({ x: R(50, W - 50), y: R(110, 330), a: 0, life: Math.max(1.0, 2.2 - t * 0.02) }); } rg.forEach((r) => (r.a += dt)); for (let i = rg.length - 1; i >= 0; i--) if (rg[i].a > rg[i].life) { h.add(-1); pop(h, rg[i].x, rg[i].y, "-١", "#ff8a80"); rg.splice(i, 1); } fx += (tx - fx) * Math.min(1, dt * 8); fy += (ty - fy) * Math.min(1, dt * 8); },
        tap(x, y) { let b = -1, bd = 1e9; rg.forEach((o, i) => { const d = Math.hypot(o.x - x, o.y - y); if (d < 52 && d < bd) { bd = d; b = i; } }); if (b < 0) return; const o = rg.splice(b, 1)[0]; const p = o.a / o.life, pts = Math.round(3 + 7 * p); h.add(pts); tx = o.x; ty = o.y; pop(h, o.x, o.y - 30, "+" + pts, "#ffe082"); h.sfx && h.sfx("good"); },
        draw(c) { grad(c, "#6fb7e6", "#f5dba6", 0, H); duneLayer(c, 0, 400, 16, "#e0b070", 0.012); duneLayer(c, 100, 440, 12, "#c99655", 0.016); rg.forEach((r) => { const p = r.a / r.life, rad = 52 - 36 * p; c.save(); c.globalAlpha = 0.9; c.beginPath(); c.arc(r.x, r.y, 16, 0, TAU); c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 3; c.stroke(); c.beginPath(); c.arc(r.x, r.y, rad, 0, TAU); c.strokeStyle = p > 0.7 ? "#ff7043" : "#ffd54a"; c.lineWidth = 7; c.stroke(); c.restore(); }); sp(c, "falcon", fx, fy, 74); } }; } });

  def({ id: "palm-count", name: "عدّ التمر", icon: "num", desc: "المس التمرات بالترتيب من ١ إلى ٩", how: "المس التمرات بالترتيب من ١ إلى ٩ بأسرع ما تقدر. كل لوحة تكملها تعطيك مكافأة.",
    make(h) { let cells, nx, shake = 0; const build = () => { const p = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - 0.5); cells = p.map((k, i) => ({ n: i + 1, x: 60 + (k % 3) * 120 + R(-10, 10), y: 150 + Math.floor(k / 3) * 105 + R(-8, 8), done: 0 })); nx = 1; }; build();
      return { update(dt) { shake = Math.max(0, shake - dt); }, tap(x, y) { const c0 = cells.find((c) => !c.done && Math.hypot(c.x - x, c.y - y) < 42); if (!c0) return; if (c0.n === nx) { c0.done = 1; nx++; h.add(1); h.sfx && h.sfx("good"); if (nx > 9) { h.add(10); pop(h, W / 2, 110, "+١٠ مكافأة", "#ffe082"); build(); } } else { h.add(-1); shake = 0.3; h.sfx && h.sfx("bad"); } },
        draw(c) { grad(c, "#bde0a8", "#e9d49a", 0, H); sp(c, "palm", 50, 100, 120); sp(c, "palm", 310, 95, 130); cells.forEach((k) => { if (k.done) return; const sx = shake > 0 ? Math.sin(performance.now() / 20) * 4 : 0; c.save(); c.translate(k.x + sx, k.y); c.rotate(-0.3); c.beginPath(); c.ellipse(0, 0, 30, 40, 0, 0, TAU); c.fillStyle = "#7b3f12"; c.fill(); c.strokeStyle = "#ffd54a"; c.lineWidth = 3; c.stroke(); c.restore(); txt(c, String(k.n), k.x + sx, k.y, 30, "#fff3c4"); }); txt(c, "التالي: " + nx, W / 2, 440, 22, "#6a3d00"); } }; } });

  def({ id: "oryx-run", name: "ركضة المها", icon: "oryx", desc: "اركض بالمها بين المسارات", how: "اسحب يمين أو يسار (أو المس جهة الشاشة) لتغيير المسار. اجمع التمر وتجنّب الحجارة.",
    make(h) { let lane = 1, lx = 180, it = [], sp0 = 0.2, hit = 0, off = 0; const LX = [90, 180, 270];
      const mv = (d) => { lane = clamp(lane + d, 0, 2); h.sfx && h.sfx("tap"); };
      return { swipe: mv, tap(x) { mv(x < W / 2 ? -1 : 1); }, update(dt, t) { off += dt * (200 + t * 3); lx += (LX[lane] - lx) * Math.min(1, dt * 14); hit -= dt; sp0 -= dt; if (sp0 <= 0) { sp0 = Math.max(0.28, 0.6 - t * 0.006); const k = Math.random(); it.push({ l: RI(0, 2), y: 60, k: k < 0.12 ? "golddate" : k < 0.5 ? "rock" : "date" }); } const v = 230 + t * 4; it.forEach((o) => (o.y += v * dt)); it = it.filter((o) => { if (o.y > 392 && o.y < 438 && o.l === lane) { if (o.k === "rock") { h.add(-3); hit = 0.4; pop(h, LX[o.l], 380, "-٣", "#ff8a80"); h.sfx && h.sfx("bad"); } else { const p = o.k === "golddate" ? 5 : 1; h.add(p); pop(h, LX[o.l], 380, "+" + p, "#ffe082"); h.sfx && h.sfx("good"); } return false; } return o.y < H + 30; }); },
        draw(c) { grad(c, "#f3d9a0", "#e4bd78", 0, H); c.strokeStyle = "rgba(120,70,20,.25)"; c.lineWidth = 3; c.setLineDash([16, 18]); c.lineDashOffset = -off; [135, 225].forEach((x) => { c.beginPath(); c.moveTo(x, 40); c.lineTo(x, H); c.stroke(); }); c.setLineDash([]); sp(c, "palm", 24, 130, 80); sp(c, "palm", 336, 260, 80); it.forEach((o) => sp(c, o.k, LX[o.l], o.y, o.k === "rock" ? 44 : 38)); c.save(); c.globalAlpha = hit > 0 && Math.floor(hit * 20) % 2 ? 0.4 : 1; sp(c, "oryx", lx, 415, 84); c.restore(); } }; } });

  function run(host, game, opts) {
    host.innerHTML = ""; const cv = document.createElement("canvas"); const dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr; cv.className = "gcanvas"; host.appendChild(cv);
    const c = cv.getContext("2d"); c.scale(dpr, dpr); const h = { score: 0, pops: [], add(n) { this.score = Math.max(0, this.score + n); }, sfx: beep };
    const g = game.make(h); let t = 0, last = performance.now(), over = false, raf = 0, lastSend = 0; const dur = opts.dur / 1000;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
    let sx0 = null, swiped = false;
    const down = (e) => { if (over) return; e.preventDefault(); const [x, y] = pos(e); if (g.swipe) { sx0 = x; swiped = false; return; } g.tap && g.tap(x, y); };
    const up = (e) => { if (over || sx0 == null) return; const [x, y] = pos(e); if (!swiped) g.tap && g.tap(x, y); sx0 = null; };
    const mv = (e) => { if (over) return; const [x, y] = pos(e); if (g.swipe && sx0 != null && !swiped && Math.abs(x - sx0) > 24) { swiped = true; g.swipe(x > sx0 ? 1 : -1); } };
    cv.addEventListener("pointerdown", down); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", () => { sx0 = null; }); cv.addEventListener("pointermove", mv); cv.style.touchAction = "none";
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt; if (!over) g.update(dt, t);
      g.draw(c); h.pops.forEach((p) => { p.life -= dt; p.y -= 40 * dt; if (p.life > 0) { c.save(); c.globalAlpha = clamp(p.life * 2, 0, 1); txt(c, p.t, p.x, p.y, 22, p.col); c.restore(); } }); h.pops = h.pops.filter((p) => p.life > 0);
      const left = Math.max(0, dur - t); c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(0, 0, W, 6); c.fillStyle = left < 8 ? "#ef5350" : "#ffd54a"; c.fillRect(0, 0, (W * left) / dur, 6);
      c.save(); c.fillStyle = "rgba(0,0,0,.5)"; c.beginPath(); c.roundRect(W - 112, 12, 100, 30, 15); c.fill(); c.restore(); sp(c, "star", W - 94, 27, 20); txt(c, String(h.score), W - 52, 28, 18, "#ffe082");
      c.save(); c.fillStyle = "rgba(0,0,0,.5)"; c.beginPath(); c.roundRect(12, 12, 70, 30, 15); c.fill(); c.restore(); sp(c, "clock", 28, 27, 18); txt(c, String(Math.ceil(left)), 56, 28, 16, "#fff");
      if (now - lastSend > 1500) { lastSend = now; opts.onScore && opts.onScore(h.score, false); }
      if (left <= 0 && !over) { over = true; opts.onScore && opts.onScore(h.score, true); opts.onEnd && opts.onEnd(h.score); }
      if (!over) raf = requestAnimationFrame(frame); else g.draw(c);
    }
    raf = requestAnimationFrame(frame);
    return { stop() { over = true; cancelAnimationFrame(raf); }, getScore: () => h.score, cv, state: h, _g: g, _tick(dt) { g.update(dt, t += dt); g.draw(c); } };
  }
  let ac = null, muted = false;
  function beep(k) { if (muted) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); const f = { good: 740, bad: 160, tap: 420, t0: 330, t1: 392, t2: 494, t3: 587 }[k] || 440; o.frequency.value = f; o.type = k === "bad" ? "sawtooth" : "sine"; g.gain.setValueAtTime(0.08, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.15); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.16); } catch (e) {} }
  window.FD_GAMES = { list: games, run, W, H, setMuted: (m) => (muted = m) };
})();
