// Moves over the sample board and stops at one of its parts.
const parts = document.querySelector('.parts');
const stage = document.querySelector('.stage');
const scene = stage.querySelector('.scene');
const about = document.querySelector('.about');
const buttons = [...parts.querySelectorAll('button')];
const [whole, notes] = buttons;
const [width, height] = [1600, 900];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let chosen = whole;
let drawn = 1;

/** Keeps the board over the stage. If it is smaller, it stands in the middle. */
function place(size, room, wanted) {
  return size <= room ? (room - size) / 2 : Math.min(Math.max(wanted, room - size), 0);
}

/** Draws the board at this enlargement. Wider instead of scaled, so that the letters are drawn in their real size. */
function draw(scale, left, top) {
  drawn = scale;
  scene.style.width = `${scale * 100}%`;
  scene.style.transform = `translate(${left}px, ${top}px)`;
}

function move(glides) {
  const [start, y, w, h] = chosen.dataset.view.split(' ').map(Number);
  // From right to left the whole board is mirrored.
  const x = document.dir === 'rtl' ? width - start - w : start;
  const { clientWidth, clientHeight } = stage;
  const unit = clientWidth / width;
  const scale = Math.min(clientWidth / (w * unit), clientHeight / (h * unit), 4);
  const zoom = unit * scale;
  const left = place(width * zoom, clientWidth, clientWidth / 2 - (x + w / 2) * zoom);
  const top = place(height * zoom, clientHeight, clientHeight / 2 - (y + h / 2) * zoom);
  const now = new DOMMatrix(getComputedStyle(scene).transform);
  const shown = now.a * drawn;
  for (const each of scene.getAnimations()) each.cancel();
  if (!glides || calm.matches) return draw(scale, left, top);
  // On the way only the finished picture moves and grows. The board is laid out once, at its smaller size.
  if (scale < shown) draw(scale, left, top);
  const step = (size, right, down) => ({ transform: `translate(${right}px, ${down}px) scale(${size / drawn})` });
  const way = scene.animate([step(shown, now.e, now.f), step(scale, left, top)], { duration: 650, easing: 'cubic-bezier(0.4, 0, 0.1, 1)', fill: 'forwards' });
  way.onfinish = () => {
    draw(scale, left, top);
    way.cancel();
  };
}

function choose(button, glides) {
  chosen = button;
  for (const each of buttons) each.ariaPressed = String(each === button);
  about.textContent = button.dataset.about;
  move(glides);
}

for (const button of buttons) button.addEventListener('click', () => choose(button, true));
parts.hidden = false;
stage.classList.add('moves');
if (matchMedia('(max-width: 40rem)').matches) choose(notes, false);
new ResizeObserver(() => move(false)).observe(stage);
