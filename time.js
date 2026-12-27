/** Time for a demo. It stands still while the demo is held or nobody can see it. */
export function timeOf(element, isHeld = false, threshold = 0.3) {
  const running = new Set();
  let [held, isVisible, frame, last] = [isHeld, false, 0, 0];

  function tick(now) {
    const passed = Math.min(now - last, 250);
    last = now;
    for (const step of [...running]) step(passed);
    frame = requestAnimationFrame(tick);
  }
  function update() {
    const isRunning = !held && isVisible && !document.hidden;
    if (isRunning && frame === 0) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!isRunning) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    update();
  }, { threshold }).observe(element);

  /** Calls back with the share that is over, from 0 to 1. */
  function over(duration, change = () => {}) {
    return new Promise((resolve) => {
      let passed = 0;
      const step = (more) => {
        passed += more;
        change(Math.min(passed / duration, 1));
        if (passed < duration) return;
        running.delete(step);
        resolve();
      };
      running.add(step);
    });
  }

  return {
    over,
    wait: (duration) => over(duration),
    hold(now) {
      held = now;
      update();
    },
    /** Ends everything that is under way. What waits for it never goes on. */
    clear: () => running.clear(),
    /** Calls back with the passed milliseconds until it is taken back. */
    every(step) {
      running.add(step);
      return () => running.delete(step);
    },
  };
}
