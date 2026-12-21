// The Daily Brief: Evidence Edition. First-person 3D/WebXR briefing room and slingshot quiz.
import * as THREE from "three";
import { VRButton } from "./vendor/VRButton.js";
import { STAGES, SLIDE_SECONDS, QUESTION_SECONDS } from "./content.js";
import { W, H, drawSlide, drawQuestion, drawSign, drawResults, TARGET_COLORS } from "./slides.js";

const params = new URLSearchParams(location.search);
const SPEED = Math.min(60, Math.max(1, Number(params.get("speed")) || 1)); // QA only: speeds up the briefing clock (quiz timers stay real-time)
const LETTERS = "ABCD";
const GRAVITY = 6.0;
const $ = (id) => document.getElementById(id);
STAGES.forEach((s, i) => (s.idx = i));

// ---------- renderer, scene, camera ----------
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true }); }
catch (e) {
  $("title-card").replaceChildren(Object.assign(document.createElement("h1"), { textContent: "3D graphics are not available" }),
    Object.assign(document.createElement("p"), { textContent: "This browser or device could not start WebGL, which the game needs. Try an up-to-date Chrome, Edge, Firefox or Safari, or turn on hardware acceleration. You can still read every briefing and question, with sources, on the text version." }),
    Object.assign(document.createElement("a"), { href: "sources.html", textContent: "Open the text version (contains the quiz answers)" }));
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.xr.enabled = true;
$("stage").appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color("#fde3ee");
scene.fog = new THREE.Fog("#fde3ee", 14, 30);
const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.05, 80);
const rig = new THREE.Group();
rig.add(camera);
scene.add(rig);
camera.position.set(0, 1.42, 0.25);

scene.add(new THREE.HemisphereLight("#fff6fb", "#c9b8e8", 1.6));
const sun = new THREE.DirectionalLight("#ffffff", 1.4);
sun.position.set(3, 6, 4);
scene.add(sun);

const grad = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: grad, ...extra });
const canvasTex = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, ctx: c.getContext("2d"), t }; };

// ---------- room ----------
function buildRoom() {
  const rug = canvasTex(1024, 1024), g = rug.ctx;
  g.fillStyle = "#f6dfee"; g.fillRect(0, 0, 1024, 1024);
  for (let r = 500; r > 0; r -= 60) { g.fillStyle = (r / 60) % 2 ? "#fbe9f3" : "#f3d4e6"; g.beginPath(); g.arc(512, 512, r, 0, 7); g.fill(); }
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; g.fillStyle = "#ffffff"; g.font = "900 46px Nunito, sans-serif"; g.textAlign = "center"; g.fillText("✦", 512 + Math.cos(a) * 440, 528 + Math.sin(a) * 440); }
  rug.t.needsUpdate = true;
  const floor = new THREE.Mesh(new THREE.CircleGeometry(9.5, 64), new THREE.MeshLambertMaterial({ map: rug.t }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);

  const wall = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 9.5, 6, 64, 1, true), toon("#fff1e6", { side: THREE.BackSide }));
  wall.position.y = 3; scene.add(wall);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(9.45, 9.45, 1.0, 64, 1, true), toon("#cdb9ef", { side: THREE.BackSide }));
  band.position.y = 0.5; scene.add(band);
  const ceil = new THREE.Mesh(new THREE.CircleGeometry(9.5, 64), toon("#fff9f2", { side: THREE.DoubleSide }));
  ceil.rotation.x = Math.PI / 2; ceil.position.y = 6; scene.add(ceil);

  // windows with a pastel sky, around the curved wall (none directly behind the screen)
  const sky = canvasTex(256, 512), s = sky.ctx, gr = s.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#9fd3ff"); gr.addColorStop(1, "#ffe0f0"); s.fillStyle = gr; s.fillRect(0, 0, 256, 512);
  s.fillStyle = "#fff"; [[60, 140], [180, 230], [110, 330]].forEach(([x, y]) => { s.beginPath(); s.arc(x, y, 26, 0, 7); s.arc(x + 26, y - 10, 30, 0, 7); s.arc(x + 52, y, 24, 0, 7); s.fill(); });
  sky.t.needsUpdate = true;
  for (const deg of [40, 75, 110, 250, 285, 320]) {
    const a = THREE.MathUtils.degToRad(deg), x = Math.sin(a) * 9.3, z = Math.cos(a) * 9.3;
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.0), new THREE.MeshBasicMaterial({ map: sky.t }));
    win.position.set(x, 3, z); win.lookAt(0, 3, 0); scene.add(win);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(1.85, 3.25, 0.06), toon("#ffffff")); fr.position.copy(win.position).multiplyScalar(1.004); fr.lookAt(0, 3, 0); fr.translateZ(-0.04); scene.add(fr);
  }
  // emblem above the screen: an original seal
  const seal = canvasTex(512, 512), e = seal.ctx;
  e.fillStyle = "#ffffff"; e.beginPath(); e.arc(256, 256, 250, 0, 7); e.fill();
  e.strokeStyle = "#cdb9ef"; e.lineWidth = 18; e.beginPath(); e.arc(256, 256, 230, 0, 7); e.stroke();
  e.fillStyle = "#ff8fab"; e.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 60 : 130; e.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); } e.fill();
  e.fillStyle = "#3b3355"; e.font = "900 34px Nunito, sans-serif"; e.textAlign = "center";
  e.fillText("EVIDENCE", 256, 420); e.font = "800 26px Nunito, sans-serif"; e.fillText("· CLARITY · CARE ·", 256, 120);
  seal.t.needsUpdate = true;
  const sealM = new THREE.Mesh(new THREE.CircleGeometry(0.75, 48), new THREE.MeshBasicMaterial({ map: seal.t, transparent: true }));
  sealM.position.set(0, 5.35, -8.9); scene.add(sealM);
  // potted round shrubs and pastel pennants
  for (const x of [-6.2, 6.2]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.7, 24), toon("#ffb3c7")); pot.position.set(x, 0.35, -6.6); scene.add(pot);
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 16), toon("#9fdc9f")); bush.position.set(x, 1.25, -6.6); scene.add(bush);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 8), toon("#e9d8a6")); pole.position.set(x * 0.8, 1.6, -7.6); scene.add(pole);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), toon(x < 0 ? "#a5d8ff" : "#ffd6a5", { side: THREE.DoubleSide })); flag.position.set(x * 0.8 + 0.47, 2.85, -7.6); scene.add(flag);
  }
}

