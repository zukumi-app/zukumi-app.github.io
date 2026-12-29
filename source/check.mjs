// Finds what is wrong with the texts of a language. The build stops at every problem.
// For some languages alone: node source/check.mjs pl cs
import { readFileSync, readdirSync } from 'node:fs';
import process, { argv } from 'node:process';
import { pathToFileURL } from 'node:url';
import { lengthOf, scene } from './scene.mjs';

/** The demos count no further than this. */
export const countable = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const highScripts = ['Arab', 'Beng', 'Deva', 'Hans', 'Hant', 'Jpan', 'Kore', 'Thai'];
const scriptOf = (code) => new Intl.Locale(code).maximize().script;

/** Figtree has Latin letters only, and not all that Vietnamese needs. High letters need more room between the lines. */
export function lettersOf(code) {
  const script = scriptOf(code);
  if (code === 'vi' || highScripts.includes(script)) return 'system high';
  return script === 'Latn' ? 'figtree' : 'system';
}

const letterOf = {
  Arab: /\p{Script=Arabic}/u,
  Beng: /\p{Script=Bengali}/u,
  Cyrl: /\p{Script=Cyrillic}/u,
  Deva: /\p{Script=Devanagari}/u,
  Grek: /\p{Script=Greek}/u,
  Hans: /\p{Script=Han}/u,
  Hant: /\p{Script=Han}/u,
  Hebr: /\p{Script=Hebrew}/u,
  Jpan: /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u,
  Kore: /\p{Script=Hangul}/u,
  Latn: /\p{Script=Latin}/u,
  Thai: /\p{Script=Thai}/u,
};

const navigation = ['navHidden', 'navLaw', 'navTogether', 'navOffline', 'navWorkshop', 'navAll', 'navFree', 'navMissing'];
/** With the name of the language they have to fit beside the logo in the narrowest window that shows them in a row, in parts of the font size. */
const navigationRoom = 61.5;
/** Whole sentences may grow more, nothing stands beside them. */
const isSentence = (text) => lengthOf(text) > 40;
/** Search engines cut off longer ones. */
const searchRoom = { title: 60, description: 160 };
/** Pieces of one text that several people write, so they begin and end with spaces on purpose. */
const isPiece = (key) => /^together(A|B|C|Aylin|Lotte|Jonas)$/.test(key);

/** Without a country, Portuguese would count as in Brazil. */
export const rulesOf = (code) => new Intl.PluralRules(code === 'pt' ? 'pt-PT' : code);

/** Texts that quote another one, letter by letter. */
const quotes = [
  ['keysTask', 'task1'],
  ['keysTask', 'taskDone'],
  ['keysSolved', 'task1'],
  ['saidStart', 'keysStart'],
  ['boardAlt', 'sceneTitle'],
  ['boardCaption', 'sceneTitle'],
];

const formsIn = (text) => (typeof text === 'string' ? { other: text } : text);
const placeholdersIn = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join(' ');

