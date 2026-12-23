// Offline reproducer for an archived 瑞数 challenge page.
// Usage: node scripts/rs-repro.cjs <challenge.html> <challenge.js> [pageUrl]
const { readFileSync } = require('node:fs');
const { load } = require('cheerio');

const [htmlPath, codePath, pageUrl] = process.argv.slice(2);
if (!htmlPath || !codePath) {
  console.error('usage: node scripts/rs-repro.cjs <challenge.html> <challenge.js> [pageUrl]');
  process.exit(2);
}
const html = readFileSync(htmlPath, 'utf8');
const code = readFileSync(codePath, 'utf8');
const $ = load(html);
const params = $('script:not([src])').toArray().map(element => $(element).text()).join('\n');
const nsd = Number(/\$_ts\.nsd\s*=\s*(\d+)/.exec(params)?.[1]);
const encodedCd = /\$_ts\.cd\s*=\s*("(?:\\.|[^"\\])*")/.exec(params)?.[1];
const src = $('script[src][r=m]').first().attr('src') ?? $('script[src]').first().attr('src');
const metaContent = $('meta[r=m]').toArray().map(element => $(element).attr('content') ?? '');
const url = pageUrl ?? (src ? new URL(src, 'https://eams.uestc.edu.cn').href : undefined);
if (!nsd || !encodedCd || !url) {
  console.error('challenge page is missing nsd, cd or url');
  process.exit(2);
}
console.log({ url, nsd, meta: metaContent.length, codeBytes: code.length, cdBytes: encodedCd.length });

const userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36';
const solve = require('../vendor/rs-core.cjs');
try {
  const cookie = solve({
    url,
    code,
    nsd,
    cd: JSON.parse(encodedCd),
    metaContent,
    fingerprint: { 'window.navigator.userAgent': userAgent, 'window.navigator.platform': 'Win32' },
  });
  console.log('ok', cookie.name, cookie.value.length);
} catch (error) {
  console.error('failed:', error.message);
  console.error(error.stack);
  process.exitCode = 1;
}
