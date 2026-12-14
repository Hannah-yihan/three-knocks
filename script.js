/* =========================================================
   Three Knocks — a two-sentence story
   Every event on this page is handled here in script.js
     · keydown      → press L to switch the lamp on / off, R to restart
     · pointerenter → hovering the wall reveals three pale marks
     · click        → each knock on the wall counts; the third one breaks it
     · scroll       → scrolling pushes the camera through the hole
   ========================================================= */

const stage = document.getElementById("stage");
const world = document.getElementById("world");
const wall = document.getElementById("wall");
const lamp = document.getElementById("lamp");
const starsEl = document.getElementById("stars");
const s1 = document.getElementById("s1");
const s2 = document.getElementById("s2");
const hint = document.getElementById("hint");
const counter = document.getElementById("counter");
const marks = document.getElementById("knockmarks");
const cracks = document.getElementById("cracks");
const legend = document.getElementById("legend");
const arrow = document.getElementById("arrow");

const state = {
  lampOn: false,
  hovered: false,
  knocks: 0,
  opened: false,
  progress: 0,
  endHint: false,
};

/* ---------- a starry sky, built once (no assets needed) ---------- */

for (let i = 0; i < 150; i++) {
  const star = document.createElement("span");
  const size = Math.random() * 1.8 + 0.6;
  star.className = "star";
  star.style.width = size + "px";
  star.style.height = size + "px";
  star.style.left = Math.random() * 100 + "%";
  star.style.top = Math.random() * 100 + "%";
  star.style.animationDelay = (Math.random() * 4).toFixed(2) + "s";
  star.style.animationDuration = (2.4 + Math.random() * 3).toFixed(2) + "s";
  starsEl.appendChild(star);
}

/* ---------- sound: a knock synthesised with the Web Audio API ---------- */

let audioCtx = null;

function knockSound(strength = 1) {
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime;

    // the dry "tock" of knuckles on plaster
    const length = Math.floor(audioCtx.sampleRate * 0.16);
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const decay = Math.pow(1 - i / length, 3.2);
      data[i] = (Math.random() * 2 - 1) * decay;
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 520;

    const noiseGain = audioCtx.createGain();
    noiseGain.gain.value = 0.5 * strength;

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(audioCtx.destination);
    noise.start(now);

    // the low thump underneath it
    const osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(130, now);
    osc.frequency.exponentialRampToValueAtTime(46, now + 0.18);

    const oscGain = audioCtx.createGain();
    oscGain.gain.setValueAtTime(0.35 * strength, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc.connect(oscGain);
    oscGain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  } catch (err) {
    /* sound is a bonus: if the browser blocks it, the page still works */
  }
}

/* ---------- little helpers ---------- */

function say(text) {
  hint.innerHTML = text;
}

function shakeStage() {
  stage.classList.remove("shake");
  void stage.offsetWidth; // restart the animation
  stage.classList.add("shake");
  window.setTimeout(() => stage.classList.remove("shake"), 260);
}

function crackAt(x, y) {
  const mark = document.createElement("div");
  mark.className = "crack";
  mark.style.left = x + "px";
  mark.style.top = y + "px";
  cracks.appendChild(mark);
}

/* ---------- 1. keydown: L switches the lamp, R restarts ---------- */

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  if (key === "l") {
    event.preventDefault();
    toggleLamp();
  } else if (key === "r") {
    event.preventDefault();
    restart();
  }
});

function toggleLamp(force) {
  state.lampOn = typeof force === "boolean" ? force : !state.lampOn;
  stage.style.setProperty("--lamp", state.lampOn ? 1 : 0);

  if (state.lampOn) {
    s1.classList.add("show");
    s1.classList.remove("gone");

    if (state.hovered || wall.matches(":hover")) {
      state.hovered = true;
      marks.classList.add("on");
      counter.classList.add("show");
      say("Knock on the wall — three times");
    } else {
      say("Now hover over the wall");
    }
  } else {
    s1.classList.remove("show");
    say("Press <kbd>L</kbd> to switch on the lamp");
  }
}

/* clicking the lamp works too (phones have no keyboard) */
lamp.addEventListener("click", (event) => {
  event.stopPropagation();
  toggleLamp();
});

lamp.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    toggleLamp();
  }
});

/* ---------- 2. pointerenter: hovering the wall ---------- */

wall.addEventListener("pointerenter", () => {
  if (state.hovered) return;
  state.hovered = true;
  marks.classList.add("on");

  if (!state.lampOn) return;

  if (state.knocks === 0 && !state.opened) {
    say("Knock on the wall — three times");
    counter.classList.add("show");
  }
});

/* ---------- 3. click: the knocks ---------- */

wall.addEventListener("click", (event) => {
  if (state.opened) return;

  if (!state.lampOn) {
    say("It is too dark. Press <kbd>L</kbd> first");
    return;
  }

  state.knocks += 1;
  counter.textContent = state.knocks + " / 3";
  counter.classList.add("show");

  knockSound(1 + state.knocks * 0.15);
  shakeStage();
  crackAt(event.clientX, event.clientY);

  if (state.knocks === 1) {
    say("Something answers from the other side…");
  } else if (state.knocks === 2) {
    say("One more");
  } else {
    openWall();
  }
});

function openWall() {
  state.opened = true;
  marks.classList.remove("on");
  say("Scroll down — the wall keeps opening");
  legend.classList.add("show");
  arrow.classList.add("show");
  s1.classList.remove("show");
  s1.classList.add("gone");
  s2.classList.add("show");

  knockSound(1.6);
  shakeStage();
  stage.style.setProperty("--hole", "2.5vmin");

  // make the page tall enough to scroll through the hole
  world.style.height = Math.round(window.innerHeight * 3.4) + "px";
}

/* ---------- 4. scroll: push through the hole ---------- */

function onScroll() {
  if (!state.opened) return;

  const travel = world.offsetHeight - window.innerHeight;
  const raw = travel > 0 ? window.scrollY / travel : 0;
  const p = Math.min(1, Math.max(0, raw));

  state.progress = p;
  stage.style.setProperty("--p", p.toFixed(4));

  // the hole opens slowly at first, then swallows the screen
  const radius = 2.5 + Math.pow(p, 1.25) * 108;
  stage.style.setProperty("--hole", radius.toFixed(2) + "vmin");

  if (p > 0.02) arrow.classList.remove("show");
  if (p > 0.3) counter.classList.remove("show");

  if (p > 0.9 && !state.endHint) {
    state.endHint = true;
    say("Press <kbd>R</kbd> to knock again");
  } else if (p <= 0.9 && state.endHint) {
    state.endHint = false;
    say("Scroll down — the wall keeps opening");
  }
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);

/* ---------- restart ---------- */

function restart() {
  state.lampOn = false;
  state.hovered = false;
  state.knocks = 0;
  state.opened = false;
  state.progress = 0;
  state.endHint = false;

  stage.style.setProperty("--lamp", 0);
  stage.style.setProperty("--p", 0);
  stage.style.setProperty("--hole", "0px");
  world.style.height = "100vh";

  marks.classList.remove("on");
  counter.classList.remove("show");
  counter.textContent = "0 / 3";
  legend.classList.remove("show");
  arrow.classList.remove("show");
  s1.classList.remove("show", "gone");
  s2.classList.remove("show");
  cracks.innerHTML = "";

  window.scrollTo({ top: 0, behavior: "auto" });

  // the mouse may still be resting on the wall: arm the hover step again
  state.hovered = wall.matches(":hover");
  say("Press <kbd>L</kbd> to switch on the lamp");
}
