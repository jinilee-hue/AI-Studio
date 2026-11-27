/* POLY Life > POND > Story Studio — parents app prototype (APP-01–04).
   Routes live in the hash so every screen has an address:
     #app-01                 POLY Life, POND tab (subject list)
     #app-02                 Story Studio lesson list
     #app-03/<lesson>/<n>    Story viewer, scene n (1-based)
     #app-04/<lesson>        Presentation video
   ?embed=1 drops the review bar and the phone bezel (used by board.html). */

/* ───────── Sample data ───────── */
const STUDENT = { campus: "폴리어학원(분당)", name: "Ella Lee", level: "ECP7", cls: "Holly_Suim" };
const SEMESTERS = [
  { id: "2026-2", label: "2026년 2학기" },
  { id: "2026-1", label: "2026년 1학기" }
];
const CLASSES = ["Holly_Suim"];

/* Fixed one-line AI note — wording still open (기획서 미결 04). */
const AI_MARK_TEXT = "AI-generated";

/* Only lessons with an uploaded result are listed, in ascending order.
   ai: the child generated this picture (Class 1), so it carries the AI mark. */
const LESSONS = [
  {
    no: 1,
    video: { poster: "assets/video-poster.jpg", duration: 48 },
    scenes: [
      { src: "assets/l1-snowball.jpg", ai: true,
        text: "The boy and his friends play in the snowy village. They throw snowballs at each other, and a happy puppy jumps and runs with them. Everyone laughs together." },
      { src: "assets/l1-rocket.jpg", ai: false, text: "At night, they build a big rocket out of boxes." },
      { src: "assets/l1-night.jpg", ai: false, text: "The snow falls softly, and the village goes to sleep." }
    ]
  },
  {
    no: 3,
    scenes: [
      { src: "assets/l3-snowman.jpg", ai: false, text: "It is a beautiful day. The boy makes a snowman." },
      { src: "assets/l3-lights.jpg", ai: true, text: "At night, he decorates the snowman with lights." },
      { src: "assets/l3-family.jpg", ai: true, text: "He shows the photo to his mom and dad. They are so happy." }
    ]
  },
  {
    no: 5,
    scenes: [
      { src: "assets/l5-field.jpg", ai: false, text: "The owl takes pictures in the golden field." },
      { src: "assets/l5-wall.jpg", ai: false, text: "He puts all his pictures on the wall." }
    ]
  },
  {
    no: 7,
    scenes: [
      { src: "assets/l7-beach.jpg", ai: false, text: "The owl rests under a big umbrella on the beach." },
      { src: "assets/l7-boat.jpg", ai: false, text: "Then he sails away on a storybook boat!" }
    ]
  }
];

const AI_STAR_PATH = "M8 1.2c.45 3.4 2 5.3 5.4 5.8-3.4.5-4.95 2.4-5.4 5.8-.45-3.4-2-5.3-5.4-5.8 3.4-.5 4.95-2.4 5.4-5.8Z";
const AI_STAR = `<span class="ai-star" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="${AI_STAR_PATH}"/></svg></span>`;
const AI_NOTE = `<span class="ai-note" aria-hidden="true">${AI_MARK_TEXT}</span>`;
const CHEV_RIGHT = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>`;
const PLAY_SMALL = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.8v12.4a.6.6 0 0 0 .9.5l9.6-6.2a.6.6 0 0 0 0-1L9.4 5.3a.6.6 0 0 0-.9.5Z"/></svg>`;

/* ───────── Setup ───────── */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const params = new URLSearchParams(location.search);
const EMBED = params.has("embed");
if (EMBED) document.documentElement.classList.add("is-embed");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const app = $("#app");
const device = $(".device");
const state = { semester: SEMESTERS[0].id, screen: null };
let deviceScale = 1;

function bindStudent() {
  const values = {
    campus: STUDENT.campus,
    name: STUDENT.name,
    classLine: `${STUDENT.level} · ${STUDENT.cls}`,
  };
  $$("[data-bind]").forEach((el) => { el.textContent = values[el.dataset.bind]; });
}

function buildFilters() {
  const sem = $("#semesterSelect");
  sem.innerHTML = SEMESTERS.map((s) => `<option value="${s.id}">${s.label}</option>`).join("");
  sem.value = state.semester;
  sem.addEventListener("change", () => {
    state.semester = sem.value;
    bindStudent();
    renderLessons();
  });
  $("#classSelect").innerHTML = CLASSES.map((c) => `<option>${c}</option>`).join("");
}

/* ───────── APP-02 · Lesson list ───────── */
function lessonsForTerm() {
  return state.semester === "2026-2" ? [...LESSONS].sort((a, b) => a.no - b.no) : [];
}

