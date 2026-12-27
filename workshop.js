// A small vote in three steps: the brief, the vote against the clock and the ranking.
import { timeOf } from './time.js';

const session = document.querySelector('.session');
const texts = session.dataset;
const steps = [...session.querySelectorAll('.steps li')];
const list = session.querySelector('.ballot ul');
const [hint, finished] = session.querySelectorAll('.progress span');
const next = session.querySelector('.next');
const clock = session.querySelector('.clock');
const digits = session.querySelector('.time');
const clockButtons = session.querySelector('.clock-buttons');
const hold = session.querySelector('.hold');
const spoken = session.querySelector('.said-vote');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const minute = 60_000;
const perPerson = 3;
const longest = 10 * minute;
/** When the others are done, counted from the start of the vote. */
const othersDone = [5_000, 11_000, 19_000];
const othersVotes = [3, 1, 2, 2, 0, 1];

const time = timeOf(session);
let step = 1;
let left = minute;
let whole = minute;
let passed = 0;
let isHeld = false;

const notes = [...list.children].map((row, index) => {
  const vote = document.createElement('button');
  const dots = document.createElement('i');
  const words = row.querySelector('span');
  vote.type = 'button';
  vote.append(words, dots);
  row.append(vote);
  return { row, vote, dots, text: words.textContent, others: othersVotes[index], hasMine: false };
});

const votesLeft = () => perPerson - notes.filter(({ hasMine }) => hasMine).length;
const votesText = (count) => (count === 1 ? texts.one : texts.many.replace('{n}', String(count)));

function draw() {
  session.dataset.step = String(step);
  for (const [index, each] of steps.entries()) {
    if (index + 1 === step) each.setAttribute('aria-current', 'step');
    else each.removeAttribute('aria-current');
  }
  for (const { vote, dots, text, others, hasMine } of notes) {
    const count = Number(hasMine) + (step === 3 ? others : 0);
    vote.disabled = step !== 2;
    vote.ariaPressed = String(hasMine);
    vote.ariaLabel = count === 0 && step !== 3 ? text : `${text}, ${votesText(count)}`;
    dots.replaceChildren(...Array.from({ length: count }, (_, index) => {
      const dot = document.createElement('b');
      dot.classList.toggle('own', hasMine && index === 0);
      return dot;
    }));
  }
  const seconds = Math.ceil(left / 1000);
  digits.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  clock.style.setProperty('--share', String(left / whole));
  if (step === 2) {
    hint.textContent = texts.left.replace('{n}', String(votesLeft()));
    const done = othersDone.filter((moment) => passed >= moment).length + Number(votesLeft() === 0);
    finished.textContent = texts.done.replace('{n}', String(done));
  }
  if (step === 3) hint.textContent = texts.over;
  if (step !== 2) finished.textContent = '';
  next.textContent = [next.dataset.start, next.dataset.end, next.dataset.again][step - 1];
  clockButtons.hidden = step !== 2;
  hold.textContent = isHeld ? hold.dataset.go : hold.dataset.pause;
}

/** Every note glides from its old place to the new one. */
function order(rows) {
  const before = new Map(notes.map(({ row }) => [row, row.getBoundingClientRect()]));
  list.replaceChildren(...rows);
  if (calm.matches) return;
  for (const row of rows) {
    const [from, to] = [before.get(row), row.getBoundingClientRect()];
    row.animate(
      [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: 'none' }],
      { duration: 700, easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)' },
    );
  }
}

const startHint = hint.textContent;
let stop = () => {};
function setStep(now) {
  stop();
  step = now;
  if (step === 1) {
    for (const note of notes) note.hasMine = false;
    [left, whole, passed, isHeld] = [minute, minute, 0, false];
    hint.textContent = startHint;
    order(notes.map(({ row }) => row));
  }
  if (step === 2) {
    time.hold(false);
    stop = time.every((more) => {
      const second = Math.ceil(left / 1000);
      left = Math.max(left - more, 0);
      passed += more;
      if (left === 0) setStep(3);
      else if (Math.ceil(left / 1000) !== second) draw();
    });
  }
  if (step === 3) {
    const count = ({ hasMine, others }) => others + Number(hasMine);
    const ranking = [...notes].sort((one, other) => count(other) - count(one));
    order(ranking.map(({ row }) => row));
    const [winner] = ranking;
    spoken.textContent = texts.winner.replace('{text}', winner.text).replace('{votes}', votesText(count(winner)));
  }
  draw();
}

for (const note of notes) {
  note.vote.addEventListener('click', () => {
    if (!note.hasMine && votesLeft() === 0) {
      spoken.textContent = texts.none;
      return;
    }
    note.hasMine = !note.hasMine;
    spoken.textContent = (note.hasMine ? texts.given : texts.taken).replace('{n}', String(votesLeft()));
    draw();
  });
}
next.addEventListener('click', () => setStep((step % 3) + 1));
hold.addEventListener('click', () => {
  isHeld = !isHeld;
  time.hold(isHeld);
  draw();
});
session.querySelector('.longer').addEventListener('click', () => {
  left = Math.min(left + minute, longest);
  whole = Math.max(whole, left);
  draw();
});
next.hidden = false;
draw();
