(() => {
  "use strict";

  // Illustrations are laid out at design size on a fixed stage.
  // When the column is narrower than the design, scale the whole stage down.
  // The hero illustration is absolutely positioned on wide screens and is never scaled there.

  const arts = document.querySelectorAll(".art[data-art-width]");

  function contentWidth(el) {
    const style = getComputedStyle(el);
    return el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  }

  function fitArt(art) {
    const stage = art.querySelector(".art__stage");
    const width = Number(art.dataset.artWidth);
    const height = Number(art.dataset.artHeight);
    const floating = getComputedStyle(art).position === "absolute";
    const available = floating ? width : contentWidth(art.parentElement);
    const scale = Math.min(1, available / width);

    stage.style.transform = scale < 1 ? `scale(${scale})` : "";
    art.style.width = `${width * scale}px`;
    art.style.height = `${height * scale}px`;
  }

  const fitAll = () => arts.forEach(fitArt);

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(fitAll);
    arts.forEach((art) => observer.observe(art.parentElement));
  } else {
    window.addEventListener("resize", fitAll);
  }
  fitAll();

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (value) => Math.max(-1, Math.min(1, value));

  // Melting illustration (not in the design): with a mouse, the layers shift towards the cursor by depth,
  // so the background moves the other way and the cubes, bubbles and lemon move a little more than the glass.
  // The idle loops are in styles.css; they run only while the illustration is on screen.

  const melting = document.querySelector(".melting");
  const meltingArt = melting && melting.querySelector(".melting__art");

  if (meltingArt) {
    // Shift at full deflection, px. All glass parts share one value so the glass never comes apart.
    // Fizz bubbles move with the glass so they stay inside it.
    const DEPTH = { back: -8, glass: 10, fizz: 10, ripple: 10, straw: 12, sign: 13, lemon: 14, cube: 16, bubble: 22 };
    const PATTERN_DRIFT = -10; // the snowflake pattern also drifts inside the blue shape

    // Fizz: the more the mouse moves over the block, the more bubbles rise in the drink.
    // The layer sits right above the design's own bubbles, below the rim, straw and lemon.
    const fizz = document.createElement("div");
    fizz.className = "melt-fizz";
    fizz.dataset.group = "fizz";
    const designBubbles = meltingArt.querySelectorAll('[data-group="bubble"]');
    designBubbles[designBubbles.length - 1].after(fizz);

    const layers = [...meltingArt.querySelectorAll("[data-group]")];
    const pattern = meltingArt.querySelector(".melt-pattern > img");
    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let frame = 0;
    let last = 0;

    const render = (time) => {
      // Ease 8% of the way per 60 Hz frame, scaled by real elapsed time so any refresh rate feels the same.
      const elapsed = last ? Math.min(time - last, 100) : 1000 / 60;
      last = time;
      const ease = 1 - Math.pow(0.92, elapsed / (1000 / 60));
      now.x += (target.x - now.x) * ease;
      now.y += (target.y - now.y) * ease;
      layers.forEach((layer) => {
        const depth = DEPTH[layer.dataset.group] || 0;
        layer.style.translate = `${(now.x * depth).toFixed(2)}px ${(now.y * depth * 0.6).toFixed(2)}px`;
      });
      if (pattern) {
        pattern.style.translate = `${(now.x * PATTERN_DRIFT).toFixed(2)}px ${(now.y * PATTERN_DRIFT * 0.6).toFixed(2)}px`;
      }
      const settled = Math.abs(target.x - now.x) < 0.001 && Math.abs(target.y - now.y) < 0.001;
      frame = settled ? 0 : requestAnimationFrame(render);
      if (settled) last = 0;
    };
    const follow = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    // The drink on the 608 × 634 stage. The glass is tilted 15°, but the surface stays level.
    // The walls come from the inner glass outline (melt-glass-inner.svg): x of each wall at height y.
    const SURFACE = 263;
    const leftWall = (y) => 151 + (43 * (441 - y)) / 280;
    const rightWall = (y) => 325 + (105 * (487 - y)) / 257;
    const FIZZ_STEP = 36; // px of mouse travel per bubble
    const FIZZ_LIMIT = 40; // bubbles on screen at once
    const random = (min, max) => min + Math.random() * (max - min);
    let travel = 0;
    let lastPoint = null;

    function bubbleUp() {
      // Bubbles rise straight up, and the walls lean right, so the start must clear the left wall at the surface.
      const y = random(300, 470);
      const x = random(leftWall(SURFACE) + 12, rightWall(y) - 12);
      const size = random(3, 10);
      const rise = y - SURFACE;
      const sway = random(-4, 4);
      const bubble = document.createElement("span");
      bubble.className = "melt-fizz__bubble";
      bubble.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px`;
      fizz.appendChild(bubble);
      bubble
        .animate(
          [
            { transform: "translate(0, 0) scale(0.4)", opacity: 0 },
            { transform: `translate(${sway}px, ${-rise * 0.3}px) scale(1)`, opacity: 1, offset: 0.25 },
            { transform: `translate(${-sway}px, ${-rise * 0.7}px) scale(1)`, opacity: 1, offset: 0.7 },
            { transform: `translate(0, ${-rise}px) scale(1.4)`, opacity: 0 },
          ],
          { duration: Math.max(900, (rise / random(80, 130)) * 1000), easing: "ease-in" },
        )
        .finished.then(
          () => bubble.remove(),
          () => bubble.remove(),
        );
    }

    melting.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse" || reducedMotion.matches) return;
      const art = meltingArt.getBoundingClientRect();
      const area = melting.getBoundingClientRect();
      target.x = clamp((event.clientX - (art.left + art.width / 2)) / (area.width / 2));
      target.y = clamp((event.clientY - (art.top + art.height / 2)) / (area.height / 2));
      follow();

      if (lastPoint && typeof fizz.animate === "function") {
        const moved = Math.hypot(event.clientX - lastPoint.x, event.clientY - lastPoint.y);
        travel = Math.min(travel + moved, FIZZ_STEP * 3);
        while (travel >= FIZZ_STEP && fizz.childElementCount < FIZZ_LIMIT) {
          travel -= FIZZ_STEP;
          bubbleUp();
        }
      }
      lastPoint = { x: event.clientX, y: event.clientY };
    });
    melting.addEventListener("pointerleave", () => {
      target.x = 0;
      target.y = 0;
      lastPoint = null;
      travel = 0;
      follow();
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => meltingArt.classList.toggle("is-live", entry.isIntersecting)).observe(meltingArt);
    } else {
      meltingArt.classList.add("is-live");
    }
  }

  // Multiplier chart: four bars as in the design. The slider moves by month from 3 months to 3 years,
  // and the bar after the selected period fills up to the current value.

  const chart = document.getElementById("chart");
  if (!chart) return;

  const PRESETS = [3, 12, 24, 36];
  const HEIGHTS = { 3: 80, 12: 144, 24: 229, 36: 323 }; // bar heights in the design, px
  const CENTRES = { 3: 62, 12: 199, 24: 331, 36: 463 }; // bar centres on the 529 px design chart
  const CHART_WIDTH = 529;
  const TICK_ACTIVE = "./assets/img/tick-active.svg";
  const TICK_IDLE = "./assets/img/tick-idle.svg";

  const multiplier = (months) => 1 + months / 4; // 1 + 3 × years
  const format = (value) => `${Math.round(value * 100) / 100}×`;

  // Piecewise-linear between the four presets, so the presets keep their exact design values.
  function interpolate(table, months) {
    for (let i = 0; i < PRESETS.length - 1; i++) {
      const a = PRESETS[i];
      const b = PRESETS[i + 1];
      if (months <= b) return table[a] + ((table[b] - table[a]) * (months - a)) / (b - a);
    }
    return table[36];
  }

  function monthsAt(x) {
    for (let i = 0; i < PRESETS.length - 1; i++) {
      const a = PRESETS[i];
      const b = PRESETS[i + 1];
      if (x <= CENTRES[b]) return a + ((x - CENTRES[a]) * (b - a)) / (CENTRES[b] - CENTRES[a]);
    }
    return 36;
  }

  const shortPeriod = (months) => {
    const years = Math.floor(months / 12);
    const rest = months % 12;
    if (!years) return `${months}m`;
    return rest ? `${years}y ${rest}m` : `${years}y`;
  };

  const longPeriod = (months) => {
    const years = Math.floor(months / 12);
    const rest = months % 12;
    const parts = [];
    if (years) parts.push(`${years} year${years > 1 ? "s" : ""}`);
    if (rest) parts.push(`${rest} month${rest > 1 ? "s" : ""}`);
    return parts.join(" ");
  };

  const bars = [...chart.querySelectorAll(".bar")];
  const periods = chart.querySelectorAll(".chart__periods button");
  const ticks = chart.querySelectorAll(".slider__tick");
  const slider = chart.querySelector(".slider");
  const label = chart.querySelector(".slider__label");
  const input = chart.querySelector(".slider__input");
  const fx = chart.querySelector(".chart__fx");
  const maxValue = chart.querySelector('.bar[data-months="36"] .bar__value');
  // Sparkles around the 10× value: offset from its centre in px, and relative size.
  const SPARKLES = [
    [-38, -14, 1],
    [36, -20, 0.8],
    [-32, 18, 0.6],
    [40, 14, 0.9],
    [2, -34, 0.7],
  ];

  function celebrate() {
    if (reducedMotion.matches || !fx || typeof fx.animate !== "function") return;

    chart.classList.remove("is-celebrating");
    void chart.offsetWidth; // restart the jump if it is still running
    chart.classList.add("is-celebrating");

    const box = fx.getBoundingClientRect();
    const value = maxValue.getBoundingClientRect();
    const x = value.left + value.width / 2 - box.left;
    const y = value.top + value.height / 2 - box.top;

    SPARKLES.forEach(([dx, dy, size], i) => {
      const sparkle = document.createElement("span");
      sparkle.className = i % 2 ? "chart__sparkle chart__sparkle--violet" : "chart__sparkle";
      sparkle.style.left = `${x + dx}px`;
      sparkle.style.top = `${y + dy}px`;
      fx.appendChild(sparkle);
      sparkle
        .animate(
          [
            { transform: "scale(0) rotate(0deg)", opacity: 1 },
            { transform: `scale(${size * 1.2}) rotate(45deg)`, opacity: 1, offset: 0.45 },
            { transform: "scale(0) rotate(90deg)", opacity: 0 },
          ],
          { duration: 700, delay: 120 + i * 60, easing: "ease-out", fill: "backwards" },
        )
        .finished.then(() => sparkle.remove(), () => sparkle.remove());
    });
  }

  maxValue.addEventListener("animationend", () => chart.classList.remove("is-celebrating"));

  let current = null;

  function select(value) {
    const months = Math.max(3, Math.min(36, Math.round(Number(value)) || 12));
    const text = format(multiplier(months));

    chart.dataset.months = String(months);
    chart.style.setProperty("--x", `${(interpolate(CENTRES, months) / CHART_WIDTH) * 100}%`);

    bars.forEach((bar, i) => {
      const preset = Number(bar.dataset.months);
      const previous = i ? PRESETS[i - 1] : 0;
      const full = months >= preset;
      const partial = !full && months > previous;
      const height = full ? HEIGHTS[preset] : partial ? interpolate(HEIGHTS, months) : 0;

      bar.classList.toggle("is-full", full);
      bar.classList.toggle("is-partial", partial);
      bar.classList.toggle("is-selected", months === preset);
      bar.querySelector(".bar__fill").style.height = `${height}px`;

      const live = bar.querySelector(".bar__live");
      live.textContent = text;
      live.style.bottom = `${height - 32}px`;
    });

    periods.forEach((button) => {
      const on = Number(button.dataset.months) === months;
      button.classList.toggle("is-selected", on);
      button.setAttribute("aria-pressed", String(on));
    });
    ticks.forEach((tick) => {
      const src = Number(tick.dataset.months) <= months ? TICK_ACTIVE : TICK_IDLE;
      if (tick.getAttribute("src") !== src) tick.setAttribute("src", src);
    });

    label.textContent = shortPeriod(months);
    input.value = String(months);
    input.setAttribute("aria-valuetext", `${longPeriod(months)}, ${text} multiplier`);

    // Celebrate only when the user moves onto 3 years, not on page load.
    const reachedMax = months === 36 && current !== null && current !== 36;
    current = months;
    if (reachedMax) celebrate();
  }

  // Dragging follows the design's uneven scale (3 months to 1 year is wider than each later year).
  // The bars and the knob keep their 0.2 s transitions while dragging, so they glide between months.
  function selectAt(event) {
    const rect = slider.getBoundingClientRect();
    select(monthsAt(((event.clientX - rect.left) / rect.width) * CHART_WIDTH));
  }

  slider.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault(); // keeps focus on the range input (a mousedown would move it to the page)
    slider.setPointerCapture(event.pointerId);
    input.focus({ preventScroll: true });
    selectAt(event);
  });
  slider.addEventListener("pointermove", (event) => {
    if (slider.hasPointerCapture(event.pointerId)) selectAt(event);
  });

  input.addEventListener("input", () => select(input.value));
  bars.forEach((bar) => bar.addEventListener("click", () => select(bar.dataset.months)));
  periods.forEach((button) => button.addEventListener("click", () => select(button.dataset.months)));

  select(chart.dataset.months);
})();