// ---------- big screen ----------
const screenTex = canvasTex(W, H);
function buildScreen() {
  const frame = new THREE.Mesh(new THREE.BoxGeometry(7.75, 4.5, 0.2), toon("#ffffff"));
  frame.position.set(0, 2.55, -6.6); scene.add(frame);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 4.1625), new THREE.MeshBasicMaterial({ map: screenTex.t, toneMapped: false }));
  scr.position.set(0, 2.55, -6.49); scene.add(scr);
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, 0.12), toon("#ffffff")); leg.position.set(0, 0.16, -6.72); scene.add(leg);
}

// ---------- desk, nameplate, slingshot ----------
const nameTex = canvasTex(512, 128);
function drawNameplate(name) {
  const g = nameTex.ctx; g.fillStyle = "#3b3355"; g.fillRect(0, 0, 512, 128);
  g.fillStyle = "#ffd166"; g.font = "900 34px Nunito, sans-serif"; g.textAlign = "center";
  g.fillText("THE PRESIDENT", 256, 52); g.fillStyle = "#ffffff"; g.font = "800 38px Nunito, sans-serif"; g.fillText(name || "✦ ✦ ✦", 256, 102); nameTex.t.needsUpdate = true;
}
const sling = { center: new THREE.Vector3(0, 1.08, -0.62), pouch: null, bandL: null, bandR: null, tipL: new THREE.Vector3(-0.11, 1.08, -0.62), tipR: new THREE.Vector3(0.11, 1.08, -0.62) };
function buildDesk() {
  const wood = toon("#f2c6a0"), top = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.95), toon("#e8b48c"));
  top.position.set(0, 0.78, -0.75); scene.add(top);
  const front = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.72, 0.06), wood); front.position.set(0, 0.38, -1.2); scene.add(front);
  for (const x of [-1.1, 1.1]) { const side = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.74, 0.9), wood); side.position.set(x, 0.38, -0.75); scene.add(side); }
  drawNameplate("");
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.05), [toon("#3b3355"), toon("#3b3355"), toon("#3b3355"), toon("#3b3355"), new THREE.MeshBasicMaterial({ map: nameTex.t }), toon("#3b3355")]);
  plate.position.set(0.62, 0.9, -0.45); plate.rotation.x = -0.35; scene.add(plate);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.13, 20), toon("#a5d8ff")); mug.position.set(-0.8, 0.885, -0.55); scene.add(mug);
  const folder = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.3), toon("#ff8fab")); folder.position.set(-0.45, 0.83, -0.62); folder.rotation.y = 0.2; scene.add(folder);
  // slingshot on a little stand at the desk's front edge
  const mat = toon("#b07a52"), g = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.2, 10), mat); stem.position.set(0, 0.92, -0.62);
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.17, 10), mat); armL.position.set(-0.055, 1.02, -0.62); armL.rotation.z = 0.55;
  const armR = armL.clone(); armR.position.x = 0.055; armR.rotation.z = -0.55;
  const knobM = toon("#ff8fab"); for (const x of [-0.11, 0.11]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), knobM); k.position.set(x, 1.09, -0.62); g.add(k); }
  g.add(stem, armL, armR); scene.add(g);
  sling.pouch = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshStandardMaterial({ color: "#fff3a6", emissive: "#ffd166", emissiveIntensity: 0.8 }));
  sling.pouch.position.copy(sling.center); scene.add(sling.pouch);
  const bandMat = new THREE.LineBasicMaterial({ color: "#e0678a" });
  sling.bandL = new THREE.Line(new THREE.BufferGeometry().setFromPoints([sling.tipL, sling.center]), bandMat);
  sling.bandR = new THREE.Line(new THREE.BufferGeometry().setFromPoints([sling.tipR, sling.center]), bandMat);
  scene.add(sling.bandL, sling.bandR);
}
function setPouch(p) {
  sling.pouch.position.copy(p);
  sling.bandL.geometry.setFromPoints([sling.tipL, p]); sling.bandR.geometry.setFromPoints([sling.tipR, p]);
}

