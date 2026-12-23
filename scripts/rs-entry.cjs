const gv = require('@src/handler/globalVarible');
const Coder = require('@src/handler/Coder');
const parser = require('@src/handler/parser');

// Correct the upstream encoder's partial three-byte group handling.
parser.numarr2string = bytes => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  return Buffer.from(bytes).toString('base64').replace(/=+$/, '')
    .replace(/[A-Za-z0-9+/]/g, ch => gv.basestr[alphabet.indexOf(ch)]);
};
const Cookie = require('@src/handler/Cookie');

module.exports = function solve({ url, code, nsd, cd, metaContent, fingerprint }) {
  if (new URL(url).hostname !== 'eams.uestc.edu.cn') throw new Error('Unsupported challenge host');
  gv.wrap()({ url: { url, jscode: { code }, metaContent } });
  // EAMS uses a two-byte ciphertext length, without extra debugger injection.
  gv.config.adapt = { hasDebug: true };
  const coder = new Coder({ nsd, cd, hasDebug: false, hasCodemap: true }, gv.config.immucfg).run();
  gv.config.codemap = coder.codemap;
  gv._setAttr('makecookieRuntimeConfig', {
    ...fingerprint, currentTime: Date.now(), runTime: Math.floor(Date.now() / 1000),
    startTime: Math.floor(Date.now() / 1000) - 1,
  });
  const generator = new Cookie(coder);
  const name = gv.utils.ascii2string(gv.keys[7]).split(';')[5] + 'T';
  if (!/^[A-Za-z0-9_]+$/.test(name)) throw new Error('Invalid challenge cookie name');
  return { name, value: generator.run() };
};
