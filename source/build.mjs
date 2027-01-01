// Writes the finished pages: node source/build.mjs
// A new language needs a file with its texts in source/texts, named after its code. source/check.mjs says what is wrong with it.
// What only exists in the languages people have read is in source/originals: the legal notice, privacy and the missing page.
// source/translated.json holds the English texts the translations were made from.
// The legal notice comes from imprint-source.txt in a folder above: name and address, last the e-mail address.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { check, checkSearch, countable, lettersOf, rulesOf } from './check.mjs';
import { scene } from './scene.mjs';

/** Links for search engines and previews have to be absolute, all others are relative. */
const site = 'https://zukumi.app/';
const repository = 'https://github.com/zukumi-app/zukumi';
/** The released version. No other place names it. */
const version = '0.3.0';
const licence = 'Apache-2.0';
const statement =
  'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement';
const source = 'en';
/** The pictures of the application show these languages. All others get the source language. */
const pictured = ['de', source];
/** The languages of the application, not those of this website. */
const spoken = ['ar', 'de', 'en', 'es', 'fr', 'hi', 'it', 'ja', 'pt', 'ru', 'zh-Hans'];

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

/** Keeps the last two words and numbers with their unit together, so that nothing stands alone on a line. */
const keepTogether = (html) =>
  html.replace(/(<(p|li|dd|h2|h3|figcaption)\b[^>]*>)([^<]+)(?=<\/\2>)/g, (_, tag, _name, text) => {
    const words = text.split(' ');
    const isLong = words.length > 5 && words.at(-1).length <= 14;
    const kept = isLong ? `${words.slice(0, -1).join(' ')}\u00a0${words.at(-1)}` : text;
    return tag + kept.replace(/(\d) (?=\p{L})/gu, '$1\u00a0');
  });

const textsIn = (folder) =>
  new Map(
    readdirSync(new URL(folder, import.meta.url))
      .filter((name) => name.endsWith('.json'))
      .map((name) => [name.slice(0, -'.json'.length), JSON.parse(read(`${folder}/${name}`))]),
  );
const originals = textsIn('originals');
const collator = new Intl.Collator(source);

const languages = [...textsIn('texts')]
  .map(([code, texts]) => {
    const name = new Intl.DisplayNames(code, { type: 'language' }).of(code);
    return {
      code,
      name: name.charAt(0).toLocaleUpperCase(code) + name.slice(1),
      dir: new Intl.Locale(code).getTextInfo().direction,
      letters: lettersOf(code),
      path: code === source ? '' : `${code.toLowerCase()}/`,
      texts,
      original: originals.get(code),
    };
  })
  .sort((one, other) => (other.code === source) - (one.code === source) || collator.compare(one.name, other.name));
const [first] = languages;
/** The languages in which people have read the texts. All others are marked as translated by a machine. */
const proofread = languages.filter(({ original }) => original !== undefined);

const problems = check(languages, JSON.parse(read('translated.json')));
if (problems.length > 0) throw new Error(`The texts are not ready:\n${problems.join('\n')}`);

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

/** A Japanese sign in front of its reading, which stays on the same line. */
const japanese = (sign) => `<span lang="ja">${sign}</span>\u00a0`;
const link = (href, text) => `<a href="${href}">${text}</a>`;
const hashOf = (text) => `sha256-${createHash('sha256').update(text).digest('base64')}`;

/** Sends browsers to their language, only from the start page in the source language. */
const script = read('language.js')
  .trim()
  .replace(
    '{{paths}}',
    JSON.stringify(Object.fromEntries([
      ...languages.map(({ code, path }) => [code.toLowerCase(), path]),
      // Browsers name Norwegian in three ways.
      ...languages.filter(({ code }) => code === 'nb').flatMap(({ path }) => [['no', path], ['nn', path]]),
    ])),
  );

const scenes = new Map(languages.map((language) => [language.code, scene(language, escape)]));
write('scene.css', scenes.get(source).styles);

const globe =
  '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="M2.5 10h15M10 2.5c5 4.6 5 10.4 0 15-5-4.6-5-10.4 0-15z"/></svg>';
