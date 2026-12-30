// Deutsch A1: the study part of the routine's German section. Progress lives in this browser (localStorage).
"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = "deutsch-a1-v1", STEPDAYS = [1, 3, 7, 14], MAXREVIEW = 40;
const fake = new URLSearchParams(location.search).get("date"); // ?date=2026-12-30 previews another day
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const today = () => fake || iso(new Date());
const plus = (n) => { const d = new Date(today() + "T12:00"); d.setDate(d.getDate() + n); return iso(d); };
let mem = null;
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const S = load() || { cards: {}, days: {}, review: {} };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { mem = S; } };
const WORDS = Object.fromEntries(DAYS.flatMap((d) => d.words).map((w) => [w.id, w]));
// sentences marked ☆: they loop on the listening page
const HARD = "deutsch-a1-hard", hard = () => { try { return JSON.parse(localStorage.getItem(HARD)) || []; } catch { return []; } };
const starBtn = (id) => `<button class="btn alt star" data-star="${id}" aria-pressed="${hard().includes(id)}">${hard().includes(id) ? "★ 어려운 문장" : "☆ 어려워요"}</button>`;
addEventListener("click", (e) => { const b = e.target.closest?.("[data-star]"); if (!b) return; const h = hard(), id = b.dataset.star, on = !h.includes(id); try { localStorage.setItem(HARD, JSON.stringify(on ? [...h, id] : h.filter((x) => x !== id))); } catch {} b.setAttribute("aria-pressed", on); b.textContent = on ? "★ 어려운 문장" : "☆ 어려워요"; });
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const art = (de) => { const m = /^(der|die|das) (.+)/.exec(de); return m ? `<span class="${m[1]}">${m[1]}</span> ${m[2]}` : de; };

// ---- sound: clips are fetched once and kept in memory
const clips = {}, player = new Audio(); let seq = 0;
const clip = (id) => clips[id] ||= fetch(`audio/${id}.mp3`).then((r) => { if (!r.ok) throw 0; return r.blob(); }).then((b) => URL.createObjectURL(b)).catch(() => { delete clips[id]; return null; });
async function play(...ids) {
  const me = ++seq; player.pause();
  for (const id of ids) {
    const u = await clip(id); if (me !== seq) return; if (!u) continue;
    player.src = u;
    try { await player.play(); } catch { return; }
    await new Promise((r) => { player.onended = r; player.onpause = () => player.ended || r(); });
    if (me !== seq) return;
  }
}
// iPhone only lets a page play sound after a tap: open the player on the first one
addEventListener("click", () => { if (player.src) return; player.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA="; player.play().catch(() => {}); }, { capture: true, once: true });
const touch = matchMedia("(hover: none)").matches;
const stop = () => { seq++; player.pause(); };

// ---- which day is it
const finished = (n) => !!S.days[n]?.finished;
function current() {
  const next = DAYS.find((d) => !finished(d.n));
  const last = [...DAYS].reverse().find((d) => finished(d.n));
  if (last && S.days[last.n].finished === today()) return last;          // finished today: stay on it
  return next || null;                                                    // null: only reviews are left
}
const due = () => Object.entries(S.cards).filter(([id, c]) => WORDS[id] && c.due <= today() && c.last !== today()).sort((a, b) => a[1].box - b[1].box || (a[1].due < b[1].due ? -1 : 1)).map(([id]) => id);
let day = current(), reviewSet = due().slice(0, MAXREVIEW);
const rec = () => day ? (S.days[day.n] ||= { done: {}, score: {}, wrong: [] }) : { done: {}, score: {}, wrong: [] };
const STEPS = () => [
  ...(reviewSet.length || S.review.date === today() ? [["review", "복습", 12]] : []),
  ...(day ? [["words", day.cover ? "단어 점검" : "새 단어", 10], ["rule", "오늘의 규칙", 5], ["read", "읽기", 10], ["listen", "듣기", 8], ["write", "쓰기", 7], ["speak", "말하기", 8]] : []), ["end", "마무리", 0]];
const isDone = (k) => k === "review" ? S.review.date === today() : k === "end" ? !!(day && finished(day.n)) : !!rec().done[k];
let step = null, keys = {};
const PARTS = ["words", "rule", "read", "listen", "write", "speak"];
const progress = (n) => finished(n) ? PARTS.length : PARTS.filter((k) => S.days[n]?.done[k]).length;
const daysDone = () => PLAN.filter((_, i) => finished(i + 1)).length;
const bar = (v, of, label) => `<div class="prog" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${of}" aria-valuenow="${v}"><i style="width:${100 * v / of}%"></i></div>`;
function nav() {
  const p = day ? progress(day.n) : 0, all = daysDone();
  $("#nav").innerHTML = `<h1><a href="../">Deutsch A1</a></h1><button id="days" ${step === "plan" ? 'aria-current="page"' : ""}><span>${day ? `${day.n}일차` : "전체 일정"}<span class="t">${day ? day.title : ""}</span></span><small>${all} / ${PLAN.length}일</small></button>
    ${day ? `<div class="today"><span>${finished(day.n) ? `${day.n}일차 완료` : `오늘 ${p} / ${PARTS.length}`}</span>${bar(p, PARTS.length, "오늘 진행")}</div>` : ""}`
    + STEPS().map(([k, t, m]) => `<button data-s="${k}" class="${isDone(k) ? "done" : ""}" ${k === step ? 'aria-current="step"' : ""}><span class="dot">${isDone(k) ? "✓" : ""}</span>${t}${m ? `<small>${m}분</small>` : ""}</button>`).join("");
  $$("#nav [data-s]").forEach((b) => b.onclick = () => go(b.dataset.s)); $("#days").onclick = () => go("plan");
  const c = $("#nav [aria-current]"), n = $("#nav"); if (c && n.scrollWidth > n.clientWidth) n.scrollLeft = c.offsetLeft - (n.clientWidth - c.offsetWidth) / 2;
}
const openDay = (n) => { day = DAYS.find((d) => d.n === n) || day; rec(); go((STEPS().find(([k]) => k !== "review" && !isDone(k)) || STEPS().find(([k]) => k !== "review"))[0]); };
function view(html, k = {}) { $("#main").innerHTML = html; keys = k; }
// Every screen worth returning to is a history entry, so the browser's Back shows the screen before it.
let quiet = false;
const mark = (st) => { if (!quiet) history.pushState({ ...st, d: day?.n }, ""); };
function go(k, st) { stop(); stopRec(); step = k; if (!st) mark({ s: k }); nav(); VIEWS[k](st || {}); scrollTo(0, 0); }
addEventListener("popstate", (e) => { const st = e.state; if (!st) return; if (st.d && st.d !== day?.n) day = DAYS.find((d) => d.n === st.d) || day; if (st.s !== "plan" && !STEPS().some(([k]) => k === st.s)) return; quiet = true; try { go(st.s, st); } finally { quiet = false; } });
function done(k, score) { if (k === "review") S.review = { date: today(), score }; else { rec().done[k] = true; if (score) rec().score[k] = score; } save(); if (day && !finished(day.n) && progress(day.n) === PARTS.length) return go("end"); const l = STEPS().map((s) => s[0]); go(l[l.indexOf(k) + 1]); }
const nextBtn = (t = "다음") => `<button class="btn" id="next">${t} <kbd>Enter</kbd></button>`;
document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
  const typing = e.target.matches?.("input,textarea");
  if (e.key === "Enter") { const n = $("#next"); if (n && !n.disabled) { e.preventDefault(); n.click(); } return; }
  if (typing) return;
  if (e.key === "ArrowLeft" && $("#prev")) { e.preventDefault(); $("#prev").click(); }
  else if (e.key === " " && keys.space) { e.preventDefault(); if (!e.repeat) keys.space(); }
  else if (/^[1-9]$/.test(e.key) && keys.pick) keys.pick(+e.key - 1);
});

