// Two screens with the same notes. The visitor cuts the connection, writes on and connects again.
const link = document.querySelector('.link');
const [mine, theirs] = ['mine', 'theirs'].map((side) => link.querySelector(`.${side}`));
const state = mine.querySelector('.state');
const cut = link.querySelector('.cut');
const more = mine.querySelector('.more');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const colors = ['straw', 'mint', 'sky', 'lilac', 'salmon'];
const news = link.dataset.new.split('|');
const mostNotes = 7;

let isOn = true;
/** What waits on each side, in the order it was written. */
const waiting = { mine: new Set(), theirs: new Set() };
let later = 0;

const fieldOf = (row) => row.querySelector('input');
/** The same note on the other screen. */
const twins = new Map();

function show() {
  link.classList.toggle('off', !isOn);
  cut.textContent = isOn ? cut.dataset.cut : cut.dataset.join;
  const { size } = waiting.mine;
  const text = { 0: link.dataset.off, 1: link.dataset.one }[size] ?? link.dataset.many.replace('{n}', String(size));
  state.textContent = isOn ? link.dataset.saved : text;
  more.disabled = mine.querySelectorAll('li').length >= mostNotes;
}

function bring(row) {
  const twin = twins.get(row);
  const text = fieldOf(row).value;
  if (twin) twin.textContent = text;
  else {
    const copy = document.createElement('li');
    copy.className = row.className;
    copy.textContent = text;
    twins.set(row, copy);
    theirs.querySelector('ul').append(copy);
  }
}

function changed(row) {
  if (isOn) bring(row);
  else {
    waiting.mine.add(row);
    row.classList.add('waits');
  }
  show();
}

function makeMine(row, text) {
  const field = document.createElement('input');
  field.value = text;
  field.maxLength = 40;
  field.ariaLabel = link.dataset.text;
  field.addEventListener('input', () => changed(row));
  row.replaceChildren(field);
}

function add(color, text) {
  const row = document.createElement('li');
  row.className = color;
  makeMine(row, text);
  mine.querySelector('ul').append(row);
  return row;
}

/** Aylin writes on as well, and the visitor learns about it only afterwards. */
function aylinWrites() {
  const text = news.shift();
  if (text === undefined || theirs.querySelectorAll('li').length >= mostNotes) return;
  const note = document.createElement('li');
  note.className = colors[(theirs.querySelectorAll('li').length + 1) % colors.length];
  note.textContent = text;
  theirs.querySelector('ul').append(note);
  waiting.theirs.add(note);
}

function meet() {
  isOn = true;
  for (const row of waiting.mine) {
    row.classList.remove('waits');
    bring(row);
  }
  for (const note of waiting.theirs) {
    const row = add(note.className, note.textContent);
    row.classList.add('fresh');
    twins.set(row, note);
  }
  for (const side of Object.values(waiting)) side.clear();
  // Both screens show the notes in the same order.
  theirs.querySelector('ul').append(...[...mine.querySelectorAll('li')].map((row) => twins.get(row)));
  show();
}

cut.addEventListener('click', () => {
  clearTimeout(later);
  if (link.classList.contains('joins')) return;
  if (isOn) {
    isOn = false;
    show();
    later = setTimeout(aylinWrites, 1500);
    return;
  }
  link.classList.remove('off');
  link.classList.add('joins');
  state.textContent = link.dataset.back;
  link.classList.toggle('sends', waiting.mine.size > 0);
  link.classList.toggle('gets', waiting.theirs.size > 0);
  setTimeout(() => {
    link.classList.remove('joins', 'sends', 'gets');
    meet();
  }, calm.matches ? 300 : 1300);
});
more.addEventListener('click', () => {
  const row = add(colors[mine.querySelectorAll('li').length % colors.length], '');
  fieldOf(row).focus({ preventScroll: true });
  changed(row);
});

const copies = [...theirs.querySelectorAll('li')];
for (const [index, row] of [...mine.querySelectorAll('li')].entries()) {
  twins.set(row, copies[index]);
  makeMine(row, row.textContent);
}
cut.hidden = false;
more.hidden = false;
show();
