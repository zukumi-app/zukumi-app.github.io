// Three made-up people and the visitor write in the same sentence.
import { timeOf } from './time.js';

const sheet = document.querySelector('.sheet');
const field = sheet.querySelector('.same');
const halt = document.querySelector('.halt');
const button = halt.querySelector('button');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const longestText = 260;
const isRtl = document.dir === 'rtl';
let isPaused = calm.matches;
let isTouched = false;
const time = timeOf(sheet, isPaused);

const start = field.dataset.start.split('|');
const parts = field.dataset.parts.split('|');
const people = ['aylin', 'lotte', 'jonas'].map((name, index) => ({
  caret: sheet.querySelector(`.caret.${name}`),
  words: parts[index],
  /** Moves along by itself when somebody writes before it. */
  range: document.createRange(),
  written: 0,
}));

/** The place where the person writes. Whoever loses the text goes on at its end. */
function placeOf({ range }) {
  if (range.startContainer.nodeType === Node.TEXT_NODE && field.contains(range.startContainer)) return range;
  const text = [...field.childNodes].findLast(({ nodeType }) => nodeType === Node.TEXT_NODE)
    ?? field.appendChild(document.createTextNode(''));
  range.setStart(text, text.length);
  range.collapse(true);
  return range;
}

function draw() {
  const box = sheet.getBoundingClientRect();
  for (const person of people) {
    const { startContainer: text, startOffset: offset } = placeOf(person);
    const letter = document.createRange();
    letter.setStart(text, Math.max(offset - 1, 0));
    letter.setEnd(text, offset);
    const place = [...letter.getClientRects()].at(-1) ?? field.getBoundingClientRect();
    const edge = isRtl ? place.left : place.right;
    person.caret.style.left = `${edge - box.left}px`;
    person.caret.style.top = `${place.top - box.top}px`;
    person.caret.style.height = `${Math.min(place.height, 60)}px`;
    const { offsetWidth: label } = person.caret.firstElementChild;
    person.caret.classList.toggle('turned', edge + label > box.right - 8);
  }
}

function insert(person, letter) {
  const { startContainer: text, startOffset: offset } = placeOf(person);
  text.insertData(offset, letter);
  person.range.setStart(text, offset + 1);
  person.range.collapse(true);
  person.written += 1;
}
function remove(person) {
  const { startContainer: text, startOffset: offset } = placeOf(person);
  if (offset > 0) text.deleteData(offset - 1, 1);
  person.written -= 1;
}

function begin() {
  const text = document.createTextNode(start.join(''));
  field.replaceChildren(text);
  const ends = [start[0].length, start[0].length + start[1].length, text.length];
  for (const [index, person] of people.entries()) {
    person.range.setStart(text, ends[index]);
    person.range.collapse(true);
    person.written = 0;
  }
  draw();
}

async function write(person, delay) {
  await time.wait(delay);
  for (const [index, letter] of [...person.words].entries()) {
    insert(person, letter);
    draw();
    await time.wait(60 + ((index * 47) % 90));
  }
}
/** Only what they have written themselves, and only while the visitor has not joined in. */
async function takeBack(person) {
  while (person.written > 0 && !isTouched) {
    remove(person);
    draw();
    await time.wait(16);
  }
}

try {
  field.contentEditable = 'plaintext-only';
} catch {
  field.contentEditable = 'true';
}
field.role = 'textbox';
field.ariaLabel = field.dataset.label;
field.spellcheck = false;
field.addEventListener('beforeinput', (event) => {
  isTouched = true;
  const added = event.data?.length ?? 0;
  const isTooLong = added > 0 && field.textContent.length + added > longestText;
  if (isTooLong || ['insertParagraph', 'insertLineBreak'].includes(event.inputType)) event.preventDefault();
});
field.addEventListener('input', draw);

// One reaction for each person, as on the board.
const reactions = [...sheet.querySelectorAll('.reactions button')];
const count = (reaction, change) => {
  const number = reaction.querySelector('b');
  number.textContent = String(Number(number.textContent) + change);
};
for (const reaction of reactions) {
  reaction.addEventListener('click', () => {
    const before = reactions.find((each) => each.ariaPressed === 'true');
    if (before) {
      before.ariaPressed = 'false';
      count(before, -1);
    }
    if (before === reaction) return;
    reaction.ariaPressed = 'true';
    count(reaction, 1);
  });
}
sheet.querySelector('.reactions').hidden = false;
for (const { caret } of people) caret.hidden = false;

function label() {
  button.textContent = isPaused ? button.dataset.go : button.dataset.pause;
}
button.addEventListener('click', () => {
  isPaused = !isPaused;
  time.hold(isPaused);
  label();
});
halt.hidden = false;
label();

new ResizeObserver(draw).observe(sheet);
document.fonts.ready.then(draw);
begin();
do {
  await Promise.all(people.map((person, index) => write(person, 600 + index * 500)));
  await time.wait(5000);
  if (!isTouched) await Promise.all(people.map(takeBack));
} while (!isTouched);
