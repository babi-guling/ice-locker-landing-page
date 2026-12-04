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
  const HEIGHTS = { 3: 80, 12: 144, 24: 197, 36: 274 }; // bar heights in the updated copy of the design, px
  const CENTRES = { 3: 62, 12: 199, 24: 331, 36: 463 }; // bar centres on the 529 px design chart
  const CHART_WIDTH = 529;
  // The mini chart under the Unlocking heading: the presets evenly spaced (% of its width), the bars at 0.3 of the chart.
  const MINI_CENTRES = { 3: 12.5, 12: 37.5, 24: 62.5, 36: 87.5 };
  const MINI_HEIGHTS = { 3: 24, 12: 43, 24: 69, 36: 97 };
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

  function monthsAt(x, centres = CENTRES) {
    for (let i = 0; i < PRESETS.length - 1; i++) {
      const a = PRESETS[i];
      const b = PRESETS[i + 1];
      if (x <= centres[b]) return a + ((x - centres[a]) * (b - a)) / (centres[b] - centres[a]);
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

  // The Unlocking timeline tells its example for the period picked here: 1,000 AQUA, halfway through
  // unlocking, then making the lock Active again. While unlocking, power follows the same multiplier
  // for the time left, as in the design's 1-year example (4,000, then 2,500 after 6 months).
  const example = {};
  document.querySelectorAll("[data-example]").forEach((el) => (example[el.dataset.example] = el));
  const AQUA = 1000;
  const MIN_PERIOD = 3; // 3 months, the shortest unlock period
  const power = (months) => (AQUA * multiplier(months)).toLocaleString("en-US");
  // "1-year unlock period" for whole years, as in the design; "unlock period of 1 year 6 months" otherwise,
  // in the same words as the rows below.
  const periodPhrase = (months) =>
    months % 12 ? `unlock period of ${longPeriod(months)}` : `${months / 12}-year unlock period`;

  function showExample(months) {
    if (!example.power) return;

    const into = Math.floor(months / 2); // halfway, in whole months
    const left = months - into;
    // A new period can't be shorter than the time left, or than 3 months.
    const again = Math.max(left, MIN_PERIOD);
    // Active again at `into` and unlocking right away moves the exit from `months` to `into + period`.
    const exit = (period) => {
      const shift = into + period - months;
      return shift ? `exit ${longPeriod(shift)} later` : "same exit date";
    };

    example.power.textContent = power(months);
    example.caption.textContent = `For example, 1,000 AQUA · ${periodPhrase(months)}`;
    example.into.textContent = `${longPeriod(into)} into unlocking`;
    example["into-power"].textContent = power(left);
    example["again-short"].textContent = `Active again with ${longPeriod(again)}`;
    example["again-short-result"].textContent = `${power(again)} · ${exit(again)}`;
    example["again-full"].textContent = `Active again with ${longPeriod(months)}`;
    example["again-full-result"].textContent = `${power(months)} · ${exit(months)}`;
    // With 3 months both rows would say the same, so the second one hides.
    example["again-full-row"].hidden = again === months;
  }

  const bars = [...chart.querySelectorAll(".bar")];
  const periods = chart.querySelectorAll(".chart__periods button");
  const ticks = chart.querySelectorAll(".slider__tick");
  const slider = chart.querySelector(".slider");
  const label = chart.querySelector(".slider__label");
  const input = chart.querySelector(".slider__input");
  const fx = chart.querySelector(".chart__fx");
  const maxValue = chart.querySelector('.bar[data-months="36"] .bar__value');

  const mini = document.getElementById("mini-chart");
  const miniBars = mini ? [...mini.querySelectorAll(".mini-bar")] : [];
  const miniPeriods = mini ? mini.querySelectorAll(".chart__periods button") : [];
  const miniTicks = mini ? mini.querySelectorAll(".slider__tick") : [];
  const miniSlider = mini && mini.querySelector(".slider");
  const miniLabel = mini && mini.querySelector(".slider__label");
  const miniInput = mini && mini.querySelector(".slider__input");
  const miniValue = mini && mini.querySelector(".mini-chart__value");
  const miniFx = mini && mini.querySelector(".chart__fx");
  const miniMax = mini && mini.querySelector('.mini-bar[data-months="36"] > span');
  // Sparkles around the 10× value: offset from its centre in px, and relative size.
  const SPARKLES = [
    [-38, -14, 1],
    [36, -20, 0.8],
    [-32, 18, 0.6],
    [40, 14, 0.9],
    [2, -34, 0.7],
  ];

  // `scale` shrinks the sparkles and their spread for the mini chart.
  function celebrate(root, fx, label, scale = 1) {
    if (!root || reducedMotion.matches || !fx || typeof fx.animate !== "function") return;

    root.classList.remove("is-celebrating");
    void root.offsetWidth; // restart the jump if it is still running
    root.classList.add("is-celebrating");

    const box = fx.getBoundingClientRect();
    const value = label.getBoundingClientRect();
    const x = value.left + value.width / 2 - box.left;
    const y = value.top + value.height / 2 - box.top;

    SPARKLES.forEach(([dx, dy, size], i) => {
      const sparkle = document.createElement("span");
      sparkle.className = `chart__sparkle${i % 2 ? " chart__sparkle--violet" : ""}${scale < 1 ? " chart__sparkle--small" : ""}`;
      sparkle.style.left = `${x + dx * scale}px`;
      sparkle.style.top = `${y + dy * scale}px`;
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
  if (miniMax) miniMax.addEventListener("animationend", () => mini.classList.remove("is-celebrating"));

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
    showMini(months, text);
    showExample(months);

    // Celebrate only when the user moves onto 3 years, not on page load.
    const reachedMax = months === 36 && current !== null && current !== 36;
    current = months;
    if (reachedMax) {
      celebrate(chart, fx, maxValue);
      celebrate(mini, miniFx, miniMax, 0.6);
    }
  }

  function showMini(months, text) {
    if (!mini) return;

    mini.style.setProperty("--x", `${interpolate(MINI_CENTRES, months)}%`);
    miniValue.textContent = text;
    miniBars.forEach((bar, i) => {
      const preset = Number(bar.dataset.months);
      const previous = i ? PRESETS[i - 1] : 0;
      const full = months >= preset;
      const partial = !full && months > previous;
      const height = full ? MINI_HEIGHTS[preset] : partial ? interpolate(MINI_HEIGHTS, months) : 0;

      bar.classList.toggle("is-full", full);
      bar.classList.toggle("is-selected", months === preset);
      bar.style.setProperty("--fill", `${height}px`);
    });
    miniPeriods.forEach((button) => {
      const on = Number(button.dataset.months) === months;
      button.classList.toggle("is-selected", on);
      button.setAttribute("aria-pressed", String(on));
    });
    miniTicks.forEach((tick) => {
      const src = Number(tick.dataset.months) <= months ? TICK_ACTIVE : TICK_IDLE;
      if (tick.getAttribute("src") !== src) tick.setAttribute("src", src);
    });
    miniLabel.textContent = shortPeriod(months);
    miniInput.value = String(months);
    miniInput.setAttribute("aria-valuetext", `${longPeriod(months)}, ${text} multiplier`);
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

  if (mini) {
    const selectAtMini = (event) => {
      const rect = miniSlider.getBoundingClientRect();
      select(monthsAt(((event.clientX - rect.left) / rect.width) * 100, MINI_CENTRES));
    };
    miniSlider.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      miniSlider.setPointerCapture(event.pointerId);
      miniInput.focus({ preventScroll: true });
      selectAtMini(event);
    });
    miniSlider.addEventListener("pointermove", (event) => {
      if (miniSlider.hasPointerCapture(event.pointerId)) selectAtMini(event);
    });
    miniInput.addEventListener("input", () => select(miniInput.value));
    miniBars.forEach((bar) => bar.addEventListener("click", () => select(bar.dataset.months)));
    miniPeriods.forEach((button) => button.addEventListener("click", () => select(button.dataset.months)));

    // The card shows only while the chart's own slider is off screen (see .is-shown in styles.css).
    mini.hidden = false;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => mini.classList.toggle("is-shown", !entry.isIntersecting)).observe(slider);
    } else {
      mini.classList.add("is-shown");
    }
  }

  select(chart.dataset.months);
})();