/** Side by side while they fit into the header, otherwise behind the name of the current one. */
const longest = 4;
function choiceOf(entries, { name }) {
  const list = `<ul class="languages">\n${entries.join('\n')}\n        </ul>`;
  if (entries.length <= longest) return `        ${list}`;
  return `        <button type="button" class="open-languages" popovertarget="languages">${globe}<span>${name}</span></button>\n        <div class="offer" id="languages" popover>\n        ${list}\n        </div>`;
}

/** The finished forms for the numbers from 0 to 9, so that the browser needs no grammar. */
function formsOf(forms, code) {
  const rules = rulesOf(code);
  return countable.map((number) => forms[rules.select(number)].replace('{n}', String(number))).join('|');
}

/** The start page is in every language, the others only where people have read them. The legal notice stays out of search engines. */
const pages = {
  home: { folder: () => '', meta: read('home-meta.html'), offered: languages },
  legal: {
    folder: ({ legalPath }) => `${legalPath}/`,
    meta: '    <meta name="robots" content="noindex">',
    offered: proofread,
  },
  privacy: { folder: ({ privacyPath }) => `${privacyPath}/`, meta: '', offered: proofread },
};
const scripts = {
  home: read('demos.html'),
  legal: '    <script src="{{up}}mail.js" defer></script>',
};
const pathOf = (page, { path, original }) => path + pages[page].folder(original);
const isListed = ({ meta }) => !meta.includes('noindex');
/** The same page in every language, as pages and the sitemap name it. */
const alternatesOf = (page) =>
  [...pages[page].offered, { ...first, code: 'x-default' }].map(
    (language) => `rel="alternate" hreflang="${language.code}" href="${site}${pathOf(page, language)}"`,
  );

/** What the start page says, in the form that search engines read. Browsers do not run it, so it needs no exception in the policy. */
const factsOf = ({ path, texts }) =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${site}#website`, url: site, name: 'Zukumi', inLanguage: languages.map(({ code }) => code) },
      {
        '@type': 'SoftwareApplication',
        '@id': `${site}#software`,
        name: 'Zukumi',
        alternateName: 'ズクミ',
        url: site + path,
        description: texts.description,
        applicationCategory: 'BusinessApplication',
        softwareVersion: version,
        license: `${repository}/blob/main/LICENSE`,
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        inLanguage: spoken,
        featureList: ['togetherTitle', 'hiddenTitle', 'offlineTitle', 'workshopTitle', 'lawTitle', 'freeTitle'].map((key) => texts[key]),
        image: `${site}img/social-preview.png`,
        sameAs: repository,
      },
    ],
  });
const written = new Map();

