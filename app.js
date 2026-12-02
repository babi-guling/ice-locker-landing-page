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
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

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
