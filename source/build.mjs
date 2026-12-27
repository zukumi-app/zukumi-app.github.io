// Writes the finished pages: node source/build.mjs
// A new language needs only a file with its texts in source/texts, named after its code.
// The legal notice comes from imprint-source.txt in a folder above: name and address, last the e-mail address.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

/** Links for search engines and previews have to be absolute, all others are relative. */
const site = 'https://zukumi.app/';
const repository = 'https://github.com/zukumi-app/zukumi';
/** The released version. No other place names it. */
const version = '0.1.0';
const licence = 'Apache-2.0';
const statement =
  'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement';
const source = 'en';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const write = (path, content) => writeFileSync(new URL(`../${path}`, import.meta.url), content);
const escape = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

function fill(template, values) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, name) => {
    if (values[name] === undefined) throw new Error(`Nothing to fill in for ${name}`);
    return values[name];
  });
}

/** Gives every sentence of a heading its own element, so that a line can end between them. */
const sentences = (html) =>
  html.replace(/<h2>([^<]+[.:?] [^<]+)<\/h2>/g, (_, text) =>
    `<h2>${text.split(/(?<=[.:?]) /).map((each) => `<span>${each}</span>`).join(' ')}</h2>`);

/** Keeps the last two words and numbers with their unit together, so that nothing stands alone on a line. */
const keepTogether = (html) =>
  html.replace(/(<(p|li|dd|h2|h3|figcaption)\b[^>]*>)([^<]+)(?=<\/\2>)/g, (_, tag, _name, text) => {
    const words = text.split(' ');
    const isLong = words.length > 5 && words.at(-1).length <= 14;
    const kept = isLong ? `${words.slice(0, -1).join(' ')}\u00a0${words.at(-1)}` : text;
    return tag + kept.replace(/(\d) (?=\p{L})/gu, '$1\u00a0');
  });

const codes = readdirSync(new URL('texts', import.meta.url))
  .filter((name) => name.endsWith('.json'))
  .map((name) => name.slice(0, -'.json'.length))
  .sort((one, other) => (other === source) - (one === source) || one.localeCompare(other));

const languages = codes.map((code) => {
  const name = new Intl.DisplayNames(code, { type: 'language' }).of(code);
  return {
    code,
    name: name.charAt(0).toLocaleUpperCase(code) + name.slice(1),
    dir: new Intl.Locale(code).getTextInfo().direction,
    path: code === source ? '' : `${code}/`,
    texts: JSON.parse(read(`texts/${code}.json`)),
  };
});

const [first] = languages;
const expected = Object.keys(first.texts).sort().join();
for (const { code, texts } of languages) {
  if (Object.keys(texts).sort().join() !== expected) {
    throw new Error(`The texts of ${code} do not have the same keys as those of ${source}`);
  }
  const empty = Object.keys(texts).find((key) => texts[key].trim() === '');
  if (empty !== undefined) throw new Error(`The text ${empty} of ${code} is empty`);
}

/** Lies outside of the website, so that it is never published as a file. */
function imprintFile(folder = new URL('../../', import.meta.url)) {
  const file = new URL('imprint-source.txt', folder);
  if (existsSync(file)) return file;
  if (folder.pathname === '/') throw new Error('There is no imprint-source.txt above the website');
  return imprintFile(new URL('../', folder));
}
const lines = readFileSync(imprintFile(), 'utf8')
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line !== '');
const mail = lines.find((line) => line.includes('@'));
const imprint = lines.filter((line) => line !== mail);
if (mail === undefined || imprint.length < 3) {
  throw new Error('The legal notice needs a name, an address and an e-mail address');
}

