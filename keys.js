// The same small board as a surface and as a list, to be used with the keyboard.
const desk = document.querySelector('.desk');
const canvas = desk.querySelector('.canvas');
const goal = desk.querySelector('.goal p');
const begin = desk.querySelector('.begin');
const caption = desk.querySelector('.said p');
const spoken = desk.querySelector('.spoken');
const caps = desk.querySelector('.caps');
const names = desk.dataset;
const colors = ['straw', 'sky', 'mint', 'lilac'];
const mostNotes = 9;
const isRtl = document.dir === 'rtl';
const longestText = 40;

const frames = [...canvas.querySelectorAll('.lane')].map((lane) => ({
  lane,
  name: lane.textContent,
  list: desk.querySelector(`.outline ul[data-frame="${lane.dataset.frame}"]`),
}));
const [open, done] = frames;
let items = [];
let selected = null;
let current = null;

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, name) => values[name]);
const wordsOf = ({ words }) => words.textContent.trim() || names.empty;

/** The caption shows everything. Only what the browser does not read out by itself is announced. */
function say(text, isNews = true) {
  caption.textContent = text;
  spoken.textContent = isNews ? text : '';
}

// Places are shares of the surface, so they still fit when the window changes.

function put({ note }, x, y) {
  const right = canvas.clientWidth - note.offsetWidth;
  const bottom = canvas.clientHeight - note.offsetHeight;
  note.style.left = `${(Math.min(Math.max(x, 0), right) / canvas.clientWidth) * 100}%`;
  note.style.top = `${(Math.min(Math.max(y, 0), bottom) / canvas.clientHeight) * 100}%`;
}

function frameOf({ note }) {
  const [x, y] = [note.offsetLeft + note.offsetWidth / 2, note.offsetTop + note.offsetHeight / 2];
  return frames.find(({ lane: { offsetLeft, offsetTop, offsetWidth, offsetHeight } }) =>
    x > offsetLeft && x < offsetLeft + offsetWidth && y > offsetTop && y < offsetTop + offsetHeight);
}

/** The first free place in the frame, row by row. */
function putInto(item, { lane }) {
  const { offsetWidth: size } = item.note;
  const gap = size * 0.12;
  const columns = Math.max(1, Math.floor((lane.offsetWidth - gap) / (size + gap)));
  const start = lane.offsetLeft + (lane.offsetWidth - columns * size - (columns - 1) * gap) / 2;
  for (let index = 0; ; index += 1) {
    const column = isRtl ? columns - 1 - (index % columns) : index % columns;
    const x = start + column * (size + gap);
    const y = lane.offsetTop + gap + Math.floor(index / columns) * (size + gap);
    const isFree = items.every(({ note }) =>
      note === item.note || Math.abs(note.offsetLeft - x) > size * 0.7 || Math.abs(note.offsetTop - y) > size * 0.7);
    if (isFree || index > mostNotes) return put(item, x, y);
  }
}

/** What is done from the start lies in the far lower corner, so that the next note comes to free ground. */
function settle(item, frame) {
  if (!item.isDoneFromStart || frame !== done) return putInto(item, frame);
  const { lane } = frame;
  const gap = item.note.offsetWidth * 0.12;
  put(
    item,
    isRtl ? lane.offsetLeft + gap : lane.offsetLeft + lane.offsetWidth - item.note.offsetWidth - gap,
    lane.offsetTop + lane.offsetHeight - item.note.offsetHeight - gap,
  );
}

function describe(item) {
  const values = { color: names[item.color], text: wordsOf(item) };
  if (item.frame === undefined) return fill(names.outside, values);
  const beside = items.filter(({ frame }) => frame === item.frame);
  return fill(names.note, { ...values, frame: item.frame.name, n: beside.indexOf(item) + 1, count: beside.length });
}

