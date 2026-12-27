// Moves over the sample board and stops at one of its parts.
const parts = document.querySelector('.parts');
const stage = document.querySelector('.stage');
const scene = stage.querySelector('.scene');
const about = document.querySelector('.about');
const buttons = [...parts.querySelectorAll('button')];
const [whole, notes] = buttons;
const [width, height] = [1600, 900];
let chosen = whole;

/** Keeps the board over the stage. If it is smaller, it stands in the middle. */
function place(size, room, wanted) {
  return size <= room ? (room - size) / 2 : Math.min(Math.max(wanted, room - size), 0);
}

function move() {
  const [start, y, w, h] = chosen.dataset.view.split(' ').map(Number);
  // From right to left the whole board is mirrored.
  const x = document.dir === 'rtl' ? width - start - w : start;
  const { clientWidth, clientHeight } = stage;
  const unit = clientWidth / width;
  const scale = Math.min(clientWidth / (w * unit), clientHeight / (h * unit), 4);
  const zoom = unit * scale;
  const left = place(width * zoom, clientWidth, clientWidth / 2 - (x + w / 2) * zoom);
  const top = place(height * zoom, clientHeight, clientHeight / 2 - (y + h / 2) * zoom);
  // Wider instead of enlarged, so that the letters are drawn in their real size.
  scene.style.width = `${scale * 100}%`;
  scene.style.transform = `translate(${left}px, ${top}px)`;
}

function choose(button) {
  chosen = button;
  for (const each of buttons) each.ariaPressed = String(each === button);
  about.textContent = button.dataset.about;
  move();
}

for (const button of buttons) button.addEventListener('click', () => choose(button));
parts.hidden = false;
stage.classList.add('moves');
if (matchMedia('(max-width: 40rem)').matches) choose(notes);
new ResizeObserver(move).observe(stage);
