// The board on the first screen: made-up people work on it, and whoever visits can join in.
import { ease, pointersOn } from './pointers.js';
import { timeOf } from './time.js';

const hero = document.querySelector('.hero');
const play = hero.querySelector('.play');
const bar = hero.querySelector('.bar');
const pause = bar.querySelector('.pause');
const spoken = hero.querySelector('.spoken');
const line = play.querySelector('.line');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const colors = ['straw', 'mint', 'sky', 'salmon', 'lilac'];
const mostNotes = 14;
const longestText = 90;

const all = () => [...play.querySelectorAll('.note')];
const note = (name) => play.querySelector(`.note.${name}`);

/** Keeps short words large and long ones inside of the paper, and names the handle after them. */
function fit(paper) {
  const words = paper.querySelector('.text').textContent;
  const { length } = words;
  paper.querySelector('.grip').ariaLabel = `${play.dataset.move}: ${words}`;
  paper.dataset.length = length <= 16 ? 'short' : length <= 42 ? 'middle' : 'long';
}

/** Places are shares of the board, so they still fit when the window changes. */
function placeOf(element) {
  return {
    x: (element.offsetLeft / play.clientWidth) * 100,
    y: (element.offsetTop / play.clientHeight) * 100,
  };
}
function put(element, { x, y }) {
  const right = 100 - (element.offsetWidth / play.clientWidth) * 100;
  const bottom = 100 - (element.offsetHeight / play.clientHeight) * 100;
  element.style.left = `${Math.min(Math.max(x, 0), right)}%`;
  element.style.top = `${Math.min(Math.max(y, 0), bottom)}%`;
  if (element.classList.contains('note')) drawLine();
}

// The connector between two notes follows both of them.
const ends = { from: note('music'), to: note('sewing'), shown: 1 };
function drawLine() {
  const middle = ({ offsetLeft, offsetTop, offsetWidth, offsetHeight }) => ({
    x: offsetLeft + offsetWidth / 2,
    y: offsetTop + offsetHeight / 2,
  });
  const [a, b] = [middle(ends.from), middle(ends.to)];
  const bend = (b.y - a.y) / 2;
  line.setAttribute('d', `M${a.x} ${a.y}C${a.x} ${a.y + bend} ${b.x} ${b.y - bend} ${b.x} ${b.y}`);
  line.setAttribute('pathLength', '1');
  line.style.strokeDashoffset = String(1 - ends.shown);
}

// Working by hand

/** Notes a visitor has touched are left alone by the others. */
const taken = new Set();

function drag(paper, start) {
  const from = placeOf(paper);
  let isMoving = false;
  const move = (event) => {
    const [dx, dy] = [event.clientX - start.clientX, event.clientY - start.clientY];
    if (!isMoving && Math.hypot(dx, dy) < 5) return;
    if (!isMoving) {
      isMoving = true;
      taken.add(paper);
      play.append(paper);
      paper.setPointerCapture(start.pointerId);
      paper.classList.add('held');
      getSelection()?.removeAllRanges();
      document.activeElement?.blur();
    }
    event.preventDefault();
    put(paper, {
      x: from.x + (dx / play.clientWidth) * 100,
      y: from.y + (dy / play.clientHeight) * 100,
    });
  };
  const end = () => {
    paper.classList.remove('held');
    paper.removeEventListener('pointermove', move);
    paper.removeEventListener('pointerup', end);
    paper.removeEventListener('pointercancel', end);
  };
  paper.addEventListener('pointermove', move);
  paper.addEventListener('pointerup', end);
  paper.addEventListener('pointercancel', end);
}

function enable(paper) {
  const text = paper.querySelector('.text');
  const grip = paper.querySelector('.grip');
  try {
    text.contentEditable = 'plaintext-only';
  } catch {
    text.contentEditable = 'true';
  }
  text.role = 'textbox';
  text.ariaLabel = play.dataset.text;
  text.spellcheck = false;
  text.addEventListener('focus', () => taken.add(paper));
  text.addEventListener('beforeinput', (event) => {
    const added = event.data?.length ?? 0;
    if (added > 0 && text.textContent.length + added > longestText) event.preventDefault();
  });
  text.addEventListener('input', () => fit(paper));
  text.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') grip.focus();
  });
  paper.addEventListener('pointerdown', (event) => {
    if (event.button === 0) drag(paper, event);
  });
  grip.addEventListener('keydown', (event) => {
    const step = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    taken.add(paper);
    const { x, y } = placeOf(paper);
    put(paper, { x: x + step[0], y: y + step[1] });
    spoken.textContent = '';
    spoken.textContent = play.dataset.moved;
  });
  fit(paper);
}

let made = 0;
function add(place) {
  if (all().length >= mostNotes) return;
  const paper = note('typed').cloneNode(true);
  paper.className = `note ${colors[made % colors.length]}`;
  paper.removeAttribute('style');
  paper.querySelector('.text').textContent = '';
  play.append(paper);
  taken.add(paper);
  enable(paper);
  const beside = 46 + ((made * 7) % 28);
  const x = document.dir === 'rtl' ? 100 - beside - (paper.offsetWidth / play.clientWidth) * 100 : beside;
  put(paper, place ?? { x, y: 30 + ((made * 9) % 30) });
  made += 1;
  paper.querySelector('.text').focus({ preventScroll: true });
}
bar.querySelector('.add').addEventListener('click', () => add());
play.addEventListener('dblclick', (event) => {
  if (event.target !== play && event.target !== line.ownerSVGElement) return;
  const box = play.getBoundingClientRect();
  const { offsetWidth, offsetHeight } = note('typed');
  add({
    x: ((event.clientX - box.left - offsetWidth / 2) / box.width) * 100,
    y: ((event.clientY - box.top - offsetHeight / 2) / box.height) * 100,
  });
});