// ---- quiz engine: a wrong card comes back at the end until it is right
function quiz(ids, { mode, title, onFirst, onEnd, offset = 0, total = 0 }) {
  const queue = ids.map((id) => ({ id, first: true })), first = {}; let i = 0;
  const pool = Object.values(WORDS);
  const ask = () => {
    if (i >= queue.length) return onEnd(first);
    const { id, first: isFirst } = queue[i], w = WORDS[id], toDe = (typeof mode === "function" ? mode(id) : mode) === "de";
    let opts;
    if (toDe) {
      const m = /^(der|die|das) (.+)/.exec(w.de), o = [w.de];
      if (m) o.push(shuffle(["der", "die", "das"].filter((a) => a !== m[1]))[0] + " " + m[2]);   // article trap
      const like = shuffle(pool.filter((x) => x.id !== id && x.en !== w.en && /^(der|die|das) /.test(x.de) === !!m));
      for (const x of [...like, ...shuffle(pool.filter((x) => x.en !== w.en))]) if (o.length < 4 && !o.includes(x.de)) o.push(x.de);
      opts = shuffle(o);
    } else opts = shuffle([w.en, ...shuffle(pool.filter((x) => x.id !== id && x.en !== w.en)).slice(0, 3).map((x) => x.en)]);
    const right = toDe ? w.de : w.en;
    let answered = false;
    view(`<div class="bar"><i style="width:${100 * (offset + Math.min(i, ids.length)) / (total || ids.length)}%"></i></div><p class="lead">${title}${isFirst ? "" : " (틀린 단어 다시)"}</p>
      <p class="word">${toDe ? w.en : art(w.de)}</p>
      <div class="opts">${opts.map((o, n) => `<button class="opt"><kbd>${n + 1}</kbd><span>${o}</span></button>`).join("")}</div>
      <div class="fb" id="fb" aria-live="polite"></div><div class="row"><button class="btn" id="next" disabled>다음 <kbd>Enter</kbd></button>${toDe ? "" : `<button class="btn alt" id="snd">다시 듣기 <kbd>Space</kbd></button>`}</div>`);
    const pick = (n) => {
      if (answered || n >= opts.length) return; answered = true;
      const ok = opts[n] === right;
      $$(".opt").forEach((b, m) => { b.disabled = true; if (opts[m] === right) b.classList.add("ok"); else if (m === n) b.classList.add("no"); });
      if (isFirst) { first[id] = ok; onFirst?.(id, ok); }
      if (!ok) queue.push({ id, first: false });
      $("#fb").innerHTML = `<span class="${ok ? "good" : "bad"}">${ok ? "맞았습니다." : "정답: " + (toDe ? art(w.de) : w.en)}</span> ${w.ex} <span class="en">${w.exen}</span>`;
      $("#next").disabled = false; play(id, id + "x");
    };
    keys = { pick, space: () => play(id) };
    $$(".opt").forEach((b, n) => b.onclick = () => pick(n));
    $("#next").onclick = () => { i++; ask(); };
    if (!toDe) { $("#snd").onclick = keys.space; play(id); } else stop();
  };
  ask();
}
const RF = ["Richtig", "Falsch"];
const markWrong = (id) => { const r = rec(); if (!r.wrong.includes(id)) r.wrong.push(id); save(); };
const pct = (o) => { const v = Object.values(o); return [v.filter(Boolean).length, v.length]; };

