import fs from 'fs';
import path from 'path';
import copy from '../readme/copy.en.json';
import { WORDS, DANISH_ONLY, translate, englishPartials } from '../scripts/english/translate';

const dir = path.join(__dirname, '../templates/partials');
const partials = Object.fromEntries(fs.readdirSync(dir).filter((f) => f.endsWith('.html'))
  .map((f) => [path.basename(f, '.html'), fs.readFileSync(path.join(dir, f), 'utf8')]));
const english = englishPartials(partials, copy);
const ids = (html) => [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id).sort();
// Danish letters may stay only in names: of clients, places and works.
const NAMES = /Høreklinik|Prøveklar|Rødovre|Pārsa/g;
const visible = (html) => html.replace(/<script[\s\S]*?<\/script>|<svg[\s\S]*?<\/svg>|<[^>]+>/g, ' ').replace(NAMES, '');

describe('the English page', () => {
  test('should use every phrase in the word list, so none is left over from an old text', () => {
    const danish = Object.values(partials).join('\n');
    expect(Object.keys(WORDS).filter((da) => !danish.includes(da))).toEqual([]);
  });

  test('should leave no Danish words outside names', () => {
    expect(Object.values(english).map(visible).join(' ').match(/\S*[æøåÆØÅ]\S*/g)).toBeNull();
  });

  test('should keep every id of the Danish page, so links and the WebMCP tools work in both', () => {
    const shared = Object.entries(partials).filter(([name]) => !DANISH_ONLY.includes(name)).map(([, html]) => html);
    expect(ids(Object.values(english).join(''))).toEqual(ids(shared.join('')));
  });

  test('should leave out the structured data and the Danish-only offer', () => {
    expect(DANISH_ONLY.map((name) => english[name])).toEqual(['', '']);
  });

  test('should stop on a catalogue work the English copy does not know', () => {
    const unknown = { ...partials, catalogue: '<span class="index__name">Ukendt</span><span class="index__desc">x</span>' };
    expect(() => englishPartials(unknown, copy)).toThrow('No English copy for work "Ukendt"');
  });

  test('should swap the longest phrase first', () => {
    expect(translate('Babak Bandpey, AI-konsulent. cocode.dk')).toBe('Babak Bandpey, AI consultant. cocode.dk');
  });
});