// ---------- Pip, the kawaii briefing bot ----------
const pip = { g: new THREE.Group(), mouth: null, eyes: [], arm: null };
function buildPip() {
  const white = toon("#ffffff"), ink = new THREE.MeshBasicMaterial({ color: "#3b3355" }), blush = new THREE.MeshBasicMaterial({ color: "#ffb3c7" });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), white); body.scale.set(1, 1.1, 0.95); pip.g.add(body);
  const belly = new THREE.Mesh(new THREE.CircleGeometry(0.18, 24), toon("#ffd6e2")); belly.position.set(0, -0.02, 0.4); pip.g.add(belly);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 24), white); head.scale.set(1.25, 0.95, 1); head.position.y = 0.78; pip.g.add(head);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), toon("#f4f0ff")); face.scale.set(1.25, 0.85, 1); face.position.set(0, 0.76, 0.49); pip.g.add(face);
  for (const x of [-0.2, 0.2]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), ink); eye.position.set(x, 0.8, 0.5); eye.scale.z = 0.4; pip.g.add(eye); pip.eyes.push(eye);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: "#fff" })); hl.position.set(x + 0.025, 0.83, 0.535); pip.g.add(hl); pip.eyes.push(hl);
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), blush); b.scale.set(1.4, 0.8, 1); b.position.set(x * 1.75, 0.69, 0.5); pip.g.add(b);
  }
  pip.mouth = new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), new THREE.MeshBasicMaterial({ color: "#e0678a" })); pip.mouth.position.set(0, 0.66, 0.505); pip.g.add(pip.mouth);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.25, 8), ink); ant.position.y = 1.32; pip.g.add(ant);
  const star = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0), toon("#ffd166")); star.position.y = 1.47; pip.g.add(star); pip.star = star;
  for (const s of [-1, 1]) { const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.22, 6, 12), white); arm.position.set(s * 0.45, 0.05, 0.05); arm.rotation.z = s * 0.5; pip.g.add(arm); if (s > 0) pip.arm = arm; }
  pip.g.position.set(-4.75, 1.05, -5.6); pip.g.rotation.y = 0.55; scene.add(pip.g);
}

// ---------- quiz targets ----------
const targets = [];
const SLOTS = [new THREE.Vector3(-2.65, 1.45, -3.9), new THREE.Vector3(-0.95, 1.95, -4.7), new THREE.Vector3(0.95, 1.5, -4.3), new THREE.Vector3(2.65, 1.9, -4.0)];
function makeCritter(color) {
  const g = new THREE.Group(), puff = toon("#ffffff");
  [[0, 0, 0, 0.42], [-0.32, -0.06, 0, 0.3], [0.32, -0.06, 0, 0.3], [0, 0.2, -0.05, 0.32]].forEach(([x, y, z, r]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), puff); m.position.set(x, y, z); g.add(m); });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 10, 32), toon(color)); g.add(ring);
  const ink = new THREE.MeshBasicMaterial({ color: "#3b3355" });
  for (const x of [-0.13, 0.13]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), ink); e.position.set(x, 0.04, 0.4); g.add(e);
    const c = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), new THREE.MeshBasicMaterial({ color })); c.position.set(x * 2, -0.06, 0.38); c.scale.y = 0.6; g.add(c); }
  return g;
}
function buildTargets() {
  for (let i = 0; i < 4; i++) {
    const root = new THREE.Group(), critter = makeCritter(TARGET_COLORS[i]), sign = canvasTex(600, 330);
    const signM = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.88), new THREE.MeshBasicMaterial({ map: sign.t, transparent: true }));
    signM.position.y = -1.0; root.add(critter, signM); root.visible = false; scene.add(root);
    targets.push({ root, critter, sign, signM, i, state: "" });
  }
  // NEXT / replay target used on result pages
  const root = new THREE.Group(), critter = makeCritter("#ffd166"), sign = canvasTex(512, 300);
  const signM = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.88), new THREE.MeshBasicMaterial({ map: sign.t, transparent: true }));
  signM.position.y = 0.95; root.add(critter, signM); root.visible = false; root.position.set(3.7, 1.6, -4.6); scene.add(root);
  targets.next = { root, critter, sign, signM, i: -1 };
}
function paintNext(label) { drawSign(targets.next.sign.ctx, "★", label, "#ffb84d", ""); targets.next.sign.t.needsUpdate = true; }

// ---------- slingdot projectile and aiming dots ----------
const dot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 18, 12), new THREE.MeshStandardMaterial({ color: "#fff3a6", emissive: "#ffb84d", emissiveIntensity: 1.2 }));
dot.visible = false; scene.add(dot);
const trail = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: "#ff8fab", transparent: true, opacity: 0.8 })); m.visible = false; scene.add(m); return m; });
const shot = { live: false, pos: new THREE.Vector3(), vel: new THREE.Vector3(), age: 0 };
const confetti = [];
function burst(at, color) {
  for (let k = 0; k < 26; k++) {
    const m = new THREE.Mesh(new THREE.TetrahedronGeometry(0.05), new THREE.MeshBasicMaterial({ color: k % 2 ? color : "#ffd166" }));
    m.position.copy(at); m.userData.v = new THREE.Vector3((Math.random() - 0.5) * 4, Math.random() * 3 + 1, (Math.random() - 0.5) * 4); m.userData.life = 1.2;
    scene.add(m); confetti.push(m);
  }
}

// ---------- sound (synthesized, original) ----------
let actx = null;
function beep(type) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
    const spec = { launch: ["sine", 300, 900, 0.18], hit: ["triangle", 660, 880, 0.15], good: ["sine", 880, 1320, 0.35], bad: ["triangle", 300, 180, 0.35], tick: ["sine", 1000, 1000, 0.05], slide: ["sine", 520, 780, 0.12] }[type];
    o.type = spec[0]; o.frequency.setValueAtTime(spec[1], t); o.frequency.exponentialRampToValueAtTime(spec[2], t + spec[3]);
    g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + spec[3]);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + spec[3] + 0.02);
  } catch (e) { /* audio is optional */ }
}