const VIEWS = {
  plan() {
    const all = daysDone(), next = DAYS.find((d) => !finished(d.n)), wd = "일월화수목금토", weeks = [];
    PLAN.forEach(([dt, t], i) => { const d = new Date(dt + "T12:00"); if (!i || d.getDay() === 1) weeks.push([]); weeks.at(-1).push({ n: i + 1, t, d }); });
    view(`<h2>${all === PLAN.length ? "A1 과정을 모두 마쳤습니다" : "전체 일정"}</h2><p class="lead">${all === PLAN.length ? "모의시험 점수를 확인하고 A2로 넘어가세요." : `평일 ${PLAN.length}일 과정입니다. 주말은 쉽니다.`}</p>
      <div class="allprog"><b>${all} / ${PLAN.length}일 완료</b><span>${Math.round(100 * all / PLAN.length)}%</span>${bar(all, PLAN.length, "전체 진행")}</div>
      ${weeks.map((w, i) => `<h3>${i + 1}주</h3><div class="plan">${w.map(({ n, t, d }) => { const has = DAYS.some((x) => x.n === n), p = progress(n), fin = finished(n);
        return `<button class="day${fin ? " fin" : ""}${next?.n === n ? " now" : ""}" data-n="${n}" ${has ? "" : "disabled"}><span class="dd">${d.getMonth() + 1}/${d.getDate()} ${wd[d.getDay()]}</span><b>${n}일차</b><span class="tt">${t}</span><span class="state">${fin ? "✓ 완료" : !has ? "준비 중" : p ? `${p} / ${PARTS.length} 진행 중` : "시작 전"}</span>${has && !fin && p ? bar(p, PARTS.length, `${n}일차 진행`) : ""}</button>`; }).join("")}</div>`).join("")}`);
    $$(".day").forEach((b) => b.onclick = () => openDay(+b.dataset.n));
  },

  review() {
    if (S.review.date === today() && !reviewSet.length) return view(`<h2>오늘 복습은 끝났습니다</h2><p class="lead">${S.review.score ? `${S.review.score[1]}개 중 ${S.review.score[0]}개를 바로 맞혔습니다.` : ""}</p>${nextBtn()}`), $("#next").onclick = () => go(day ? "words" : "end");
    view(`<h2>복습 ${reviewSet.length}개</h2><p class="lead">잊은 것이 있어도 괜찮습니다. 틀린 단어는 끝에 한 번 더 나오고, 내일 다시 나옵니다.</p>${nextBtn("시작")}`);
    $("#next").onclick = () => quiz(shuffle(reviewSet), {
      mode: (id) => (S.cards[id].box % 2 ? "de" : "en"), title: "뜻이 맞는 것을 고르세요",
      onFirst(id, ok) {
        const c = S.cards[id]; c.box = ok ? Math.min(c.box + 1, STEPDAYS.length - 1) : 0; c.due = plus(STEPDAYS[c.box]); c.last = today(); if (!ok) c.miss = (c.miss || 0) + 1;
        if (!ok) { S.review.wrong = [...new Set([...(S.review.wrongDate === today() ? S.review.wrong || [] : []), id])]; S.review.wrongDate = today(); }
        save();
      },
      onEnd(f) { const w = S.review.wrongDate === today() ? S.review.wrong : []; reviewSet = []; const sc = pct(f); S.review = { date: today(), score: sc, wrong: w, wrongDate: today() }; save(); const l = STEPS().map((s) => s[0]); go(l[l.indexOf("review") + 1]); },
    });
  },

  words(st) {
    if (day.cover) { // review day: up to 30 earlier words, the shakiest first
      const all = DAYS.filter((d) => day.cover.includes(d.n)).flatMap((d) => d.words), rank = (w) => { const c = S.cards[w.id]; return c ? c.box - (c.miss || 0) : -9; };
      const ids = shuffle(all).sort((a, b) => rank(a) - rank(b)).slice(0, 30).map((w) => w.id);
      view(`<h2>단어 점검 ${ids.length}개</h2><p class="lead">${day.cover[0]}~${day.cover.at(-1)}일차 단어 ${all.length}개 중에서 자주 틀린 것부터 나옵니다. 새 단어는 없습니다. 틀려도 괜찮습니다. 끝에 한 번 더 나옵니다.</p>${nextBtn("시작")}`);
      $("#next").onclick = () => quiz(shuffle(ids), { mode: (id) => S.cards[id]?.box ? "de" : "en", title: "맞는 것을 고르세요",
        onFirst(id, ok) { if (!ok) markWrong(id); const c = S.cards[id] ||= { box: 0, due: plus(1), last: today() }; if (!ok) { c.box = 0; c.due = plus(1); c.miss = (c.miss || 0) + 1; } save(); }, onEnd: (f) => done("words", pct(f)) });
      return;
    }
    const ws = day.words, G = 5, total = ws.length * 2, r = rec(); let tested = r.done.words ? ws.length : r.tested || 0;   // tested: how many words have had their check
    ws.forEach((w) => { clip(w.id); clip(w.id + "x"); });
    const learn = (i) => {
      const w = ws[i], back = i < tested, from = history.state?.s === "words" ? history.state.i : null;
      mark({ s: "words", i, from }); if (!r.done.words) { r.at = i; save(); }
      view(`<div class="bar"><i style="width:${100 * tested / total}%"></i></div><p class="lead">새 단어 ${i + 1} / ${ws.length}. ${back ? "이미 확인한 단어입니다." : "듣고 소리 내어 따라 하세요."}</p>
        <p class="word">${art(w.de)}</p><p class="mean">${w.en}</p><p class="ex">${w.ex}</p><p class="en">${w.exen}</p>
        <div class="row" style="margin-top:28px">${i ? `<button class="btn alt" id="prev">이전 <kbd>←</kbd></button>` : ""}${nextBtn()}<button class="btn alt" id="snd">다시 듣기 <kbd>Space</kbd></button><button class="btn alt" id="slow">예문 천천히</button>${starBtn(w.id)}</div>`, { space: () => play(w.id, w.id + "x") });
      $("#snd").onclick = keys.space; $("#slow").onclick = () => play(w.id + "s"); keys.space();
      if (i) $("#prev").onclick = () => history.state?.from === i - 1 ? history.back() : learn(i - 1);
      $("#next").onclick = () => {
        const end = i + 1;
        if (back || (end % G && end < ws.length)) return learn(end);
        const from = i - i % G; mark({ s: "words", i });
        quiz(shuffle(ws.slice(from, end).map((x) => x.id)), { mode: "en", title: "방금 본 단어입니다. 뜻을 고르세요", offset: from, total, onFirst: (id, ok) => ok || markWrong(id), onEnd() { tested = r.tested = end; save(); end < ws.length ? learn(end) : final(); } });
      };
    };
    const final = () => { mark({ s: "words", final: true }); view(`<h2>이제 거꾸로 해 봅니다</h2><p class="lead">영어를 보고 독일어를 고릅니다. 명사는 der, die, das까지 맞아야 합니다.</p>${nextBtn("시작")}`);
      $("#next").onclick = () => quiz(shuffle(ws.map((w) => w.id)), { mode: "de", title: "독일어로 고르세요", offset: ws.length, total,
        onFirst: (id, ok) => { if (!ok) markWrong(id); S.cards[id] ||= { box: 0, due: plus(1), last: today() }; save(); }, onEnd: (f) => done("words", pct(f)) }); };
    if (st.final && tested >= ws.length) return final();
    if (st.i != null) return learn(Math.min(st.i, tested + G - 1, ws.length - 1));
    const at = r.done.words ? 0 : r.at || 0;
    view(`<h2>새 단어 ${ws.length}개</h2><p class="lead">다섯 개씩 보고 바로 확인합니다. 오늘 다 외우지 못해도 내일 복습에 다시 나옵니다.</p>
      <p class="note">명사는 색으로 구분합니다. <b class="der">der</b> 남성, <b class="die">die</b> 여성, <b class="das">das</b> 중성. 관사까지 한 단어로 외우세요.</p>${nextBtn(at || st.final ? "이어서 하기" : "시작")}`);
    $("#next").onclick = () => !r.done.words && tested >= ws.length ? final() : learn(at);
  },

  rule() {
    const r = day.rule; let k = 0, ok = 0;
    view(`<h2>${r.title}</h2><p class="lead">${r.note}</p><table><tr>${r.head.map((h) => `<th>${h}</th>`).join("")}</tr>${r.rows.map((x) => `<tr>${x.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table><div style="margin-top:28px">${nextBtn(`확인 문제 ${r.drill.length}개`)}</div>`);
    const ask = () => { const d = r.drill[k]; let a = false;
      view(`<div class="bar"><i style="width:${100 * k / r.drill.length}%"></i></div><p class="word" style="font-size:34px">${d.q}</p><p class="en">${d.en}</p><div class="opts">${d.o.map((o, n) => `<button class="opt"><kbd>${n + 1}</kbd><span>${o}</span></button>`).join("")}</div><div class="fb" id="fb" aria-live="polite"></div><button class="btn" id="next" disabled>다음 <kbd>Enter</kbd></button>`);
      const pick = (n) => { if (a || n >= d.o.length) return; a = true; if (n === d.a) ok++; $$(".opt").forEach((b, m) => { b.disabled = true; if (m === d.a) b.classList.add("ok"); else if (m === n) b.classList.add("no"); }); $("#fb").innerHTML = `<span class="${n === d.a ? "good" : "bad"}">${d.q.replace("___", d.o[d.a])}</span>`; $("#next").disabled = false; };
      keys = { pick }; $$(".opt").forEach((b, n) => b.onclick = () => pick(n)); $("#next").onclick = () => ++k < r.drill.length ? ask() : done("rule", [ok, r.drill.length]); };
    $("#next").onclick = () => { mark({ s: "rule", sub: 1 }); ask(); };
  },

  read() {
    const r = day.read, ans = Array(r.items.length).fill(null); let checked = false;
    view(`<h2>${r.title}</h2><p class="lead">시험과 같은 형식입니다. ${r.lead} 모르는 문장은 누르면 뜻이 나오고, 다시 누르면 숨겨집니다.</p><div class="row" style="margin:-8px 0 20px"><button class="btn alt" id="all">전체 뜻 보기</button></div>
      ${r.texts.map((t, i) => `<div class="split" style="margin-bottom:24px"><article class="mail">${`<header>${t.head}</header>`}${t.lines.map((l, k) => `<p id="t${i}l${k}" class="tap" role="button" tabindex="0" aria-expanded="false"><span lang="de">${l[0]}</span><span class="en tr" lang="en" hidden>${l[1]}</span></p>`).join("")}</article><div>${r.items.map((q, n) => q.t !== i ? "" : `<div class="item" id="q${n}"><p class="tap" role="button" tabindex="0" aria-expanded="false"><span lang="de">${n + 1}. ${q.q}</span><span class="en tr" lang="en" hidden>${q.en}</span></p><div class="rf"><button class="opt" data-i="${n}" data-v="0">${(q.o || RF)[0]}</button><button class="opt" data-i="${n}" data-v="1">${(q.o || RF)[1]}</button></div><div class="why"></div></div>`).join("")}</div></div>`).join("")}
      <details><summary>모르는 단어 보기</summary><ul class="plain">${r.help.map((h) => `<li>${h[0]}: ${h[1]}</li>`).join("")}</ul></details>
      <div class="row" style="margin-top:20px"><button class="btn" id="next" disabled>채점 <kbd>Enter</kbd></button><span id="sc" aria-live="polite"></span></div>`);
    const tr = (p, on) => { $(".tr", p).hidden = !on; p.setAttribute("aria-expanded", on); };
    const label = () => { $("#all").textContent = $$(".tap").every((p) => !$(".tr", p).hidden) ? "전체 뜻 숨기기" : "전체 뜻 보기"; };
    const showAll = (on) => { $$(".tap").forEach((p) => tr(p, on)); label(); };
    $$(".tap").forEach((p) => { p.onclick = () => { if (String(getSelection())) return; tr(p, $(".tr", p).hidden); label(); }; p.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); p.click(); } }; });
    $("#all").onclick = () => showAll($$(".tap").some((p) => $(".tr", p).hidden));
    const set = (i, v) => { if (checked) return; ans[i] = v; $$(`#q${i} .opt`).forEach((b) => { b.classList.toggle("sel", +b.dataset.v === v); b.setAttribute("aria-pressed", +b.dataset.v === v); }); $("#next").disabled = ans.includes(null); };
    $$(".rf .opt").forEach((b) => b.onclick = () => set(+b.dataset.i, +b.dataset.v));
    keys = { pick: (n) => { const i = ans.indexOf(null); if (i >= 0 && n < 2) set(i, n); } };
    $("#next").onclick = () => {
      const n = r.items.filter((q, i) => ans[i] === q.a).length;
      if (checked) return done("read", [n, r.items.length]);
      checked = true;
      showAll(true);
      r.items.forEach((q, i) => { $$(`#q${i} .opt`).forEach((b) => { b.disabled = true; b.classList.remove("sel"); if (+b.dataset.v === q.a) b.classList.add("ok"); else if (+b.dataset.v === ans[i]) b.classList.add("no"); });
        $(`#q${i} .why`).innerHTML = `<p>${q.why}</p>`; const s = $(`#t${q.t}l${q.l} span`); s.innerHTML = `<mark>${s.innerHTML}</mark>`; });
      $("#sc").innerHTML = `<b>${n} / ${r.items.length}</b> 노란색이 답의 근거입니다.`; if (touch) scrollTo({ top: 0, behavior: "smooth" }); $("#next").innerHTML = "다음 <kbd>Enter</kbd>";
    };
  },

  listen() {
    let k = 0, ok = 0; const plays = day.plays || 2;
    view(`<h2>${day.listenTitle}</h2><p class="lead">시험처럼 ${plays === 1 ? "한 번만" : "두 번까지"} 들을 수 있습니다. 먼저 질문을 읽고 재생하세요.</p>${nextBtn("시작")}`);
    const ask = () => { const d = day.listen[k]; let left = plays, a = false;
      view(`<div class="bar"><i style="width:${100 * k / day.listen.length}%"></i></div><p class="word" style="font-size:32px">${d.q}</p><p class="en">${d.en}</p><div class="row" style="margin-top:20px"><button class="btn alt" id="snd"></button></div>
        <div class="opts">${d.o.map((o, n) => `<button class="opt"><kbd>${n + 1}</kbd><span>${o}</span></button>`).join("")}</div><div id="fb" aria-live="polite"></div><button class="btn" id="next" disabled>다음 <kbd>Enter</kbd></button>`);
      const lab = () => { $("#snd").innerHTML = a ? "다시 듣기 <kbd>Space</kbd>" : `재생 (${left}번 남음) <kbd>Space</kbd>`; $("#snd").disabled = !a && !left; };
      const snd = () => { if (!a) { if (!left) return; left--; } play(d.id); lab(); };
      const pick = (n) => { if (a || n >= d.o.length) return; if (left === plays) { $("#fb").innerHTML = "<p>먼저 들어 보세요.</p>"; return; } a = true; if (n === d.a) ok++;
        $$(".opt").forEach((b, m) => { b.disabled = true; if (m === d.a) b.classList.add("ok"); else if (m === n) b.classList.add("no"); });
        $("#fb").innerHTML = `<p class="${n === d.a ? "good" : "bad"}">${n === d.a ? "맞았습니다." : "정답: " + d.o[d.a]}</p><p>${d.why}</p><ul class="plain" style="margin-bottom:20px">${d.script.map((s) => `<li><b>${s[0]}:</b> ${s[1]} <span class="en">${s[2]}</span></li>`).join("")}</ul>`; $("#next").disabled = false; lab(); };
      keys = { pick, space: snd }; $("#snd").onclick = snd; lab(); $$(".opt").forEach((b, n) => b.onclick = () => pick(n));
      $("#next").onclick = () => { stop(); ++k < day.listen.length ? ask() : done("listen", [ok, day.listen.length]); }; };
    $("#next").onclick = () => { mark({ s: "listen", sub: 1 }); ask(); };
  },

  // Two separate exercises, each repeatable. st.sub: "form" or "intro"
  write(st) {
    const forms = day.write.forms, s = day.memo.items, mt = day.memo.title, r = rec(), W = r.w ||= {};
    const norm = (x) => x.toLowerCase().replace(/ß/g, "ss").replace(/[.,!?]/g, "").replace(/\s+/g, " ").trim(), tight = (x) => norm(x).replace(/ /g, "");
    const uml = `<div class="row uml" style="margin:14px 0">${[..."äöüß"].map((c) => `<button type="button" aria-label="${c} 입력">${c}</button>`).join("")}<span class="en">자판에 없는 글자는 눌러서 넣으세요</span></div>`;
    const field = (id) => `<input type="text" id="${id}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">`;
    const wire = () => { const all = $$("input[type=text]:not(:disabled)"); let last = all[0]; all.forEach((i) => i.onfocus = () => last = i); $$(".uml button").forEach((b) => { b.onmousedown = (e) => e.preventDefault(); b.onclick = () => { last.setRangeText(b.textContent, last.selectionStart, last.selectionEnd, "end"); last.focus(); }; }); if (!touch) last.focus(); };
    const open = (sub) => { mark({ s: "write", sub }); sub === "form" ? form() : intro(); scrollTo(0, 0); };
    const saveTry = (k, n, of) => { const x = W[k] ||= { tries: 0, best: [0, of] }; x.tries++; if (n / of >= x.best[0] / x.best[1]) x.best = [n, of]; if (W.form && W.intro) { r.done.write = true; r.score.write = [W.form.best[0] + W.intro.best[0], W.form.best[1] + W.intro.best[1]]; } save(); nav(); };
    const after = (k, extra = "") => { // buttons once an exercise is checked
      const other = k === "form" ? "intro" : "form", end = W[other];
      $("#acts").innerHTML = `<button class="btn alt" id="again">${k === "form" ? "다른 문제로 다시" : "처음부터 다시"}</button>${extra}${nextBtn(end ? "쓰기 끝내기" : other === "intro" ? "문장 쓰기로" : "서식 채우기로")}`;
      $("#again").onclick = () => open(k); $("#next").onclick = () => end ? done("write", r.score.write) : open(other);
    };
    const menu = () => {
      const info = [["form", "서식 채우기", "글을 읽고 필요한 정보를 찾아 서식에 씁니다. 시험 쓰기 1부입니다. 할 때마다 다른 사람의 문제가 나옵니다."], ["intro", mt, `영어를 보고 문장 ${s.length}개를 독일어로 씁니다. 말하기에서도 그대로 쓰는 문장입니다.`]];
      view(`<h2>쓰기</h2><p class="lead">두 가지를 따로, 원하는 만큼 여러 번 할 수 있습니다.</p><div class="two">${info.map(([k, t, d]) => `<button class="ex2" data-w="${k}"><b>${t}</b><span>${d}</span><span class="state">${W[k] ? `✓ ${W[k].tries}번 했습니다. 최고 ${W[k].best[0]} / ${W[k].best[1]}` : "아직 안 했습니다"}</span><span class="go">${W[k] ? "다시 하기" : "시작"}</span></button>`).join("")}</div>${W.form && W.intro ? nextBtn("쓰기 끝내기") : ""}`);
      $$(".ex2").forEach((b) => b.onclick = () => open(b.dataset.w)); if ($("#next")) $("#next").onclick = () => done("write", r.score.write);
    };
    const form = () => {
      const w = forms[(W.form?.tries || 0) % forms.length];
      view(`<h2>서식 채우기</h2><p class="lead">대신 서식을 채워 주세요. 필요한 정보는 모두 아래 글에 있습니다.</p><div class="split"><div class="mail" lang="de">${w.info.map((p) => `<p>${p}</p>`).join("")}<details style="margin-top:12px"><summary>영어로 보기</summary><p class="en">${w.infoen}</p></details></div>
        <div><b>${w.title}</b><label class="f"><span>${w.given[0]}</span><input type="text" value="${w.given[1]}" disabled></label>${w.f.map((f, i) => `<label class="f"><span>${f[0]}<small>${f[1]}</small></span>${field("f" + i)}</label>`).join("")}${uml}<div id="fb" class="fb" aria-live="polite"></div><div class="row" id="acts">${nextBtn("채점")}</div></div></div>`); wire();
      $("#next").onclick = () => {
        let n = 0; w.f.forEach((f, i) => { const e = $("#f" + i), ok = f[2].some((x) => tight(x) === tight(e.value)); e.classList.add(ok ? "ok" : "no"); e.disabled = true; if (ok) n++; else e.closest("label").insertAdjacentHTML("afterend", `<p class="bad" style="margin:0">정답: ${f[2][0]}</p>`); });
        saveTry("form", n, w.f.length); $("#fb").innerHTML = `<b>${n} / ${w.f.length}</b>`; after("form");
      };
    };
    const intro = () => {
      view(`<h2>${mt}</h2><p class="lead">문장 ${s.length}개를 읽고 들은 뒤, 가리고 써 보세요. 문장을 누르면 소리가 나옵니다.</p><ul class="plain">${s.map((x) => `<li class="tap" role="button" tabindex="0" data-a="${x.c}"><span class="ex">${x.de}</span> <span class="en">${x.en}</span></li>`).join("")}</ul><div class="row" style="margin-top:20px">${nextBtn("가리고 쓰기")}</div>`);
      $$("[data-a]").forEach((l) => l.onclick = () => play(l.dataset.a)); $("#next").onclick = () => { stop(); hide(s); };
    };
    const hide = (list) => {
      view(`<h2>${mt}</h2><p class="lead">${list.some((x) => x.de.includes("siebenundvierzig")) ? "숫자는 47처럼 써도 됩니다. " : ""}생각이 안 나면 비워 두세요.</p>${list.map((x, i) => `<label class="f"><span>${x.en}</span>${field("m" + i)}</label><div id="r${i}"></div>`).join("")}${uml}<div id="fb" class="fb" aria-live="polite"></div><div class="row" id="acts">${nextBtn("확인")}</div>`); wire(); scrollTo(0, 0);
      $("#next").onclick = () => {
        const bad = []; list.forEach((x, i) => { const e = $("#m" + i), v = norm(e.value).replace(/\b47\b/, "siebenundvierzig"), mine = v.split(" "), ok = v === norm(x.de); e.disabled = true; e.classList.add(ok ? "ok" : "no");
          if (!ok) { bad.push(x); $("#r" + i).innerHTML = `<p style="margin:0 0 6px">${x.de.split(" ").map((t) => mine.includes(norm(t)) ? t : `<b class="bad">${t}</b>`).join(" ")}</p>`; } });
        const g = list.length - bad.length; if (list.length === s.length) saveTry("intro", g, s.length);
        $("#fb").innerHTML = `<b>${g} / ${list.length}</b> ${bad.length ? "빨간 단어가 빠졌거나 다른 부분입니다." : "모두 맞았습니다."}`;
        after("intro", bad.length ? `<button class="btn alt" id="only">틀린 ${bad.length}문장만 다시</button>` : ""); if (bad.length) $("#only").onclick = () => hide(bad);
      };
    };
    st.sub === "form" ? form() : st.sub === "intro" ? intro() : menu();
  },

  speak(st) {
    let k = st.k || 0; const takes = {};
    const cards = day.speakMix ? shuffle(day.speak) : day.speak;
    const card = () => { const c = cards[k]; let shown = false;
      view(`<div class="bar"><i style="width:${100 * k / (cards.length + 1)}%"></i></div><h2>${day.speakTitle}</h2><p class="lead">${day.speakLead}</p><div class="card">${day.theme ? `<small lang="de">Thema: ${day.theme}</small>` : ""}<span lang="de">${c.card}</span><div id="hint"></div><button class="btn alt" id="mean" aria-expanded="false">뜻 보기</button></div>
        <div class="row"><button class="btn alt" id="snd">질문 듣기 <kbd>Space</kbd></button><button class="btn alt" id="ans">답 보기</button><button class="btn" id="rec">녹음</button><button class="btn alt" id="mine" disabled>내 녹음 듣기</button></div>
        <div class="fb" id="fb" aria-live="polite" style="margin-top:18px"></div><div class="row">${k ? prevBtn : ""}${nextBtn()}</div>`, { space: () => play(shown ? c.id + "a" : c.id + "q") }); wirePrev();
      $("#snd").onclick = () => play(c.id + "q");
      let open = false;
      $("#mean").onclick = () => { open = !open; $("#hint").innerHTML = open ? `<p class="mean">${c.carden}</p><p class="ex" lang="de">${c.q}</p><p class="en">${c.qen}</p>` : ""; $("#mean").textContent = open ? "뜻 숨기기" : "뜻 보기"; $("#mean").setAttribute("aria-expanded", open); };
      $("#ans").onclick = () => { shown = !shown; $("#ans").textContent = shown ? "답 숨기기" : "답 보기"; if (!shown) { stop(); $("#fb").innerHTML = ""; return; } $("#fb").innerHTML = `<p class="ex">${c.a}</p><p class="en">${c.en}</p><div class="row" style="margin:10px 0 18px"><button class="btn alt" id="a1">듣기</button><button class="btn alt" id="a2">천천히</button>${starBtn(c.id)}</div>`; $("#a1").onclick = () => play(c.id + "a"); $("#a2").onclick = () => play(c.id + "s"); play(c.id + "a"); };
      $("#rec").onclick = () => record((u) => { takes[k] = u; const m = $("#mine"); if (m) m.disabled = false; });
      $("#mine").onclick = () => { stop(); player.src = takes[k]; player.play(); };
      $("#next").onclick = () => { stop(); stopRec(); k++; mark({ s: "speak", k, from: k - 1 }); k < cards.length ? card() : last(); };
    };
    const prevBtn = `<button class="btn alt" id="prev">이전 <kbd>←</kbd></button>`;
    const wirePrev = () => { const p = $("#prev"); if (p) p.onclick = () => { stop(); stopRec(); if (history.state?.from === k - 1) return history.back(); k--; mark({ s: "speak", k }); card(); }; };
    const last = () => day.extra ? extra() : view(`<h2>카드를 모두 말해 봤습니다</h2><p class="lead">막힌 카드가 있으면 이전으로 돌아가 한 번 더 말해 보세요. 시험에서는 준비 시간이 없으니, 카드를 보고 5초 안에 시작하는 것이 목표입니다.</p><div class="row">${prevBtn}${nextBtn("말하기 끝내기")}</div>`) || (wirePrev(), $("#next").onclick = () => done("speak"));
    const extra = () => { const x = day.extra;
      view(`<h2>${x.spell ? "숫자와 철자" : x.title}</h2><p class="lead">${x.spell ? "자기소개가 끝나면 시험관이 이름 철자나 전화번호를 물어봅니다. 눌러서 듣고 따라 하세요." : x.lead}</p>${x.spell ? `<h3>${x.title}</h3>` : ""}<div class="nums">${x.nums.map(([n, t], i) => `<button data-c="${x.ids[i]}"><b>${n}</b>${t}</button>`).join("")}</div>
        ${x.spell ? `<h3>이름 철자: DONG</h3><div class="row"><button class="btn alt" id="sp">듣기</button><span>D (de), O (oh), N (enn), G (geh)</span></div><p class="note"><span lang="de">Können Sie Ihren Vornamen buchstabieren?</span><br><span class="en">Can you spell your first name?</span></p>` : ""}<div class="row" style="margin-top:20px">${prevBtn}${nextBtn("말하기 끝내기")}</div>`); wirePrev();
      $$(".nums button").forEach((b) => b.onclick = () => play(b.dataset.c)); if (x.spell) $("#sp").onclick = () => play("spell"); $("#next").onclick = () => done("speak");
    };
    k < cards.length ? card() : last();
  },

  end() {
    const r = rec(), left = day ? STEPS().filter(([k]) => k !== "end" && !isDone(k)) : [];
    if (day && !left.length && !r.finished) { r.finished = today(); save(); nav(); }
    const wr = [...new Set([...r.wrong, ...(S.review.wrongDate === today() ? S.review.wrong || [] : [])])];
    const d = day || DAYS[DAYS.length - 1], url = new URL("listen/", location.href.split(/[?#]/)[0]).href + `#d=${d.n}${wr.length ? "&w=" + wr.join(",") : ""}`;
    const q = qrcode(0, "M"); q.addData(url); q.make();
    const names = { words: "단어", rule: "규칙", read: "읽기", listen: "듣기", write: "쓰기" }, tomorrow = Object.values(S.cards).filter((c) => c.due <= plus(1)).length;
    view(`<h2>${left.length ? "아직 남은 순서가 있습니다" : day ? `${day.n}일차 완료` : "오늘은 복습만 하는 날입니다"}</h2>${day && !left.length ? `<div class="allprog" style="margin-top:16px"><b>${daysDone()} / ${PLAN.length}일 완료</b><span>${Math.round(100 * daysDone() / PLAN.length)}%</span>${bar(daysDone(), PLAN.length, "전체 진행")}</div>` : ""}<p class="lead">${left.length ? left.map((l) => l[1]).join(", ") : day ? `내일은 단어 ${tomorrow}개 복습부터 시작합니다.` : "다음 날 내용은 아직 준비 중입니다."}</p>
      <div class="split"><div><h3 style="margin-top:0">집안일하며 듣기</h3><p class="mob"><a class="btn" style="display:inline-block;text-decoration:none" href="${url}">이 폰에서 듣기</a></p><div class="desk"><div class="qr">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div><p style="max-width:40ch">아이폰 카메라로 찍으면 오늘 문장${wr.length ? `과 틀린 단어 ${wr.length}개가` : "이"} 듣기 목록에 들어갑니다. 와이파이에서 한 번 열어 두면 지하실에서도 재생됩니다.</p><p><a href="${url}">이 기기에서 열기</a></p></div></div>
      <div><h3 style="margin-top:0">오늘 결과</h3><ul class="plain">${Object.entries(names).filter(([k]) => r.score[k]).map(([k, t]) => `<li>${t} <b>${r.score[k][0]} / ${r.score[k][1]}</b></li>`).join("") || "<li>아직 없습니다</li>"}</ul>
      ${wr.length ? `<h3>틀린 단어</h3><ul class="plain">${wr.map((id) => `<li>${art(WORDS[id].de)} <span class="en">${WORDS[id].en}</span></li>`).join("")}</ul>` : ""}
      <h3>기록</h3><p class="en">기록은 이 기기의 브라우저에만 저장됩니다. 맥과 폰의 기록은 따로입니다.</p><div class="row"><button class="btn alt" id="bk">백업 파일 받기</button><label class="btn alt" style="cursor:pointer">백업 불러오기<input type="file" id="imp" accept=".json" hidden></label></div><p id="msg" aria-live="polite"></p></div></div>`);
    $("#bk").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" })); a.download = `deutsch-a1-${today()}.json`; a.click(); };
    $("#imp").onchange = async (e) => { try { const o = JSON.parse(await e.target.files[0].text()); if (!o.cards || !o.days) throw 0; localStorage.setItem(KEY, JSON.stringify(o)); location.reload(); } catch { $("#msg").textContent = "이 파일은 읽을 수 없습니다. 이 페이지에서 받은 백업 파일인지 확인해 주세요."; } };
  },
};

// ---- microphone: the recording stays in this tab
let mr = null;
function stopRec() { if (mr && mr.state !== "inactive") mr.stop(); }
async function record(cb) {
  const b = $("#rec"); if (mr && mr.state === "recording") return stopRec();
  stop();
  let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { $("#fb").innerHTML = "<p>마이크를 쓸 수 없습니다. 브라우저 주소창에서 마이크를 허용한 뒤 다시 눌러 주세요.</p>"; return; }
  const parts = []; mr = new MediaRecorder(st); mr.ondataavailable = (e) => parts.push(e.data);
  mr.onstop = () => { st.getTracks().forEach((t) => t.stop()); cb(URL.createObjectURL(new Blob(parts, { type: mr.mimeType }))); if (b.isConnected) { b.textContent = "다시 녹음"; b.classList.remove("rec"); } };
  mr.start(); b.textContent = "녹음 멈추기"; b.classList.add("rec");
}
if (day) rec();
{ const k = (STEPS().find(([k]) => !isDone(k)) || STEPS().at(-1))[0]; history.replaceState({ s: k, d: day?.n }, ""); go(k, {}); }
// ---- offline: keep the pages, plus the sound of this study day and the next one
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).then(async () => {
  const ds = DAYS.filter((d) => day && d.n >= day.n && d.n <= day.n + 1), ids = ds.flatMap((d) => [...d.words.flatMap((w) => ["", "x", "s", "e", "g"].map((k) => w.id + k)), ...d.speak.flatMap((x) => ["q", "a", "s", "e"].map((k) => x.id + k)), ...d.listen.map((l) => l.id), ...(d.extra?.ids || []), "spell", "sil1", "sil2"]);
  for (const id of new Set(ids)) await fetch(`audio/${id}.mp3`).catch(() => {});
}).catch(() => {});
