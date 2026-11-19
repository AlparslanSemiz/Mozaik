// The four sentence dictionaries, packed for the built file.
//
// What it saves: every dictionary is keyed by the whole Turkish sentence, so
// the same 1 200 Turkish sentences sat in dist/index.html four times, once per
// language, as object keys — 425 kB of the file's 1,3 MB (sourcemap count,
// 2026-11-16). Packed, the keys are written ONCE, as one string, and each
// language is one string of its translations in that same order. Nothing is
// compressed: brotli on the site still sees plain text, and the file opens
// without any decompression step.
//
// What it also saves: a language nobody picked is never turned into an object.
// A language's packed string is only split the first time it is asked for
// (`leaf/i18n`'s `sozlukOf`), so a Turkish opening — and every suggestion
// worker, which runs the same script — skips building four 1 200-key objects.
// The shared key string is split once at startup, because the call sites
// below read from it (`K`).
//
// The call sites too: `t('Öğretmenler')` in the built file reads the same
// sentence out of the shared key string (`kimlikle`, below), so a sentence
// is written once in the whole file, not once as a key and again where it is
// used.
//
// Only the BUILD sees this. The dev server and vitest load the .ts files as
// they are written, so editing a dictionary, `i18n.test.ts` and the dead-key
// check work on the source. `paket.test.ts` checks the packed form against
// the same source, key for key.

import { readFileSync } from 'node:fs';
import { parseAst } from 'vite';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const LANG = resolve(HERE, '..', 'src', 'leaf', 'lang');

/** The languages that have a dictionary file, in `leaf/lang/index.ts`'s order. */
export const PAKET_DILLER = ['en', 'de', 'es', 'fr'];

/**
 * Between two sentences in a packed string. A character no sentence uses,
 * one byte, and no escape in a JS string: `packSozlukler` refuses a
 * dictionary that contains it, so a translation cannot quietly split in two.
 * Must equal `PAKET_AYIRAC` in `src/leaf/i18n/i18n.ts` (paket.test.ts).
 */
export const PAKET_AYIRAC = '~';

/**
 * Reads one dictionary file the way the module would build it: the object
 * literal after `: Sozluk = {` up to the last `};`, evaluated as JavaScript.
 * The files hold string keys, string values and comments only, so that is all
 * the evaluation can meet; anything else fails `paket.test.ts`.
 *
 * @param {string} dil
 * @returns {Record<string, string>}
 */
export function readSozluk(dil) {
  const src = readFileSync(resolve(LANG, `${dil}.ts`), 'utf8');
  const start = src.indexOf(': Sozluk = {');
  const end = src.lastIndexOf('};');
  if (start < 0 || end < start)
    throw new Error(`sozluk-paket: ${dil}.ts has no "Sozluk = { ... };"`);
  const literal = src.slice(start + ': Sozluk = '.length, end + 1);
  return new Function(`return (${literal});`)();
}

/**
 * @param {Record<string, Record<string, string>>} sozlukler
 * @returns {{ keys: string, values: Record<string, string> }}
 */
export function packSozlukler(sozlukler) {
  /** @type {string[]} */
  const keys = [];
  const seen = new Set();
  for (const sozluk of Object.values(sozlukler)) {
    for (const key of Object.keys(sozluk)) {
      if (!seen.has(key)) {
        seen.add(key);
        keys.push(key);
      }
    }
  }
  for (const [dil, sozluk] of Object.entries(sozlukler)) {
    for (const [key, value] of Object.entries(sozluk)) {
      for (const s of [key, value]) {
        if (s.includes(PAKET_AYIRAC)) {
          throw new Error(`sozluk-paket: ${dil} uses "${PAKET_AYIRAC}" in ${JSON.stringify(s)}`);
        }
      }
      if (key === '__proto__') throw new Error(`sozluk-paket: ${dil} has a "__proto__" key`);
      // Empty is what a MISSING translation packs to, so a real one cannot be.
      if (value === '')
        throw new Error(`sozluk-paket: ${dil} translates ${JSON.stringify(key)} as ""`);
    }
  }
  /** @type {Record<string, string>} */
  const values = {};
  for (const [dil, sozluk] of Object.entries(sozlukler)) {
    // A key one language lacks is an empty slot, and the reader skips it, so
    // that language falls back to the Turkish exactly as before.
    values[dil] = keys.map((k) => sozluk[k] ?? '').join(PAKET_AYIRAC);
  }
  return { keys: keys.join(PAKET_AYIRAC), values };
}

const KEYS_ID = '\0sozluk-anahtarlar';

const LANG_FILE = new RegExp(
  `[\\\\/]src[\\\\/]leaf[\\\\/]lang[\\\\/](${PAKET_DILLER.join('|')})\\.ts$`,
);

// ------------------------------------------------------------ the call sites

/** The binding the rewritten modules read the shared key array through. */
const K_AD = '__sozlukK';

/**
 * Where a string cannot become `K[i]`: a property or class member name, a
 * module specifier or an import/export name. Everything else is an expression.
 *
 * @param {any} parent
 * @param {string} field
 */
