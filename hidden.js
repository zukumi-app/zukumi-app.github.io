// A hidden round to try out: notes show their back until all of them are turned over together.
import { pointersOn } from './pointers.js';
import { timeOf } from './time.js';

const round = document.querySelector('.round');
const cards = [...round.querySelectorAll('.cards > li')];
const own = round.querySelector('.own');
const late = round.querySelectorAll('.late');
const button = round.querySelector('.reveal');
const view = round.querySelector('.view');
const count = round.querySelector('.count');
const spoken = round.querySelector('.spoken');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const table = round.querySelector('.table');
const nobody = round.querySelector('.nobody');
const halt = round.querySelector('.go-on');
const people = ['jonas', 'aylin', 'lotte'].map((name) => table.querySelector(`.pointer.${name}`));
const time = timeOf(table);
const { go, set, turn } = pointersOn(table, time);
let isRevealed = false;

function show() {
  const asOthers = view.querySelector('input:checked').value === 'others';
  for (const card of cards) {
    const isCovered = !isRevealed && (card !== own || asOthers);
    card.classList.toggle('covered', isCovered);
    card.querySelector('.front').inert = isCovered;
    const back = card.querySelector('.back');
    back.role = isCovered ? 'img' : 'presentation';
    back.ariaLabel = isCovered ? round.dataset.hidden : null;
  }
  const here = cards.filter((card) => !card.classList.contains('away')).length;
  count.textContent = isRevealed
    ? round.dataset.shown
    : round.dataset.counts.split('|')[here];
  button.textContent = isRevealed ? button.dataset.again : button.dataset.reveal;
  view.hidden = isRevealed;
  halt.hidden = !isRevealed || calm.matches;
}

// The others. While the round runs, nobody can tell who is where: all pointers are the same and stand still.

/** A place on the note as a share of the table. */
function on(card, right, down) {
  const [box, area] = [card.getBoundingClientRect(), table.getBoundingClientRect()];
  return {
    x: ((box.left - area.left + box.width * right) / area.width) * 100,
    y: ((box.top - area.top + box.height * down) / area.height) * 100,
  };
}

function gather() {
  time.clear();
  for (const [index, pointer] of people.entries()) {
    pointer.classList.add('nameless');
    set(pointer, { x: 50, y: 50 });
    pointer.style.marginLeft = `${(index - 1.5) * 14}px`;
  }
  for (const card of cards) {
    card.style.translate = '';
    card.classList.remove('moved');
    card.querySelector('.reaction')?.remove();
  }
  nobody.hidden = false;
}

function react(card, emoji) {
  const reaction = document.createElement('i');
  reaction.className = 'reaction';
  reaction.ariaHidden = 'true';
  reaction.textContent = `${emoji} 1`;
  card.append(reaction);
}

/** Until it covers the edge of the note before it. */
function pushed(card) {
  const gap = parseFloat(getComputedStyle(card.parentElement).columnGap);
  return gap + card.offsetWidth * 0.1;
}

const [jonas, aylin, lotte] = people;
const [, , light, corner, mug, mugs, sign, hour] = cards;
const works = [
  async () => {
    await go(jonas, on(light, 0.14, 0.7));
    react(light, '👍');
    await time.wait(1500);
    await go(jonas, on(hour, 0.62, 0.66));
  },
  async () => {
    await go(aylin, on(own, 0.14, 0.7));
    react(own, '❤️');
    await time.wait(1300);
    await go(aylin, on(corner, 0.14, 0.7));
    react(corner, '💡');
  },
  async () => {
    await go(lotte, on(mugs, 0.66, 0.66));
    await time.wait(200);
    mugs.classList.add('moved');
    const { x, y } = on(mugs, 0.66, 0.66);
    const way = document.dir === 'rtl' ? -pushed(mugs) : pushed(mugs);
    await go(lotte, { x: x - (way / table.clientWidth) * 100, y }, (moved) => {
      mugs.style.translate = `${(moved * table.clientWidth) / 100}px`;
    });
    await time.wait(1100);
    await go(lotte, on(sign, 0.62, 0.66));
  },
];

/** Names, colours and pointers come back together with the texts. */
async function meet() {
  nobody.hidden = true;
  for (const pointer of people) {
    pointer.classList.remove('nameless');
    pointer.style.marginLeft = '';
    turn(pointer);
  }
  if (calm.matches) {
    set(jonas, on(light, 0.14, 0.7));
    set(aylin, on(own, 0.14, 0.7));
    set(lotte, on(mugs, 0.66, 0.66));
    react(light, '👍');
    react(own, '❤️');
    return;
  }
  await time.wait(450);
  await Promise.all(works.map((work) => work()));
  // Afterwards they look around among the notes.
  for (const [index, pointer] of people.entries()) wander(pointer, index);
}

async function wander(pointer, index) {
  for (let step = 1; ; step += 1) {
    await time.wait(2200 + index * 700);
    await go(pointer, on(cards[(index * 3 + step * 5) % cards.length], 0.62, 0.66));
  }
}

function arrive() {
  for (const [index, card] of late.entries()) {
    setTimeout(() => {
      card.classList.remove('away');
      show();
    }, 900 + index * 1100);
  }
}

const text = own.querySelector('.text');
try {
  text.contentEditable = 'plaintext-only';
} catch {
  text.contentEditable = 'true';
}
text.role = 'textbox';
text.ariaLabel = round.dataset.own;
text.spellcheck = false;
text.addEventListener('beforeinput', (event) => {
  const added = event.data?.length ?? 0;
  if (added > 0 && text.textContent.length + added > 70) event.preventDefault();
});

button.addEventListener('click', () => {
  isRevealed = !isRevealed;
  for (const card of late) card.classList.remove('away');
  show();
  if (isRevealed) meet();
  else gather();
  spoken.textContent = count.textContent;
});
view.addEventListener('change', show);
let isHeld = false;
halt.addEventListener('click', () => {
  isHeld = !isHeld;
  time.hold(isHeld);
  halt.textContent = isHeld ? halt.dataset.go : halt.dataset.pause;
});
button.hidden = false;
if (!calm.matches) {
  for (const card of late) card.classList.add('away');
  const seen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    seen.disconnect();
    arrive();
  }, { threshold: 0.4 });
  seen.observe(round);
}
show();
gather();
// The notes start with their back up. Only later turns are to be seen.
requestAnimationFrame(() => requestAnimationFrame(() => round.classList.add('ready')));