// ---------- narration ----------
const voice = { on: true, v: null, queue: [], gen: 0 };
function pickVoice() {
  if (!("speechSynthesis" in window)) return;
  const vs = speechSynthesis.getVoices().filter((v) => /^en(-|_|$)/i.test(v.lang));
  const pref = ["Google US English", "Samantha", "Aria", "Jenny", "Ava", "Zira", "Google UK English Female"];
  voice.v = pref.map((p) => vs.find((v) => v.name.includes(p))).find(Boolean) || vs.find((v) => /en-US/i.test(v.lang)) || vs[0] || null;
}
if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
const sentences = (s) => s.match(/[^.!?]+[.!?]+["']?|[^.!?]+$/g).map((x) => x.trim()).filter(Boolean);
let capSentence = 0;
function speak(text) {
  stopSpeech();
  const parts = sentences(text), gen = ++voice.gen;
  capSentence = 0; renderCaption(text);
  if (!voice.on || !("speechSynthesis" in window)) return;
  parts.forEach((p, i) => {
    const u = new SpeechSynthesisUtterance(p);
    if (voice.v) u.voice = voice.v;
    u.rate = 1.05; u.pitch = 1.2;
    u.onstart = () => { if (gen === voice.gen) { capSentence = i; renderCaption(text); } };
    speechSynthesis.speak(u);
  });
}
function stopSpeech() { voice.gen++; if ("speechSynthesis" in window) speechSynthesis.cancel(); }
let ccOn = true;
function renderCaption(text) {
  const el = $("cap-text"); el.textContent = "";
  sentences(text).forEach((s, i) => { const sp = document.createElement("span"); sp.textContent = s + " "; if (voice.on && i === capSentence) sp.className = "now"; el.appendChild(sp); });
}

// ---------- game state ----------
const G = {
  phase: "title", stage: 0, slide: 0, t: 0, q: 0, qT: 0, paused: false, name: "", relaxed: false,
  stageRes: [], points: 0, correct: 0, asked: 0, feedback: null, locked: false
};
const order = () => STAGES[G.stage].questions[G.q];

function setPhase(p) { G.phase = p; G.t = 0; updateHud(); }
const SAVE_KEY = "dailybrief.progress.v1";
function saveProgress() { // after each finished briefing; kept only in this browser
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ done: G.stage + 1, name: G.name, relaxed: G.relaxed, points: G.points, correct: G.correct, asked: G.asked, stageRes: G.stageRes })); } catch (e) { /* private mode */ }
}
function loadProgress() {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); return s && s.done >= 1 && s.done < STAGES.length && Array.isArray(s.stageRes) ? s : null; } catch (e) { return null; }
}
function clearProgress() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* private mode */ } }
function readOptions() {
  G.name = $("player-name").value.trim().slice(0, 18);
  G.relaxed = $("relaxed").checked;
  drawNameplate(G.name);
  lookYaw = 0; lookPitch = 0.04;
}
function resumeGame() {
  const s = loadProgress(); if (!s) return startGame();
  $("player-name").value = s.name || ""; $("relaxed").checked = !!s.relaxed; readOptions();
  Object.assign(G, { stage: s.done, points: s.points, correct: s.correct, asked: s.asked, stageRes: s.stageRes });
  $("panel").classList.add("off"); $("hud").hidden = false;
  beep("slide");
  startBrief();
}
function startGame() {
  clearProgress(); readOptions();
  Object.assign(G, { stage: 0, points: 0, correct: 0, asked: 0, stageRes: [] });
  $("panel").classList.add("off"); $("hud").hidden = false;
  beep("slide");
  startBrief();
}
function startBrief() {
  document.body.classList.add("playing");
  G.slide = 0; setPhase("brief");
  G.stageRes[G.stage] = { correct: 0, points: 0, missed: [], answers: [] };
  targets.forEach((t) => (t.root.visible = false)); targets.next.root.visible = false;
  $("captions").hidden = !ccOn; $("hint").hidden = true;
  showSlide();
}
function showSlide() {
  const st = STAGES[G.stage]; G.slideT = 0;
  speak(st.slides[G.slide].say);
  beep("slide");
}
function startQuiz() {
  stopSpeech(); G.q = 0; setPhase("quiz"); $("captions").hidden = true;
  $("hint").hidden = false; $("hint").textContent = "Drag back from anywhere, aim, release · or press A, B, C or D";
  lookYaw = 0; lookPitch = 0.02;
  startQuestion();
}
function startQuestion() {
  $("hint").textContent = "Drag back from anywhere, aim, release · or press A, B, C or D";
  const q = order(); G.qT = QUESTION_SECONDS; G.feedback = null; G.locked = false;
  const slots = [...SLOTS]; for (let i = slots.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]]; }
  targets.forEach((t, i) => {
    t.state = ""; t.root.visible = true; t.home = slots[i].clone(); t.root.position.copy(t.home); t.root.scale.setScalar(1);
    drawSign(t.sign.ctx, LETTERS[i], q.a[i], TARGET_COLORS[i], ""); t.sign.t.needsUpdate = true;
  });
  paintQuestion();
}
let seed = 7; const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function paintQuestion() { drawQuestion(screenTex.ctx, STAGES[G.stage], G.q, order(), G.relaxed ? null : G.qT, G.feedback); screenTex.t.needsUpdate = true; }

