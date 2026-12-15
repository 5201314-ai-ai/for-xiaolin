/* ============================================================================
 * 网站主控逻辑：双场景无缝切换 + 光标三维散开复原 + 行楷信件自动/滚轮滚动
 * ============================================================================ */
import { ParticleWebGLEngine } from "./engine.js";
import { LETTER_PARAGRAPHS, buildRoseBouquetScene } from "./rose-scene.js";
import { buildChristmasTreeScene } from "./tree-scene.js";

const canvas = document.getElementById("gl-canvas");
const letterPanel = document.getElementById("letter-panel");
const letterTrack = document.getElementById("letter-track");
const treeGreeting = document.getElementById("tree-greeting");
const loadingEl = document.getElementById("loading");

const btnRose = document.getElementById("btn-rose");
const btnTree = document.getElementById("btn-tree");
const btnReplay = document.getElementById("btn-replay");
const btnLights = document.getElementById("btn-lights");

const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 768;
const DENSITY = isMobile ? 0.52 : 1.0;

// 填充两份完整信件 DOM，实现无缝循环滚动
function initLetterDom() {
  const buildBlock = () => {
    const frag = document.createDocumentFragment();
    LETTER_PARAGRAPHS.forEach((text, idx) => {
      const p = document.createElement("p");
      p.className = idx === 0 ? "letter-title" : "letter-para";
      p.textContent = text;
      frag.appendChild(p);
    });
    const spacer = document.createElement("div");
    spacer.style.height = "180px";
    frag.appendChild(spacer);
    return frag;
  };
  letterTrack.innerHTML = "";
  const block1 = document.createElement("div");
  block1.id = "letter-block-primary";
  block1.appendChild(buildBlock());
  const block2 = document.createElement("div");
  block2.appendChild(buildBlock());
  letterTrack.appendChild(block1);
  letterTrack.appendChild(block2);
}

initLetterDom();

const engine = new ParticleWebGLEngine(canvas);
const sceneCache = { rose: null, treeWarm: null, treeRainbow: null };

let currentScene = "rose";
let lightStyle = "warm";
let showLetter = true;
let showBox = true;
let rotatePaused = false;

let yaw = -0.18;
let pitch = 0.07;
let zoom = isMobile ? 0.88 : 1.0;
let introRemain = 2.6;
const INTRO_DUR = 2.6;

// 12 节点光标三维散开与平滑复原力场（与桌面端完全一致）
const scatterNodes = new Float32Array(12 * 4);
let trailCursor = 1;
let lastTrail = [9.0, 9.0];
let mouseNdc = [9.0, 9.0];
let dragging = false;
let dragLast = [0, 0];

// 信件滚动状态
let letterScrollY = 0;
const LETTER_SPEED = 24.0; // px/sec

function getXShift() {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  if (currentScene === "rose" && showLetter && aspect >= 1.15) {
    return window.innerHeight <= 540 ? -0.26 : -0.20;
  }
  return 0.0;
}

function isCursorOnSubject(nx, ny) {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  const xs = getXShift();
  const dx = Math.abs(nx - xs) * aspect;
  if (currentScene === "rose") {
    if (ny < -0.58 * zoom || ny > 0.56 * zoom) return false;
    return dx <= (ny > -0.18 * zoom ? 0.58 : 0.28) * zoom;
  } else {
    if (ny < -0.60 * zoom || ny > 0.62 * zoom) return false;
    const h = Math.max(0, Math.min(1, (ny + 0.58 * zoom) / (1.16 * zoom)));
    return dx <= (0.48 * (1 - 0.78 * h) + 0.14) * zoom;
  }
}

function switchScene(mode) {
  currentScene = mode;
  btnRose.classList.toggle("active", mode === "rose");
  btnTree.classList.toggle("active", mode === "tree");
  btnLights.classList.toggle("hidden", mode !== "tree");
  letterPanel.classList.toggle("hidden", mode !== "rose" || !showLetter);
  treeGreeting.classList.toggle("visible", mode === "tree");

  if (mode === "rose") {
    if (!sceneCache.rose) sceneCache.rose = buildRoseBouquetScene(DENSITY);
    engine.uploadScene(sceneCache.rose);
    yaw = -0.18;
    pitch = 0.07;
  } else {
    const key = lightStyle === "warm" ? "treeWarm" : "treeRainbow";
    if (!sceneCache[key]) sceneCache[key] = buildChristmasTreeScene(DENSITY, lightStyle);
    engine.uploadScene(sceneCache[key]);
    yaw = -0.25;
    pitch = 0.06;
  }
  introRemain = INTRO_DUR;
  scatterNodes.fill(0);
}

btnRose.addEventListener("click", () => switchScene("rose"));
btnTree.addEventListener("click", () => switchScene("tree"));
btnReplay.addEventListener("click", () => { introRemain = INTRO_DUR; });
btnLights.addEventListener("click", () => {
  lightStyle = lightStyle === "warm" ? "rainbow" : "warm";
  switchScene("tree");
});