for (const [page, { meta, offered }] of Object.entries(pages)) {
  const alternates = alternatesOf(page).map((attributes) => `    <link ${attributes}>`).join('\n');

  for (const language of offered) {
    const { code, dir, letters, texts, original } = language;
    const legalLanguage = original === undefined ? first : language;
    const path = pathOf(page, language);
    const up = '../'.repeat(path.split('/').length - 1);
    // The anchor tells the start page that this language was chosen, so it does not send anybody away.
    const to = (target, other = language) => {
      const anchor = target === 'home' && other === first ? `#${source}` : '';
      return `${up}${pathOf(target, other)}${anchor}` || './';
    };
    const values = Object.fromEntries(
      Object.entries({ ...texts, ...original }).map(([key, text]) => [
        key,
        escape(typeof text === 'string' ? text : formsOf(text, code)),
      ]),
    );
    const english = new Intl.DisplayNames(code, { type: 'language' }).of(source);
    Object.assign(values, {
      lang: code,
      dir,
      letters,
      preload: letters === 'figtree'
        ? `    <link rel="preload" href="${up}fonts/figtree-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>`
        : '',
      up,
      pictures: pictured.includes(code) ? code : source,
      site,
      repository,
      alternates,
      address: site + path,
      facts: page === 'home' ? factsOf(language) : '',
      home: to('home'),
      legalHref: to('legal', legalLanguage),
      privacyHref: to('privacy', legalLanguage),
      legalLang: legalLanguage === language ? '' : ` hreflang="${source}"`,
      inEnglish: legalLanguage === language ? '' : ` (${escape(english)})`,
      note: original === undefined
        ? `          <p>${values.translated} <a href="${to(page, first)}" lang="${source}" hreflang="${source}">${first.name}</a></p>\n`
        : '',
      title: page === 'home' ? values.title : `${values[`${page}Title`]} – Zukumi`,
      status: values.status
        .replace('{version}', version)
        .replace('{missing}', link('#missing', values.statusMissing)),
      newTitle: values.newTitle.replace('{version}', version),
      scene: scenes.get(code).html,
      script: page === 'home' && language === first ? `    <script>${script}</script>` : '',
      scriptRule: `; script-src 'self'${page === 'home' && language === first ? ` '${hashOf(script)}'` : ''}`,
      demos: scripts[page]?.replaceAll('{{up}}', up).trimEnd() ?? '',
      chapters:
        page === 'home'
          ? fill(read('chapters.html'), values)
          : '',
      switch: choiceOf(
        offered.map((other) => {
            const current = other.code === code ? ' aria-current="page"' : '';
            return `          <li><a href="${to(page, other)}" hreflang="${other.code}"${current}><span lang="${other.code}" dir="${other.dir}">${other.name}</span></a></li>`;
          }),
        language,
      ),
      name: values.name.replace('{zu} ', japanese('図')).replace('{kumi} ', japanese('組')),
      free: values.free.replace('{licence}', licence),
      licence: values.licence.replace('{apache}', link(`${repository}/blob/main/LICENSE`, licence)),
      typeface: values.typeface.replace('{ofl}', link(`${up}fonts/OFL.txt`, 'SIL Open Font License 1.1')),
    });
    if (page === 'privacy') {
      values.hostingMore = values.hostingMore.replace('{statement}', link(statement, values.statement));
      values.rightsContact = values.rightsContact.replace('{legal}', link(to('legal'), values.legalTitle));
    }
    if (page === 'legal') {
      values.imprint = imprint.map(escape).join('<br>');
      values.mail = spelled(mail);
    }
    values.meta = fill(meta, values);
    values.content = fill(read(`${page}.html`), values);
    if (path !== '') mkdirSync(new URL(`../${path}`, import.meta.url), { recursive: true });
    const html = keepTogether(fill(read('page.html'), values).replace(/\n\n(?=    <)/g, '\n'));
    write(`${path}index.html`, html);
    written.set(path, html);
  }
}

const entries = Object.entries(pages)
  .filter(([, page]) => isListed(page))
  .flatMap(([page, { offered }]) => {
    const alternates = alternatesOf(page).map((attributes) => `    <xhtml:link ${attributes}/>`).join('\n');
    return offered.map((language) => `  <url>\n    <loc>${site}${pathOf(page, language)}</loc>\n${alternates}\n  </url>`);
  });
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;
const unfindable = checkSearch(written, sitemap);
if (unfindable.length > 0) throw new Error(`Search engines would misunderstand the pages:\n${unfindable.join('\n')}`);
write('sitemap.xml', sitemap);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`);
write('llms.txt', fill(read('llms.txt'), { site, repository, version, licence, languages: String(languages.length) }));

/** Every link inside of the website has to lead to a page and a place that exist, and every picture has to be there. */
for (const [path, html] of written) {
  for (const [, src] of html.matchAll(/<img [^>]*?src="([^"]*)"/g)) {
    if (!existsSync(new URL(`..${new URL(src, site + path).pathname}`, import.meta.url))) throw new Error(`${path || '/'} shows ${src}, which does not exist`);
  }
  for (const [, href] of html.matchAll(/<a [^>]*?href="(?!https:|mailto:)([^"]*)"/g)) {
    const { pathname, hash } = new URL(href, site + path);
    const target = written.get(pathname.slice(1));
    const isThere = target === undefined
      ? existsSync(new URL(`..${pathname}`, import.meta.url)) && !pathname.endsWith('/')
      : hash === '' || target.includes(` id="${hash.slice(1)}"`);
    if (!isThere) throw new Error(`${path || '/'} links to ${href}, which does not exist`);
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
    notFound: escape(first.original.notFound),
    toStart: escape(first.original.toStart),
    others: proofread
      .filter((language) => language !== first)
      .map(
        ({ code, dir, path, original }) => `      <div lang="${code}" dir="${dir}">
        <p>${escape(original.notFound)}</p>
        <p>${link(`/${path}`, escape(original.toStart))}</p>
      </div>`,
      )
      .join('\n'),
  }),
);
console.log(`Written: ${languages.map(({ code }) => code).join(', ')} and 404`);