// The others. Their time stands still while they are paused or nobody can see them.

let isPaused = calm.matches;
const time = timeOf(play, isPaused, 0.15);
const { over, wait } = time;
const { go: goTo, turn } = pointersOn(play, time);

function hold(now) {
  isPaused = now;
  time.hold(isPaused);
  pause.textContent = isPaused ? pause.dataset.go : pause.dataset.pause;
}

async function go(pointer, target, carried) {
  if (!carried) return goTo(pointer, target);
  const start = placeOf(carried);
  await goTo(pointer, target, (x, y) => {
    if (!taken.has(carried)) put(carried, { x: start.x + x, y: start.y + y });
  });
}
/** A place on the lower part of the note, where the pointer does not cover the text. */
function on(paper, right = 0.72, down = 0.86) {
  const { x, y } = placeOf(paper);
  return {
    x: x + ((paper.offsetWidth * right) / play.clientWidth) * 100,
    y: y + ((paper.offsetHeight * down) / play.clientHeight) * 100,
  };
}
/** Carries the note until its upper left corner is at the target. */
async function carry(pointer, paper, target) {
  await go(pointer, on(paper));
  if (taken.has(paper)) return;
  await wait(180);
  paper.classList.add('held');
  const [hand, from] = [placeOf(pointer), placeOf(paper)];
  await go(
    pointer,
    { x: hand.x + target.x - from.x, y: hand.y + target.y - from.y },
    paper,
  );
  paper.classList.remove('held');
}
async function write(pointer, paper, words) {
  await go(pointer, on(paper));
  const text = paper.querySelector('.text');
  paper.classList.add('writing');
  for (let end = text.textContent.length; end > 0 && !taken.has(paper); end -= 1) {
    text.textContent = text.textContent.slice(0, -1);
    await wait(18);
  }
  for (const [index, letter] of [...words].entries()) {
    if (taken.has(paper)) break;
    text.textContent += letter;
    fit(paper);
    await wait(55 + ((index * 37) % 60));
  }
  paper.classList.remove('writing');
}
async function connect(pointer) {
  await go(pointer, on(ends.from));
  const [from, to] = [placeOf(pointer), on(ends.to, 0.5, 0.5)];
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  await over(400 + distance * 28, (t) => {
    ends.shown = ease(t);
    pointer.style.left = `${from.x + (to.x - from.x) * ends.shown}%`;
    pointer.style.top = `${from.y + (to.y - from.y) * ends.shown}%`;
    turn(pointer);
    drawLine();
  });
}

const [jonas, aylin, lotte] = ['jonas', 'aylin', 'lotte'].map((name) => play.querySelector(`.pointer.${name}`));
const words = play.dataset.typed.split('|');
/** Within the frame, below its title. */
function inFrame() {
  const { x, y } = placeOf(play.querySelector('.frame'));
  return { x: x + 2.5, y: y + 9 };
}
/** To the target, a while later back again. */
async function toAndBack(pointer, paper, target, pause) {
  const home = placeOf(paper);
  await carry(pointer, paper, target);
  await wait(pause);
  await carry(pointer, paper, home);
}
const beside = (paper, dx, dy) => {
  const { x, y } = placeOf(paper);
  return { x: x + dx, y: y + dy };
};
const works = [
  async () => {
    await wait(700);
    await toAndBack(jonas, note('tools'), inFrame(), 4200);
    await wait(900);
    await toAndBack(jonas, note('toaster'), beside(note('toaster'), 3, 4), 2600);
    await wait(900);
  },
  async () => {
    await write(aylin, note('typed'), words[1]);
    await wait(2600);
    await write(aylin, note('typed'), words[0]);
    await wait(2600);
  },
  async () => {
    await wait(1500);
    ends.shown = 0;
    drawLine();
    await connect(lotte);
    await wait(900);
    await toAndBack(lotte, note('sewing'), beside(note('sewing'), 1.5, 6), 2800);
    await wait(1800);
  },
];

// All sheets on the page, as the setting for the whole board does it.
bar.querySelector('.depth').addEventListener('click', ({ currentTarget }) => {
  const isFlat = document.documentElement.classList.toggle('flat');
  currentTarget.ariaPressed = String(!isFlat);
});

for (const paper of all()) enable(paper);
bar.hidden = false;
drawLine();
new ResizeObserver(() => {
  drawLine();
  for (const pointer of play.querySelectorAll('.pointer')) turn(pointer);
}).observe(play);
document.fonts.ready.then(drawLine);
pause.addEventListener('click', () => hold(!isPaused));
calm.addEventListener('change', () => hold(calm.matches));
hold(isPaused);
for (const work of works) {
  (async () => {
    for (;;) await work();
  })();
}