/** Brings the list up to date and says so if a note has got into another frame. */
function update(moved) {
  const before = moved?.frame;
  const focused = document.activeElement;
  for (const item of items) item.frame = frameOf(item);
  const along = isRtl ? -1 : 1;
  items.sort((one, other) =>
    one.note.offsetTop - other.note.offsetTop || along * (one.note.offsetLeft - other.note.offsetLeft));
  for (const item of items) {
    const { note, row, entry, frame, words } = item;
    entry.textContent = wordsOf(item);
    for (const each of [note, entry]) each.setAttribute('aria-pressed', String(item === selected));
    note.ariaLabel = wordsOf(item);
    note.tabIndex = words.isContentEditable ? -1 : 0;
    row.classList.toggle('current', item === current);
    entry.tabIndex = item === (current ?? items[0]) ? 0 : -1;
    const other = frame === done ? open : done;
    item.move.textContent = fill(names.move, { frame: other.name });
    item.move.hidden = item !== selected;
    (frame ?? open).list.append(row);
  }
  if (focused !== document.activeElement) focused.focus({ preventScroll: true });
  const isSolved = items.find(({ isGoal }) => isGoal)?.frame === done;
  goal.textContent = isSolved ? names.solved : goal.dataset.task;
  desk.classList.toggle('solved', isSolved);
  if (moved && moved.frame && moved.frame !== before) {
    say(fill(names.moved, { text: wordsOf(moved), frame: moved.frame.name }));
  }
}

function choose(item) {
  const isReleased = selected === item;
  selected = isReleased ? null : item;
  update();
  say(fill(isReleased ? names.released : names.selected, { note: describe(item) }), false);
}

function write(item) {
  const { note, words } = item;
  note.removeAttribute('role');
  note.removeAttribute('aria-pressed');
  try {
    words.contentEditable = 'plaintext-only';
  } catch {
    words.contentEditable = 'true';
  }
  words.role = 'textbox';
  words.ariaLabel = wordsOf(item);
  words.spellcheck = false;
  note.tabIndex = -1;
  words.focus({ preventScroll: true });
  getSelection().selectAllChildren(words);
  getSelection().collapseToEnd();
  say(names.writing);
}

function stopWriting(item) {
  const { note, words } = item;
  if (words.contentEditable === 'inherit' || words.contentEditable === 'false') return;
  words.contentEditable = 'false';
  words.removeAttribute('role');
  words.removeAttribute('aria-label');
  note.role = 'button';
  update();
}

function add(beside) {
  if (items.length >= mostNotes) return;
  const note = beside.note.cloneNode(true);
  const color = colors[items.length % colors.length];
  note.className = `slip ${color}`;
  note.querySelector('.words').textContent = '';
  canvas.append(note);
  const item = enable(note, color);
  items.push(item);
  putInto(item, beside.frame ?? open);
  selected = item;
  current = item;
  update();
  write(item);
  say(fill(names.added, { text: wordsOf(beside) }));
}

/** What a key does on a note. Answers whether it did anything. */
function press(key, item) {
  const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key];
  if (way && selected !== item) return false;
  if (way) {
    const step = item.note.offsetWidth * 0.3;
    put(item, item.note.offsetLeft + way[0] * step, item.note.offsetTop + way[1] * step);
    update(item);
  } else if (key === ' ') choose(item);
  else if (key === 'Enter') write(item);
  else if (key.toLowerCase() === 'n') add(item);
  else if (key === 'Escape' && selected) choose(selected);
  else return false;
  return true;
}

function light(key) {
  const cap = [...caps.querySelectorAll('button')].find((each) => each.dataset.key === key.replace(/^N$/, 'n'));
  cap?.classList.add('down');
  setTimeout(() => cap?.classList.remove('down'), 180);
}