function answer(i) { // i = -1 means time ran out
  if (G.locked || G.phase !== "quiz") return;
  G.locked = true;
  const st = STAGES[G.stage], q = order(), res = G.stageRes[G.stage], ok = i === q.c;
  G.asked++;
  res.answers.push(i);
  if (ok) { const pts = G.relaxed ? 100 : 100 + Math.round(50 * Math.max(0, G.qT) / QUESTION_SECONDS); res.correct++; res.points += pts; G.correct++; G.points += pts; beep("good"); }
  else { res.missed.push({ q: q.q, right: `${LETTERS[q.c]}. ${q.a[q.c]}`, picked: i < 0 ? "No answer (time ran out)" : `${LETTERS[i]}. ${q.a[i]}`, why: q.why, stage: st.short }); beep("bad"); }
  G.feedback = { good: ok, text: ok ? "Correct! ✦" : i < 0 ? `Time's up · answer ${LETTERS[q.c]}` : `Not quite · answer ${LETTERS[q.c]}`, reveal: q.c, picked: ok ? -1 : i };
  targets.forEach((t) => { t.state = t.i === q.c ? "good" : t.i === i ? "bad" : ""; drawSign(t.sign.ctx, LETTERS[t.i], q.a[t.i], TARGET_COLORS[t.i], t.state); t.sign.t.needsUpdate = true; });
  if (ok) burst(targets[i].root.position, TARGET_COLORS[i]);
  paintQuestion(); updateHud();
  $("hint").textContent = G.feedback.text;
  G.after = 2.6;
}
function afterFeedback() {
  if (G.q < 3) { G.q++; startQuestion(); return; }
  showResults();
}
function rankFor(c) { return c === 20 ? "Rank: Chief Evidence Officer ✦ flawless" : c >= 16 ? "Rank: Senior Science Advisor" : c >= 11 ? "Rank: Policy Analyst" : c >= 6 ? "Rank: Junior Fact-Checker" : "Rank: Intern, with a bright future (try again!)"; }
function totals() { return { correct: G.correct, asked: G.asked, points: G.points, rank: rankFor(G.correct) }; }
function showResults() {
  const final = G.stage === STAGES.length - 1;
  setPhase(final ? "final" : "results");
  targets.forEach((t) => (t.root.visible = false));
  paintNext(final ? "Play again" : "NEXT briefing"); targets.next.root.visible = true;
  drawResults(screenTex.ctx, STAGES[G.stage], G.stageRes[G.stage], totals(), final); screenTex.t.needsUpdate = true;
  $("hint").hidden = false; $("hint").textContent = final ? "Shoot the star target or use the report to play again" : "Shoot the star target or press Continue";
  resultCard(final);
  if (final) clearProgress(); else saveProgress();
  if (final) try { localStorage.setItem("dailybrief.best", String(Math.max(G.points, Number(localStorage.getItem("dailybrief.best")) || 0))); } catch (e) { /* private mode */ }
}
function el(tag, attrs = {}, ...kids) { const e = document.createElement(tag); Object.entries(attrs).forEach(([k, v]) => (k === "class" ? (e.className = v) : e.setAttribute(k, v))); kids.forEach((k) => e.append(k)); return e; }
function missList(list) {
  if (!list.length) return [el("p", {}, "No misses. Every answer hit the right target.")];
  return list.map((m) => el("div", { class: "miss" }, el("b", {}, m.q), el("div", {}, "Your answer: " + m.picked), el("div", { class: "ok" }, "Correct answer: " + m.right), el("div", {}, m.why)));
}
function resultCard(final) {
  const card = $("result-card"), st = STAGES[G.stage], r = G.stageRes[G.stage];
  card.replaceChildren();
  if (!final) {
    card.append(el("h2", {}, `Briefing ${G.stage + 1} of 5 debrief: ${st.short}`),
      el("p", { class: "score-big" }, `${r.correct} of 4 correct · +${r.points} points`),
      el("p", {}, `Running total after ${G.stage + 1} of 5 briefings: ${G.correct} of ${G.asked} correct, ${G.points} points (${Math.round((100 * G.correct) / G.asked)}%).`),
      el("h3", {}, "Questions to review"), ...missList(r.missed),
      el("p", { class: "small" }, "Source: " + st.cite + " ", el("a", { href: "https://doi.org/" + st.doi, target: "_blank", rel: "noopener" }, "doi.org/" + st.doi)));
    const b = el("button", { class: "big", id: "btn-continue" }, `Continue to briefing ${G.stage + 2}`); b.onclick = nextStage; card.append(b);
  } else {
    const all = G.stageRes.flatMap((x) => x.missed);
    card.append(el("h2", {}, "Final report"), el("p", { class: "score-big" }, `${G.correct} of 20 correct · ${G.points} points`), el("p", {}, rankFor(G.correct)),
      el("ol", {}, ...G.stageRes.map((x, i) => el("li", {}, `${STAGES[i].short} · ${x.correct} of 4 (${x.points} points)`))),
      el("h3", {}, "Every question you missed, with the explanation"), ...missList(all),
      el("h3", {}, "Where the five papers lead: our study's headline"),
      el("p", {}, "In the study these papers support, a new ADHD diagnosis was reported over five years for 10.3% of children in English-speaking households and 2.5% in non-English-speaking households. After adjusting for family background, five attention and self-regulation items, caregiver nativity, race and ethnicity, and care access, the adjusted risk ratio was 0.25 (95% CI 0.12 to 0.51). Caregivers in non-English-speaking households more often reported that clinicians did not spend enough time (22.5% vs 8.0%), but that difference was not statistically significant after adjustment (prevalence ratio 1.27, 95% CI 0.73 to 2.22), and adding clinician communication to the model did not change the risk ratio."),
      el("h3", {}, "The five papers"), el("ol", { class: "src" }, ...STAGES.map((s) => el("li", {}, s.cite + " ", el("a", { href: "https://doi.org/" + s.doi, target: "_blank", rel: "noopener" }, "doi.org/" + s.doi), ` · PMID ${s.pmid}. Used in the manuscript: ${s.usedIn}.`))));
    const b = el("button", { class: "big", id: "btn-again" }, "Play again"); b.onclick = () => { $("panel").classList.add("off"); startGame(); }; card.append(b);
  }
  $("title-card").hidden = true; card.hidden = false; $("panel").classList.remove("off");
  $("panel").scrollTop = 0;
}
function nextStage() {
  if (G.phase === "final") { startGame(); return; }
  if (G.phase !== "results") return;
  $("panel").classList.add("off"); G.stage++; startBrief();
}