/** Keeps an address readable without scripts, but hides it from crawlers that only search the source. */
const spelled = (text) =>
  [...text]
    .map((sign) => `&#${sign.codePointAt(0)};`)
    .join('')
    .replace(/&#(?:46|64);/g, '<!-- -->$&<!-- -->');

const link = (href, text) => `<a href="${href}">${text}</a>`;
const hashOf = (text) => `sha256-${createHash('sha256').update(text).digest('base64')}`;

/** Sends browsers to their language, only from the start page in the source language. */
const script = read('language.js')
  .trim()
  .replace(
    '{{paths}}',
    JSON.stringify(Object.fromEntries(languages.map(({ code, path }) => [code, path]))),
  );

/** Widths of the pictures, largest first. The largest is for looking at a part of it. */
const pictures = {
  board: { width: 1600, height: 900, widths: [4800, 2400, 1600, 1000], sizes: '90vw' },
};
function pictureOf(name, language, up, alt, indent) {
  const { width, height, widths, sizes } = pictures[name];
  const file = (scheme, size, type) => `${up}img/${name}-${language}-${scheme}-${size}.${type}`;
  const sources = ['dark', 'light'].map((scheme) => {
    const set = widths.map((size) => `${file(scheme, size, 'avif')} ${size}w`).join(', ');
    const media = scheme === 'dark' ? ' media="(prefers-color-scheme: dark)"' : '';
    return `<source type="image/avif" srcset="${set}" sizes="${sizes}"${media} width="${width}" height="${height}">`;
  });
  return [
    '<picture>',
    ...sources.map((source) => `  ${source}`),
    `  <img src="${file('light', widths.at(-2), 'webp')}" alt="${alt}" width="${width}" height="${height}" loading="lazy">`,
    '</picture>',
  ]
    .map((line) => ' '.repeat(indent) + line)
    .join('\n');
}

/** Every page in every language. The legal notice stays out of search engines. */
const pages = {
  home: { folder: () => '', meta: read('home-meta.html') },
  legal: {
    folder: (texts) => `${texts.legalPath}/`,
    meta: '    <meta name="robots" content="noindex">',
  },
  privacy: { folder: (texts) => `${texts.privacyPath}/`, meta: '' },
};
const scripts = {
  home: read('demos.html'),
  legal: '    <script src="{{up}}mail.js" defer></script>',
};
const pathOf = (page, { path, texts }) => path + pages[page].folder(texts);

for (const [page, { meta }] of Object.entries(pages)) {
  const alternates = [...languages, { ...first, code: 'x-default' }]
    .map(
      (language) =>
        `    <link rel="alternate" hreflang="${language.code}" href="${site}${pathOf(page, language)}">`,
    )
    .join('\n');

  for (const language of languages) {
    const { code, dir, texts } = language;
    const path = pathOf(page, language);
    const up = '../'.repeat(path.split('/').length - 1);
    // The anchor tells the start page that this language was chosen, so it does not send anybody away.
    const to = (target, other = language) => {
      const anchor = target === 'home' && other === first ? `#${source}` : '';
      return `${up}${pathOf(target, other)}${anchor}` || './';
    };
    const values = Object.fromEntries(
      Object.entries(texts).map(([key, text]) => [key, escape(text)]),
    );
    Object.assign(values, {
      lang: code,
      dir,
      up,
      site,
      repository,
      alternates,
      address: site + path,
      home: to('home'),
      legalHref: to('legal'),
      privacyHref: to('privacy'),
      title: page === 'home' ? values.title : `${values[`${page}Title`]} – Zukumi`,
      status: values.status
        .replace('{version}', version)
        .replace('{missing}', link('#missing', values.statusMissing)),
      boardPicture: pictureOf('board', code, up, values.boardAlt, 10),
      script: page === 'home' && language === first ? `    <script>${script}</script>` : '',
      scriptRule: `; script-src 'self'${page === 'home' && language === first ? ` '${hashOf(script)}'` : ''}`,
      demos: scripts[page]?.replaceAll('{{up}}', up).trimEnd() ?? '',
      chapters:
        page === 'home'
          ? fill(read('chapters.html'), values)
          : '',
      switch: languages
        .map((other) => {
          const current = other.code === code ? ' aria-current="page"' : '';
          return `          <li><a href="${to(page, other)}" lang="${other.code}" hreflang="${other.code}"${current}>${other.name}</a></li>`;
        })
        .join('\n'),
      free: values.free.replace('{licence}', licence),
      licence: values.licence.replace('{apache}', link(`${repository}/blob/main/LICENSE`, licence)),
      typeface: values.typeface.replace('{ofl}', link(`${up}fonts/OFL.txt`, 'SIL Open Font License 1.1')),
      hostingMore: values.hostingMore.replace('{statement}', link(statement, values.statement)),
      rightsContact: values.rightsContact.replace('{legal}', link(to('legal'), values.legalTitle)),
    });
    if (page === 'legal') {
      values.imprint = imprint.map(escape).join('<br>');
      values.mail = spelled(mail);
    }
    values.meta = fill(meta, values);
    values.content = fill(read(`${page}.html`), values);
    if (path !== '') mkdirSync(new URL(`../${path}`, import.meta.url), { recursive: true });
    const html = fill(read('page.html'), values).replace(/\n\n(?=    <)/g, '\n');
    write(`${path}index.html`, keepTogether(sentences(html)));
  }
}

// Answers for every missing address, at any depth, so its links start at the root and everything else is inside.
const style = read('not-found.css');
const picture = (path) =>
  `data:image/svg+xml;base64,${Buffer.from(read(path)).toString('base64')}`;
write(
  '404.html',
  fill(read('not-found.html'), {
    lang: first.code,
    dir: first.dir,
    start: `/#${source}`,
    style,
    styleHash: hashOf(style),
    icon: picture('../img/favicon.svg'),
    pictureLight: picture('mascot-search-light.svg'),
    pictureDark: picture('mascot-search-dark.svg'),
    notFound: escape(first.texts.notFound),
    toStart: escape(first.texts.toStart),
    others: languages
      .slice(1)
      .map(
        ({ code, dir, path, texts }) => `      <div lang="${code}" dir="${dir}">
        <p>${escape(texts.notFound)}</p>
        <p>${link(`/${path}`, escape(texts.toStart))}</p>
      </div>`,
      )
      .join('\n'),
  }),
);
console.log(`Written: ${languages.map(({ code }) => code).join(', ')} and 404`);
