// The pointers of the others, on every surface alike. Places are shares of the surface.

export const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export function pointersOn(surface, { over }) {
  /** Near the right edge the name stands on the other side. */
  function turn(pointer) {
    const { offsetWidth: name } = pointer.querySelector('span');
    pointer.classList.toggle('turned', pointer.offsetLeft + name + 16 > surface.clientWidth);
  }

  function set(pointer, { x, y }) {
    pointer.style.left = `${x}%`;
    pointer.style.top = `${y}%`;
    turn(pointer);
  }

  /** In a slight bend. Whoever carries something goes straight and hears how far it has come. */
  async function go(pointer, target, carry) {
    const { clientWidth: width, clientHeight: height } = surface;
    const from = { x: (pointer.offsetLeft / width) * 100, y: (pointer.offsetTop / height) * 100 };
    const [dx, dy] = [target.x - from.x, target.y - from.y];
    const way = Math.hypot((dx * width) / 100, (dy * height) / 100);
    const bend = carry ? 0 : Math.min(way / width, 0.3) * 12;
    await over(350 + way * 1.5, (t) => {
      const share = ease(t);
      const [x, y] = [dx * share, dy * share - Math.sin(share * Math.PI) * bend];
      set(pointer, { x: from.x + x, y: from.y + y });
      carry?.(x, y);
    });
  }

  return { go, set, turn };
}
