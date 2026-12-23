const parser = require('@src/handler/parser');
const referenceBasearr = require('@src/handler/basearr/len166');

module.exports = config => {
  const base = referenceBasearr('', config);
  const blocks = [];
  for (let i = 0; i < base.length;) {
    const id = base[i++], length = base[i++];
    const data = base.slice(i, i += length);
    if (id === 3) data.fill(0, data.length - 24, data.length - 20);
    if (id === 7) { data[8] = 24; data[9] = 12; }
    blocks.push(id, data);
    if (id === 6) blocks.push(4, [0,0,0,0,0,0,0,0,0,0,0,192,255,255,3]);
  }
  return parser.numarrJoin(...blocks);
};
