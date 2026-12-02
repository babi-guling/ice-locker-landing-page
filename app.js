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

  // Multiplier chart: one bar per unlock period, driven by the slider below it.

  const chart = document.getElementById("chart");
  if (!chart) return;

  // Tick centres in the design: 62, 199, 331 and 463 px of the 529 px chart.
  const POSITIONS = [11.7202, 37.6181, 62.5709, 87.5236];
  const SHORT = ["3m", "1y", "2y", "3y"];
  const TICK_ACTIVE = "./assets/img/tick-active.svg";
  const TICK_IDLE = "./assets/img/tick-idle.svg";

  const bars = chart.querySelectorAll(".bar");
  const periods = chart.querySelectorAll(".chart__periods button");
  const ticks = chart.querySelectorAll(".slider__tick");
  const label = chart.querySelector(".slider__label");
  const input = chart.querySelector(".slider__input");

  function select(index) {
    const i = Math.max(0, Math.min(POSITIONS.length - 1, Number(index) || 0));

    chart.dataset.selected = String(i);
    chart.style.setProperty("--x", `${POSITIONS[i]}%`);

    bars.forEach((bar, n) => bar.classList.toggle("is-selected", n === i));
    periods.forEach((button, n) => {
      button.classList.toggle("is-selected", n === i);
      button.setAttribute("aria-pressed", String(n === i));
    });
    ticks.forEach((tick, n) => {
      const src = n <= i ? TICK_ACTIVE : TICK_IDLE;
      if (tick.getAttribute("src") !== src) tick.setAttribute("src", src);
    });

    label.textContent = SHORT[i];
    input.value = String(i);

    const period = periods[i] ? periods[i].textContent.trim() : SHORT[i];
    const value = bars[i] ? bars[i].querySelector(".bar__value").textContent.trim() : "";
    input.setAttribute("aria-valuetext", `${period}, ${value} multiplier`);
  }

  input.addEventListener("input", () => select(input.value));
  bars.forEach((bar) => bar.addEventListener("click", () => select(bar.dataset.index)));
  periods.forEach((button) => button.addEventListener("click", () => select(button.dataset.index)));

  select(chart.dataset.selected);
})();