function enable(note, color) {
  const words = note.querySelector('.words');
  const [row, entry, move] = ['li', 'button', 'button'].map((tag) => document.createElement(tag));
  const item = { note, words, color, row, entry, move };
  row.append(entry, move);
  row.className = color;
  entry.type = 'button';
  entry.className = 'entry';
  move.type = 'button';
  move.className = 'move';
  note.role = 'button';

  const focus = () => {
    if (current === item) return;
    current = item;
    update();
    say(describe(item), false);
  };
  note.addEventListener('focus', focus);
  entry.addEventListener('focus', focus);
  note.addEventListener('click', () => {
    if (!words.isContentEditable) choose(item);
  });
  note.addEventListener('keydown', (event) => {
    if (event.target === words) {
      if (event.key === 'Escape' || (event.key === 'Enter' && !event.shiftKey)) {
        event.preventDefault();
        stopWriting(item);
        note.focus({ preventScroll: true });
      }
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    light(event.key);
    if (press(event.key, item)) event.preventDefault();
  });
  // The space bar would press the note a second time when it is let go.
  note.addEventListener('keyup', (event) => {
    if (event.key === ' ' && event.target === note) event.preventDefault();
  });
  words.addEventListener('blur', () => stopWriting(item));
  words.addEventListener('beforeinput', (event) => {
    const added = event.data?.length ?? 0;
    if (added > 0 && words.textContent.length + added > longestText) event.preventDefault();
  });
  words.addEventListener('input', () => {
    entry.textContent = wordsOf(item);
  });

  entry.addEventListener('click', () => choose(item));
  entry.addEventListener('keydown', (event) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const entries = [...desk.querySelectorAll('.entry')];
    entries[entries.indexOf(entry) + step]?.focus();
  });
  move.addEventListener('click', () => {
    putInto(item, item.frame === done ? open : done);
    update(item);
    entry.focus({ preventScroll: true });
  });
  return item;
}

caps.addEventListener('pointerdown', (event) => event.preventDefault());
caps.addEventListener('click', ({ target }) => {
  const key = target.dataset?.key;
  if (key === undefined) return;
  const from = items.includes(current) ? current : null;
  if (from) stopWriting(from);
  if (key === 'Tab' || from === null) {
    const next = items[(items.indexOf(from) + 1) % items.length];
    next.note.focus({ preventScroll: true });
    if (key === 'Tab') return;
  }
  const item = from ?? current;
  if (document.activeElement !== item.note) item.note.focus({ preventScroll: true });
  if (!press(key, item)) say(names.first);
});

const atFirst = [...canvas.querySelectorAll('.slip')].map((note) => ({
  note,
  color: colors.find((color) => note.classList.contains(color)),
  text: note.textContent,
  frame: note.dataset.id === 'd' ? done : open,
  isGoal: note.dataset.goal !== undefined,
}));

function reset() {
  for (const { note } of items) note.remove();
  for (const { list } of frames) list.replaceChildren();
  [selected, current] = [null, null];
  items = [];
  for (const { note, color, text, frame, isGoal } of atFirst) {
    const fresh = note.cloneNode(true);
    fresh.querySelector('.words').textContent = text;
    fresh.removeAttribute('data-id');
    canvas.append(fresh);
    const item = enable(fresh, color);
    Object.assign(item, { isGoal, isDoneFromStart: frame === done });
    items.push(item);
    settle(item, frame);
  }
  update();
}

for (const { note } of atFirst) note.remove();
reset();
begin.addEventListener('click', () => {
  reset();
  begin.textContent = begin.dataset.again;
  items.find(({ isGoal }) => isGoal).note.focus({ preventScroll: true });
});
begin.hidden = false;
caps.hidden = false;
// On narrow pages the frames stand one below the other, so every note gets a new place in its own.
matchMedia('(min-width: 40rem)').addEventListener('change', () => {
  const places = new Map(items.map((item) => [item, item.frame ?? open]));
  for (const { note } of items) note.style.top = '-100%';
  for (const [item, frame] of places) settle(item, frame);
  update();
});