function renderLessons() {
  const list = lessonsForTerm();
  $("#lessonList").innerHTML = list.map((l) => {
    const first = l.scenes[0];
    return `
      <li class="lesson-row${l.video ? " has-video" : ""}">
        <a class="lesson-open" href="#app-03/${l.no}">
          <span class="lesson-thumb"><img src="${first.src}" alt="">${first.ai ? AI_STAR : ""}</span>
          <span class="lesson-name">Lesson ${l.no}</span>
          <span class="lesson-chev">${CHEV_RIGHT}</span>
        </a>
        ${l.video ? `<a class="lesson-video" href="#app-04/${l.no}" aria-label="Lesson ${l.no} 발표 영상">${PLAY_SMALL}발표 영상</a>` : ""}
      </li>`;
  }).join("");
  $("#lessonEmpty").hidden = list.length > 0;
}

/* ───────── APP-03 · Story viewer ───────── */
const book = $("#book");
const track = $("#bookTrack");
const viewer = { lesson: null, index: 0 };

function buildBook(lesson) {
  const n = lesson.scenes.length;
  track.innerHTML = lesson.scenes.map((s, i) => {
    const remaining = Math.min(n - 1 - i, 3);
    const edges = Array.from({ length: remaining }, (_, k) => {
      const d = k + 1;
      return `<span class="sheet-edge" style="top:${d * 4}px;bottom:${d * 4}px;right:${-d * 4}px;z-index:${-d}"></span>`;
    }).join("");
    const alt = `Lesson ${lesson.no} 장면 ${i + 1}${s.ai ? " (AI 생성 이미지)" : ""}`;
    return `
      <article class="book-page" aria-roledescription="page" aria-label="장면 ${i + 1} / ${n}">
        <div class="sheet-wrap">
          ${edges}
          <div class="sheet">
            <div class="scene-art"><img src="${s.src}" alt="${alt}" draggable="false">${s.ai ? AI_STAR + AI_NOTE : ""}</div>
            <p class="scene-text" tabindex="0">${s.text}</p>
          </div>
        </div>
      </article>`;
  }).join("");
  $$(".scene-text", track).forEach((el) => {
    el.addEventListener("scroll", () => el.classList.toggle("at-end", el.scrollTop + el.clientHeight >= el.scrollHeight - 2), { passive: true });
  });
  markScrollable();
}

function markScrollable() {
  $$(".scene-text", track).forEach((el) => {
    el.classList.toggle("is-scrollable", el.scrollHeight > el.clientHeight + 1);
    el.classList.toggle("at-end", el.scrollTop + el.clientHeight >= el.scrollHeight - 2);
  });
}

function openViewer(no, sceneIndex) {
  const lesson = LESSONS.find((l) => l.no === no) || LESSONS[0];
  if (viewer.lesson !== lesson) {
    viewer.lesson = lesson;
    buildBook(lesson);
  }
  $("#viewerTitle").textContent = `Lesson ${lesson.no}`;
  setScene(sceneIndex, false);
}

function setScene(i, animate) {
  const n = viewer.lesson.scenes.length;
  viewer.index = Math.max(0, Math.min(n - 1, i || 0));
  track.classList.toggle("is-settling", !!animate && !reduceMotion);
  track.style.transform = `translateX(${-viewer.index * 100}%)`;
  $("#prevScene").disabled = viewer.index === 0;
  $("#nextScene").disabled = viewer.index === n - 1;
  $("#sceneCount").innerHTML = `${viewer.index + 1} <span>/ ${n}</span>`;
  if (state.screen === "app-03") {
    history.replaceState(history.state, "", `#app-03/${viewer.lesson.no}/${viewer.index + 1}`);
  }
}

$("#prevScene").addEventListener("click", () => setScene(viewer.index - 1, true));
$("#nextScene").addEventListener("click", () => setScene(viewer.index + 1, true));

