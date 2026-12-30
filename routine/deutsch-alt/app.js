(() => {
const D = window.DATA, S = {}; D.sentences.forEach(s => S[s.id] = s);
const NEED = 3;
const TOPICS = { basic: "인사와 기본 반응", mood: "내 상태와 기분", bakery: "빵집·마트", intro: "자기소개", time: "숫자·시간" };
const store = {
  get(k, d) { try { const v = localStorage.getItem("de1_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("de1_" + k, JSON.stringify(v)); } catch (e) {} }
};
let listens = store.get("listens", {}), stars = store.get("stars", {}), en = store.get("en", true), started = store.get("started", {});
let resume = store.get("resume", null);
let tab = "today", viewDay = null, playlist = null; // playlist: {kind:'day'|'list', day, ids, title}
let pos = 0, single = null; // single: {id, kind}
const main = document.getElementById("main"), one = document.getElementById("one"), app = document.getElementById("app");
const $ = s => document.querySelector(s);

// Today's Tag stays fixed for the whole calendar day and moves to the next Tag only when the date changes.
const dateKey = () => { const n = new Date(); return n.getFullYear() + "-" + String(n.getMonth() + 1).padStart(2, "0") + "-" + String(n.getDate()).padStart(2, "0"); };
const firstOpen = () => { for (const d of D.days) if ((listens[d.day] || 0) < NEED) return d.day; return D.days[D.days.length - 1].day; };
const todayDay = () => {
  const cur = store.get("cur", null), today = dateKey();
  if (cur && cur.date === today && dayObj(cur.day)) return cur.day;
  const last = D.days[D.days.length - 1].day;
  const day = cur && dayObj(cur.day) ? Math.min(last, cur.day + 1) : firstOpen();
  store.set("cur", { day, date: today }); return day;
};
const dayObj = d => D.days.find(x => x.day === d);
const trackFile = (d, learn) => `audio/tracks/Tag${String(d).padStart(2, "0")}-${learn ? "1_Lernen" : "2_Nur_Deutsch"}.mp3`;
const clip = (id, k) => `audio/clips/${id}_${k}.mp3`;
/* German-only file = 10 sentences x 3 rounds: each finished round counts as one full listen. */
const unitLen = d => en ? (main.duration || 0) : dayObj(d).round_de;
const units = d => en ? 1 : Math.max(1, Math.round((main.duration || dayObj(d).round_de * 3) / dayObj(d).round_de));
const roundAt = (t, d) => en ? 0 : Math.min(units(d) - 1, Math.floor(t / dayObj(d).round_de));
const roundPct = (t, d) => { const L = unitLen(d); if (!L) return 0; return en ? t / L * 100 : Math.min(100, (t - roundAt(t, d) * L) / L * 100); };
function addListens(d, k) {
  if (k <= 0) return;
  const before = listens[d] || 0; listens[d] = before + k; store.set("listens", listens);
  const n = new Date(), day = n.getFullYear() + "-" + String(n.getMonth() + 1).padStart(2, "0") + "-" + String(n.getDate()).padStart(2, "0");
  const log = store.get("daylog", {}); log[day] = (log[day] || 0) + k; if (before < NEED && listens[d] >= NEED) log[day + "_done"] = 1; store.set("daylog", log);
  if (before < NEED && listens[d] >= NEED) toast(`Tag ${d} 오늘 ${NEED}회 완료! 계속 반복해서 나와요. 내일 다음 Tag로 넘어가요.`); else toast(`전체 듣기 ${Math.min(NEED, listens[d])} / ${NEED}회`);
}
// rounds already counted for the current play of the file live in resume.rc
function countRounds(t, d, ended) {
  if (!resume || resume.day !== d) return;
  const done = ended ? units(d) : (en ? 0 : Math.min(units(d), Math.floor((t + 0.3) / dayObj(d).round_de)));
  const rc = resume.rc || 0;
  if (done > rc) { resume.rc = done; store.set("resume", resume); addListens(d, done - rc); render(); }
}
const chunkFile = (c, slow) => `audio/clips/${c}${slow ? "_slow" : ""}.mp3`;
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2600); }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

/* ---------- full play (one long file per day: keeps playing with the screen off) ---------- */
function idxAt(t, d) {
  const o = dayObj(d); let arr = en ? o.t_learn : o.t_de;
  if (!en) t = t % o.round_de;
  let i = 0; for (let k = 0; k < arr.length; k++) if (t >= arr[k] - 0.05) i = k; return i;
}
function loadDay(d, fromStart) {
  playlist = { kind: "day", day: d };
  const src = trackFile(d, en);
  if (!main.src.endsWith(src)) main.src = src;
  main.loop = true; // the day's file repeats until paused
  let t = 0;
  if (!fromStart && resume && resume.day === d && resume.en === en) t = resume.t || 0;
  else resume = { day: d, en, t: 0, i: 0, rc: 0 };
  const go = () => { try { main.currentTime = t; } catch (e) {} };
  if (main.readyState >= 1) go(); else main.addEventListener("loadedmetadata", go, { once: true });
}
function playDay(d, fromStart) {
  stopOne(); loadDay(d, fromStart);
  if (!started[d]) { started[d] = new Date().toISOString().slice(0, 10); store.set("started", started); }
  main.play().catch(() => {}); setMedia(d);
}
function toggleMain(d) { if (!main.paused && playlist && playlist.day === d) main.pause(); else playDay(d, false); }
main.addEventListener("timeupdate", () => {
  if (!playlist || playlist.kind !== "day") return;
  const d = playlist.day, i = idxAt(main.currentTime, d);
  if (i !== pos) { pos = i; markNow(); }
  // looped back to the start: count what was left of the finished pass
  if (resume && resume.day === d && resume.en === en && main.currentTime + 3 < (resume.t || 0) && (resume.t || 0) > (main.duration || 0) - 6) {
    countRounds(main.duration || 0, d, true); resume.rc = 0; resume.t = 0;
  }
  const rc = resume && resume.day === d && resume.en === en ? resume.rc || 0 : 0;
  resume = { day: d, en, t: main.currentTime, i, rc }; if (!main.paused) store.set("resume", resume);
  countRounds(main.currentTime, d, false);
  const p = document.querySelector(`[data-prog="${d}"]`); if (p && main.duration) p.style.width = roundPct(main.currentTime, d) + "%";
  const rl = document.querySelector(`[data-round="${d}"]`); if (rl && !en) rl.textContent = `${roundAt(main.currentTime, d) + 1} / ${units(d)}바퀴`;
});
main.addEventListener("play", render); main.addEventListener("pause", () => { store.set("resume", resume); render(); });
main.addEventListener("ended", () => {
  if (playlist && playlist.kind === "day") {
    const d = playlist.day; countRounds(main.duration || 0, d, true);
    resume = { day: d, en, t: 0, i: 0, rc: 0 }; store.set("resume", resume);
    render();
  }
});
const saveNow = () => { if (resume) store.set("resume", resume); };
window.addEventListener("pagehide", saveNow);
document.addEventListener("visibilitychange", () => { if (document.hidden) saveNow(); else if (playlist && playlist.kind === "day" && main.src) countRounds(main.currentTime, playlist.day, main.ended); });
function setMedia(d) {
  if (!("mediaSession" in navigator)) return;
  const o = dayObj(d);
  navigator.mediaSession.metadata = new MediaMetadata({ title: `Tag ${d} · ${o.title}`, artist: en ? "학습 (+영어)" : "독일어만", album: "Deutsch A1", artwork: [{ src: "icon.png", sizes: "512x512", type: "image/png" }] });
  const seekTo = i => { const arr = en ? o.t_learn : o.t_de; const k = Math.max(0, Math.min(arr.length - 1, i)); main.currentTime = arr[k]; };
  navigator.mediaSession.setActionHandler("play", () => main.play());
  navigator.mediaSession.setActionHandler("pause", () => main.pause());
  navigator.mediaSession.setActionHandler("previoustrack", () => seekTo(idxAt(main.currentTime, d) - 1));
  navigator.mediaSession.setActionHandler("nexttrack", () => seekTo(idxAt(main.currentTime, d) + 1));
}

/* ---------- single sentence (screen on) ---------- */
let seq = [], seqI = 0;
function playSeq(files, id, kind) {
  main.pause(); main.loop = false; single = { id, kind }; seq = files; seqI = 0; one.src = seq[0]; one.play().catch(() => {}); markNow();
}
one.addEventListener("ended", () => {
  if (single && single.kind === "hard") {
    if (single.paused) return;
    const gap = hardSteps[hardK][1] * 1000; hardK++;
    hardT = setTimeout(() => { if (!single || single.kind !== "hard" || single.paused) return; if (hardK < hardSteps.length) hardPlay(); else hardGo(hardI + 1); }, gap);
    return;
  }
  seqI++; if (seqI < seq.length) { setTimeout(() => { one.src = seq[seqI]; one.play().catch(() => {}); }, 450); }
  else { single = null; markNow(); }
});
function stopOne() { one.pause(); clearTimeout(hardT); single = null; }
/* ---------- 어려운 문장: same pattern as the day files, looping until paused, no counting ---------- */
let hardT = null, hardIds = [], hardI = 0, hardSteps = [], hardK = 0;
function hardPattern(id) {
  const s = S[id];
  if (!en) return [[clip(id, "de"), 2.0], [clip(id, "de"), 2.0], [clip(id, "de"), 3.5]];
  if (s.hard) {
    const L = [[clip(id, "vslow"), 0.7], [clip(id, "en"), 1.5]];
    s.chunk_files.forEach(c => L.push([chunkFile(c, true), 1.5], [chunkFile(c, false), 1.5]));
    return L.concat([[clip(id, "de"), 2.5], [clip(id, "de"), 2.0]]);
  }
  return [[clip(id, "slow"), 0.7], [clip(id, "en"), 0.8], [clip(id, "de"), 2.5], [clip(id, "de"), 1.5]];
}
function hardMeta() {
  if (!("mediaSession" in navigator) || !hardIds.length) return;
  const s = S[hardIds[hardI]];
  navigator.mediaSession.metadata = new MediaMetadata({ title: `어려운 문장 · ${hardI + 1} / ${hardIds.length}`, artist: s.de, album: "Deutsch A1", artwork: [{ src: "icon.png", sizes: "512x512", type: "image/png" }] });
  navigator.mediaSession.setActionHandler("play", hardResume);
  navigator.mediaSession.setActionHandler("pause", hardPause);
  navigator.mediaSession.setActionHandler("previoustrack", () => hardGo(hardI - 1));
  navigator.mediaSession.setActionHandler("nexttrack", () => hardGo(hardI + 1));
}
function hardGo(i) {
  if (!hardIds.length) return;
  hardI = (i + hardIds.length) % hardIds.length; hardSteps = hardPattern(hardIds[hardI]); hardK = 0;
  single = { id: hardIds[hardI], kind: "hard", list: true }; hardMeta(); hardPlay(); markNow();
}
function hardPlay() { clearTimeout(hardT); one.src = hardSteps[hardK][0]; one.play().catch(() => {}); }
function hardPause() { clearTimeout(hardT); one.pause(); if (single) single.paused = true; render(); }
function hardResume() {
  if (!single || single.kind !== "hard") return;
  single.paused = false;
  if (hardK >= hardSteps.length) hardGo(hardI + 1); else if (one.ended || !one.currentTime) hardPlay(); else one.play().catch(() => {});
  render();
}
function startHard(ids, from) { main.pause(); main.loop = false; hardIds = ids.slice(); hardGo(from || 0); }
function playOne(id, kind) {
  const s = S[id];
  if (kind === "n") playSeq([clip(id, "de")], id, kind);
  if (kind === "s") playSeq([clip(id, "vslow")], id, kind);
  if (kind === "c") { const f = []; s.chunk_files.forEach(c => f.push(chunkFile(c, true), chunkFile(c, false))); f.push(clip(id, "de")); playSeq(f, id, kind); }
}

/* ---------- views ---------- */
function card(id, i, ctx) {
  const s = S[id], now = ctx && !main.paused && playlist && playlist.day === ctx && pos === i, mine = single && single.id === id;
  const on = k => single && single.id === id && single.kind === k;
  return `<div class="card ${now ? "now" : mine ? "one" : ""}" id="c_${id}">
  ${now ? '<span class="badge">전체 듣기 · 지금 이 문장</span>' : ""}
  <div class="row" style="align-items:flex-start"><span style="width:22px;padding-top:4px;font-size:12px;font-weight:600;color:#8A867D">${String(i + 1).padStart(2, "0")}</span>
  <div style="flex:1;display:flex;flex-direction:column;gap:2px"><span class="de">${esc(s.de)}</span><span class="en">${esc(s.en)}</span>${s.hard && s.why ? `<span class="why">어려운 소리: ${esc(s.why)}</span>` : ""}</div></div>
  <div class="btns">
   <button class="b play" data-one="${id}" data-k="n">▶ ${on("n") ? "재생 중…" : "듣기"}</button>
   <button class="b ${on("s") ? "on" : ""}" data-one="${id}" data-k="s">${on("s") ? "재생 중…" : "천천히"}</button>
   ${s.chunk_files.length ? `<button class="b ${on("c") ? "on" : ""}" data-one="${id}" data-k="c">${on("c") ? "재생 중…" : "쪼개기"}</button>` : ""}
   <button class="b star" data-star="${id}" aria-pressed="${!!stars[id]}"><svg width="16" height="16" viewBox="0 0 24 24" fill="${stars[id] ? "#F59E0B" : "none"}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>어려워요</button>
  </div></div>`;
}
function dayView(d, isToday) {
  const o = dayObj(d), n = listens[d] || 0, playing = !main.paused && playlist && playlist.day === d;
  const r = resume && resume.day === d && resume.en === en && resume.t > 1 ? resume : null;
  const label = playing ? "일시정지" : r ? `${(r.i || 0) + 1}번째부터 이어 듣기` : "듣기 시작";
  const week = d <= 5 ? 1 : 2;
  return `<div class="eyebrow">${isToday ? "오늘 · " : ""}WOCHE ${week} · TAG ${d}</div>
  ${!isToday ? `<button class="b" data-tab-go="dates" style="margin:8px 0 0">‹ 날짜별 목록</button>` : ""}
  <h1>${esc(o.title)}</h1>
  <div class="row" style="margin-top:10px"><div class="bar"><div style="width:${Math.min(n, NEED) / NEED * 100}%"></div></div><span style="font-size:13px;font-weight:600;color:var(--tealD)">전체 듣기 ${Math.min(n, NEED)} / ${NEED}회</span></div>
  <section class="player" aria-labelledby="ph"><div><h2 id="ph">① 10문장 전체 듣기</h2><div class="muted" style="color:#C9C5BB">한 번 누르면 멈출 때까지 계속 반복돼요. 화면을 꺼도 계속 나와요.</div></div>
   <div class="row"><button class="big" data-main="${d}">${playing ? "❚❚" : "▶"} ${label}</button><button class="dark" data-restart="${d}">처음부터</button></div>
   <div class="row"><div class="pbar"><div data-prog="${d}" style="width:${r ? (en ? (main.duration && playlist && playlist.day === d ? r.t / main.duration * 100 : 0) : (r.t % o.round_de) / o.round_de * 100) : 0}%"></div></div>${en ? "" : `<span data-round="${d}" style="font-size:12px;color:#C9C5BB;font-variant-numeric:tabular-nums;min-width:56px;text-align:right">${r ? Math.min(3, Math.floor(r.t / o.round_de) + 1) : 1} / 3바퀴</span>`}</div>
   <button class="switch" role="switch" aria-checked="${en}" data-en="1"><span>영어 뜻도 함께 듣기</span><span class="knob"><i></i></span></button>
  </section>
  <div class="sec"><h2>② 한 문장씩 듣고 연습하기</h2><div class="muted">카드의 버튼은 그 문장만 재생해요. 전체 듣기는 잠시 멈춰요. 잘 안 외워지는 문장만 ☆를 눌러 두세요.</div></div>
  <div class="stack">${o.ids.map((id, i) => card(id, i, d)).join("")}</div>`;
}
function datesView() {
  const t = todayDay();
  const row = d => { const o = dayObj(d), n = listens[d] || 0, done = n >= NEED, cur = d === t;
    return `<button class="li ${cur ? "cur" : ""}" data-day="${d}"><span class="dot" style="background:${done ? "#0F766E" : cur ? "#F59E0B" : "#ECE8DF"};color:${done ? "#fff" : "#1C1B19"}">${done ? "✓" : d}</span>
    <span style="flex:1;min-width:0"><span style="display:block;font-size:15px;font-weight:600">Tag ${d}${started[d] ? " · " + (+started[d].slice(5,7)) + "월 " + (+started[d].slice(8,10)) + "일" : ""}</span><span style="display:block;font-size:13px;color:var(--sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(o.title)} · ${o.ids.slice(0, 2).map(i => S[i].de).join(" · ")}…</span></span>
    <span style="font-size:12px;font-weight:600;color:${done ? "#0F766E" : "#B45309"}">${done ? "완료" : cur ? `진행 중 ${n}/${NEED}` : ""}</span></button>`; };
  return `<h1>날짜별</h1><div class="muted" style="margin-top:6px">진도 기준 · 그날 전체 듣기 ${NEED}회를 마치면 다음 날로 넘어가요</div>
  <div class="sec"><h2 style="font-size:15px">Woche 1</h2></div><div class="list">${[1, 2, 3, 4, 5].map(row).join("")}</div>
  <div class="sec"><h2 style="font-size:15px">Woche 2</h2></div><div class="list">${[6, 7, 8, 9, 10].map(row).join("")}</div>
  <div class="sec"><h2 style="font-size:15px">오프라인 저장</h2><div class="muted">지하 세탁실처럼 인터넷이 없는 곳에서 쓰려면 와이파이에서 한 번 눌러 주세요 (약 60MB).</div></div>
  <button class="b play" id="dl" style="height:48px;width:100%">10일치 전부 휴대폰에 저장</button><div class="muted" id="dlmsg" style="margin-top:8px"></div>`;
}
function topicsView() {
  return `<h1>주제별</h1><div class="muted" style="margin-top:6px">상황 하나를 골라 그 문장만 들어요</div><div class="grid" style="margin-top:16px">${Object.entries(TOPICS).map(([k, v]) => {
    const ids = D.sentences.filter(s => s.topic === k).map(s => s.id), st = ids.filter(i => stars[i]).length;
    return `<button class="tile" data-topic="${k}"><span style="font-size:15px;font-weight:600">${v}</span><span class="muted" style="margin-top:auto">${ids.length}문장${st ? ` · ☆ ${st}개` : ""}</span></button>`; }).join("")}</div>`;
}
function listView(title, ids, back) {
  const playingList = single && single.list;
  return `${back ? `<button class="b" data-tab-go="${back}">‹ 뒤로</button>` : ""}<h1 style="margin-top:8px">${esc(title)}</h1>
  ${ids.length ? `<button class="big" data-list="1" style="width:100%;margin:14px 0;flex:none">▶ ${playingList ? "재생 중…" : `이 문장들 이어 듣기 · ${ids.length}개`}</button>` : `<div class="muted" style="margin-top:12px">아직 ☆ 표시한 문장이 없어요. 문장 카드의 ☆ 어려워요를 누르면 여기에 모여요.</div>`}
  <div class="stack">${ids.map((id, i) => card(id, i, null)).join("")}</div>`;
}
let listIds = [], listTitle = "", listBack = null;
function hardView(ids) {
  const on = single && single.kind === "hard" && !single.paused, paused = single && single.kind === "hard" && single.paused;
  return `<div class="muted" style="margin-bottom:-6px">☆ 어려워요를 누른 문장이 모여요. 다시 누르면 빠져요</div><h1 style="margin-top:8px">어려운 문장</h1>
  ${ids.length ? `<section class="player" style="margin-top:14px"><div><h2>멈출 때까지 반복</h2><div class="muted" style="color:#C9C5BB">오늘 듣기와 같은 순서로 계속 이어져요. 마지막 문장 다음엔 처음으로 돌아가요.</div></div>
   <div class="row"><button class="big" data-list="1">${on ? `❚❚ 일시정지 · ${hardI + 1} / ${hardIds.length}` : paused ? `▶ ${hardI + 1}번째부터 이어 듣기` : `▶ ${ids.length}문장 반복 듣기`}</button></div>
   <button class="switch" role="switch" aria-checked="${en}" data-en="1"><span>영어 뜻도 함께 듣기</span><span class="knob"><i></i></span></button></section>`
  : `<div class="muted" style="margin-top:12px">아직 ☆ 표시한 문장이 없어요. 문장 카드의 ☆ 어려워요를 누르면 여기에 모여요.</div>`}
  <div class="stack">${ids.map((id, i) => card(id, i, null)).join("")}</div>`;
}
function render() {
  document.querySelectorAll("nav button").forEach(b => b.setAttribute("aria-current", b.dataset.tab === tab ? "page" : "false"));
  if (tab === "today") app.innerHTML = dayView(todayDay(), true);
  else if (tab === "day") app.innerHTML = dayView(viewDay, viewDay === todayDay());
  else if (tab === "dates") app.innerHTML = datesView();
  else if (tab === "topics") app.innerHTML = topicsView();
  else if (tab === "list") app.innerHTML = listView(listTitle, listIds, listBack);
  else if (tab === "hard") { listIds = D.sentences.filter(s => stars[s.id]).map(s => s.id); app.innerHTML = hardView(listIds); }
}
function markNow() { render(); const el = document.querySelector(".card.now"); if (el && tab !== "list" && !document.hidden) el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }

app.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.main) toggleMain(+b.dataset.main);
  else if (b.dataset.restart) { resume = null; store.set("resume", null); playDay(+b.dataset.restart, true); }
  else if (b.dataset.en && tab === "hard") { en = !en; store.set("en", en); main.removeAttribute("src"); if (single && single.kind === "hard") hardGo(hardI); render(); }
  else if (b.dataset.en) { const wasPlaying = !main.paused, d = playlist && playlist.day; en = !en; store.set("en", en); if (wasPlaying && d) { main.pause(); main.removeAttribute("src"); playDay(d, true); } else { main.removeAttribute("src"); render(); } }
  else if (b.dataset.one) playOne(b.dataset.one, b.dataset.k);
  else if (b.dataset.star) { const id = b.dataset.star; if (stars[id]) delete stars[id]; else stars[id] = true; store.set("stars", stars); render(); }
  else if (b.dataset.day) { viewDay = +b.dataset.day; tab = "day"; render(); scrollTo(0, 0); }
  else if (b.dataset.topic) { listIds = D.sentences.filter(s => s.topic === b.dataset.topic).map(s => s.id); listTitle = TOPICS[b.dataset.topic]; listBack = "topics"; tab = "list"; render(); scrollTo(0, 0); }
  else if (b.dataset.tabGo) { tab = b.dataset.tabGo; render(); }
  else if (b.dataset.list && tab === "hard") {
    const same = single && single.kind === "hard" && hardIds.join() === listIds.join();
    if (same && !single.paused) hardPause(); else if (same) hardResume(); else { startHard(listIds, 0); render(); }
  }
  else if (b.dataset.list) { const f = []; listIds.forEach(id => { f.push(clip(id, "de")); if (en) f.push(clip(id, "en")); f.push(clip(id, "de")); }); playSeq(f, null, "list"); single.list = true; render(); }
  else if (b.id === "dl") saveAll();
});
document.querySelector("nav").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { tab = b.dataset.tab; render(); scrollTo(0, 0); } });

async function saveAll() {
  const msg = $("#dlmsg"); if (!("caches" in window)) { msg.textContent = "이 브라우저는 오프라인 저장을 지원하지 않아요."; return; }
  const files = await (await fetch("files.js")).text(); const list = JSON.parse(files.replace(/^self\.FILES=/, "").replace(/;$/, ""));
  const c = await caches.open("de1-v2"); let n = 0;
  for (const f of list) { try { if (!(await c.match(f))) { const r = await fetch(f); if (r.ok) await c.put(f, r); } } catch (e) {} n++; if (n % 20 === 0 || n === list.length) msg.textContent = `저장 중… ${n} / ${list.length}`; }
  msg.textContent = "완료! 이제 인터넷 없이도 들을 수 있어요."; store.set("saved", true);
}
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
render();
})();
