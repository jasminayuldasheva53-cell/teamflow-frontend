#!/usr/bin/env node
/**
 * TeamFlow: katta demo ma'lumotlar generatori (users, teams, projects, tasks, comments, activities).
 *
 *   node scripts/seed-big.js              mavjud ma'lumotga QO'SHADI (avval zaxira nusxa oladi)
 *   node scripts/seed-big.js --reset      hammasini zaxiralab, noldan yaratadi (admin ham yangidan)
 *   Ixtiyoriy: --users=40  --dir=data
 *
 * MUHIM: serverni to'xtatib turib ishga tushiring, aks holda server o'z xotirasidagi
 * eski ma'lumot bilan fayllarni qayta yozib yuboradi.
 * Hamma generatsiya qilingan foydalanuvchilarning paroli: Parol12345
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || "").split("=")[1] ?? d;
const RESET = process.argv.includes("--reset");
const N_USERS = Math.max(12, Number(arg("users", 40)));
const DIR = path.resolve(process.cwd(), arg("dir", "data"));
const PASSWORD_HASH = "$2a$10$yob9da1rMoczB4YE6ZY/3urvJElYC5/DvbDGNDj5zg1D88fNiqw4i"; // Parol12345

// ---- yordamchilar ----
const rnd = (() => { let a = 20261105; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (a) => a[Math.floor(rnd() * a.length)];
const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const wpick = (pairs) => { let x = rnd() * pairs.reduce((s, p) => s + p[1], 0); for (const [v, w] of pairs) if ((x -= w) < 0) return v; return pairs[0][0]; };
const DAY = 86400000, NOW = Date.now(), iso = (t) => new Date(t).toISOString(), id = () => crypto.randomUUID();
const file = (n) => path.join(DIR, `${n}.json`);
const read = (n) => { try { const t = fs.readFileSync(file(n), "utf8").trim(); return t ? JSON.parse(t) : []; } catch (e) { if (e.code === "ENOENT") return []; throw new Error(`${n}.json o'qib bo'lmadi: ${e.message}`); } };
const write = (n, data) => { const tmp = `${file(n)}.tmp`; fs.writeFileSync(tmp, JSON.stringify(data, null, 2)); fs.renameSync(tmp, file(n)); };

// ---- kontent ----
const FIRST = ["Sardor","Jasur","Bobur","Dilshod","Aziz","Otabek","Sherzod","Rustam","Jamshid","Behzod","Nodir","Timur","Farrux","Sanjar","Doniyor","Akmal","Umid","Kamol","Malika","Dilnoza","Nigora","Madina","Zilola","Shahlo","Gulnora","Feruza","Nilufar","Laylo","Barno","Kamola","Mohira","Sevara","Zarina","Iroda","Munisa","Hilola","Ozoda","Shaxzod","Mirjalol","Lola"];
const LAST = ["Karimov","Rahimov","Yusupov","Tursunov","Abdullayev","Ergashev","Nazarov","Qodirov","Ismoilov","Hasanov","Sultonov","Mirzayev","Normatov","Saidov","Xolmatov","Ahmedov","Botirov","Davronov","Eshonov","Fayzullayev"];
const COLORS = ["#6366f1","#ec4899","#14b8a6","#f59e0b","#8b5cf6","#22d3ee","#ef4444","#10b981"];
const TEAMS = [["Backend jamoasi","Server, API va ma'lumotlar bazasi ustida ishlaydi"],["Frontend jamoasi","Veb-interfeys va foydalanuvchi tajribasi"],["Dizayn studiyasi","Brend, UI va UX dizayn"],["Marketing","Reklama, kontent va ijtimoiy tarmoqlar"],["Mobil ilova jamoasi","iOS va Android ilovalari"],["Savdo bo'limi","Mijozlar bilan ishlash va shartnomalar"],["Mijozlarni qo'llab-quvvatlash","Yordam markazi va murojaatlar"],["Ma'lumotlar tahlili","Hisobotlar, metrikalar va tahlil"]];
const PROJECTS = ["Veb-sayt yangilanishi","Mobil ilova 2.0","Admin panel","To'lov tizimi","CRM integratsiyasi","Marketing kampaniyasi","Dizayn tizimi","Ma'lumotlar ombori","Mijozlar portali","API v2","Bildirishnomalar markazi","Analitika paneli","Onboarding jarayoni","Xavfsizlik auditi","Hisobotlar moduli","Chat moduli","Kalendar moduli","Fayl ombori","Qidiruv tizimi","Lokalizatsiya","Testlarni avtomatlashtirish","CI/CD va DevOps","Brend yangilanishi","Yordam markazi"];
const AREAS = ["Login oqimi","Dashboard","Profil sahifasi","To'lov sahifasi","Qidiruv","Filtrlar","Bildirishnomalar","Hisobotlar","Eksport","Import","Parolni tiklash","Ro'yxatdan o'tish","Rollar va ruxsatlar","Kesh","Rasmlar","Mobil ko'rinish","Dark mode","Tarjimalar","Monitoring","Backup jarayoni","API hujjati","Onboarding","Narxlar sahifasi","SEO","Kontakt formasi"];
const ACTIONS = ["yozish","tuzatish","sinash","loyihalash","yaxshilash","ko'rib chiqish","optimallashtirish","hujjatlashtirish"];
const TAGS = ["frontend","backend","dizayn","bug","mobil","seo","test","devops","hujjat","xavfsizlik"];
const COMMENTS = ["Boshladim, bugun tugataman.","Dizaynni tasdiqlashingiz kerak.","Bu xato Safari'da ham takrorlanyapti.","Kod ko'rib chiqishga tayyor.","Muddatni biroz uzaytirsak bo'ladimi?","Testlar o'tdi, tekshirib ko'ring.","Mijoz yangi talab qo'shdi, ko'rib chiqamiz.","Bu qismni backend bilan kelishish kerak.","Yaxshi ish, davom eting!","Men yordam bera olaman, yozing.","Prioritetni oshirdim, shoshilinch.","Hujjatni yangiladim.","Staging'ga joyladim, sinab ko'ring.","Muammo hal bo'ldi, yopsa bo'ladi.","Qo'shimcha ma'lumot kerak, tavsifga qarang."];

// ---- ma'lumotni o'qish ----
fs.mkdirSync(DIR, { recursive: true });
const MARK = path.join(DIR, ".seed-big.json");
if (fs.existsSync(MARK) && !RESET) { console.error("Katta ma'lumot allaqachon yaratilgan. Qayta yaratish uchun: node scripts/seed-big.js --reset"); process.exit(1); }

const NAMES = ["users", "teams", "projects", "tasks", "comments", "activities"];
if (NAMES.some((n) => fs.existsSync(file(n)))) {
  const bk = path.join(DIR, `backup-${iso(NOW).replace(/[:.]/g, "-")}`); fs.mkdirSync(bk);
  for (const n of NAMES) if (fs.existsSync(file(n))) fs.copyFileSync(file(n), path.join(bk, `${n}.json`));
  console.log("Zaxira nusxa:", path.relative(process.cwd(), bk));
}
const db = Object.fromEntries(NAMES.map((n) => [n, RESET ? [] : read(n)]));
const was = Object.fromEntries(NAMES.map((n) => [n, db[n].length]));

// ---- foydalanuvchilar ----
const byEmail = new Map(db.users.map((u) => [u.email, u]));
const mkUser = (name, email, role = "user") => { const t = NOW - ri(30, 90) * DAY; return { id: id(), name, email, password: PASSWORD_HASH, role, avatarColor: pick(COLORS), createdAt: iso(t), updatedAt: iso(t), lastLoginAt: rnd() < 0.6 ? iso(NOW - ri(0, 20) * DAY) : null }; };
const ensure = (name, email, role) => { let u = byEmail.get(email); if (!u) { u = mkUser(name, email, role); db.users.push(u); byEmail.set(email, u); } return u; };
if (RESET) ensure("Admin", "admin@teamflow.uz", "admin");
const pool = [ensure("Ali Valiyev", "ali@teamflow.uz"), ensure("Vali Karimov", "vali@teamflow.uz"), ensure("Sarvinoz Aliyeva", "sarvinoz@teamflow.uz")];
const used = new Set(pool.map((u) => u.name));
for (let i = 0, guard = 0; pool.length < N_USERS && guard++ < 5000; i++) {
  const name = `${FIRST[(i * 7) % FIRST.length]} ${LAST[(i * 3 + Math.floor(i / FIRST.length)) % LAST.length]}`;
  if (used.has(name)) continue; used.add(name);
  pool.push(ensure(name, `${name.toLowerCase().replace(" ", ".")}@teamflow.uz`));
}
const uname = new Map(db.users.map((u) => [u.id, u.name]));

// ---- jamoalar, loyihalar, vazifalar, izohlar, faoliyat ----
const act = (teamId, userId, type, message, entityType, entityId, t) => db.activities.push({ id: id(), teamId, userId, type, message, entityType, entityId, createdAt: iso(t) });
let position = db.tasks.reduce((m, t) => Math.max(m, t.position ?? 0), -1) + 1;
const assigned = new Set();

TEAMS.forEach(([name, description], ti) => {
  const owner = pool[ti % pool.length];
  const others = shuffle(pool.filter((u) => u.id !== owner.id)).slice(0, ri(6, 13));
  const tCreated = NOW - ri(50, 85) * DAY;
  const team = { id: id(), name, description, ownerId: owner.id, inviteCode: crypto.randomBytes(4).toString("hex").toUpperCase(),
    members: [{ userId: owner.id, role: "owner", joinedAt: iso(tCreated) }, ...others.map((u, i) => ({ userId: u.id, role: i < 2 ? "admin" : "member", joinedAt: iso(tCreated + ri(1, 20) * DAY) }))],
    createdAt: iso(tCreated), updatedAt: iso(tCreated) };
  db.teams.push(team); team.members.forEach((m) => assigned.add(m.userId));
  act(team.id, owner.id, "team.created", `${owner.name} "${name}" jamoasini yaratdi`, "team", team.id, tCreated);
  team.members.slice(1).forEach((m) => act(team.id, m.userId, "member.joined", `${uname.get(m.userId)} jamoaga qo'shildi`, "team", team.id, Date.parse(m.joinedAt)));
  const memberIds = team.members.map((m) => m.userId);

  for (let pi = 0; pi < ri(3, 6); pi++) {
    const pName = PROJECTS[(ti * 3 + pi) % PROJECTS.length];
    const status = wpick([["active", 70], ["completed", 20], ["archived", 10]]);
    const creator = pick(memberIds), pCreated = tCreated + ri(1, 25) * DAY;
    const project = { id: id(), teamId: team.id, name: pName, description: `${pName}: ${name.toLowerCase()} uchun`, status, color: pick(COLORS),
      dueDate: iso(NOW + ri(-15, 60) * DAY), createdBy: creator, createdAt: iso(pCreated), updatedAt: iso(Math.min(NOW, pCreated + ri(0, 20) * DAY)) };
    db.projects.push(project);
    act(team.id, creator, "project.created", `${uname.get(creator)} "${pName}" loyihasini yaratdi`, "project", project.id, pCreated);
    const dist = status === "completed" ? [["done", 90], ["review", 10]] : status === "archived" ? [["done", 60], ["todo", 40]] : [["todo", 30], ["in_progress", 25], ["review", 15], ["done", 30]];

    for (let k = 0; k < ri(18, 45); k++) {
      const st = wpick(dist), created = Math.max(pCreated, NOW - ri(2, 70) * DAY);
      const done = st === "done", doneAt = done ? created + ri(1, Math.max(2, Math.floor((NOW - created) / DAY))) * DAY : null;
      const by = pick(memberIds), title = `${pick(AREAS)}: ${pick(ACTIONS)}`;
      const task = { id: id(), projectId: project.id, title, description: rnd() < 0.5 ? `${title}. Tafsilotlar loyiha hujjatida.` : "", status: st,
        priority: wpick([["low", 25], ["medium", 40], ["high", 25], ["urgent", 10]]), assigneeId: rnd() < 0.85 ? pick(memberIds) : null,
        dueDate: iso(done ? doneAt - ri(0, 3) * DAY : NOW + ri(-10, 30) * DAY), tags: shuffle(TAGS).slice(0, ri(1, 2)), position: position++, createdBy: by,
        createdAt: iso(created), updatedAt: iso(Math.min(NOW, doneAt ?? created + ri(0, 10) * DAY)), completedAt: done ? iso(Math.min(NOW, doneAt)) : null };
      db.tasks.push(task);
      act(team.id, by, "task.created", `${uname.get(by)} "${title}" vazifasini yaratdi`, "task", task.id, created);
      if (done) act(team.id, task.assigneeId || by, "task.completed", `${uname.get(task.assigneeId || by)} "${title}" vazifasini bajardi`, "task", task.id, Math.min(NOW, doneAt));
      if (rnd() < 0.45) for (let c = 0; c < ri(1, 5); c++) {
        const u = pick(memberIds), t = Math.min(NOW, created + ri(0, 20) * DAY + ri(0, DAY));
        db.comments.push({ id: id(), taskId: task.id, userId: u, text: pick(COMMENTS), createdAt: iso(t), updatedAt: iso(t), edited: rnd() < 0.1 });
        act(team.id, u, "comment.created", `${uname.get(u)} "${title}" vazifasiga izoh qoldirdi`, "task", task.id, t);
      }
    }
  }
});
// jamoasiz qolgan foydalanuvchilarni tasodifiy jamoaga a'zo qilamiz
for (const u of pool) if (!assigned.has(u.id)) { const team = pick(db.teams.slice(-TEAMS.length)); team.members.push({ userId: u.id, role: "member", joinedAt: iso(NOW - ri(1, 30) * DAY) }); }
db.activities.sort((a, b) => a.createdAt.localeCompare(b.createdAt));

for (const n of NAMES) write(n, db[n]);
fs.writeFileSync(MARK, JSON.stringify({ at: iso(NOW), reset: RESET }, null, 2));
console.log("Tayyor. Qo'shildi:", NAMES.map((n) => `${n} +${db[n].length - was[n]}`).join(", "));
console.log("Jami:", NAMES.map((n) => `${n} ${db[n].length}`).join(", "));
console.log("Hamma yangi foydalanuvchi paroli: Parol12345 (masalan ali@teamflow.uz)");
