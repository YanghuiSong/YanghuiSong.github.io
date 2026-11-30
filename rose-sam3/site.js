const controls = [...document.querySelectorAll("[data-mode]")];
const switcher = document.querySelector(".results-switch");
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
let activeMode;
let transition;
function placeIndicator() {
  const selected = controls.find(button => button.dataset.mode === activeMode);
  const offset = selected.getBoundingClientRect().left - switcher.getBoundingClientRect().left - switcher.clientLeft;
  switcher.style.setProperty("--marker-x", offset + "px");
  switcher.style.setProperty("--marker-width", selected.offsetWidth + "px");
}
function exhibit(mode, animate = true) {
  activeMode = mode;
  for (const control of controls) {
    const selected = control.dataset.mode === mode;
    const panel = document.getElementById(control.dataset.mode);
    control.setAttribute("aria-pressed", selected);
    panel.hidden = !selected;
    panel.classList.remove("enter");
    if (selected && animate) panel.classList.add("enter");
  }
  placeIndicator();
}
function selectMode(mode) {
  if (mode === activeMode) return;
  if (transition) transition.skipTransition();
  if (motion.matches || !document.startViewTransition) {
    exhibit(mode, !motion.matches);
    return;
  }
  transition = document.startViewTransition(() => exhibit(mode, false));
  const current = transition;
  current.finished.then(() => { if (transition === current) transition = null; });
}
controls.forEach((button, index) => {
  button.addEventListener("click", () => selectMode(button.dataset.mode));
  button.addEventListener("keydown", event => {
    if (!["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? controls.length - 1 :
      (index + (event.key === "ArrowRight" ? 1 : -1) + controls.length) % controls.length;
    controls[next].focus();
    selectMode(controls[next].dataset.mode);
  });
});
exhibit("clean", false);
switcher.classList.add("enhanced");
const dialog = document.querySelector("#figure-dialog");
if (typeof dialog.showModal === "function") {
  for (const link of document.querySelectorAll("[data-zoom]")) {
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const source = link.querySelector("img");
      const image = dialog.querySelector("img");
      const from = source.getBoundingClientRect();
      image.src = source.src;
      image.alt = source.alt;
      image.width = source.naturalWidth;
      image.height = source.naturalHeight;
      dialog.showModal();
      const to = image.getBoundingClientRect();
      if (!motion.matches && image.animate && to.width && to.height && from.width && from.height) {
        image.animate([
          {transform: "translate(" + (from.x - to.x) + "px," + (from.y - to.y) + "px) scale(" + from.width / to.width + "," + from.height / to.height + ")", opacity: .72},
          {transform: "none", opacity: 1},
        ], {duration: 440, easing: "cubic-bezier(.18,.76,.18,1)"});
      }
    });
  }
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
}
const nav = [...document.querySelectorAll("nav a")];
function progress() {
  const top = window.scrollY;
  const limit = document.documentElement.scrollHeight - window.innerHeight;
  document.documentElement.style.setProperty("--progress", (limit > 0 ? top / limit * 100 : 0) + "%");
  const current = nav.filter(link => document.querySelector(link.hash).getBoundingClientRect().top < 125).at(-1);
  nav.forEach(link => link.setAttribute("aria-current", link === current));
}
let frame = 0;
window.addEventListener("scroll", () => {
  if (!frame) frame = window.requestAnimationFrame(() => { frame = 0; progress(); });
}, { passive: true });
window.addEventListener("resize", () => { progress(); placeIndicator(); });
progress();
if ("IntersectionObserver" in window && !motion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => {
      entry.target.classList.add("in-view");
      observer.unobserve(entry.target);
    });
  }, { threshold: .16 });
  document.querySelectorAll(".section-top, #method > .paper-figure").forEach(section => observer.observe(section));
}

const stage = document.querySelector(".scene-image");
const scenePicker = document.querySelector(".scene-picker");
const fullSichCases = window.fullSichCases;
const sceneControls = Object.entries(fullSichCases).map(([id, item]) => {
  const button = document.createElement("button");
  const caption = document.createElement("small");
  const title = document.createElement("strong");
  button.type = "button";
  button.dataset.scene = id;
  button.setAttribute("aria-pressed", String(id === "vaihingen"));
  caption.textContent = item.caption;
  title.textContent = item.name;
  button.append(caption, title);
  scenePicker.append(button);
  return button;
});
const layerControls = [...document.querySelectorAll("[data-layer]")];
const layers = [...document.querySelectorAll("[data-scene-layer]")];
const play = document.querySelector("#scene-play");
const sceneStatus = document.querySelector("#scene-status");
const sequence = ["input", "native", "selected", "reference"];
const layerNames = {input:"Input", native:"Native + SICH", selected:"ROSE-SAM3", reference:"Ground truth"};
let sceneID = "vaihingen", layerID = "selected", timer = 0, requestID = 0;
function layer(layerName) {
  layerID = layerName;
  layers.forEach(image => {
    const active = image.dataset.sceneLayer === layerID;
    image.toggleAttribute("data-active", active);
    image.setAttribute("aria-hidden", String(!active));
  });
  layerControls.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.layer === layerID)));
  sceneStatus.textContent = fullSichCases[sceneID].name + " · " + layerNames[layerID];
  const scores = fullSichCases[sceneID];
  if (scores) {
    const percent = val => (100 * val).toFixed(1);
    document.querySelector("#scene-scores").textContent = "Single-image mIoU: " + percent(scores.native) +
      "% Native + SICH · " + percent(scores.full) + "% ROSE-SAM3 (+" + percent(scores.gain) + " pp)";
  }
}
function stop() {
  window.clearTimeout(timer);
  timer = 0;
  play.setAttribute("aria-pressed", "false");
  play.textContent = "Play sequence";
}
function start() {
  play.setAttribute("aria-pressed", "true");
  play.textContent = "Pause";
  let step = 0;
  const advance = () => {
    if (step === sequence.length) { stop(); return; }
    layer(sequence[step++]);
    timer = window.setTimeout(advance, 1700);
  };
  advance();
}
async function selectScene(next) {
  stop();
  const token = ++requestID;
  if (sceneID === next) return;
  const urls = layers.map(image => {
    const path = "assets/" + next + "-" + image.dataset.sceneLayer + ".webp";
    return window.sceneAssets?.[path] || path;
  });
  try {
    await Promise.all(urls.map(src => {
      const image = new Image();
      image.src = src;
      return image.decode();
    }));
  } catch {
    if (token === requestID) sceneStatus.textContent = "This scene could not be loaded.";
    return;
  }
  if (token !== requestID) return;
  stop();
  sceneID = next;
  layers.forEach((image, i) => { image.src = urls[i]; });
  sceneControls.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.scene === sceneID)));
  layer("selected");
  if (!motion.matches && stage.animate) {
    stage.animate([{opacity:.55,transform:"translateY(5px)"},{opacity:1,transform:"none"}],
      {duration:380,easing:"cubic-bezier(.2,.72,.24,1)"});
  }
}
sceneControls.forEach(button => button.addEventListener("click", () => selectScene(button.dataset.scene)));
layerControls.forEach(button => button.addEventListener("click", () => { stop(); layer(button.dataset.layer); }));
play.addEventListener("click", () => timer ? stop() : start());
document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
layer("selected");
