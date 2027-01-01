// The sample board on the start page: real text in every language instead of a picture for each.
// Places count in a picture of 1600 by 900. The styles follow from them, so both are written together.

const paths = {
  add: 'M10 4.5v11M4.5 10h11',
  all: 'M4 7.4V5.2A1.2 1.2 0 0 1 5.2 4h2.2M12.6 4h2.2A1.2 1.2 0 0 1 16 5.2v2.2M16 12.6v2.2a1.2 1.2 0 0 1-1.2 1.2h-2.2M7.4 16H5.2A1.2 1.2 0 0 1 4 14.8M8.2 8.2h3.6v3.6H8.2z',
  comment: 'M12.6 15H9l-3.6 2.4V15a2 2 0 0 1-2-2V6.6a2 2 0 0 1 2-2h9.2a2 2 0 0 1 2 2V13',
  connect: 'M7 13.6a2.2 2.2 0 1 1-.7-.7M6.8 13.2l6.4-6.4M16.5 5a2.2 2.2 0 1 1-1.3-1.2',
  frame: 'M16.5 9V5.2A1.2 1.2 0 0 0 15.3 4H4.7a1.2 1.2 0 0 0-1.2 1.2v9.6A1.2 1.2 0 0 0 4.7 16H13M3.5 7h13',
  hand: 'M6.5 11V6.2a1.2 1.2 0 0 1 2.4 0V9.5M8.9 9V4.8a1.2 1.2 0 0 1 2.4 0V9M11.3 9V5.7a1.2 1.2 0 0 1 2.4 0v5.7c0 3-1.6 4.9-4.2 4.9-2 0-3-.9-3.9-2.5l-1.7-3a1.1 1.1 0 0 1 1.9-1.1l.7 1.2',
  handle: 'M8 5.5h.01M12 5.5h.01M8 10h.01M12 10h.01M8 14.5h.01M12 14.5h.01',
  help: 'M7.3 7.4a2.7 2.7 0 1 1 3.9 2.7c-.8.4-1.2.9-1.2 1.8M10 14.6v.1',
  laser: 'M3.8 16.2l6.2-6.2M14.7 7.6a2 2 0 1 0-1.5 1.6M12.8 2.9v1.2M17.1 7.2h-1.2M15.9 4.1l-.9.9',
  list: 'M8 5.5h8M8 10h8M8 14.5h5M4.4 5.5h.01M4.4 10h.01M4.4 14.5h.01',
  minus: 'M4.5 10h11',
  more: 'M5 10h.01M10 10h.01M15 10h.01',
  pen: 'M4 16.2l1-3.8L13.6 3.8a1.6 1.6 0 0 1 2.3 0l.4.4a1.6 1.6 0 0 1 0 2.3L7.8 15M12 5.4l2.8 2.8',
  pointers: 'M4 3.8l2.9 9.8 1.9-4.2 4.2-1.9zM11 13.2h4.4v3H11z',
  redo: 'M15.5 8.2H8.3a4 4 0 0 0 0 8h2.2M12.7 5.2l3 3-3 3',
  room: 'M10 3.5v2M10 9v2M10 14.5v2M6.8 7l-3 3 3 3M13.2 7l3 3-3 3M3.8 10h3.4M12.8 10h3.4',
  search: 'M13.2 5.7a5 5 0 1 0 .9 4.7M12.8 12.8l3.7 3.7',
  select: 'M5 3.8l3.4 11.8 2.2-4.9 4.9-2.2z',
  shape: 'M16.5 9V6.3A1.3 1.3 0 0 0 15.2 5H4.8a1.3 1.3 0 0 0-1.3 1.3v7.4A1.3 1.3 0 0 0 4.8 15H13',
  share: 'M10 6.2a3 3 0 1 0 .2 2M2.4 16.2c0-2.8 2-4.4 4.8-4.4 2.2 0 3.8.9 4.5 2.5M15.4 6.4v4.8M13 8.8h4.8',
  text: 'M4.5 6.3V4.5h11v1.8M10 4.5v11M8 15.5h4',
  undo: 'M4.5 8.2h7.2a4 4 0 0 1 0 8H9.5M7.3 5.2l-3 3 3 3',
  workshop: 'M14.4 7.3a6 6 0 1 0 1.5 2.9M10 7.6v3.5l2.3 1.4M8.4 3h3.2',
};
const icon = (name) => `<svg class="icon" viewBox="0 0 20 20"><path d="${paths[name]}"/></svg>`;

