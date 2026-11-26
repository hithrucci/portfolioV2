






// SMOOTH SCROLL
(() => {
  "use strict";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = window.matchMedia("(pointer: coarse)");
  let current = window.scrollY;
  let target = current;
  let frame = 0;
  let settingScroll = false;

  const bound = (value) =>
    Math.max(
      0,
      Math.min(
        value,
        Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
      ),
    );
  const cancel = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    target = current = window.scrollY;
  };
  window.__portfolioSmoothScroll = { cancel };

  
  const canScrollInside = (element, delta) => {
    for (
      let node = element;
      node && node !== document.body;
      node = node.parentElement
    ) {
      if (!(node instanceof HTMLElement)) continue;
      const styles = getComputedStyle(node);
      if (!/(auto|scroll)/.test(styles.overflowY)) continue;
      if (node.scrollHeight <= node.clientHeight + 2) continue;
      if (
        (delta > 0 &&
          node.scrollTop < node.scrollHeight - node.clientHeight - 1) ||
        (delta < 0 && node.scrollTop > 1)
      )
        return true;
    }
    return false;
  };

  const tick = () => {
    const diff = target - current;
    
    current = Math.abs(diff) < 0.4 ? target : current + diff * 0.07;
    settingScroll = true;
    window.scrollTo({ top: current, left: 0, behavior: "instant" });
    settingScroll = false;
    if (current !== target) frame = requestAnimationFrame(tick);
    else frame = 0;
  };

  window.addEventListener(
    "wheel",
    (event) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        reduced.matches ||
        coarse.matches ||
        !document.body.classList.contains("introReady")
      )
        return;
      const multiplier =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? window.innerHeight
            : 1;
      const delta = event.deltaY * multiplier;
      if (!delta || canScrollInside(event.target, delta)) return;
      
      if (
        (!frame && delta < 0 && window.scrollY <= 0) ||
        (!frame && delta > 0 && window.scrollY >= bound(Infinity) - 1)
      )
        return;
      event.preventDefault();
      if (!frame) target = current = window.scrollY;
      target = bound(target + Math.max(-220, Math.min(220, delta * 0.93)));
      if (!frame) frame = requestAnimationFrame(tick);
    },
    { passive: false },
  );

  window.addEventListener(
    "scroll",
    () => {
      if (!frame && !settingScroll) target = current = window.scrollY;
    },
    { passive: true },
  );
  document.addEventListener(
    "click",
    (event) => {
      if (event.target.closest('a[href^="#"]')) cancel();
    },
    { capture: true },
  );
  window.addEventListener("portfolio:scroll-restored", cancel);
  window.addEventListener("resize", cancel, { passive: true });
  reduced.addEventListener("change", cancel);
  coarse.addEventListener("change", cancel);
})();
