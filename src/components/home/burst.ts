// A handful of small squares thrown up from a point, falling away. Used for the few moments on
// the site worth marking. People who ask for less motion get nothing.
const COLOURS = ["#c8f53b", "#c8f53b", "#c8f53b", "#ffffff", "#0a0a0a"];

export function burst(x = window.innerWidth / 2, y = window.innerHeight / 2, count = 30) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.className = "burst";
  layer.style.cssText = "position:fixed;inset:0;z-index:90;pointer-events:none;overflow:hidden";
  document.body.append(layer);
  for (let index = 0; index < count; index += 1) {
    const square = document.createElement("i");
    const size = 7 + Math.random() * 11;
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
    const reach = 140 + Math.random() * 300;
    const dx = Math.cos(angle) * reach;
    const dy = Math.sin(angle) * reach;
    const turn = (Math.random() - 0.5) * 720;
    square.style.cssText = `position:absolute;left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;border-radius:3px;background:${COLOURS[index % COLOURS.length]};box-shadow:0 0 0 1px rgba(0,0,0,.25)`;
    layer.append(square);
    square.animate(
      [
        { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
        { transform: `translate(${dx * 0.8}px,${dy}px) rotate(${turn * 0.6}deg)`, opacity: 1, offset: 0.45, easing: "ease-in" },
        { transform: `translate(${dx}px,${dy + 420}px) rotate(${turn}deg)`, opacity: 0 },
      ],
      { duration: 1300 + Math.random() * 600, easing: "cubic-bezier(0.1, 0.7, 0.3, 1)", fill: "forwards" },
    );
  }
  window.setTimeout(() => layer.remove(), 2100);
}
