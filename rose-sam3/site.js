(() => {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* =========================================================
     1. Sticky Header Elevation, Reading Bar & Sliding Nav Ink
     ========================================================= */
  const header = document.querySelector("#site-header");
  const navWrap = document.querySelector("header nav");
  const navLinks = [...document.querySelectorAll("header nav a")];

  function placeNavIndicator(activeLink) {
    if (!navWrap) return;
    if (!activeLink) {
      navWrap.style.setProperty("--nav-o", "0");
      return;
    }
    const offset = activeLink.getBoundingClientRect().left - navWrap.getBoundingClientRect().left;
    navWrap.style.setProperty("--nav-x", offset + "px");
    navWrap.style.setProperty("--nav-w", activeLink.offsetWidth + "px");
    navWrap.style.setProperty("--nav-o", "1");
  }

  function updateScrollState() {
    const top = window.scrollY;
    const limit = document.documentElement.scrollHeight - window.innerHeight;
    document.documentElement.style.setProperty("--progress", (limit > 0 ? (top / limit) * 100 : 0) + "%");
    if (header) header.classList.toggle("scrolled", top > 24);

    const current = navLinks
      .filter(link => {
        const target = document.querySelector(link.hash);
        return target && target.getBoundingClientRect().top < 140;
      })
      .at(-1);
    navLinks.forEach(link => link.setAttribute("aria-current", String(link === current)));
    placeNavIndicator(current);
  }

  let scrollRaf = 0;
  window.addEventListener("scroll", () => {
    if (!scrollRaf) {
      scrollRaf = window.requestAnimationFrame(() => {
        scrollRaf = 0;
        updateScrollState();
      });
    }
  }, { passive: true });

  /* =========================================================
     2. Subtle Hero Topographic Parallax (Desktop Pointer)
     ========================================================= */
  const intro = document.querySelector(".intro");
  const topoSvg = document.querySelector(".topo-svg");
  if (intro && topoSvg && !motion.matches && window.matchMedia("(pointer: fine)").matches) {
    intro.addEventListener("pointermove", event => {
      const rect = intro.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      topoSvg.style.setProperty("--px", (-nx * 14).toFixed(2) + "px");
      topoSvg.style.setProperty("--py", (-ny * 10).toFixed(2) + "px");
    }, { passive: true });

    intro.addEventListener("pointerleave", () => {
      topoSvg.style.setProperty("--px", "0px");
      topoSvg.style.setProperty("--py", "0px");
    });
  }

  /* =========================================================
     3. KPI Smooth Count-Up Animation
     ========================================================= */
  function animateKpis() {
    const nums = [...document.querySelectorAll(".kpi-num[data-count-to]")];
    if (motion.matches) return;
    nums.forEach((el, idx) => {
      const target = parseFloat(el.dataset.countTo);
      const decimals = parseInt(el.dataset.decimals || "0", 10);
      if (!target) return;
      const duration = 950;
      const start = performance.now() + 260 + idx * 120;
      el.textContent = (0).toFixed(decimals);
      const step = now => {
        if (now < start) {
          requestAnimationFrame(step);
          return;
        }
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3.2);
        el.textContent = (target * eased).toFixed(decimals);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  animateKpis();

  /* =========================================================
     4. Progressive Scroll Reveal (Zero Opacity Flash)
     ========================================================= */
  const revealNodes = [...document.querySelectorAll(".reveal")];
  if ("IntersectionObserver" in window && !motion.matches) {
    const revealObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
    revealNodes.forEach(node => revealObs.observe(node));
  } else {
    revealNodes.forEach(node => node.classList.add("is-visible"));
  }

  /* =========================================================
     5. Results Switcher (Glitch-Free Crossfade + Sliding Pill)
     ========================================================= */
  const modeControls = [...document.querySelectorAll("[data-mode]")];
  const switcher = document.querySelector(".results-switch");
  let activeMode = "clean";

  function placeResultsIndicator() {
    if (!switcher) return;
    const selected = modeControls.find(button => button.dataset.mode === activeMode);
    if (!selected) return;
    const offset = selected.getBoundingClientRect().left - switcher.getBoundingClientRect().left - switcher.clientLeft;
    switcher.style.setProperty("--marker-x", offset + "px");
    switcher.style.setProperty("--marker-width", selected.offsetWidth + "px");
  }

  function exhibit(mode, animate = true) {
    activeMode = mode;
    for (const control of modeControls) {
      const selected = control.dataset.mode === mode;
      const panel = document.getElementById(control.dataset.mode);
      control.setAttribute("aria-pressed", String(selected));
      if (!panel) continue;
      panel.hidden = !selected;
      panel.classList.remove("enter");
      if (selected && animate && !motion.matches) {
        void panel.offsetWidth;
        panel.classList.add("enter");
      }
    }
    placeResultsIndicator();
  }

  modeControls.forEach((button, index) => {
    button.addEventListener("click", () => {
      if (button.dataset.mode !== activeMode) exhibit(button.dataset.mode, true);
    });
    button.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === "Home"
        ? 0
        : event.key === "End"
          ? modeControls.length - 1
          : (index + (event.key === "ArrowRight" ? 1 : -1) + modeControls.length) % modeControls.length;
      modeControls[next].focus();
      if (modeControls[next].dataset.mode !== activeMode) exhibit(modeControls[next].dataset.mode, true);
    });
  });

  if (switcher) {
    exhibit("clean", false);
    switcher.classList.add("enhanced");
    requestAnimationFrame(placeResultsIndicator);
  }

  /* =========================================================
     6. Segmentation Showcase: Split-Wipe Curtain + Lidar Scan
     ========================================================= */
  const stage = document.querySelector("#scene-stage");
  const scenePicker = document.querySelector(".scene-picker");
  const fullSichCases = window.fullSichCases || {};
  const compareBtn = document.querySelector("#scene-compare");
  const playBtn = document.querySelector("#scene-play");
  const playLabel = playBtn ? playBtn.querySelector(".play-label") : null;
  const playProgressFill = document.querySelector("#play-progress-fill");
  const scanBeam = document.querySelector("#scan-beam");
  const splitDivider = document.querySelector("#split-divider");
  const splitOverlay = document.querySelector("#split-overlay");
  const splitTagLeft = document.querySelector("#split-tag-left");
  const splitTagRight = document.querySelector("#split-tag-right");
  const layerControls = [...document.querySelectorAll("[data-layer]")];
  const layers = [...document.querySelectorAll("[data-scene-layer]")];
  const sceneStatus = document.querySelector("#scene-status");
  const sceneGainBadge = document.querySelector("#scene-gain-badge");
  const meterNative = document.querySelector("#meter-native");
  const meterFull = document.querySelector("#meter-full");
  const valNative = document.querySelector("#val-native");
  const valFull = document.querySelector("#val-full");
  const sceneScoresSr = document.querySelector("#scene-scores");

  const sequence = ["input", "native", "selected", "reference"];
  const layerNames = {
    input: "Input",
    native: "Native + SICH",
    selected: "ROSE-SAM3",
    reference: "Ground truth"
  };

  let sceneID = "vaihingen";
  let layerID = "selected";
  let viewMode = "compare"; // "compare" | "layer"
  let splitPct = 52;
  let timer = 0;
  let requestID = 0;
  let introSweepDone = false;

  const pctText = val => (100 * val).toFixed(1);

  // Build scene cards with per-image gain badges
  const sceneControls = Object.entries(fullSichCases).map(([id, item]) => {
    const button = document.createElement("button");
    const head = document.createElement("div");
    const caption = document.createElement("small");
    const gain = document.createElement("span");
    const title = document.createElement("strong");

    button.type = "button";
    button.dataset.scene = id;
    button.setAttribute("aria-pressed", String(id === sceneID));

    head.className = "scene-card-head";
    caption.textContent = item.caption;
    gain.className = "scene-chip-gain";
    gain.textContent = "+" + pctText(item.gain) + " pp";
    title.textContent = item.name;

    head.append(caption, gain);
    button.append(head, title);
    scenePicker.append(button);
    return button;
  });

  function triggerScanBeam() {
    if (!scanBeam || motion.matches) return;
    scanBeam.classList.remove("sweeping");
    void scanBeam.offsetWidth;
    scanBeam.classList.add("sweeping");
  }

  function setSplit(nextPct) {
    splitPct = Math.max(5, Math.min(95, nextPct));
    if (stage) stage.style.setProperty("--split", splitPct.toFixed(2) + "%");
    if (splitDivider) splitDivider.setAttribute("aria-valuenow", String(Math.round(splitPct)));
  }

  function updateTelemetry() {
    const item = fullSichCases[sceneID];
    if (!item) return;
    const nPct = pctText(item.native);
    const fPct = pctText(item.full);
    const gPct = pctText(item.gain);

    if (sceneStatus) {
      sceneStatus.textContent = viewMode === "compare"
        ? `${item.name} · Split compare (Native + SICH ⇄ ROSE-SAM3)`
        : `${item.name} · ${layerNames[layerID]}`;
    }
    if (splitTagLeft) splitTagLeft.textContent = `Native + SICH · ${nPct}%`;
    if (splitTagRight) splitTagRight.textContent = `ROSE-SAM3 · ${fPct}%`;
    if (sceneGainBadge) sceneGainBadge.textContent = `+${gPct} pp`;
    if (meterNative) meterNative.style.width = `${nPct}%`;
    if (meterFull) meterFull.style.width = `${fPct}%`;
    if (valNative) valNative.textContent = `${nPct}%`;
    if (valFull) valFull.textContent = `${fPct}%`;
    if (sceneScoresSr) {
      sceneScoresSr.textContent = `Single-image mIoU: ${nPct}% Native + SICH · ${fPct}% ROSE-SAM3 (+${gPct} pp)`;
    }
  }

  function setCompareMode(enabled) {
    viewMode = enabled ? "compare" : "layer";
    if (stage) stage.dataset.view = viewMode;
    if (splitOverlay) splitOverlay.setAttribute("aria-hidden", String(!enabled));
    if (compareBtn) compareBtn.setAttribute("aria-pressed", String(enabled));
    if (enabled) {
      layerControls.forEach(btn => btn.setAttribute("aria-pressed", "false"));
    } else {
      layerControls.forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.layer === layerID)));
    }
    updateTelemetry();
  }

  function setLayer(layerName, withBeam = true) {
    layerID = layerName;
    if (viewMode !== "layer") setCompareMode(false);
    layers.forEach(image => {
      const active = image.dataset.sceneLayer === layerID;
      image.toggleAttribute("data-active", active);
      image.setAttribute("aria-hidden", String(!active));
    });
    layerControls.forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.layer === layerID));
    });
    if (withBeam) triggerScanBeam();
    updateTelemetry();
  }

  function animatePlayBar(durationMs) {
    if (!playProgressFill) return;
    playProgressFill.style.transition = "none";
    playProgressFill.style.width = "0%";
    void playProgressFill.offsetWidth;
    playProgressFill.style.transition = `width ${durationMs}ms linear`;
    playProgressFill.style.width = "100%";
  }

  function stopSequence() {
    window.clearTimeout(timer);
    timer = 0;
    if (playBtn) playBtn.setAttribute("aria-pressed", "false");
    if (playLabel) playLabel.textContent = "Play sequence";
    if (stage) stage.classList.remove("playing");
    if (playProgressFill) {
      playProgressFill.style.transition = "none";
      playProgressFill.style.width = "0%";
    }
  }

  function startSequence() {
    setCompareMode(false);
    if (playBtn) playBtn.setAttribute("aria-pressed", "true");
    if (playLabel) playLabel.textContent = "Pause";
    if (stage) stage.classList.add("playing");

    let step = 0;
    const stepDuration = 1650;
    const advance = () => {
      if (step === sequence.length) {
        stopSequence();
        return;
      }
      setLayer(sequence[step++], true);
      animatePlayBar(stepDuration);
      timer = window.setTimeout(advance, stepDuration);
    };
    advance();
  }

  async function selectScene(next) {
    stopSequence();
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
      if (token === requestID && sceneStatus) sceneStatus.textContent = "This scene could not be loaded.";
      return;
    }
    if (token !== requestID) return;

    sceneID = next;
    layers.forEach((image, i) => { image.src = urls[i]; });
    sceneControls.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.scene === sceneID)));
    updateTelemetry();
    triggerScanBeam();

    if (!motion.matches && stage && stage.animate) {
      stage.animate(
        [{ opacity: 0.78, transform: "scale(0.992)" }, { opacity: 1, transform: "scale(1)" }],
        { duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
    }
  }

  // Split-curtain pointer dragging & keyboard scrubbing
  if (stage && splitDivider) {
    let dragging = false;
    const updateFromClientX = clientX => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setSplit(pct);
    };

    stage.addEventListener("pointerdown", event => {
      if (viewMode !== "compare") return;
      dragging = true;
      stage.classList.add("dragging");
      stage.setPointerCapture(event.pointerId);
      updateFromClientX(event.clientX);
    });

    stage.addEventListener("pointermove", event => {
      if (!dragging) return;
      updateFromClientX(event.clientX);
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove("dragging");
    };

    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    splitDivider.addEventListener("keydown", event => {
      if (viewMode !== "compare") return;
      const delta = event.shiftKey ? 10 : 3;
      if (event.key === "ArrowLeft") { event.preventDefault(); setSplit(splitPct - delta); }
      else if (event.key === "ArrowRight") { event.preventDefault(); setSplit(splitPct + delta); }
      else if (event.key === "Home") { event.preventDefault(); setSplit(10); }
      else if (event.key === "End") { event.preventDefault(); setSplit(90); }
    });

    // Gentle discovery sweep once when Showcase enters viewport
    if ("IntersectionObserver" in window && !motion.matches) {
      const sweepObs = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting || introSweepDone) return;
        introSweepDone = true;
        sweepObs.disconnect();
        const start = performance.now();
        const duration = 1200;
        const animateDemoSweep = now => {
          if (dragging || viewMode !== "compare") return;
          const t = Math.min(1, (now - start) / duration);
          // Smooth sine excursion: 52% -> 34% -> 62% -> 50%
          const wave = 50 - Math.sin(t * Math.PI * 2) * 14 * (1 - t * 0.45);
          setSplit(wave);
          if (t < 1) requestAnimationFrame(animateDemoSweep);
          else setSplit(50);
        };
        setTimeout(() => requestAnimationFrame(animateDemoSweep), 240);
      }, { threshold: 0.4 });
      sweepObs.observe(stage);
    }
  }

  sceneControls.forEach(button => button.addEventListener("click", () => selectScene(button.dataset.scene)));
  layerControls.forEach(button => button.addEventListener("click", () => {
    stopSequence();
    setLayer(button.dataset.layer, true);
  }));
  if (compareBtn) {
    compareBtn.addEventListener("click", () => {
      stopSequence();
      setCompareMode(true);
      triggerScanBeam();
    });
  }
  if (playBtn) playBtn.addEventListener("click", () => (timer ? stopSequence() : startSequence()));
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopSequence(); });

  setSplit(52);
  setCompareMode(true);

  /* =========================================================
     7. Smooth Animated <details> Expanders
     ========================================================= */
  document.querySelectorAll("details.under").forEach(details => {
    const summary = details.querySelector("summary");
    const body = details.querySelector(".details-body");
    if (!summary || !body) return;
    let anim = null;

    summary.addEventListener("click", event => {
      if (motion.matches || !body.animate) return;
      event.preventDefault();
      if (anim) anim.cancel();

      if (details.open) {
        const startHeight = body.offsetHeight;
        anim = body.animate(
          [{ height: startHeight + "px", opacity: 1 }, { height: "0px", opacity: 0 }],
          { duration: 280, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
        anim.onfinish = () => {
          details.open = false;
          anim = null;
        };
      } else {
        details.open = true;
        const endHeight = body.scrollHeight;
        anim = body.animate(
          [{ height: "0px", opacity: 0 }, { height: endHeight + "px", opacity: 1 }],
          { duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
        anim.onfinish = () => { anim = null; };
      }
    });
  });

  /* =========================================================
     8. Enhanced Lightbox (FLIP Open + Click-to-Zoom 1.8x)
     ========================================================= */
  const dialog = document.querySelector("#figure-dialog");
  if (dialog && typeof dialog.showModal === "function") {
    const image = dialog.querySelector("img");
    const caption = dialog.querySelector("#dialog-caption");
    const closeBtn = dialog.querySelector("#dialog-close");
    const zoomBtn = dialog.querySelector("#dialog-zoom-toggle");

    function setZoom(zoomed) {
      image.classList.toggle("zoomed", zoomed);
      if (zoomBtn) {
        zoomBtn.setAttribute("aria-pressed", String(zoomed));
        zoomBtn.textContent = zoomed ? "Fit screen" : "Zoom 1.8×";
      }
    }

    for (const link of document.querySelectorAll("[data-zoom]")) {
      link.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const source = link.querySelector("img");
        if (!source) return;
        const from = source.getBoundingClientRect();
        image.src = source.src;
        image.alt = source.alt;
        if (caption) caption.textContent = source.alt || "Original figure";
        setZoom(false);
        dialog.showModal();

        const to = image.getBoundingClientRect();
        if (!motion.matches && image.animate && to.width && to.height && from.width && from.height) {
          image.animate([
            {
              transform: `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.width / to.width}, ${from.height / to.height})`,
              opacity: 0.72
            },
            { transform: "none", opacity: 1 }
          ], { duration: 420, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
        }
      });
    }

    if (zoomBtn) zoomBtn.addEventListener("click", () => setZoom(!image.classList.contains("zoomed")));
    image.addEventListener("click", () => setZoom(!image.classList.contains("zoomed")));
    if (closeBtn) closeBtn.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  }

  /* =========================================================
     9. One-Click CLI Copy Button
     ========================================================= */
  const copyBtn = document.querySelector("#copy-cli");
  const cliSnippet = document.querySelector("#cli-snippet");
  if (copyBtn && cliSnippet) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(cliSnippet.textContent.trim());
        copyBtn.textContent = "Copied ✓";
        copyBtn.classList.add("copied");
        setTimeout(() => {
          copyBtn.textContent = "Copy";
          copyBtn.classList.remove("copied");
        }, 1800);
      } catch {
        copyBtn.textContent = "Select & copy";
      }
    });
  }

  /* =========================================================
     10. Resize & Initial Layout Sync
     ========================================================= */
  window.addEventListener("resize", () => {
    updateScrollState();
    placeResultsIndicator();
  });

  updateScrollState();
})();