/* Swipe: the track follows the finger, then settles on a page. */
(() => {
  let start = null;
  let dragging = false;
  let dx = 0;
  book.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    start = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
    dragging = false;
    dx = 0;
  });
  book.addEventListener("pointermove", (e) => {
    if (!start || e.pointerId !== start.id) return;
    dx = (e.clientX - start.x) / deviceScale;
    const dy = (e.clientY - start.y) / deviceScale;
    if (!dragging) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        dragging = true;
        book.setPointerCapture(e.pointerId);
        track.classList.remove("is-settling");
      } else if (Math.abs(dy) > 10) {
        start = null;
        return;
      } else {
        return;
      }
    }
    const n = viewer.lesson.scenes.length;
    const atEdge = (viewer.index === 0 && dx > 0) || (viewer.index === n - 1 && dx < 0);
    const offset = atEdge ? dx * 0.3 : dx;
    track.style.transform = `translateX(calc(${-viewer.index * 100}% + ${offset}px))`;
  });
  const end = (e) => {
    if (!start || e.pointerId !== start.id) return;
    if (dragging) {
      const width = book.offsetWidth;
      const velocity = dx / Math.max(1, performance.now() - start.t);
      let next = viewer.index;
      if (dx < -width * 0.2 || velocity < -0.45) next += 1;
      else if (dx > width * 0.2 || velocity > 0.45) next -= 1;
      setScene(next, true);
    }
    start = null;
    dragging = false;
  };
  book.addEventListener("pointerup", end);
  book.addEventListener("pointercancel", end);
})();

/* ───────── APP-04 · Presentation video (simulated playback) ───────── */
const playerScreen = $("#app-04");
const player = { t: 0, dur: 48, playing: false, raf: 0, last: 0 };
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function setTime(t) {
  player.t = Math.max(0, Math.min(player.dur, t));
  const pct = (player.t / player.dur) * 100;
  $("#playerFill").style.width = `${pct}%`;
  $("#playerKnob").style.left = `${pct}%`;
  $("#playerNow").textContent = fmt(player.t);
  $("#playerTrack").setAttribute("aria-valuenow", Math.round(player.t));
}
function tick(now) {
  setTime(player.t + (now - player.last) / 1000);
  player.last = now;
  if (player.t >= player.dur) {
    pause();
    playerScreen.classList.add("is-ended");
    return;
  }
  player.raf = requestAnimationFrame(tick);
}
function play() {
  if (player.t >= player.dur) setTime(0);
  player.playing = true;
  playerScreen.classList.add("is-playing");
  playerScreen.classList.remove("is-ended");
  $("#playerPlay").setAttribute("aria-label", "일시정지");
  player.last = performance.now();
  player.raf = requestAnimationFrame(tick);
}
function pause() {
  player.playing = false;
  cancelAnimationFrame(player.raf);
  playerScreen.classList.remove("is-playing");
  $("#playerPlay").setAttribute("aria-label", "재생");
}
function togglePlay() { player.playing ? pause() : play(); }
function openPlayer(no) {
  const lesson = LESSONS.find((l) => l.no === no && l.video) || LESSONS.find((l) => l.video);
  pause();
  playerScreen.classList.remove("is-ended");
  player.dur = lesson.video.duration;
  $("#playerPoster").src = lesson.video.poster;
  $("#playerPoster").alt = `Lesson ${lesson.no} 발표 영상`;
  $("#playerLesson").textContent = `Lesson ${lesson.no}`;
  $("#playerDur").textContent = fmt(player.dur);
  $("#playerTrack").setAttribute("aria-valuemax", player.dur);
  setTime(0);
}
$("#playerPlay").addEventListener("click", togglePlay);
$("#playerVideo").addEventListener("click", togglePlay);
(() => {
  const bar = $("#playerTrack");
  const seek = (e) => {
    const r = bar.getBoundingClientRect();
    setTime(((e.clientX - r.left) / r.width) * player.dur);
    playerScreen.classList.remove("is-ended");
  };
  bar.addEventListener("pointerdown", (e) => { bar.setPointerCapture(e.pointerId); seek(e); });
  bar.addEventListener("pointermove", (e) => { if (bar.hasPointerCapture(e.pointerId)) seek(e); });
  bar.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") setTime(player.t + 5);
    if (e.key === "ArrowLeft") setTime(player.t - 5);
  });
})();

/* ───────── Toast ───────── */
let toastTimer = 0;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-on"), 1600);
}

/* ───────── Router ───────── */
const SCREENS = ["app-01", "app-02", "app-03", "app-04"];
const DEPTH = { "app-01": 0, "app-02": 1, "app-03": 2, "app-04": 2 };
const MODAL = new Set(["app-03", "app-04"]);
const stack = [];
let navInside = false;
let navBack = false;
let running = [];

function parseHash() {
  const [screen, a, b] = (location.hash.slice(1) || "app-01").split("/");
  return {
    screen: SCREENS.includes(screen) ? screen : "app-01",
    lesson: a ? Number(a) : null,
    scene: b ? Number(b) - 1 : 0
  };
}

function go(hash) {
  stack.push(location.hash || "#app-01");
  navInside = true;
  location.hash = hash;
}