function yerindeKalir(parent, field) {
  if (parent === null) return true;
  switch (parent.type) {
    case 'Property':
    case 'MethodDefinition':
    case 'PropertyDefinition':
    case 'AccessorProperty':
      return field === 'key' && !parent.computed;
    case 'ImportDeclaration':
    case 'ExportNamedDeclaration':
    case 'ImportExpression':
      return field === 'source';
    case 'ExportAllDeclaration':
      return field === 'source' || field === 'exported';
    case 'ImportAttribute':
    case 'ImportSpecifier':
    case 'ImportDefaultSpecifier':
    case 'ImportNamespaceSpecifier':
    case 'ExportSpecifier':
      return true;
    case 'ExpressionStatement':
      return parent.directive !== undefined;
    case 'TaggedTemplateExpression':
      return field === 'quasi';
    default:
      return false;
  }
}

/**
 * Rewrites every string literal in `code` that is a dictionary key into
 * `__sozlukK[i]`, the same string read from the shared key array: the Turkish
 * sentence is then in the file once, inside the key string, and not once more
 * at each call site. The value is identical, so `t()`, comparisons and the
 * Turkish screen see exactly what they saw before.
 *
 * @param {string} code
 * @param {Map<string, number>} index
 * @returns {string | null} null when nothing was rewritten
 */
export function kimlikle(code, index) {
  /** @type {Array<[number, number, number]>} */
  const edits = [];
  /** @param {any} node @param {any} parent @param {string} field */
  const walk = (node, parent, field) => {
    if (node === null || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const n of node) walk(n, parent, field);
      return;
    }
    if (typeof node.type !== 'string') return;
    let value;
    if (node.type === 'Literal' && typeof node.value === 'string') value = node.value;
    else if (node.type === 'TemplateLiteral' && node.expressions.length === 0) {
      value = node.quasis[0]?.value.cooked;
    }
    if (typeof value === 'string' && !yerindeKalir(parent, field)) {
      const i = index.get(value);
      if (i !== undefined) {
        edits.push([node.start, node.end, i]);
        return;
      }
    }
    for (const key of Object.keys(node)) {
      if (key === 'type' || key === 'start' || key === 'end') continue;
      walk(node[key], node, key);
    }
  };
  walk(parseAst(code), null, '');
  if (edits.length === 0) return null;
  edits.sort((a, b) => b[0] - a[0]);
  let out = code;
  for (const [start, end, i] of edits) out = `${out.slice(0, start)}${K_AD}[${i}]${out.slice(end)}`;
  return `import { K as ${K_AD} } from ${JSON.stringify(KEYS_ID)};\n${out}`;
}

/**
 * The two build-only plugins, in one call so both vite configs get both.
 *
 * `mozaik-sozluk-paketi` (`pre`): each `leaf/lang/<dil>.ts` becomes one
 * `registerPaket` call, and the shared key string is one virtual module that
 * also exports it split, as `K`.
 *
 * `mozaik-sozluk-kimlik` (`post`, after TypeScript and JSX are gone): every
 * string in our own modules that is a dictionary key becomes `K[i]`
 * (`kimlikle`). Before it the Turkish sentences sat in the file twice, once in
 * the key string and once at each call site; rewritten, the file is 45 kB
 * smaller raw and 3,1 kB brotli (WORKLOG 2026-11-19, Boyut 2).
 *
 * The key string's module imports nothing, so ES module order evaluates it
 * before any module that reads `K`, cycles or not.
 *
 * @returns {import('vite').Plugin[]}
 */
export function sozlukPaketi() {
  /** @type {{ keys: string, values: Record<string, string> } | null} */
  let packed = null;
  /** @type {Map<string, number> | null} */
  let index = null;
  const get = () => {
    packed ??= packSozlukler(Object.fromEntries(PAKET_DILLER.map((d) => [d, readSozluk(d)])));
    return packed;
  };
  const SRC = /[\\/]src[\\/].*\.[cm]?[jt]sx?$/;
  return [
    {
      name: 'mozaik-sozluk-paketi',
      apply: 'build',
      enforce: 'pre',
      buildStart() {
        packed = null;
        index = null;
      },
      resolveId(id) {
        return id === KEYS_ID ? KEYS_ID : null;
      },
      load(id) {
        if (id === KEYS_ID) {
          return [
            `const s = ${JSON.stringify(get().keys)};`,
            `export const K = s.split(${JSON.stringify(PAKET_AYIRAC)});`,
            `export default s;`,
          ].join('\n');
        }
        const m = LANG_FILE.exec(id);
        if (m === null) return null;
        const dil = /** @type {string} */ (m[1]);
        return [
          `import { registerPaket } from "../i18n";`,
          `import keys from ${JSON.stringify(KEYS_ID)};`,
          `registerPaket(${JSON.stringify(dil)}, keys, ${JSON.stringify(get().values[dil])});`,
        ].join('\n');
      },
    },
    {
      name: 'mozaik-sozluk-kimlik',
      apply: 'build',
      enforce: 'post',
      transform(code, id) {
        const file = id.split('?')[0] ?? '';
        if (id.startsWith('\0') || file.includes('node_modules') || !SRC.test(file)) return null;
        if (LANG_FILE.test(file)) return null;
        index ??= new Map(
          get()
            .keys.split(PAKET_AYIRAC)
            .map((k, i) => [k, i]),
        );
        const out = kimlikle(code, index);
        return out === null ? null : { code: out, map: null };
      },
    },
  ];
}