function checkOne({ code, texts }, languages) {
  const [source] = languages;
  const problems = [];
  const report = (key, problem) => problems.push(`${code} ${key}: ${problem}`);
  const known = Object.keys(source.texts);
  for (const key of known) if (!(key in texts)) report(key, 'is missing');
  for (const key of Object.keys(texts)) if (!known.includes(key)) report(key, 'does not exist in the source language');
  if (problems.length > 0) return problems;

  const rules = rulesOf(code);
  const needed = [...new Set(countable.map((number) => rules.select(number)))].sort();
  const isTranslated = code !== source.code;
  let same = 0;
  for (const key of known) {
    const [text, original] = [texts[key], source.texts[key]];
    if (typeof text !== typeof original) {
      report(key, 'has forms for numbers in one language only');
      continue;
    }
    if (typeof text === 'object') {
      if (Object.keys(text).sort().join() !== needed.join()) report(key, `needs exactly the forms ${needed.join(', ')}`);
      for (const [form, words] of Object.entries(text)) {
        const isForOne = countable.filter((number) => rules.select(number) === form).length === 1;
        if (!words.includes('{n}') && !isForOne) report(key, `the form ${form} stands for several numbers and needs {n}`);
        if (placeholdersIn(words).replace('{n}', '') !== '') report(key, `the form ${form} may only contain {n} once`);
      }
    } else if (placeholdersIn(text) !== placeholdersIn(original)) {
      report(key, `needs the placeholders ${placeholdersIn(original) || 'none'}`);
    }
    for (const words of Object.values(formsIn(text))) {
      if (words.trim() === '') report(key, 'is empty');
      if (words !== words.normalize('NFC')) report(key, 'is not in the normal form NFC');
      if (!isPiece(key) && words !== words.trim()) report(key, 'has a space at its edge');
      if (/ [:;!?»%]|« /.test(words)) report(key, 'has an ordinary space where the line must not end');
      if (/["'|<>]| {2}|\.\.\./.test(words)) report(key, 'has a straight quotation mark, a line, a bracket of code, two spaces or three dots');
    }
    if (!isTranslated) continue;
    const measures = languages.filter(({ isMeasure }) => isMeasure).flatMap(({ texts: other }) => Object.values(formsIn(other[key])));
    const longest = Math.max(...measures.map(lengthOf));
    const length = Math.max(...Object.values(formsIn(text)).map(lengthOf));
    const room = isSentence(formsIn(original).other) ? longest * 1.45 + 6 : longest * 1.3 + 3;
    if (length > room) report(key, `is ${Math.round(length)} wide, there is room for ${Math.round(room)}`);
    if (text === original) same += 1;
  }

  for (const [key, room] of Object.entries(searchRoom)) {
    const { length } = [...texts[key]];
    if (length > room) report(key, `has ${length} characters, search engines show about ${room}`);
  }

  const name = new Intl.DisplayNames(code, { type: 'language' }).of(code);
  const row = navigation.reduce((sum, key) => sum + lengthOf(texts[key]) + 1.33, lengthOf(name));
  if (row > navigationRoom) report('nav…', `all chapters and “${name}” together are ${Math.round(row)} wide, there is room for ${navigationRoom}`);

  const whole = ['togetherA', 'togetherAylin', 'togetherB', 'togetherLotte', 'togetherC', 'togetherJonas'].map((key) => texts[key]).join('');
  if (whole !== whole.trim() || / {2}| [.,]/.test(whole)) report('together…', `the pieces do not fit together: “${whole}”`);

  for (const [key, quoted] of quotes) {
    if (!texts[key].includes(texts[quoted])) report(key, `has to contain ${quoted} in the same words: “${texts[quoted]}”`);
  }

  if (isTranslated) {
    const all = Object.values(texts).flatMap((text) => Object.values(formsIn(text))).join('').replaceAll(/\{\w+\}/g, '');
    const letters = all.match(/\p{L}/gu) ?? [];
    const share = letters.filter((letter) => letterOf[scriptOf(code)].test(letter)).length / letters.length;
    if (share < 0.75) report('all texts', `only ${Math.round(share * 100)} % of the letters belong to the script of the language`);
    if (same > known.length * 0.12) report('all texts', `${same} are the same as in the source language`);
  }
  try {
    scene({ code, letters: lettersOf(code), texts }, (text) => text);
  } catch (problem) {
    report('scene…', problem.message);
  }
  return problems;
}

/** Everything that is wrong, one line for each problem. The source language comes first in the list. */
export function check(languages, translated) {
  const [source] = languages;
  const measured = languages.map((language) => ({ ...language, isMeasure: ['en', 'de'].includes(language.code) }));
  const changed = Object.keys(source.texts)
    .filter((key) => JSON.stringify(source.texts[key]) !== JSON.stringify(translated[key]))
    .map((key) => `${key}: changed in ${source.code}. Update it in all languages, then copy the new text to source/translated.json`);
  return [...changed, ...measured.flatMap((language) => checkOne(language, measured))];
}

const alternatesIn = (markup) =>
  [...markup.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(([, code, href]) => `${code} ${href}`).join('\n');

/** What search engines would misunderstand in the finished pages and in the list of them, one line for each problem. */
export function checkSearch(pages, sitemap) {
  const listed = new Map(
    [...sitemap.matchAll(/<url>.*?<loc>([^<]+)<\/loc>.*?<\/url>/gs)].map(([entry, address]) => [address, alternatesIn(entry)]),
  );
  const problems = [];
  const addresses = new Set();
  for (const [path, html] of pages) {
    const address = html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
    addresses.add(address);
    const isListed = listed.has(address);
    if (isListed === html.includes('<meta name="robots" content="noindex">')) {
      problems.push(`${path || '/'}: ${isListed ? 'stays out of search engines, but is in the sitemap' : 'is missing in the sitemap'}`);
    }
    if (isListed && listed.get(address) !== alternatesIn(html)) problems.push(`${path || '/'}: names other languages than the sitemap`);
    for (const [, facts] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
      try {
        JSON.parse(facts);
      } catch (problem) {
        problems.push(`${path || '/'}: the structured data cannot be read, ${problem.message}`);
      }
    }
  }
  for (const address of listed.keys()) if (!addresses.has(address)) problems.push(`${address}: is in the sitemap, but there is no such page`);
  return problems;
}

if (import.meta.url === pathToFileURL(argv[1]).href) {
  const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
  const wanted = argv.slice(2);
  const codes = readdirSync(new URL('texts', import.meta.url)).map((name) => name.replace('.json', ''));
  const chosen = codes.filter((code) => wanted.length === 0 || ['en', 'de', ...wanted].includes(code));
  const languages = chosen
    .sort((one, other) => (other === 'en') - (one === 'en'))
    .map((code) => ({ code, texts: read(`texts/${code}.json`) }));
  const problems = check(languages, read('translated.json'));
  console.log(problems.length === 0 ? `Nothing wrong with ${chosen.join(', ')}` : problems.join('\n'));
  process.exitCode = problems.length === 0 ? 0 : 1;
}