// ---------- HUD ----------
function fmt(s) { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }
function updateHud() {
  $("hud-stage").textContent = `Briefing ${G.stage + 1} of 5 · ${STAGES[G.stage].short}`;
  $("hud-score").textContent = `${G.points} points · ${G.correct}/${G.asked}`;
}
function setPaused(p) {
  if (G.phase === "title") return;
  G.paused = p; $("paused").hidden = !p; $("btn-pause").textContent = p ? "Resume" : "Pause";
  if ("speechSynthesis" in window) p ? speechSynthesis.pause() : speechSynthesis.resume();
}

// ---------- input: look and slingshot ----------
let lookYaw = 0, lookPitch = -0.05;
const drag = { on: false, x: 0, y: 0, dx: 0, dy: 0, mode: "" };
const R = () => Math.min(innerHeight * 0.3, 230);
const canAim = () => (G.phase === "quiz" && !G.locked && !shot.live) || ((G.phase === "results" || G.phase === "final") && !shot.live);
renderer.domElement.addEventListener("pointerdown", (e) => {
  if (G.paused || G.phase === "title") return;
  renderer.domElement.setPointerCapture(e.pointerId);
  Object.assign(drag, { on: true, x: e.clientX, y: e.clientY, dx: 0, dy: 0, mode: canAim() ? "aim" : "look" });
  if (drag.mode === "aim") beep("tick");
});
renderer.domElement.addEventListener("pointermove", (e) => {
  if (!drag.on) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (drag.mode === "look") { lookYaw = THREE.MathUtils.clamp(lookYaw - (e.movementX || 0) * 0.004, -1.2, 1.2); lookPitch = THREE.MathUtils.clamp(lookPitch - (e.movementY || 0) * 0.004, -0.5, 0.6); return; }
  const len = Math.hypot(dx, dy), k = len > R() ? R() / len : 1;
  drag.dx = dx * k; drag.dy = dy * k;
});
renderer.domElement.addEventListener("pointerup", () => {
  if (!drag.on) return; drag.on = false;
  if (drag.mode !== "aim") return;
  const pull = Math.hypot(drag.dx, drag.dy) / R();
  setPouch(sling.center);
  if (pull < 0.12 || !canAim()) return;
  launch(aimVelocity(drag.dx / R(), drag.dy / R()));
});
function aimVelocity(nx, ny) { // pull left -> fly right; pull down -> fly up; longer pull -> faster
  const pull = Math.min(1, Math.hypot(nx, ny)), yaw = -nx * 0.8, pitch = 0.1 + ny * 0.95, speed = 4.5 + 9.5 * pull;
  return new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(speed);
}
function pouchFor(nx, ny) { return sling.center.clone().add(new THREE.Vector3(nx * 0.16, -ny * 0.12, 0.28 * Math.min(1, Math.hypot(nx, ny)))); }
function launch(v) {
  shot.live = true; shot.age = 0; shot.pos.copy(sling.center); shot.vel.copy(v); dot.visible = true; beep("launch");
  trail.forEach((m) => (m.visible = false));
}
function solveTo(p) { // ballistic velocity from the sling to point p (used by keyboard auto-aim)
  const d = p.clone().sub(sling.center), T = Math.max(0.45, d.length() / 8.5);
  return new THREE.Vector3(d.x / T, d.y / T + 0.5 * GRAVITY * T, d.z / T);
}
function autoShoot(i) {
  if (!canAim()) return;
  const t = i < 0 ? targets.next : targets[i];
  if (!t.root.visible) return;
  launch(solveTo(t.root.position));
}
addEventListener("keydown", (e) => {
  if (e.target && e.target.tagName === "INPUT") return;
  const k = e.key.toLowerCase();
  if (k === "p" || (k === " " && G.phase !== "title")) { setPaused(!G.paused); e.preventDefault(); }
  else if (G.phase === "quiz" && k.length === 1 && "abcd".includes(k)) autoShoot("abcd".indexOf(k));
  else if (k === "v") toggleVoice();
  else if (k === "t") toggleCC();
  else if ((G.phase === "results" || G.phase === "final") && (k === "enter" || k === "n")) autoShoot(-1);
});
function toggleVoice() { voice.on = !voice.on; $("btn-voice").textContent = `Voice: ${voice.on ? "on" : "off"}`; if (!voice.on) stopSpeech(); else if (G.phase === "brief") speak(STAGES[G.stage].slides[G.slide].say); }
function toggleCC() { ccOn = !ccOn; $("btn-cc").textContent = `Captions: ${ccOn ? "on" : "off"}`; $("captions").hidden = !ccOn || G.phase !== "brief"; }
$("btn-pause").onclick = () => setPaused(!G.paused);
$("btn-resume").onclick = () => setPaused(false);
$("btn-voice").onclick = toggleVoice;
$("btn-cc").onclick = toggleCC;
$("btn-start").onclick = startGame;
{ const mq = matchMedia("(orientation: portrait) and (max-width: 700px)");
  const onMq = () => { if (mq.matches && document.body.classList.contains("playing") && !G.paused) setPaused(true); };
  mq.addEventListener("change", onMq); setInterval(onMq, 1000); }
{ const s = loadProgress(); if (s) { const b = $("btn-continue-save"); b.hidden = false; b.textContent = `Continue from briefing ${s.done + 1}`; b.onclick = resumeGame; } }
document.addEventListener("visibilitychange", () => { if (document.hidden && G.phase !== "title" && !G.paused && !renderer.xr.isPresenting) setPaused(true); });

