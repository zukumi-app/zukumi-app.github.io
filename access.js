// What another person sees with each right, and how long deleted things stay.
const access = document.querySelector('.access');
const choice = access.querySelector('fieldset');
const history = access.querySelector('ol');
const spoken = access.querySelector('.spoken');
const time = new Intl.DateTimeFormat(document.documentElement.lang, { hour: 'numeric', minute: '2-digit' });
const longestHistory = 4;

function record(text) {
  const [line, by] = ['li', 'span'].map((tag) => document.createElement(tag));
  by.textContent = history.dataset.by.replace('{time}', time.format(new Date()));
  line.append(text, by);
  history.prepend(line);
  while (history.children.length > longestHistory) history.lastElementChild.remove();
}

choice.addEventListener('change', ({ target }) => {
  access.dataset.right = target.value;
  record(target.dataset.history);
  spoken.textContent = target.dataset.history;
});
choice.hidden = false;

const keep = document.querySelector('.keep');
const slider = keep.querySelector('input');
const shown = keep.querySelector('output');
const rows = [...keep.querySelectorAll('li')].map((row) => ({
  row,
  days: Number(row.dataset.days),
  end: row.querySelector('b'),
  stays: row.querySelector('b').textContent,
}));

function age() {
  const day = Number(slider.value);
  shown.textContent = keep.dataset.day.replace('{n}', String(day));
  slider.setAttribute('aria-valuetext', shown.textContent);
  keep.style.setProperty('--day', String(day));
  for (const { row, days, end, stays } of rows) {
    const isGone = day >= days;
    row.classList.toggle('gone', isGone);
    end.textContent = isGone ? keep.dataset.gone : stays;
  }
}
slider.addEventListener('input', age);
keep.querySelector('.days').hidden = false;
// Browsers may bring back the last choices.
access.dataset.right = choice.querySelector(':checked').value;
age();