const people = {
  mira: 'Mira Sandhoff',
  aylin: 'Aylin Torun',
  jonas: 'Jonas Perlich',
  lotte: 'Lotte Winkelried',
};
const firstName = (person) => people[person].split(' ')[0];
/** A person as a circle with their initials, in a ring of their colour. */
const figure = (person) =>
  `<svg class="figure is-${person}" viewBox="0 0 36 36"><circle cx="18" cy="18" r="17.5"/><circle class="gap" cx="18" cy="18" r="16"/><circle class="disc" cx="18" cy="18" r="15"/><text x="18" y="18">${people[person].replace(/(\p{L})\S*\s*/gu, '$1')}</text></svg>`;

/** Rough widths of the letters of the typeface, in parts of the font size. */
function widthOf(letter) {
  // Marks stand above or below their letter.
  if (/\p{Mn}/u.test(letter)) return 0;
  if (/[\p{Script=Han}\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}、。「」（），：？！]/u.test(letter)) return 1;
  if (/[\p{Script=Devanagari}\p{Script=Bengali}]/u.test(letter)) return 0.68;
  if (/[жмфшщыюЖМФШЩЫЮωμΩΜ]/.test(letter)) return 0.88;
  if (/[iljtfrI.,:;'’!|()\s]/.test(letter)) return 0.33;
  if (/[mwMW]/.test(letter)) return 0.88;
  if (/\p{Lu}/u.test(letter)) return 0.7;
  return 0.58;
}
export const lengthOf = (text) => [...text].reduce((sum, letter) => sum + widthOf(letter), 0);

/** The pieces between which a line can end. Some languages write their words without spaces. */
function wordsOf(text, code) {
  const segmenter = new Intl.Segmenter(code, { granularity: 'word' });
  return text.split(' ').flatMap((word) => {
    if (!/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u.test(word)) return [{ word, gap: 0.33 }];
    return [...segmenter.segment(word)].map(({ segment }, index) => ({ word: segment, gap: index === 0 ? 0.33 : 0 }));
  });
}

/** Lines a text takes, with the width of the box in parts of the font size. */
function linesOf(words, width) {
  let lines = 1;
  let filled = 0;
  for (const { word, gap } of words) {
    const length = lengthOf(word);
    if (length > width) return Infinity;
    const wanted = filled === 0 ? length : filled + gap + length;
    if (wanted > width) lines += 1;
    filled = wanted > width ? length : wanted;
  }
  return lines;
}

const sizes = [55, 48, 42, 36, 30, 26, 24, 22, 20, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7];
/** The largest size in which a text fits, as the board does it with its notes. */
function fit(text, { code, letters }, width, height, largest) {
  const line = letters.includes('high') ? 1.28 * 1.2 : 1.28;
  const words = wordsOf(text, code);
  const size = sizes.find((each) => each <= largest && linesOf(words, width / each) * each * line <= height);
  if (size === undefined) throw new Error(`There is no room for “${text}” on the sample board`);
  return size;
}

const round = (value) => Number(value.toFixed(1));
/** From the units of the board to those of the picture. */
const onBoard = (x, y) => [round(64 + x * 0.66), round(104 + y * 0.66)];

/** A smooth line through all points, as if drawn by hand. */
function stroke(points) {
  const at = points.map(([x, y]) => onBoard(x, y));
  const get = (index) => at[Math.min(Math.max(index, 0), at.length - 1)];
  const bends = at.slice(1).map((end, index) => {
    const [before, start, after] = [get(index - 1), get(index), get(index + 2)];
    const first = [0, 1].map((axis) => round(start[axis] + (end[axis] - before[axis]) / 6));
    const second = [0, 1].map((axis) => round(end[axis] - (after[axis] - start[axis]) / 6));
    return `C${[...first, ...second, ...end].join(' ')}`;
  });
  return `M${at[0].join(' ')}${bends.join('')}`;
}

const pointingRight = (x, y) => `M${x - 8} ${y - 4}L${x} ${y}L${x - 8} ${y + 4}`;
const pointingDown = (x, y) => `M${x - 4} ${y - 8}L${x} ${y}L${x + 4} ${y - 8}`;

/** Gives the sample board in one language. The styles are the same for all of them. */
export function scene({ code, letters, texts }, escape) {
  const places = [];
  const t = (key) => texts[`scene${key}`];
  const written = (text, width, height, largest) =>
    `<span class="f-${fit(text, { code, letters }, width, height, largest)}">${escape(text)}</span>`;

  /** A part with a place of its own. */
  function part(kind, [x, y, width, height], content) {
    const place = [x, y, width, height].map(round).join();
    if (!places.includes(place)) places.push(place);
    return `<div class="part at-${places.indexOf(place)} ${kind}">${content}</div>`;
  }
  /** Text as large as it can be. The padding counts on both sides. */
  function words(kind, place, text, largest, padding = 0) {
    const [, , width, height] = place;
    return part(kind, place, written(text, width - 2 * padding, height, largest));
  }

  const heading = (x, y, key) => words('heading', [...onBoard(x, y), 480, 25], t(key), 18);
  // The same calendar and digits as in the texts and demos.
  const locale = `${code}-u-ca-gregory-nu-latn`;
  const day = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });
  const percent = new Intl.NumberFormat(locale, { style: 'percent' }).format(0.66);

  const note = (key, person, look, x, y) =>
    part(`paper ${look}`, [...onBoard(x, y), 132, 132], `${written(t(key), 112, 98, 26)}<small>${people[person]}</small>`);
  const box = (key, color, place, largest = 12) => words(`box ${color}`, place, t(key), largest, 6);
  const card = (key, look, x, y, foot, person) => {
    const by = person ? figure(person) : '';
    return part(`card ${look}`, [x, y, 138, 73], `${written(t(key), 120, 42, 11)}<small>${foot}${by}</small>`);
  };
  const column = (key, x) => part('column', [x, 399, 153, 207], written(t(key), 137, 16, 11));
  const topic = (key, color, place) => words(`topic ${color}`, place, t(key), 11, 7);
  const tag = (person, x, y) => part(`tag is-${person}`, [x, y, 120, 20], `<span>${people[person]}</span>`);
  const pointer = (person, x, y) =>
    part(`hand is-${person}`, [x, y, 20, 20], '<svg viewBox="0 0 20 22"><path d="M2 2l15 7-6.5 2.5L7 18z"/></svg>') +
    tag(person, x + 11, y + 17);
  const tool = (key, picture, kind = 'tool') => `<span class="${kind}">${picture}${written(t(key), 96, 16, 12)}</span>`;

  const table = [
    [t('What'), t('Much'), t('Who')],
    [t('Soup'), t('SoupMuch'), firstName('lotte')],
    [t('Cake'), t('CakeMuch'), firstName('jonas')],
    [t('Drink'), t('DrinkMuch'), firstName('mira')],
  ];
  const flow = [[823, 862.6], [981.4, 1023.6], [1164.8, 1220.3], [1345.7, 1385.3]]
    .map(([from, to]) => `M${from} 184.5H${to}${pointingRight(to, 184.5)}`)
    .join('');
  const lines = [
    ['ink', `${flow}M1094.2 234.7V276.9${pointingDown(1094.2, 276.9)}`],
    ['brick', 'M136 679.5H162M252 679.5H280'],
    ['petrol', 'M378 679.5C396 679.5 390 661.5 408 661.5M478 661.5C490 661.5 488 643 500 643M478 661.5C490 661.5 488 679.5 500 679.5'],
    ['green', 'M378 679.5C396 679.5 390 716.5 408 716.5'],
  ];
  const drawn = [
    [[440, 300], [470, 236], [560, 222], [650, 240], [672, 350], [650, 452], [540, 468], [446, 440], [428, 350], [452, 262], [500, 232]],
    [[776, 336], [764, 372], [728, 392], [692, 392]],
    [[712, 376], [690, 392], [714, 410]],
  ];
  const done = '<svg class="tick" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9"/><path d="M6 10.4l2.8 2.8 5.4-6"/></svg>';
  const sign =
    '<svg class="sign" viewBox="0 0 64 64"><g transform="rotate(-4 32 32)"><path class="sheet-front" d="M5 15Q5 6 14 6L38 6 58 26 58 50Q58 59 49 59L14 59Q5 59 5 50Z"/><path class="corner" d="M38.4 6L58 25.6L43.4 25.6Q38.4 25.6 38.4 20.6Z"/><circle class="eye" cx="19.5" cy="39" r="7.6"/><circle class="eye" cx="42" cy="39" r="7.6"/><circle class="pupil" cx="22" cy="36.8" r="3.9"/><circle class="pupil" cx="44.5" cy="36.8" r="3.9"/></g></svg>';

  const parts = [
    `<svg class="strokes" viewBox="0 0 1600 900">${lines.map(([color, path]) => `<path class="${color}" d="${path}"/>`).join('')}</svg>`,
    words('title', [...onBoard(0, 0), 600, 72], t('Title'), 55),
    words('subtitle', [...onBoard(4, 112), 600, 23], t('Subtitle'), 17),
    heading(4, 196, 'Bring'),
    note('Toaster', 'mira', 'straw', 0, 252),
    note('Lamp', 'aylin', 'straw right', 222, 260),
    note('Music', 'jonas', 'salmon left', 446, 248),
    note('Jeans', 'aylin', 'mint left', 8, 480),
    note('Radio', 'jonas', 'straw', 230, 486),
    note('Bikes', 'mira', 'sky right', 452, 478),
    note('Clock', 'lotte', 'lilac right', 690, 476),
    `<svg class="strokes" viewBox="0 0 1600 900"><path class="pen" d="${drawn.map(stroke).join('')}"/></svg>`,
    words('scrawl', [...onBoard(712, 262), 136, 44], t('Help'), 16),
    part('pin', [492, 238, 32, 28], '2'),
    part('pin', [653, 388, 32, 28], '1'),
    heading(980, 0, 'Flow'),
    box('Arrive', 'blank oval', [710.8, 156.8, 112.2, 55.4]),
    box('Say', 'mist', [862.6, 152.8, 118.8, 63.4]),
    words('box straw diamond', [1023.6, 134.4, 141.2, 100.3], t('Saved'), 12, 30),
    box('Repair', 'mint', [1220.3, 152.8, 125.4, 63.4]),
    box('Test', 'mint', [1385.3, 152.8, 112.2, 63.4]),
    box('Parts', 'sand', [1031.6, 276.9, 125.4, 55.4]),
    words('caption', [1174, 176, 34, 16], t('Yes'), 11),
    words('caption', [1077, 248, 34, 16], t('No'), 11),
    part('kanban', [710.8, 365.4, 491, 248], written(t('Before'), 470, 18, 13)),
    column('Open', 719),
    column('Doing', 880),
    column('Done', 1041),
    card('Chairs', 'straw', 726, 428, day.format(Date.UTC(2027, 0, 8)), 'aylin'),
    card('Numbers', 'white', 726, 509, day.format(Date.UTC(2027, 0, 14))),
    card('Screws', 'white chosen', 887.5, 428, '', 'jonas'),
    card('Sewing', 'lilac', 887.5, 509, day.format(Date.UTC(2027, 0, 12)), 'mira'),
    card('Key', 'white', 1048.5, 428, done, 'mira'),
    tag('jonas', 888, 402),
    words('plan-name', [1220.3, 278, 316, 19], t('Plan'), 13),
    part('plan', [1220.3, 302, 316.8, 311.5], ''),
    box('Electrical', 'straw', [1236.2, 317.8, 136, 136], 13),
    box('Wood', 'sand', [1382.7, 317.8, 138.6, 85.8], 13),
    box('Textiles', 'lilac', [1382.7, 414.2, 138.6, 85.8], 13),
    box('Wheels', 'sky', [1236.2, 464.4, 136, 72.6], 13),
    box('Coffee', 'salmon', [1236.2, 550.2, 198, 47.5], 13),
    box('Door', 'white', [1444.7, 550.2, 76.6, 47.5], 13),
    heading(980, 812, 'Counter'),
    part('table-part', [710.8, 672.9, 475.2, 121.6], table.flat().map((cell) => written(cell, 144, 28, 11)).join('')),
    topic('Gardens', 'brick', [52, 665, 84, 29]),
    topic('Mouth', 'brick', [162, 665, 90, 29]),
    topic('Tell', 'ink', [280, 665, 98, 29]),
    topic('Posters', 'petrol', [408, 647, 70, 29]),
    topic('Newspaper', 'green', [408, 702, 100, 29]),
    topic('Stairs', 'petrol', [500, 628, 96, 29]),
    topic('Bakery', 'petrol', [500, 665, 96, 29]),
    pointer('aylin', 572, 221),
    pointer('lotte', 1390, 515),
    pointer('jonas', 1004, 586),
    part('head', [0, 0, 1600, 56], [
      sign,
      `<span class="name"><b>${escape(t('Title'))}</b><small>${escape(t('Place'))}</small></span><small>${escape(t('State'))}</small>`,
      `<span class="crowd">${Object.keys(people).map(figure).join('')}<small>${escape(t('You'))}</small></span>`,
      `<span class="push">${icon('workshop')}${escape(t('Workshop'))}</span>`,
      ...['comment', 'pointers', 'search', 'list'].map(icon),
      `<span class="push">${icon('share')}${escape(t('Share'))}</span>`,
      icon('more'),
      `<span class="me">${figure('mira')}</span>`,
    ].join('')),
    part('tools-part', [248, 816, 1104, 72], `<span class="group">${[
      icon('handle'),
      tool('Select', icon('select'), 'tool on'),
      tool('Hand', icon('hand')),
      tool('Note', '<i></i>'),
      tool('Text', icon('text')),
      tool('Shape', icon('shape')),
      tool('Connector', icon('connect')),
      tool('Frame', icon('frame')),
      tool('Pen', icon('pen')),
      tool('Room', icon('room')),
      tool('Laser', icon('laser')),
      tool('Comment', icon('comment')),
      tool('More', icon('add')),
      '<span class="rule"></span>',
      ...['undo', 'redo', 'help'].map(icon),
    ].join('')}</span>`),
    part('zoom', [1368, 816, 220, 72], `${['all', 'minus'].map(icon).join('')}<span>${percent}</span>${icon('add')}`),
  ];

  const styles = [
    ...places.map((place, index) => {
      const [x, y, width, height] = place.split(',');
      return `.at-${index} { --x: ${x}; --y: ${y}; --w: ${width}; --h: ${height}; }`;
    }),
    ...sizes.map((size) => `.f-${size} { --f: ${size}; }`),
  ].join('\n');
  return {
    html: `              <div class="scene" role="img" aria-label="${escape(texts.boardAlt)}">\n${parts.map((each) => `                ${each}\n`).join('')}              </div>`,
    styles: `/* Written by source/build.mjs from the places in source/scene.mjs. */\n${styles}\n`,
  };
}
