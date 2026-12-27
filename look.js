// Moves over the picture of a real board and stops at one of its parts.
const parts = document.querySelector('.parts');
const stage = document.querySelector('.stage');
const picture = stage.querySelector('picture');
const image = picture.querySelector('img');
const about = document.querySelector('.about');
const buttons = [...parts.querySelectorAll('button')];
const [whole, notes] = buttons;
const [width, height] = [1600, 900];
let chosen = whole;

/** Keeps the picture over the stage. If it is smaller, it stands in the middle. */
function place(size, room, wanted) {
  return size <= room ? (room - size) / 2 : Math.min(Math.max(wanted, room - size), 0);
}

function move() {
  const [x, y, w, h] = chosen.dataset.view.split(' ').map(Number);
  const { clientWidth, clientHeight } = stage;
  const unit = clientWidth / width;
  const scale = Math.min(clientWidth / (w * unit), clientHeight / (h * unit), 4);
  const zoom = unit * scale;
  const left = place(width * zoom, clientWidth, clientWidth / 2 - (x + w / 2) * zoom);
  const top = place(height * zoom, clientHeight, clientHeight / 2 - (y + h / 2) * zoom);
  image.style.transform = `translate(${left}px, ${top}px) scale(${scale})`;
}

function choose(button) {
  chosen = button;
  for (const each of buttons) each.ariaPressed = String(each === button);
  about.textContent = button.dataset.about;
  // A part is shown enlarged and needs the largest picture.
  if (button !== whole) for (const source of picture.querySelectorAll('source, img')) source.sizes = '300vw';
  move();
}

for (const button of buttons) button.addEventListener('click', () => choose(button));
parts.hidden = false;
stage.classList.add('moves');
if (matchMedia('(max-width: 40rem)').matches) choose(notes);
new ResizeObserver(move).observe(stage);
