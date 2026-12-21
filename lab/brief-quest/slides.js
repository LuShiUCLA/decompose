// Draws briefing slides, quiz boards, answer signs and result pages onto 2D canvases
// that the 3D scene uses as textures. Pastel "kawaii dossier" style.
export const W = 1600, H = 900;
const INK = "#3b3355", SOFT = "#7a6f99", PAPER = "#fffaf3", LINE = "#efe4f7";
const F = (w, px) => `${w} ${px}px Nunito, "Segoe UI", system-ui, sans-serif`;
const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

export function wrap(ctx, text, maxW) {
  const words = String(text).split(/\s+/), lines = [];
  let line = "";
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}
function text(ctx, s, x, y, maxW, lh, max = 99) {
  const lines = wrap(ctx, s, maxW).slice(0, max);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
  return lines.length * lh;
}
// Largest font size (from `big` down to `small`) at which `s` fits in maxLines.
function fit(ctx, s, weight, big, small, maxW, maxLines) {
  for (let px = big; px >= small; px -= 2) {
    ctx.font = F(weight, px);
    if (wrap(ctx, s, maxW).length <= maxLines) return px;
  }
  return small;
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function sparkle(ctx, x, y, r, c) {
  ctx.save(); ctx.fillStyle = c; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rad = i % 2 ? r * 0.32 : r; ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
function pipFace(ctx, x, y, s, blink = false) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = s * 0.06;
  rr(ctx, -s, -s * 0.8, 2 * s, 1.6 * s, s * 0.6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK;
  if (blink) { ctx.fillRect(-s * 0.55, -s * 0.05, s * 0.3, s * 0.07); ctx.fillRect(s * 0.25, -s * 0.05, s * 0.3, s * 0.07); }
  else { ctx.beginPath(); ctx.arc(-s * 0.4, 0, s * 0.17, 0, 7); ctx.arc(s * 0.4, 0, s * 0.17, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-s * 0.35, -s * 0.06, s * 0.06, 0, 7); ctx.arc(s * 0.45, -s * 0.06, s * 0.06, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#ffb3c7"; ctx.globalAlpha = 0.8;
  ctx.beginPath(); ctx.ellipse(-s * 0.68, s * 0.28, s * 0.16, s * 0.1, 0, 0, 7); ctx.ellipse(s * 0.68, s * 0.28, s * 0.16, s * 0.1, 0, 0, 7); ctx.fill();
  ctx.globalAlpha = 1; ctx.strokeStyle = INK; ctx.lineWidth = s * 0.07; ctx.beginPath(); ctx.arc(0, s * 0.2, s * 0.14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.restore();
}

function frame(ctx, accent, label, right) {
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = LINE; ctx.lineWidth = 2;
  for (let y = 150; y < H - 70; y += 44) { ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(W - 40, y); ctx.stroke(); }
  ctx.fillStyle = accent; rr(ctx, 0, 0, W, 104, 0); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.25)"; for (let x = -60; x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 104); ctx.lineTo(x + 50, 0); ctx.lineTo(x + 80, 0); ctx.lineTo(x + 30, 104); ctx.fill(); }
  pipFace(ctx, 70, 52, 30);
  ctx.fillStyle = "#fff"; ctx.font = F(900, 34); ctx.textAlign = "left"; ctx.fillText(label, 120, 64);
  if (right) { ctx.font = F(800, 26); ctx.textAlign = "right"; ctx.fillText(right, W - 40, 62); ctx.textAlign = "left"; }
}

const STAMP = "FOR YOUR EYES ONLY ✦ AND YOUR CLASSMATES'";

export function drawSlide(ctx, stage, si, t) {
  const s = stage.slides[si], accent = stage.color, v = s.vis;
  frame(ctx, accent, "PRESIDENTIAL DAILY BRIEF · EVIDENCE EDITION", `${si + 1} / ${stage.slides.length}`);
  // stamp
  ctx.save(); ctx.translate(W - 300, 160); ctx.rotate(-0.06); ctx.globalAlpha = 0.85;
  ctx.strokeStyle = "#e05780"; ctx.lineWidth = 4; rr(ctx, -250, -26, 500, 50, 12); ctx.stroke();
  ctx.fillStyle = "#e05780"; ctx.font = F(900, 20); ctx.textAlign = "center"; ctx.fillText(STAMP, 0, 7); ctx.restore();
  // heading
  ctx.fillStyle = INK; ctx.textAlign = "left";
  const hp = fit(ctx, s.h, 900, 62, 36, 950, 1); ctx.font = F(900, hp); ctx.fillText(s.h, 70, 200);
  ctx.fillStyle = accent; rr(ctx, 70, 218, 140, 10, 5); ctx.fill();
  // body area 70..1530 x 260..780
  const a = (k) => ease((t - 0.6 - k * 1.4) / 1.2); // staged reveal
  ctx.save(); VIS[v.type](ctx, v, stage, a, t); ctx.restore();
  // footer citation
  ctx.fillStyle = "#f6effc"; ctx.fillRect(0, H - 64, W, 64);
  ctx.fillStyle = SOFT; ctx.font = F(700, 22); ctx.textAlign = "left";
  ctx.font = F(700, fit(ctx, stage.cite, 700, 22, 13, W - 80, 1)); ctx.fillText(stage.cite, 40, H - 38); ctx.font = F(700, 22); ctx.fillText(`doi.org/${stage.doi} · PMID ${stage.pmid}`, 40, H - 12);
  // progress bar
  ctx.fillStyle = accent; ctx.fillRect(0, H - 6, W * Math.min(1, t / 30), 6);
  sparkle(ctx, W - 70, 230 + Math.sin(t * 2) * 6, 18, accent);
}

const box = (ctx, x, y, w, h, fill, r = 26) => { ctx.fillStyle = fill; rr(ctx, x, y, w, h, r); ctx.fill(); };

const VIS = {
  title(ctx, v, st, a, t) {
    ctx.globalAlpha = a(0); box(ctx, 70, 290, 1460, 420, "#ffffff"); ctx.strokeStyle = st.color; ctx.lineWidth = 6; rr(ctx, 70, 290, 1460, 420, 26); ctx.stroke();
    ctx.fillStyle = st.color; ctx.font = F(900, 34); ctx.fillText(v.kicker.toUpperCase(), 130, 370);
    ctx.fillStyle = INK; ctx.font = F(800, 40); const subH = text(ctx, v.sub, 130, 430, 1000, 48, 2);
    const why = "Why it's in the manuscript: " + st.why, wp = fit(ctx, why, 700, 30, 20, 1000, 6 - subH / 48);
    ctx.globalAlpha = a(1); ctx.fillStyle = SOFT; ctx.font = F(700, wp); text(ctx, why, 130, 430 + subH + 30, 1000, wp * 1.3, 7);
    ctx.globalAlpha = a(0.5); pipFace(ctx, 1330, 500, 110 + Math.sin(t * 3) * 4, (t % 4) > 3.85);
    ctx.globalAlpha = 1;
  },
  stat(ctx, v, st, a, t) {
    ctx.globalAlpha = a(0); box(ctx, 70, 270, 1460, 470, "#ffffff");
    const sc = 0.6 + 0.4 * a(0); ctx.save(); ctx.translate(800, 470); ctx.scale(sc, sc);
    ctx.fillStyle = st.color; ctx.textAlign = "center"; ctx.font = F(900, fit(ctx, v.big, 900, 190, 90, 1300, 1)); ctx.fillText(v.big, 0, 30); ctx.restore();
    ctx.globalAlpha = a(1); ctx.textAlign = "center"; ctx.fillStyle = INK; ctx.font = F(800, 44); text(ctx, v.label, 800, 600, 1300, 50, 2);
    ctx.globalAlpha = a(2); ctx.fillStyle = SOFT; ctx.font = F(700, 32); text(ctx, v.sub, 800, 700, 1300, 38, 2);
    ctx.textAlign = "left"; ctx.globalAlpha = 1;
    sparkle(ctx, 300, 400, 26 * a(0), st.color); sparkle(ctx, 1300, 360, 20 * a(0), "#ffd166");
  },
  list(ctx, v, st, a) {
    const n = v.items.length, gap = 14, h = Math.min(80, (440 - gap * (n - 1)) / n);
    v.items.forEach((it, i) => {
      ctx.globalAlpha = a(i * 0.8); const y = 270 + i * (h + gap), dx = (1 - a(i * 0.8)) * 60;
      box(ctx, 70 + dx, y, 1460, h, i % 2 ? "#ffffff" : "#fff3f7", 22);
      ctx.fillStyle = st.color; ctx.beginPath(); ctx.arc(120 + dx, y + h / 2, 18, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = F(900, 22); ctx.textAlign = "center"; ctx.fillText(i + 1, 120 + dx, y + h / 2 + 8); ctx.textAlign = "left";
      ctx.fillStyle = INK; ctx.font = F(800, fit(ctx, it, 800, 40, 26, 1320, 1)); ctx.fillText(it, 160 + dx, y + h / 2 + 13);
    });
    if (v.foot) { ctx.globalAlpha = a(n * 0.8); ctx.fillStyle = SOFT; ctx.font = F(800, 30); text(ctx, "→ " + v.foot, 70, 790, 1460, 36, 1); }
    ctx.globalAlpha = 1;
  },
  flow(ctx, v, st, a) {
    const n = v.steps.length, w = (1460 - 60 * (n - 1)) / n;
    v.steps.forEach((s, i) => {
      ctx.globalAlpha = a(i); const x = 70 + i * (w + 60), y = 300 + (1 - a(i)) * 40;
      box(ctx, x, y, w, 330, "#ffffff"); ctx.strokeStyle = st.color; ctx.lineWidth = 5; rr(ctx, x, y, w, 330, 26); ctx.stroke();
      ctx.fillStyle = st.color; ctx.font = F(900, 64); ctx.fillText(i + 1, x + 30, y + 80);
      ctx.fillStyle = INK; ctx.font = F(800, fit(ctx, s, 800, 40, 26, w - 60, 4)); text(ctx, s, x + 30, y + 150, w - 60, 46, 4);
      if (i < n - 1) { ctx.fillStyle = st.color; ctx.beginPath(); ctx.moveTo(x + w + 12, y + 150); ctx.lineTo(x + w + 48, y + 165); ctx.lineTo(x + w + 12, y + 180); ctx.fill(); }
    });
    if (v.foot) { ctx.globalAlpha = a(n); ctx.fillStyle = SOFT; ctx.font = F(800, 32); text(ctx, v.foot, 70, 720, 1460, 38, 2); }
    ctx.globalAlpha = 1;
  },
  ors(ctx, v, st, a) { // dot plot of ratios with reference line at 1
    const x0 = 820, x1 = 1480, max = 1.2, X = (r) => x0 + (r / max) * (x1 - x0);
    const n = v.items.length, rowH = Math.min(90, 400 / n);
    ctx.globalAlpha = a(0); ctx.strokeStyle = SOFT; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(X(1), 270); ctx.lineTo(X(1), 290 + n * rowH); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = SOFT; ctx.font = F(800, 24); ctx.textAlign = "center"; ctx.fillText("1 = no difference", X(1), 262 + n * rowH + 60);
    ctx.fillText("0", X(0), 262 + n * rowH + 60); ctx.textAlign = "left";
    v.items.forEach(([lab, r, r2], i) => {
      ctx.globalAlpha = a(i * 0.7 + 0.5); const y = 300 + i * rowH + rowH / 2;
      ctx.fillStyle = INK; ctx.font = F(800, fit(ctx, lab, 800, 34, 22, 700, 2)); text(ctx, lab, 70, y - (wrap(ctx, lab, 700).length > 1 ? 10 : -10), 700, 32, 2);
      ctx.strokeStyle = LINE; ctx.lineWidth = 16; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(X(0), y); ctx.lineTo(X(max), y); ctx.stroke();
      const p = a(i * 0.7 + 0.5);
      if (r2 !== undefined) { ctx.strokeStyle = st.color; ctx.beginPath(); ctx.moveTo(X(r), y); ctx.lineTo(X(r + (r2 - r) * p), y); ctx.stroke(); }
      ctx.fillStyle = st.color; ctx.beginPath(); ctx.arc(X(r * p), y, 20, 0, 7); ctx.fill();
      ctx.fillStyle = INK; ctx.font = F(900, 28); ctx.fillText(r2 !== undefined ? `${r.toFixed(2)}–${r2.toFixed(2)}` : r.toFixed(2), X(r2 ?? r) + 30, y + 10);
    });
    if (v.foot) { ctx.globalAlpha = a(n); ctx.fillStyle = SOFT; ctx.font = F(800, 28); text(ctx, v.foot, 70, 800, 1460, 34, 1); }
    ctx.globalAlpha = 1;
  },
  pairs(ctx, v, st, a) { // paired percentage bars
    const n = v.items.length, rowH = Math.min(130, 420 / n), x0 = 640, x1 = 1480;
    ctx.globalAlpha = a(0); ctx.font = F(800, 26);
    [[st.color, v.legend[0]], ["#cfc6e6", v.legend[1]]].forEach(([c, l], k) => { ctx.fillStyle = c; rr(ctx, 70 + k * 560, 250, 34, 26, 8); ctx.fill(); ctx.fillStyle = INK; ctx.fillText(l, 114 + k * 560, 272); });
    v.items.forEach(([lab, p, q], i) => {
      const k = a(i * 0.9 + 0.6), y = 310 + i * rowH; ctx.globalAlpha = k;
      if (v.star === i) { box(ctx, 50, y - 8, 1500, rowH - 6, "#fff1c9", 20); }
      ctx.fillStyle = INK; ctx.font = F(800, fit(ctx, lab, 800, 32, 22, 540, 2)); text(ctx, lab, 70, y + 32, 540, 34, 2);
      const bh = Math.min(40, rowH / 2 - 10);
      [[p, st.color], [q, "#cfc6e6"]].forEach(([val, c], j) => {
        const yy = y + j * (bh + 8), w = (x1 - x0) * (val / 100) * k;
        ctx.fillStyle = c; rr(ctx, x0, yy, Math.max(w, 10), bh, bh / 2); ctx.fill();
        ctx.fillStyle = INK; ctx.font = F(900, Math.round(bh * 0.75)); ctx.fillText(`${val}%`, x0 + Math.max(w, 10) + 12, yy + bh * 0.78);
      });
    });
    if (v.foot) { ctx.globalAlpha = a(n + 0.5); ctx.fillStyle = SOFT; ctx.font = F(800, 26); text(ctx, v.foot, 70, 800, 1460, 32, 1); }
    ctx.globalAlpha = 1;
  },
  pairs2(ctx, v, st, a) {
    v.items.forEach(([lab, or, pts], i) => {
      ctx.globalAlpha = a(i); const x = 70 + i * 750; box(ctx, x, 280, 710, 400, "#ffffff"); ctx.strokeStyle = st.color; ctx.lineWidth = 5; rr(ctx, x, 280, 710, 400, 26); ctx.stroke();
      ctx.fillStyle = SOFT; ctx.font = F(900, 34); ctx.fillText(lab, x + 40, 350);
      ctx.fillStyle = st.color; ctx.font = F(900, 92); ctx.fillText(or, x + 40, 480);
      ctx.fillStyle = INK; ctx.font = F(900, 70); ctx.fillText(pts, x + 40, 600);
    });
    ctx.globalAlpha = a(2); ctx.fillStyle = SOFT; ctx.font = F(800, 28); text(ctx, v.foot, 70, 740, 1460, 34, 2); ctx.globalAlpha = 1;
  },
  two(ctx, v, st, a) {
    [v.left, v.right].forEach((col, i) => {
      ctx.globalAlpha = a(i * 1.5); const x = 70 + i * 750;
      box(ctx, x, 270, 710, 500, i ? "#f3f9ff" : "#fff3f7"); ctx.fillStyle = st.color; rr(ctx, x, 270, 710, 74, 26); ctx.fill(); ctx.fillRect(x, 320, 710, 24);
      ctx.fillStyle = "#fff"; ctx.font = F(900, 38); ctx.fillText(col.t, x + 36, 322);
      let y = 400;
      col.items.forEach((it) => { ctx.fillStyle = INK; ctx.font = F(800, 34); sparkle(ctx, x + 46, y - 12, 12, st.color); y += text(ctx, it, x + 76, y, 600, 42, 3) + 18; });
    });
    ctx.globalAlpha = 1;
  },
  trend(ctx, v, st, a) {
    v.items.forEach(([lab, dir], i) => {
      ctx.globalAlpha = a(i); const x = 70 + i * 495, w = 460;
      box(ctx, x, 280, w, 440, "#ffffff"); ctx.strokeStyle = st.color; ctx.lineWidth = 4; rr(ctx, x, 280, w, 440, 26); ctx.stroke();
      ctx.fillStyle = INK; ctx.font = F(800, 30); text(ctx, lab, x + 30, 330, w - 60, 36, 3);
      const k = a(i + 0.5), y0 = 640, y1 = dir === "up" ? 470 : 640;
      ctx.strokeStyle = dir === "up" ? st.color : "#b9b0d6"; ctx.lineWidth = 12; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x + 70, y0); ctx.lineTo(x + 70 + 320 * k, y0 + (y1 - y0) * k); ctx.stroke();
      ctx.fillStyle = SOFT; ctx.font = F(900, 30); ctx.fillText(dir === "up" ? "rose significantly" : "no significant rise", x + 60, 700);
    });
    ctx.globalAlpha = a(3); ctx.fillStyle = SOFT; ctx.font = F(800, 28); ctx.fillText(v.foot, 70, 790); ctx.globalAlpha = 1;
  },
  rsq(ctx, v, st, a) {
    v.items.forEach(([r, pct], i) => {
      ctx.globalAlpha = a(i * 1.5); const x = 70 + i * 750; box(ctx, x, 270, 710, 500, "#ffffff");
      ctx.fillStyle = INK; ctx.font = F(900, 50); ctx.fillText(`r = ${r}  →  r² = ${pct}%`, x + 40, 350);
      const g = 10, cell = 34, ox = x + 175, oy = 380; // 10x10 grid
      for (let k = 0; k < 100; k++) { const cx = ox + (k % g) * (cell + 2), cy = oy + Math.floor(k / g) * (cell + 2);
        ctx.fillStyle = k < pct * a(i * 1.5 + 0.8) ? st.color : "#eee7f6"; rr(ctx, cx, cy, cell, cell, 7); ctx.fill(); }
    });
    ctx.globalAlpha = 1;
  },
  shrink(ctx, v, st, a) {
    const k = a(1.2), kept = 100 - v.pct;
    ctx.globalAlpha = a(0); ctx.fillStyle = INK; ctx.font = F(800, 34); ctx.fillText("Met the symptom bar", 70, 300);
    for (let i = 0; i < 100; i++) {
      const cx = 110 + (i % 20) * 68, cy = 350 + Math.floor(i / 20) * 72, gone = i >= kept && k > 0;
      ctx.globalAlpha = a(0) * (gone ? 1 - 0.8 * k : 1);
      ctx.fillStyle = gone ? "#d9d2ea" : st.color; ctx.beginPath(); ctx.arc(cx, cy, 24, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(cx - 8, cy - 3, 4, 0, 7); ctx.arc(cx + 8, cy - 3, 4, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = a(2); ctx.fillStyle = st.color; ctx.font = F(900, 46);
    ctx.fillText(`Add an impairment bar → group shrinks by ${v.pct}%`, 70, 760); ctx.globalAlpha = 1;
  }
};

// ---- Quiz board (on the big screen) ----
export function drawQuestion(ctx, stage, qi, q, timeLeft, msg) {
  const relaxed = timeLeft == null; if (relaxed) timeLeft = 30;
  frame(ctx, stage.color, `QUICK CHECK · BRIEFING ${stage.idx + 1} · QUESTION ${qi + 1} OF 4`, relaxed ? "no limit" : `${Math.ceil(Math.max(0, timeLeft))} s`);
  ctx.fillStyle = INK; ctx.textAlign = "left";
  const px = fit(ctx, q.q, 900, 58, 36, 1460, 3); ctx.font = F(900, px); text(ctx, q.q, 70, 210, 1460, px * 1.2, 3);
  const letters = "ABCD";
  q.a.forEach((opt, i) => {
    const x = 70 + (i % 2) * 740, y = 440 + Math.floor(i / 2) * 170;
    box(ctx, x, y, 720, 150, msg && msg.reveal === i ? "#c8f7d4" : msg && msg.picked === i ? "#ffd0dc" : "#ffffff", 24);
    ctx.fillStyle = TARGET_COLORS[i]; ctx.beginPath(); ctx.arc(x + 60, y + 75, 40, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = F(900, 44); ctx.textAlign = "center"; ctx.fillText(letters[i], x + 60, y + 90); ctx.textAlign = "left";
    ctx.fillStyle = INK; const p2 = fit(ctx, opt, 800, 34, 22, 590, 3); ctx.font = F(800, p2); text(ctx, opt, x + 118, y + 40 + p2 * 0.5, 590, p2 * 1.15, 3);
  });
  // timer bar
  if (!relaxed) { ctx.fillStyle = timeLeft < 8 ? "#ff6b8b" : stage.color; ctx.fillRect(0, H - 10, W * Math.max(0, timeLeft / 30), 10); }
  if (msg && msg.text) { // banner over the header bar, which the targets never cover
    ctx.fillStyle = msg.good ? "#3fbf78" : "#ef5a86"; ctx.fillRect(0, 0, W, 104);
    ctx.fillStyle = "#fff"; ctx.font = F(900, 54); ctx.textAlign = "center"; ctx.fillText(msg.text, 800, 70); ctx.textAlign = "left";
  } else {
    ctx.fillStyle = SOFT; ctx.font = F(800, 26); ctx.fillText("Pull the slingshot back, aim, and let go at the right answer target.", 70, 400);
  }
}
export const TARGET_COLORS = ["#ff7aa2", "#4fb3ff", "#6cc96c", "#ffb84d"];

// ---- Answer sign on each 3D target (512x256) ----
export function drawSign(ctx, letter, opt, color, state) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = state === "good" ? "#c8f7d4" : state === "bad" ? "#ffd0dc" : "#ffffff"; rr(ctx, 6, 6, w - 12, h - 12, 34); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 10; rr(ctx, 6, 6, w - 12, h - 12, 34); ctx.stroke();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(62, 62, 42, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = F(900, 52); ctx.textAlign = "center"; ctx.fillText(letter, 62, 80); ctx.textAlign = "left";
  ctx.fillStyle = INK; const px = fit(ctx, opt, 800, 40, 20, w - 60, 4); ctx.font = F(800, px);
  const lines = wrap(ctx, opt, w - 60).slice(0, 4), top = 120 + Math.max(0, (h - 140 - lines.length * px * 1.12) / 2) - 8;
  lines.forEach((l, i) => ctx.fillText(l, 30, top + i * px * 1.12 + px * 0.8));
}

// ---- Stage result page (on the big screen) ----
export function drawResults(ctx, stage, res, totals, final) {
  frame(ctx, stage.color, final ? "FINAL REPORT · ALL FIVE BRIEFINGS" : `BRIEFING ${stage.idx + 1} DEBRIEF`, `${totals.correct} / ${totals.asked} correct so far`);
  ctx.fillStyle = INK; ctx.font = F(900, 56); ctx.fillText(final ? `Overall: ${totals.correct} of 20 · ${totals.points} points` : `This briefing: ${res.correct} of 4 · +${res.points} points`, 70, 200);
  ctx.fillStyle = SOFT; ctx.font = F(800, 30); ctx.fillText(final ? totals.rank : `Running total after ${stage.idx + 1} of 5 briefings: ${totals.correct} of ${totals.asked} correct · ${totals.points} points`, 70, 250);
  const missed = res.missed;
  let y = 300;
  if (!missed.length) { ctx.fillStyle = stage.color; ctx.font = F(900, 54); ctx.fillText("Perfect round! No misses to review.", 70, 400); pipFace(ctx, 1300, 520, 120); }
  else {
    const per = Math.min(250, 490 / missed.length), big = per > 200;
    missed.forEach((m) => {
      box(ctx, 60, y, 1480, per - 10, "#ffffff", 20);
      const qMax = big ? 40 : 28, aMax = big ? 34 : 24;
      ctx.fillStyle = INK; const qp = fit(ctx, m.q, 900, qMax, 18, 1420, 2); ctx.font = F(900, qp); let dy = text(ctx, m.q, 90, y + qp + 8, 1420, qp * 1.15, 2);
      const ap = fit(ctx, "Answer: " + m.right, 800, aMax, 16, 1420, 1); ctx.fillStyle = "#1f8f4e"; ctx.font = F(800, ap); dy += text(ctx, "Answer: " + m.right, 90, y + qp + 8 + dy, 1420, ap * 1.2, 1);
      const room = per - 22 - dy - qp;
      let wp = aMax; for (; wp > 15; wp -= 1) { ctx.font = F(700, wp); if (wrap(ctx, m.why, 1420).length * wp * 1.18 <= room) break; }
      ctx.fillStyle = SOFT; ctx.font = F(700, wp); text(ctx, m.why, 90, y + qp + 8 + dy, 1420, wp * 1.18, Math.max(1, Math.floor(room / (wp * 1.18))));
      y += per;
    });
  }
  ctx.fillStyle = stage.color; ctx.font = F(900, 30); ctx.fillText(final ? "Shoot the star target, or press Play again, to start over." : "Shoot the NEXT target (or press Continue) for the next briefing.", 70, H - 84);
}
