// The English page is the Danish page with its words swapped: scripts/english/words.json pairs each Danish
// phrase with its English one. The longest phrases go first, so a short one never cuts into a longer one.
// The catalogue takes its names, lines and group titles from readme/copy.en.json, the same words the README
// uses, and a work the copy does not know stops the build, as it does for the README.
const fs = require('fs');
const path = require('path');

const WORDS = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8'));
const LONGEST_FIRST = Object.entries(WORDS).sort(([a], [b]) => b.length - a.length);

// Partials the English page leaves out: the structured data speaks for the business once, in Danish.
const DANISH_ONLY = ['structured'];

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
const unesc = (s) => s.replace(/&(amp|lt|gt|quot|#39);/g, (e) => ENTITIES[e]);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function english(table, what, name) {
  if (table[name] === undefined) throw new Error(`No English copy for ${what} "${name}" in readme/copy.en.json`);
  return table[name];
}

const translate = (html) => LONGEST_FIRST.reduce((text, [da, en]) => text.split(da).join(en), html);

function translateCatalogue(html, copy) {
  const { title, note } = copy.headings.catalogue;
  return translate(html
    .replace(/(<h2 id="h-katalog">)[^<]*(<\/h2>)/, `$1${esc(title)}$2`)
    .replace(/(<p class="note">)[^<]*(<\/p>)/, `$1${esc(note)}$2`)
    .replace(/(<h3 id="[^"]+">)([^<]*)(<\/h3>)/g, (_, open, da, close) => `${open}${esc(english(copy.groups, 'group', unesc(da)))}${close}`)
    .replace(/<span class="index__name">([^<]*)<\/span><span class="index__desc">[^<]*<\/span>/g, (_, da) => {
      const words = english(copy.works, 'work', unesc(da));
      return `<span class="index__name">${esc(words.name || unesc(da))}</span><span class="index__desc">${esc(words.line)}</span>`;
    })
    .replace(/Se resten af kataloget \((\d+) værk(?:er)?\)/, (_, n) => `See the rest of the catalogue (${n} ${n === '1' ? 'work' : 'works'})`));
}

/** The English partials: every Danish one translated, the catalogue from the README's English copy. */
function englishPartials(partials, copy) {
  const translated = Object.fromEntries(Object.entries(partials).map(([name, html]) => [name, translate(html)]));
  DANISH_ONLY.forEach((name) => { translated[name] = ''; });
  return { ...translated, catalogue: translateCatalogue(partials.catalogue, copy) };
}

module.exports = { WORDS, translate, englishPartials };