// 鼠标与触控交互
function updatePointer(clientX, clientY) {
  const nx = (clientX / Math.max(1, window.innerWidth)) * 2.0 - 1.0;
  const ny = 1.0 - (clientY / Math.max(1, window.innerHeight)) * 2.0;
  mouseNdc = [nx, ny];
  if (!dragging && isCursorOnSubject(nx, ny)) {
    const dx = nx - lastTrail[0];
    const dy = ny - lastTrail[1];
    if (dx * dx + dy * dy > 0.0022) {
      const base = trailCursor * 4;
      scatterNodes[base + 0] = nx;
      scatterNodes[base + 1] = ny;
      scatterNodes[base + 2] = 0.85;
      scatterNodes[base + 3] = 0.12;
      trailCursor = 1 + (trailCursor % 11);
      lastTrail = [nx, ny];
    }
  }
}

canvas.addEventListener("pointermove", (e) => {
  updatePointer(e.clientX, e.clientY);
  if (dragging) {
    const dx = e.clientX - dragLast[0];
    const dy = e.clientY - dragLast[1];
    yaw += dx * 0.007;
    pitch = Math.max(-1.1, Math.min(1.1, pitch + dy * 0.006));
    dragLast = [e.clientX, e.clientY];
  }
});

canvas.addEventListener("pointerdown", (e) => {
  dragging = true;
  dragLast = [e.clientX, e.clientY];
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener("pointerup", () => { dragging = false; });
canvas.addEventListener("pointerleave", () => {
  dragging = false;
  mouseNdc = [9.0, 9.0];
  lastTrail = [9.0, 9.0];
});

canvas.addEventListener("dblclick", () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
});

// 滚轮：在左侧信件区滚动信件，在右侧3D区缩放花束/圣诞树
letterPanel.addEventListener("wheel", (e) => {
  e.preventDefault();
  letterScrollY += e.deltaY * 0.65;
}, { passive: false });

canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  const factor = e.deltaY < 0 ? 1.08 : 1 / 1.08;
  zoom = Math.max(0.45, Math.min(2.6, zoom * factor));
}, { passive: false });

// 快捷键
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === " ") { rotatePaused = !rotatePaused; }
  else if (k === "g") { introRemain = INTRO_DUR; }
  else if (k === "b") { showBox = !showBox; }
  else if (k === "c") {
    showLetter = !showLetter;
    letterPanel.classList.toggle("hidden", currentScene !== "rose" || !showLetter);
  } else if (k === "l" && currentScene === "tree") {
    lightStyle = lightStyle === "warm" ? "rainbow" : "warm";
    switchScene("tree");
  } else if (k === "1") {
    switchScene("rose");
  } else if (k === "2") {
    switchScene("tree");
  }
});

// 启动默认场景（玫瑰花束 + 致小霖同学）
requestAnimationFrame(() => {
  switchScene("rose");
  loadingEl.classList.add("done");

  let lastT = performance.now();
  let elapsed = 0;

  function frame(now) {
    const dt = Math.min(0.05, (now - lastT) * 0.001);
    lastT = now;
    elapsed += dt;

    if (introRemain > 0) introRemain = Math.max(0, introRemain - dt);
    if (!rotatePaused && !dragging) yaw += 0.32 * dt;

    // 更新 12 节点光标散开与平滑复原
    const onSubj = !dragging && isCursorOnSubject(mouseNdc[0], mouseNdc[1]);
    if (onSubj) {
      scatterNodes[0] = mouseNdc[0];
      scatterNodes[1] = mouseNdc[1];
      scatterNodes[2] = Math.min(1.0, scatterNodes[2] + dt * 8.0);
      scatterNodes[3] = 0.12;
    } else {
      scatterNodes[2] *= Math.exp(-dt * 1.8);
      if (scatterNodes[2] < 0.002) scatterNodes[2] = 0;
      lastTrail = [9.0, 9.0];
    }
    const decay = Math.exp(-dt * (onSubj ? 1.65 : 2.2));
    for (let i = 1; i < 12; i++) {
      const idx = i * 4 + 2;
      scatterNodes[idx] *= decay;
      if (scatterNodes[idx] < 0.002) scatterNodes[idx] = 0;
    }

    // 信件平滑循环滚动
    if (currentScene === "rose" && showLetter) {
      const primary = document.getElementById("letter-block-primary");
      const loopH = primary ? primary.offsetHeight : 1400;
      if (loopH > 100) {
        letterScrollY = ((letterScrollY + LETTER_SPEED * dt) % loopH + loopH) % loopH;
        letterTrack.style.transform = `translate3d(0, ${-letterScrollY}px, 0)`;
      }
    }

    engine.render({
      yaw,
      pitch,
      zoom,
      elapsed,
      intro: introRemain / INTRO_DUR,
      xShift: getXShift(),
      showBox,
      scatterFlat: scatterNodes,
      scatterScale: 0.72,
    });

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
});
