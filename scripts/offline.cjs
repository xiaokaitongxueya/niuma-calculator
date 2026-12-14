'use strict';

const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"?]+)(?:\?[^"]*)?">/g,
    (_, file) => '<style>\n' + read(file) + '\n</style>')
  .replace(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g,
    (_, file) => '<script>\n' + read(file) + '\n</script>');

if (/<script\b[^>]*\bsrc=|<link\b[^>]*\brel="stylesheet"/i.test(html)) {
  throw new Error('仍有脚本或样式表未嵌入，请检查 index.html。');
}
const output = path.join(root, 'build', '牛马计算器.html');
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, html);
console.log(output);
