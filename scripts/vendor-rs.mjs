import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

// Upstream reads task.parent.isReset without checking for a missing parent;
// some EAMS challenge scripts make the dynamic task a root, which crashed.
const nullParentPatch = {
  broken: '      if (!task2) debugger;\n      while (task2.isReset === 0',
  fixed: '      while (task2 && task2.isReset === 0',
};

// Custom task keys embed the parser's global task counter, which differs
// between challenge versions. Match them by task path instead.
const taskKeyPatches = [
  ['"0>one>21-23"', '"0>one>21"'],
  ['"0>one>71>one>4>two>2-348"', '"0>one>71>one>4>two>2"'],
  ['"0>one>71>one>4>two>12-358"', '"0>one>71>one>4>two>12"'],
  ['"0>one>71>one>4>two>4-350"', '"0>one>71>one>4>two>4"'],
  ['"0>one>71>one>4>two>14-360"', '"0>one>71>one>4>two>14"'],
  [
    '                if (custask[current.key]) {\n                  return custask[current.key](...params);\n                }',
    '                const taskKey = current.key.replace(/-\\d+$/, "");\n                if (custask[taskKey]) {\n                  return custask[taskKey](...params);\n                }',
  ],
  [
    '        if (custask[task2.key]) return custask[task2.key](...params);',
    '        const taskKey = task2.key.replace(/-\\d+$/, "");\n        if (custask[taskKey]) return custask[taskKey](...params);',
  ],
];

const reference = path.resolve(process.argv[2] ?? '../rs-reverse');
const resolveReference = createRequire(path.join(reference, 'package.json'));
const root = path.resolve(import.meta.dirname, '..');
await build({
  entryPoints: [path.join(root, 'scripts/rs-entry.cjs')],
  outfile: path.join(root, 'vendor/rs-core.cjs'),
  bundle: true, platform: 'node', format: 'cjs', target: 'node22',
  // The upstream interpreter shares variables between direct eval calls.
  tsconfigRaw: { compilerOptions: { alwaysStrict: false } },
  packages: 'external', legalComments: 'inline',
  banner: { js: '// Derived from pysunday/rs-reverse c9c382e. See RS-LICENSE and README.md.' },
  plugins: [{
    name: 'rs-local-core',
    setup(b) {
      b.onResolve({ filter: /^@\/|^@src\/|^@utils\// }, args => {
        const relative = args.path.replace(/^@\//, '').replace(/^@src\//, 'src/').replace(/^@utils\//, 'utils/');
        return { path: resolveReference.resolve('./' + relative) };
      });
      b.onResolve({ filter: /^sdenv-extract\// }, args => ({ path: resolveReference.resolve(args.path) }));
      b.onLoad({ filter: /[\\/]utils[\\/]logger\.js$/ }, () => ({
        contents: 'module.exports = new Proxy({}, { get: () => () => {} });', loader: 'js',
      }));
      b.onLoad({ filter: /[\\/]basearr[\\/]index\.js$/ }, () => ({
        contents: `module.exports = require(${JSON.stringify(path.join(root, 'scripts/rs-basearr.cjs'))}); module.exports.adapts = {};`, loader: 'js',
      }));
      b.onLoad({ filter: /[\\/]utils[\\/]paths\.js$/ }, () => ({
        contents: 'module.exports = { exampleResolve() { throw new Error("Live challenge required"); } };', loader: 'js',
      }));
      b.onEnd(async result => {
        if (result.errors.length) return;
        const file = path.join(root, 'vendor/rs-core.cjs');
        let source = await readFile(file, 'utf8');
        source = source.replace(nullParentPatch.broken, nullParentPatch.fixed);
        for (const [broken, fixed] of taskKeyPatches) source = source.replace(broken, fixed);
        await writeFile(file, source);
      });
    },
  }],
});