// ---------- VR: controllers pull the sling back like a real one ----------
const vrPull = { ctrl: null, start: new THREE.Vector3() };
const tmpV = new THREE.Vector3();
for (let i = 0; i < 2; i++) {
  const c = renderer.xr.getController(i);
  const ray = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -1)]), new THREE.LineBasicMaterial({ color: "#ff8fab" }));
  ray.scale.z = 3; c.add(ray);
  c.add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), toon("#ffd166")));
  c.addEventListener("selectstart", () => { if (!canAim() || G.paused) return; vrPull.ctrl = c; c.getWorldPosition(vrPull.start); beep("tick"); });
  c.addEventListener("selectend", () => {
    if (vrPull.ctrl !== c) return; vrPull.ctrl = null;
    c.getWorldPosition(tmpV); const pull = vrPull.start.clone().sub(tmpV), len = Math.min(0.6, pull.length());
    setPouch(sling.center);
    if (len < 0.06 || !canAim()) return;
    launch(pull.normalize().multiplyScalar(4.5 + 16 * len));
  });
  rig.add(c);
}
const vrCap = canvasTex(1600, 260);
const vrCapMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 1.07), new THREE.MeshBasicMaterial({ map: vrCap.t, transparent: true }));
vrCapMesh.position.set(0, 0.55, -6.45); vrCapMesh.visible = false; scene.add(vrCapMesh);
function paintVrCaption(text) {
  const g = vrCap.ctx; g.clearRect(0, 0, 1600, 260); g.fillStyle = "rgba(59,51,85,.9)"; g.beginPath(); g.roundRect(0, 0, 1600, 260, 40); g.fill();
  g.fillStyle = "#fff"; g.font = "800 40px Nunito, sans-serif";
  const words = text.split(" "); let line = "", y = 62; for (const w of words) { if (g.measureText(line + w).width > 1520) { g.fillText(line, 40, y); y += 48; line = ""; } line += w + " "; } g.fillText(line, 40, y);
  vrCap.t.needsUpdate = true;
}
renderer.xr.addEventListener("sessionstart", () => { camera.position.set(0, 0, 0); camera.rotation.set(0, 0, 0); rig.position.set(0, 0, 0.25); vrCapMesh.visible = G.phase === "brief"; if (G.paused) setPaused(false); });
renderer.xr.addEventListener("sessionend", () => { rig.position.set(0, 0, 0); camera.position.set(0, 1.42, 0.25); vrCapMesh.visible = false; });

