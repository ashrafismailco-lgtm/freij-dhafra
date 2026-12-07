// فريج الظفرة API: players, solo + room games, heritage cards, opt-in leads, admin. Own Durable Object (own empty data).
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type,authorization", "access-control-allow-methods": "GET,POST,OPTIONS" };
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store", ...CORS } });
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const sha = async (s) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
const hmac = async (k, s) => { const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(k), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(s))); };
const teq = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const rid = (n = 16) => hex(crypto.getRandomValues(new Uint8Array(n)));
const now = () => Date.now();
const dayOf = (ms) => new Date(ms + 4 * 36e5).toISOString().slice(0, 10);
const normPhone = (p) => String(p || "").replace(/[^\d+]/g, "").replace(/^00/, "+");
const phoneKey = (p) => { let d = String(p || "").replace(/\D/g, ""); if (d.startsWith("00971")) d = d.slice(2); if (/^971\d{9}$/.test(d)) return d.slice(3); if (/^0\d{9}$/.test(d)) return d.slice(1); return d; };
const normName = (n) => String(n || "").trim().replace(/\s+/g, " ").toLowerCase();
const csv = (rows) => "\ufeff" + rows.map((r) => r.map((v) => { v = v == null ? "" : String(v); if (/^[=\-@+]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(",")).join("\r\n");
const GAMES = ["camel-race", "date-pick", "moreeb-climb", "fort-memory", "honey-bees", "falcon-catch", "palm-count", "oryx-run"];
const DUR = 45000, LEAD = 5000, MAXP = 12;
const CONSENT_V = "v1-2026-12";
// heritage cards (QR flow). Answers stay on the server. 7 questions each. Content to be reviewed by a local expert.
const CARDS = cardsData();
function cardsData() {
  const q = (t, o, a) => ({ t, o, a });
  return {
    liwa: { title: "مهرجان ليوا وتل مرعب", sub: "الظفرة · ليوا", src: "abudhabiculture.ae (واحة ليوا) · visitabudhabi.ae (تل مرعب) · rrcdr.gov.ae (مهرجان ليوا الدولي)", qs: [
      q("في أي منطقة من إمارة أبوظبي تقع واحة ليوا؟", ["منطقة الظفرة", "منطقة العين", "جزيرة أبوظبي"], 0),
      q("ما اسم الكثيب الشهير الذي تُقام عليه سباقات مهرجان ليوا؟", ["تل مرعب", "جبل حفيت", "جبل جيس"], 0),
      q("ميل منحدر تل مرعب يقارب", ["٥٠ درجة", "١٥ درجة", "٣ درجات"], 0),
      q("تقع واحة ليوا على الحافة الشمالية لصحراء", ["الربع الخالي", "النفود", "سيناء"], 0),
      q("الموطن الأصلي لقبيلة بني ياس هو", ["واحة ليوا", "جزر القطب", "الغابات الاستوائية"], 0),
      q("من فعاليات مهرجان ليوا", ["سباقات السيارات والدراجات والهجن", "التزلج على الجليد", "سباق الزوارق الشراعية"], 0),
      q("تمتد واحة ليوا على شكل هلال بطول يزيد على", ["١٠٠ كيلومتر", "١٠ كيلومترات", "٣ كيلومترات"], 0) ] },
    nakheel: { title: "النخلة والتمر", sub: "الظفرة · واحة ليوا", src: "ich.unesco.org (النخلة والقهوة العربية) · invest-emirates.ae (مهرجان ليوا للرطب)", qs: [
      q("هل النخلة مدرجة في قائمة اليونسكو للتراث الثقافي غير المادي؟", ["نعم، بالاشتراك مع ١٤ دولة عربية أخرى", "لا، لم تُدرج", "نعم، للإمارات وحدها"], 0),
      q("يُقام مهرجان ليوا للرطب كل عام في شهر", ["يوليو (الصيف)", "يناير", "مارس"], 0),
      q("الخلاص والبرحي والخنيزي أنواع من", ["التمر", "الأسماك", "البهارات"], 0),
      q("استفاد الناس قديماً من النخلة في", ["الغذاء ومواد البناء والحِرف", "صناعة الحديد", "إنتاج الزجاج"], 0),
      q("ما الواحتان اللتان تُزرع فيهما النخيل في الإمارات حتى اليوم؟", ["العين وليوا", "دبي وعجمان", "الفجيرة وأم القيوين فقط"], 0),
      q("القهوة العربية رمز لـ", ["الكرم والضيافة", "الاستعجال", "المنافسة"], 0),
      q("تُقدَّم القهوة العربية أولاً لـ", ["أهم الضيوف أو أكبرهم سناً", "أصغر الحضور", "الأقرب إلى الباب"], 0) ] },
    hajeen: { title: "الهجن والمزاينة", sub: "الظفرة · مهرجان الظفرة", src: "torath.ae (مهرجان الظفرة) · khaleejtimes.com (ثقافة سباق الهجن) · mediaoffice.abudhabi", qs: [
      q("مزاينة الإبل مسابقة تُقيّم", ["جمال الإبل وصفاتها", "سرعة السيارات", "ارتفاع المباني"], 0),
      q("قد يتجاوز سعر الجمل الواحد في المزاينات", ["مليون درهم", "ألف درهم", "مئة درهم"], 0),
      q("تضم مسابقة جمال الإبل في مهرجان الظفرة نحو", ["٥٠ فئة", "فئتين", "٥٠٠ فئة"], 0),
      q("تنظّم مهرجان الظفرة ومزاين الإبل", ["هيئة أبوظبي للتراث", "شركة طيران", "نادٍ رياضي أجنبي"], 0),
      q("من الفعاليات التي يضمها مهرجان ليوا الدولي", ["سباقات الهجن", "سباق الدراجات الجبلية الثلجية", "الغوص في الأنهار"], 0) ] },
    asal: { title: "الحرف والمنتجات المحلية", sub: "الظفرة · منتجون محليون", src: "ich.unesco.org (السدو) · rrcdr.gov.ae (سوق مهرجان ليوا)", qs: [
      q("تُغزل خيوط السدو من صوف", ["الأغنام والإبل والماعز", "القطن المستورد", "الحرير"], 0),
      q("تمارس السدو عادةً", ["نساء البدو", "الصيادون في البحر", "عمال المصانع فقط"], 0),
      q("سُجّل السدو لأول مرة لدى اليونسكو عام", ["٢٠١١", "١٩٨٠", "٢٠٢٤"], 0),
      q("ماذا يعرض سوق مهرجان ليوا؟", ["المنتجات المحلية والحِرف اليدوية", "السيارات الفاخرة فقط", "الأجهزة الذكية فقط"], 0),
      q("شراء منتجات الأسر المنتجة والمزارعين المحليين يدعم", ["الاقتصاد المحلي والحِرف التراثية", "لا يغيّر شيئاً", "المصانع الأجنبية فقط"], 0) ] },
    hosn: { title: "حصون الظفرة", sub: "الظفرة · قلاع ليوا", src: "abudhabiculture.ae (واحة ليوا) · artsandculture.google.com (قلاع الظفرة) · library.dctabudhabi.ae · wam.ae", qs: [
      q("أين تقع معظم قلاع وأبراج الظفرة القديمة؟", ["في قرى واحة ليوا", "على جبال العين", "في وسط دبي"], 0),
      q("بُنيت عدة حصون في ليوا بجانب", ["مصادر المياه", "الأسواق الحديثة", "الموانئ الجوية"], 0),
      q("من مميزات حصون ليوا", ["أبراج دائرية وجدران عالية بفتحات للبنادق", "جدران زجاجية", "أسقف من الثلج"], 0),
      q("أي حصن في ليوا معزول وتحيط به الكثبان؟", ["أم الحصن", "حصن دبي", "قلعة الجاهلي"], 0),
      q("تشكّل منطقة الظفرة نحو ... من مساحة إمارة أبوظبي", ["٧٠٪", "٧٪", "٣٠٪"], 0),
      q("كان اسم منطقة الظفرة قبل عام ٢٠١٧", ["المنطقة الغربية", "المنطقة الشرقية", "الجزر"], 0) ] },
  };
}
export class Hub {
  constructor(state, env) {
    this.sql = state.storage.sql; this.env = env; this.fails = [];
    this.sql.exec(`CREATE TABLE IF NOT EXISTS players(id TEXT PRIMARY KEY, name TEXT, name_n TEXT, phone TEXT, pkey TEXT, token_hash TEXT, created INTEGER, last_seen INTEGER, points INTEGER DEFAULT 0, plays INTEGER DEFAULT 0, logins INTEGER DEFAULT 1, optin INTEGER, optin_ts INTEGER, optin_ver TEXT, interests TEXT DEFAULT '', src TEXT DEFAULT '');
    CREATE TABLE IF NOT EXISTS scores(id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, pid TEXT, game TEXT, score INTEGER, mode TEXT, room TEXT);
    CREATE TABLE IF NOT EXISTS rooms(code TEXT PRIMARY KEY, game TEXT, host TEXT, phase TEXT, round INTEGER DEFAULT 0, start_at INTEGER DEFAULT 0, dur INTEGER DEFAULT 45000, settled INTEGER DEFAULT 0, created INTEGER, updated INTEGER);
    CREATE TABLE IF NOT EXISTS rpl(code TEXT, pid TEXT, score INTEGER DEFAULT 0, total INTEGER DEFAULT 0, last INTEGER, PRIMARY KEY(code,pid));
    CREATE TABLE IF NOT EXISTS msgs(id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT, ts INTEGER, pid TEXT, symbol TEXT);
    CREATE TABLE IF NOT EXISTS cruns(id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, pid TEXT, card TEXT, score INTEGER, total INTEGER);
    CREATE TABLE IF NOT EXISTS visits(day TEXT, vid TEXT, n INTEGER DEFAULT 1, PRIMARY KEY(day,vid));
    CREATE TABLE IF NOT EXISTS optlog(id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, pid TEXT, yes INTEGER, ver TEXT, interests TEXT);
    CREATE INDEX IF NOT EXISTS i_sc ON scores(ts); CREATE INDEX IF NOT EXISTS i_pl ON players(pkey);`);
  }
  q(s, ...a) { return [...this.sql.exec(s, ...a)]; }
  async fetch(req) {
    const url = new URL(req.url), p = url.pathname.replace(/^\/api\//, "");
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    try {
      const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
      if (p === "admin/login") return await this.adminLogin(body);
      if (p.startsWith("admin/")) { if (!await this.adminOk(req)) return J({ error: "unauthorized" }, 401); return await this.admin(p.slice(6), body, url); }
      if (p === "visit") return this.visit(body);
      if (p === "register") return await this.register(body);
      const me = await this.auth(body.token || url.searchParams.get("token"));
      if (p === "leaderboard") return J({ top: this.q("SELECT name,points pts FROM players WHERE points>0 ORDER BY points DESC, created LIMIT 20"), today: this.today() });
      if (!me) return J({ error: "سجّل دخولك أولاً" }, 401);
      this.sql.exec("UPDATE players SET last_seen=? WHERE id=?", now(), me.id);
      switch (p) {
        case "me": return J({ id: me.id, name: me.name, points: me.points, optin: me.optin, plays: me.plays });
        case "solo/score": return this.soloScore(me, body);
        case "room/create": return this.roomCreate(me, body);
        case "room/join": return this.roomJoin(me, body);
        case "room/state": return this.roomState(me, body);
        case "room/game": return this.roomGame(me, body);
        case "room/start": return this.roomStart(me, body);
        case "room/score": return this.roomScore(me, body);
        case "room/react": return this.roomReact(me, body);
        case "optin": return this.optin(me, body);
        case "card/list": return J({ cards: Object.entries(CARDS).map(([id, c]) => ({ id, title: c.title, sub: c.sub })) });
        case "card/get": return this.cardGet(body);
        case "card/answer": return this.cardAnswer(me, body);
      }
      return J({ error: "not found" }, 404);
    } catch (e) { return J({ error: "خطأ في الخادم" }, 500); }
  }
  async auth(token) { if (!token) return null; const th = await sha(String(token)); return this.q("SELECT * FROM players WHERE token_hash=?", th)[0] || null; }
  async register(b) {
    const name = String(b.name || "").trim().replace(/\s+/g, " ").slice(0, 40), phone = normPhone(b.phone);
    if (name.length < 2) return J({ error: "اكتب اسمك" }, 400);
    if (!/^\+?\d{7,15}$/.test(phone)) return J({ error: "رقم الجوال غير صحيح" }, 400);
    const pk = phoneKey(phone), t = now(), token = rid(24), th = await sha(token);
    const ex = this.q("SELECT * FROM players WHERE pkey=?", pk)[0];
    if (ex) {
      if (ex.name_n !== normName(name)) return J({ error: "هذا الرقم مسجّل باسم آخر. اكتب نفس الاسم" }, 403);
      this.sql.exec("UPDATE players SET token_hash=?, last_seen=?, logins=logins+1 WHERE id=?", th, t, ex.id);
      return J({ token, name: ex.name, points: ex.points });
    }
    const id = "P" + rid(5);
    this.sql.exec("INSERT INTO players(id,name,name_n,phone,pkey,token_hash,created,last_seen,src) VALUES(?,?,?,?,?,?,?,?,?)", id, name, normName(name), phone, pk, th, t, t, String(b.src || "").slice(0, 20));
    return J({ token, name, points: 0, isNew: true });
  }
  visit(b) {
    const vid = String(b.vid || ""); if (!/^[a-z0-9]{8,32}$/.test(vid)) return J({ error: "bad" }, 400);
    this.sql.exec("INSERT INTO visits(day,vid,n) VALUES(?,?,1) ON CONFLICT(day,vid) DO UPDATE SET n=n+1", dayOf(now()), vid); return J({ ok: true });
  }
  today() { const d0 = Date.parse(dayOf(now()) + "T00:00:00+04:00"); return this.q("SELECT p.name name, SUM(s.score) pts FROM scores s JOIN players p ON p.id=s.pid WHERE s.ts>=? GROUP BY s.pid ORDER BY pts DESC LIMIT 10", d0); }
  soloScore(me, b) {
    const g = String(b.game || ""); if (!GAMES.includes(g)) return J({ error: "لعبة غير معروفة" }, 400);
    const s = Math.max(0, Math.min(5000, Math.floor(+b.score || 0)));
    const best = (this.q("SELECT MAX(score) m FROM scores WHERE pid=? AND game=? AND mode='solo'", me.id, g)[0] || {}).m || 0;
    this.sql.exec("INSERT INTO scores(ts,pid,game,score,mode,room) VALUES(?,?,?,?,?,?)", now(), me.id, g, s, "solo", "");
    this.sql.exec("UPDATE players SET points=points+?, plays=plays+1 WHERE id=?", s, me.id);
    const pl = this.q("SELECT points,optin FROM players WHERE id=?", me.id)[0];
    return J({ points: pl.points, best: Math.max(best, s), optin: pl.optin, rank: this.rankOf(me.id) });
  }
  rankOf(pid) { const p = this.q("SELECT points FROM players WHERE id=?", pid)[0]; return 1 + (this.q("SELECT COUNT(*) c FROM players WHERE points>?", p.points)[0].c); }
  roomCreate(me, b) {
    const g = GAMES.includes(b.game) ? b.game : GAMES[0]; let code;
    for (let i = 0; i < 20; i++) { code = Array.from(crypto.getRandomValues(new Uint8Array(5)), (x) => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[x % 31]).join(""); if (!this.q("SELECT 1 x FROM rooms WHERE code=?", code)[0]) break; }
    const t = now(); this.sql.exec("INSERT INTO rooms(code,game,host,phase,round,created,updated) VALUES(?,?,?,?,0,?,?)", code, g, me.id, "lobby", t, t);
    this.sql.exec("INSERT INTO rpl(code,pid,last) VALUES(?,?,?)", code, me.id, t); return J({ code });
  }
  room(code) { return this.q("SELECT * FROM rooms WHERE code=?", String(code || "").toUpperCase())[0]; }
  roomJoin(me, b) {
    const r = this.room(b.code); if (!r) return J({ error: "الغرفة غير موجودة" }, 404);
    if (!this.q("SELECT 1 x FROM rpl WHERE code=? AND pid=?", r.code, me.id)[0]) {
      if (this.q("SELECT COUNT(*) c FROM rpl WHERE code=?", r.code)[0].c >= MAXP) return J({ error: "الغرفة ممتلئة" }, 403);
      this.sql.exec("INSERT INTO rpl(code,pid,last) VALUES(?,?,?)", r.code, me.id, now());
    }
    return J({ code: r.code });
  }
  settle(r) {
    const t = now();
    if (r.phase === "play" && t >= r.start_at + r.dur + 2500) {
      if (r.settled < r.round) {
        for (const x of this.q("SELECT * FROM rpl WHERE code=?", r.code)) {
          if (x.score > 0 || x.last >= r.start_at) {
            this.sql.exec("UPDATE rpl SET total=total+? WHERE code=? AND pid=?", x.score, r.code, x.pid);
            this.sql.exec("INSERT INTO scores(ts,pid,game,score,mode,room) VALUES(?,?,?,?,?,?)", t, x.pid, r.game, x.score, "room", r.code);
            this.sql.exec("UPDATE players SET points=points+?, plays=plays+1 WHERE id=?", x.score, x.pid);
          }
        }
        this.sql.exec("UPDATE rooms SET settled=round WHERE code=?", r.code);
      }
      this.sql.exec("UPDATE rooms SET phase='results', updated=? WHERE code=?", t, r.code); r.phase = "results";
    }
    return r;
  }
  roomState(me, b) {
    let r = this.room(b.code); if (!r) return J({ error: "الغرفة غير موجودة" }, 404);
    if (!this.q("SELECT 1 x FROM rpl WHERE code=? AND pid=?", r.code, me.id)[0]) return J({ error: "لست في هذه الغرفة" }, 403);
    r = this.settle(r); const t = now();
    this.sql.exec("UPDATE rpl SET last=? WHERE code=? AND pid=?", t, r.code, me.id);
    const players = this.q("SELECT x.pid id, p.name name, x.score score, x.total total, x.last last FROM rpl x JOIN players p ON p.id=x.pid WHERE x.code=? ORDER BY x.total DESC", r.code).map((x) => ({ id: x.id, name: x.name, score: r.phase === "lobby" ? 0 : x.score, total: x.total, online: t - x.last < 8000, team: 0 }));
    const phase = r.phase === "play" && t < r.start_at ? "countdown" : r.phase;
    const msgs = this.q("SELECT m.symbol symbol, p.name name FROM msgs m JOIN players p ON p.id=m.pid WHERE m.code=? ORDER BY m.id DESC LIMIT 10", r.code).reverse();
    const pl = this.q("SELECT optin FROM players WHERE id=?", me.id)[0];
    return J({ now: t, me: me.id, optin: pl.optin, room: { code: r.code, host: r.host, game: r.game, phase, round: r.round, startAt: r.start_at, dur: r.dur }, players, msgs });
  }
  roomGame(me, b) { const r = this.room(b.code); if (!r || r.host !== me.id) return J({ error: "للمضيف فقط" }, 403); if (!GAMES.includes(b.game)) return J({ error: "bad" }, 400); if (r.phase === "play") return J({ error: "الجولة شغّالة" }, 409); this.sql.exec("UPDATE rooms SET game=? WHERE code=?", b.game, r.code); return J({ ok: true }); }
  roomStart(me, b) {
    let r = this.room(b.code); if (!r || r.host !== me.id) return J({ error: "للمضيف فقط" }, 403); r = this.settle(r);
    if (r.phase === "play") return J({ error: "الجولة شغّالة" }, 409);
    const t = now(); this.sql.exec("UPDATE rpl SET score=0 WHERE code=?", r.code);
    this.sql.exec("UPDATE rooms SET phase='play', round=round+1, start_at=?, dur=?, updated=? WHERE code=?", t + LEAD, DUR, t, r.code); return J({ ok: true });
  }
  roomScore(me, b) {
    const r = this.room(b.code); if (!r || r.phase !== "play") return J({ ok: false });
    const t = now(); if (t < r.start_at - 500 || t > r.start_at + r.dur + 2500) return J({ ok: false });
    const s = Math.max(0, Math.min(5000, Math.floor(+b.score || 0)));
    this.sql.exec("UPDATE rpl SET score=MAX(score,?), last=? WHERE code=? AND pid=?", s, t, r.code, me.id); return J({ ok: true });
  }
  roomReact(me, b) {
    const r = this.room(b.code); if (!r) return J({ error: "no" }, 404); const sym = String(b.symbol || "").slice(0, 8);
    if (!/^[a-z0-9_-]{1,8}$/.test(sym)) return J({ error: "bad" }, 400);
    this.sql.exec("INSERT INTO msgs(code,ts,pid,symbol) VALUES(?,?,?,?)", r.code, now(), me.id, sym); return J({ ok: true });
  }
  async optin(me, b) {
    const yes = b.yes ? 1 : 0, t = now(); const ints = (Array.isArray(b.interests) ? b.interests : []).filter((x) => ["dates", "honey", "camel", "crafts", "farms", "tours"].includes(x)).join(",");
    this.sql.exec("UPDATE players SET optin=?, optin_ts=?, optin_ver=?, interests=? WHERE id=?", yes, t, CONSENT_V, yes ? ints : "", me.id);
    this.sql.exec("INSERT INTO optlog(ts,pid,yes,ver,interests) VALUES(?,?,?,?,?)", t, me.id, yes, CONSENT_V, ints); return J({ ok: true, optin: yes });
  }
  cardGet(b) { const c = CARDS[b.card]; if (!c) return J({ error: "البطاقة غير موجودة" }, 404); return J({ id: b.card, title: c.title, sub: c.sub, src: c.src, qs: c.qs.map((x) => ({ t: x.t, o: x.o.map((o, i) => [o, i]).sort((a, c2) => (a[1] * 7 + x.t.length) % 5 - (c2[1] * 7 + x.t.length) % 5).map((z) => z[0]) })) }); }
  cardAnswer(me, b) {
    const c = CARDS[b.card]; if (!c) return J({ error: "no" }, 404); const ans = Array.isArray(b.answers) ? b.answers : [];
    const res = c.qs.map((x, i) => String(ans[i] || "") === x.o[x.a]); const sc = res.filter(Boolean).length;
    const first = !this.q("SELECT 1 x FROM cruns WHERE pid=? AND card=?", me.id, b.card)[0];
    this.sql.exec("INSERT INTO cruns(ts,pid,card,score,total) VALUES(?,?,?,?,?)", now(), me.id, b.card, sc, c.qs.length);
    if (first && sc) this.sql.exec("UPDATE players SET points=points+? WHERE id=?", sc * 10, me.id);
    return J({ score: sc, total: c.qs.length, correct: c.qs.map((x) => x.o[x.a]), res, awarded: first ? sc * 10 : 0, optin: this.q("SELECT optin FROM players WHERE id=?", me.id)[0].optin });
  }
  async adminLogin(b) {
    const t = now(); this.fails = this.fails.filter((x) => t - x < 6e5); if (this.fails.length >= 8) return J({ error: "locked" }, 429);
    const { ADMIN_USER, ADMIN_HASH, SIGN_KEY } = this.env; if (!ADMIN_HASH || !SIGN_KEY) return J({ error: "not configured" }, 503);
    const ok1 = teq(String(b.user || ""), ADMIN_USER || "admin"), ok2 = teq(await sha("fdh|" + String(b.password || "")), ADMIN_HASH);
    if (!(ok1 && ok2)) { this.fails.push(t); return J({ error: "bad" }, 401); }
    const exp = t + 8 * 36e5; return J({ token: exp + "." + await hmac(SIGN_KEY, "admin|" + exp) });
  }
  async adminOk(req) { const tk = (req.headers.get("authorization") || "").replace(/^Bearer /, ""), [exp, sig] = tk.split("."); if (!exp || !sig || +exp < now() || !this.env.SIGN_KEY) return false; return teq(sig, await hmac(this.env.SIGN_KEY, "admin|" + exp)); }
  async admin(a, b, url) {
    const t = now(), d0 = dayOf(t), D0 = Date.parse(d0 + "T00:00:00+04:00");
    const plist = () => this.q("SELECT id,name,phone,created,last_seen,points,plays,logins,optin,optin_ts,interests FROM players ORDER BY created DESC");
    const fd = (ms) => ms ? new Date(ms + 4 * 36e5).toISOString().replace("T", " ").slice(0, 16) : "";
    if (a === "stats") {
      const n = (s, ...x) => (this.q(s, ...x)[0] || {}).c || 0;
      const perDay = {}; for (let i = 59; i >= 0; i--) perDay[dayOf(t - i * 864e5)] = { new: 0, active: 0, visitors: 0 };
      for (const r of this.q("SELECT created c FROM players")) { const k = dayOf(r.c); if (perDay[k]) perDay[k].new++; }
      for (const r of this.q("SELECT day, COUNT(*) v FROM visits GROUP BY day")) if (perDay[r.day]) perDay[r.day].visitors = r.v;
      const act = {}; for (const r of this.q("SELECT ts,pid FROM scores WHERE ts>=?", Date.parse(Object.keys(perDay)[0] + "T00:00:00+04:00"))) { const k = dayOf(r.ts); (act[k] = act[k] || new Set()).add(r.pid); } for (const k in act) if (perDay[k]) perDay[k].active = act[k].size;
      return J({ now: t, players: n("SELECT COUNT(*) c FROM players"), newToday: perDay[d0].new, optinYes: n("SELECT COUNT(*) c FROM players WHERE optin=1"), optinNo: n("SELECT COUNT(*) c FROM players WHERE optin=0"), optinUnasked: n("SELECT COUNT(*) c FROM players WHERE optin IS NULL"),
        plays: n("SELECT COUNT(*) c FROM scores"), playsToday: n("SELECT COUNT(*) c FROM scores WHERE ts>=?", D0), roomPlays: n("SELECT COUNT(*) c FROM scores WHERE mode='room'"), rooms: n("SELECT COUNT(*) c FROM rooms"), cardRuns: n("SELECT COUNT(*) c FROM cruns"),
        visitorsToday: n("SELECT COUNT(*) c FROM visits WHERE day=?", d0), visitorsAll: n("SELECT COUNT(DISTINCT vid) c FROM visits"), onlineNow: n("SELECT COUNT(*) c FROM players WHERE last_seen>?", t - 12e4),
        perDay, perGame: this.q("SELECT game, COUNT(*) plays, COUNT(DISTINCT pid) players, ROUND(AVG(score),1) avg, MAX(score) best FROM scores GROUP BY game ORDER BY plays DESC"), perCard: this.q("SELECT card, COUNT(*) runs, COUNT(DISTINCT pid) players, ROUND(AVG(score),1) avg FROM cruns GROUP BY card"),
        interests: this.q("SELECT interests i FROM players WHERE optin=1").flatMap((r) => r.i.split(",").filter(Boolean)).reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {}), top: this.q("SELECT name, points FROM players ORDER BY points DESC LIMIT 10") });
    }
    if (a === "day") {
      const day = /^\d{4}-\d{2}-\d{2}$/.test(String(b.day || "")) ? b.day : d0, s0 = Date.parse(day + "T00:00:00+04:00"), s1 = s0 + 864e5;
      return J({ day, visitors: (this.q("SELECT COUNT(*) c FROM visits WHERE day=?", day)[0] || {}).c || 0,
        newPlayers: this.q("SELECT name,phone,points,optin FROM players WHERE created>=? AND created<? ORDER BY created", s0, s1),
        active: this.q("SELECT p.name name, COUNT(*) plays, SUM(s.score) pts FROM scores s JOIN players p ON p.id=s.pid WHERE s.ts>=? AND s.ts<? GROUP BY s.pid ORDER BY pts DESC", s0, s1),
        perGame: this.q("SELECT game, COUNT(*) plays FROM scores WHERE ts>=? AND ts<? GROUP BY game ORDER BY plays DESC", s0, s1), cards: (this.q("SELECT COUNT(*) c FROM cruns WHERE ts>=? AND ts<?", s0, s1)[0] || {}).c || 0 });
    }
    if (a === "players") return J({ players: plist() });
    if (a === "optins") return J({ players: plist().filter((p) => p.optin === 1) });
    if (a === "players.csv") return new Response(csv([["الاسم", "الجوال", "التسجيل", "آخر زيارة", "النقاط", "عدد اللعب", "زيارات", "الموافقة على التواصل"]].concat(plist().map((p) => [p.name, p.phone, fd(p.created), fd(p.last_seen), p.points, p.plays, p.logins, p.optin === 1 ? "نعم" : p.optin === 0 ? "لا" : "لم يُسأل"]))), { headers: { "content-type": "text/csv; charset=utf-8", ...CORS } });
    if (a === "optin.csv") return new Response(csv([["الاسم", "الجوال", "الاهتمامات", "تاريخ الموافقة", "نسخة نص الموافقة", "النقاط"]].concat(plist().filter((p) => p.optin === 1).map((p) => [p.name, p.phone, p.interests, fd(p.optin_ts), CONSENT_V, p.points]))), { headers: { "content-type": "text/csv; charset=utf-8", ...CORS } });
    if (a === "scores.csv") return new Response(csv([["الوقت", "الاسم", "اللعبة", "النتيجة", "النوع", "الغرفة"]].concat(this.q("SELECT s.ts ts, p.name name, s.game game, s.score score, s.mode mode, s.room room FROM scores s JOIN players p ON p.id=s.pid ORDER BY s.ts DESC LIMIT 5000").map((r) => [fd(r.ts), r.name, r.game, r.score, r.mode, r.room]))), { headers: { "content-type": "text/csv; charset=utf-8", ...CORS } });
    if (a === "purge-test") { const pre = String(b.prefix || ""); if (!/^(\+9715000000\d*|0500000012)$/.test(pre)) return J({ error: "only test prefix" }, 400); const ids = this.q("SELECT id FROM players WHERE phone LIKE ?", pre + "%").map((r) => r.id); for (const id of ids) { for (const tb of ["scores", "rpl", "msgs", "cruns", "optlog"]) this.sql.exec(`DELETE FROM ${tb} WHERE pid=?`, id); this.sql.exec("DELETE FROM players WHERE id=?", id); } this.sql.exec("DELETE FROM rooms WHERE host NOT IN (SELECT id FROM players)"); this.sql.exec("DELETE FROM visits WHERE vid LIKE 'zztest%'"); return J({ removed: ids.length }); }
    return J({ error: "not found" }, 404);
  }
}
export default { async fetch(req, env) { const u = new URL(req.url); if (req.method === "OPTIONS") return new Response(null, { headers: CORS }); if (!u.pathname.startsWith("/api/")) return J({ ok: true, app: "freij-dhafra" }); return env.HUB.get(env.HUB.idFromName("main")).fetch(req); } };