function back(fallback) {
  if (stack.length) {
    stack.pop();
    navBack = true;
    history.back();
  } else {
    location.replace(fallback);
  }
}

function show(next, prev, animate) {
  running.forEach((a) => a.finish());
  running = [];
  const nextEl = $(`#${next}`);
  const prevEl = prev && prev !== next ? $(`#${prev}`) : null;
  const hideOthers = () => SCREENS.forEach((id) => { if (id !== next) $(`#${id}`).hidden = true; });
  nextEl.hidden = false;
  app.classList.toggle("is-dark-status", next === "app-04");

  if (!prevEl || !animate || reduceMotion || DEPTH[next] === DEPTH[prev]) {
    hideOthers();
    return;
  }
  const opts = { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" };
  const forward = DEPTH[next] > DEPTH[prev];
  const mover = forward ? nextEl : prevEl;
  const under = forward ? prevEl : nextEl;
  const modal = MODAL.has(forward ? next : prev);
  mover.classList.add("is-top");
  const outside = modal ? "translateY(100%)" : "translateX(100%)";
  const moverFrames = forward ? [{ transform: outside }, { transform: "none" }] : [{ transform: "none" }, { transform: outside }];
  running.push(mover.animate(moverFrames, opts));
  if (!modal) {
    const underFrames = forward
      ? [{ transform: "none" }, { transform: "translateX(-24%)" }]
      : [{ transform: "translateX(-24%)" }, { transform: "none" }];
    running.push(under.animate(underFrames, opts));
  }
  running[0].onfinish = () => {
    mover.classList.remove("is-top");
    hideOthers();
  };
}

function route(animate = true) {
  const r = parseHash();
  const prev = state.screen;
  if (prev === "app-04" && r.screen !== "app-04") pause();
  if (r.screen === "app-04" && !LESSONS.some((l) => l.no === r.lesson && l.video)) {
    location.replace("#app-02");
    return;
  }
  state.screen = r.screen;
  if (r.screen === "app-03") openViewer(r.lesson ?? lessonsForTerm()[0]?.no ?? 1, r.scene);
  if (r.screen === "app-04") openPlayer(r.lesson);
  show(r.screen, prev, animate);
  if (r.screen === "app-03") requestAnimationFrame(markScrollable);
  $$(".review-chip[data-for]").forEach((c) => c.classList.toggle("is-current", c.dataset.for === r.screen));
}

window.addEventListener("hashchange", () => {
  if (navBack) {
    navBack = false;
  } else if (navInside) {
    navInside = false;
  } else if (stack.length && stack[stack.length - 1] === location.hash) {
    stack.pop(); // browser back
  } else {
    stack.length = 0; // jumped from the review bar or typed an address
  }
  route(true);
});

/* In-app links push onto the app's own stack so its back/close buttons
   return to where the parent came from. */
app.addEventListener("click", (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (link) {
    e.preventDefault();
    go(link.getAttribute("href"));
    return;
  }
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === "back") back(btn.dataset.fallback);
  if (action === "other-tab") toast("기존 탭 — 변경 없음");
  if (action === "exit") toast("POLY 앱 메인으로 이동");
  if (action === "download") toast("영상 다운로드");
});

document.addEventListener("keydown", (e) => {
  if (state.screen === "app-03") {
    if (e.key === "ArrowRight") setScene(viewer.index + 1, true);
    if (e.key === "ArrowLeft") setScene(viewer.index - 1, true);
  }
  if (e.key === "Escape" && MODAL.has(state.screen)) back("#app-02");
  if (e.key === " " && state.screen === "app-04" && e.target === document.body) { e.preventDefault(); togglePlay(); }
});

/* ───────── Fit the phone to the window (review stage only) ───────── */
function fitDevice() {
  if (EMBED || innerWidth <= 500) {
    deviceScale = 1;
    device.style.transform = "";
    device.style.marginBottom = "";
    return;
  }
  const bar = $(".review-bar").offsetHeight;
  const avail = innerHeight - bar - 18 - 28;
  const DEVICE_H = 804; // 780 screen + bezel
  deviceScale = Math.min(1, Math.max(0.5, avail / DEVICE_H));
  device.style.transform = deviceScale < 1 ? `scale(${deviceScale})` : "";
  device.style.marginBottom = deviceScale < 1 ? `${-DEVICE_H * (1 - deviceScale)}px` : "";
}
window.addEventListener("resize", () => { fitDevice(); markScrollable(); });

/* ───────── Boot ───────── */
bindStudent();
buildFilters();
renderLessons();
fitDevice();
if (!location.hash) history.replaceState(null, "", "#app-01");
route(false);
document.fonts?.ready.then(markScrollable);