// ---------- main loop ----------
let last = performance.now();
renderer.setAnimationLoop((now) => {
  const real = Math.min(0.1, (now - last) / 1000); last = now;
  const dt = G.paused ? 0 : real; // real seconds; only the briefing clock uses SPEED (QA)
  const time = now / 1000;
  G.t += dt;

  if (G.phase === "brief") {
    G.slideT += dt * SPEED;
    const st = STAGES[G.stage];
    if (G.slideT >= SLIDE_SECONDS) {
      if (G.slide < st.slides.length - 1) { G.slide++; showSlide(); }
      else { startQuiz(); }
    }
    if (G.phase === "brief") {
      if (Math.floor(G.slideT * 12) !== G.lastPaint) { G.lastPaint = Math.floor(G.slideT * 12); drawSlide(screenTex.ctx, st, G.slide, G.slideT); screenTex.t.needsUpdate = true; }
      const left = (st.slides.length - G.slide - 1) * SLIDE_SECONDS + (SLIDE_SECONDS - G.slideT);
      $("hud-clock").textContent = `Briefing ${fmt(left)} left`;
      if (renderer.xr.isPresenting) { vrCapMesh.visible = true; if (G.capFor !== G.slide) { G.capFor = G.slide; paintVrCaption(st.slides[G.slide].say); } }
    }
  } else vrCapMesh.visible = false;

  if (G.phase === "quiz") {
    if (!G.locked) {
      const before = Math.ceil(G.qT); if (!G.relaxed) G.qT -= dt;
      if (Math.ceil(G.qT) !== before) { paintQuestion(); if (G.qT < 5.5 && G.qT > 0) beep("tick"); }
      if (G.qT <= 0 && !shot.live) answer(-1);
    } else if ((G.after -= dt) <= 0) afterFeedback();
    $("hud-clock").textContent = G.relaxed ? `Question ${G.q + 1} of 4 · no time limit` : `Question ${G.q + 1} of 4 · ${Math.max(0, Math.ceil(G.qT))} s`;
  }
  if (G.phase === "results" || G.phase === "final") $("hud-clock").textContent = G.phase === "final" ? "Final report" : "Debrief";

  // aiming visuals
  const aimingDesk = drag.on && drag.mode === "aim" && canAim();
  if (aimingDesk) {
    const nx = drag.dx / R(), ny = drag.dy / R(); setPouch(pouchFor(nx, ny));
    previewArc(sling.center, aimVelocity(nx, ny), Math.hypot(nx, ny) >= 0.12);
  } else if (vrPull.ctrl) {
    vrPull.ctrl.getWorldPosition(tmpV); const pull = vrPull.start.clone().sub(tmpV), len = Math.min(0.6, pull.length());
    setPouch(sling.center.clone().addScaledVector(pull.clone().normalize(), -Math.min(0.3, len)));
    previewArc(sling.center, pull.normalize().multiplyScalar(4.5 + 16 * len), len >= 0.06);
  } else if (!shot.live) trail.forEach((m) => (m.visible = false));

  // projectile with sub-steps so fast shots cannot tunnel through a target
  if (shot.live) {
    const steps = Math.max(1, Math.ceil(dt / 0.008)), h = dt / steps;
    for (let s = 0; s < steps && shot.live; s++) {
      shot.vel.y -= GRAVITY * h; shot.pos.addScaledVector(shot.vel, h); shot.age += h;
      const pool = G.phase === "quiz" && !G.locked ? targets : (G.phase === "results" || G.phase === "final") ? [targets.next] : [];
      for (const t of pool) {
        if (t.root.visible && shot.pos.distanceTo(t.root.position) < 0.62) {
          shot.live = false; beep("hit");
          if (t.i >= 0) answer(t.i); else { burst(t.root.position, "#ffd166"); nextStage(); }
          break;
        }
      }
      if (shot.pos.y < 0 || shot.pos.z < -6.4 || shot.age > 4) shot.live = false;
    }
    dot.position.copy(shot.pos); dot.visible = shot.live;
  } else dot.visible = false;

  // animate scene life
  pip.g.position.y = 1.05 + Math.sin(time * 1.6) * 0.06;
  pip.star.rotation.y = time * 2;
  const talking = G.phase === "brief" && !G.paused && (voice.on && "speechSynthesis" in window ? speechSynthesis.speaking : G.slideT < 24);
  pip.mouth.scale.set(1, talking ? 0.45 + Math.abs(Math.sin(time * 14)) * 0.9 : 0.35, 1);
  const blink = (time % 3.7) < 0.12; pip.eyes.forEach((e) => (e.scale.y = blink ? 0.15 : 1));
  pip.arm.rotation.z = -0.5 - (G.phase === "brief" && G.slideT < 2 ? Math.sin(G.slideT * Math.PI) * 0.9 : 0);
  for (const t of targets) if (t.root.visible) {
    const bob = t.state === "bad" ? -0.25 : Math.sin(time * 2 + t.i) * 0.08;
    t.root.position.y = t.home.y + bob; t.root.scale.setScalar(t.state === "good" ? 1.15 : t.state === "bad" ? 0.85 : 1);
    t.critter.rotation.z = Math.sin(time * 1.5 + t.i) * 0.08; t.root.lookAt(rig.position.x, t.root.position.y, rig.position.z + 0.25);
  }
  if (targets.next.root.visible) { targets.next.root.position.y = 1.6 + Math.sin(time * 2) * 0.1; targets.next.root.lookAt(0, 1.6, 0.25); }
  for (let k = confetti.length - 1; k >= 0; k--) { const m = confetti[k]; m.userData.life -= real; m.userData.v.y -= 6 * real; m.position.addScaledVector(m.userData.v, real); m.rotation.x += real * 6; if (m.userData.life <= 0) { scene.remove(m); confetti.splice(k, 1); } }

  if (!renderer.xr.isPresenting) {
    const ty = G.phase === "brief" || G.phase === "title" ? lookYaw : lookYaw * 0.3;
    camera.rotation.set(lookPitch, ty, 0, "YXZ");
    if (G.phase === "title") lookYaw = Math.sin(time * 0.15) * 0.35;
  }
  renderer.render(scene, camera);
});
function previewArc(p0, v, show) {
  const p = p0.clone(), vv = v.clone();
  trail.forEach((m, i) => { for (let k = 0; k < 3; k++) { vv.y -= GRAVITY * 0.012; p.addScaledVector(vv, 0.012); } m.position.copy(p); m.visible = show; m.material.opacity = 0.85 - i * 0.05; });
}

function fitCamera() { // keep about 88 degrees of horizontal view on narrow or portrait screens
  camera.aspect = innerWidth / innerHeight;
  camera.fov = Math.min(95, Math.max(58, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(44)) / camera.aspect))));
  camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight);
}
addEventListener("resize", fitCamera); fitCamera();

// ---------- boot ----------
buildRoom(); buildScreen(); buildDesk(); buildPip(); buildTargets();
document.fonts.load("900 40px Nunito").then(() => document.fonts.load("800 40px Nunito")).catch(() => {}).finally(() => {
  drawSlide(screenTex.ctx, STAGES[0], 0, 9); screenTex.t.needsUpdate = true; drawNameplate("");
});
if ("xr" in navigator) navigator.xr.isSessionSupported("immersive-vr").then((ok) => { if (ok) $("vr-slot").appendChild(VRButton.createButton(renderer)); }).catch(() => {});

// QA hook for automated tests (read-only state plus helpers that drive the real input paths)
// findAim(i): searches drag offsets (as fractions of the pull radius) whose arc passes through target i; used by tests to drive a real drag.
function findAim(i) {
  const goal = targets[i].root.position; let best = null;
  for (let nx = -1; nx <= 1; nx += 0.02) for (let ny = -0.4; ny <= 1; ny += 0.02) {
    if (Math.hypot(nx, ny) > 1 || Math.hypot(nx, ny) < 0.15) continue;
    const p = sling.center.clone(), v = aimVelocity(nx, ny);
    for (let k = 0; k < 400 && p.z > -6.4 && p.y > 0; k++) { v.y -= GRAVITY * 0.008; p.addScaledVector(v, 0.008); const d = p.distanceTo(goal); if (d < 0.3 && (!best || d < best.d)) best = { nx, ny, d }; }
  }
  return best && { dx: best.nx * R(), dy: best.ny * R() };
}
window.__bq = { G, STAGES, scene, camera, THREE, shot, findAim, autoShoot, nextStage, setPaused, get phase() { return G.phase; }, skipTo(stage, phase) { G.stage = stage; if (phase === "quiz") { startBrief(); startQuiz(); } } };
