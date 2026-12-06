// 构建：把 src 打成一个双击（file://）就能打开的单文件 HTML，不联网、不依赖本地服务。
//   node build.mjs   → dist/对的模型做对的事.html
// 做法照搬自 青铜树教具/build.mjs：esbuild 打包 three.js，字体按实际用字子集后 base64 内嵌。
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const OUT = 'dist/对的模型做对的事.html';

// logo：src/logos/*.png 全部内联成 data URL，页面里 import 'virtual:logos' 拿到 { 文件名: dataURL }
const logosPlugin = {
  name: 'logos',
  setup(b) {
    b.onResolve({ filter: /^virtual:logos$/ }, () => ({ path: 'logos', namespace: 'logos' }));
    b.onLoad({ filter: /.*/, namespace: 'logos' }, () => {
      const dir = resolve(root, 'src/logos');
      const map = {};
      for (const f of readdirSync(dir).filter((x) => x.endsWith('.png')).sort()) {
        map[f.slice(0, -4)] = 'data:image/png;base64,' + readFileSync(resolve(dir, f)).toString('base64');
      }
      return { contents: `export default ${JSON.stringify(map)};`, loader: 'js', watchDirs: [dir] };
    });
  },
};

const result = await build({
  entryPoints: [resolve(root, 'src/main.js')],
  plugins: [logosPlugin],
  bundle: true,
  format: 'iife',
  target: ['es2020', 'safari15'],
  minify: !process.env.DEBUG,
  write: false,
  legalComments: 'none',
  logLevel: 'warning',
});
const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

try { execFileSync('python3', [resolve(root, 'tools/subset_fonts.py')], { stdio: 'inherit' }); }
catch { console.warn('字体子集生成失败，沿用已有的 src/fonts.generated.css（没有则回退到系统黑体）'); }
const fontsPath = resolve(root, 'src/fonts.generated.css');
const fontsCss = existsSync(fontsPath) ? readFileSync(fontsPath, 'utf8') : '';

// 标题取自 data.js，模板里不写死上屏文字
const { META } = await import(pathToFileURL(resolve(root, 'src/data.js')).href);
const css = fontsCss + readFileSync(resolve(root, 'src/style.css'), 'utf8');
const html = readFileSync(resolve(root, 'src/template.html'), 'utf8')
  .replace('<!--__TITLE__-->', () => META.title)
  .replace('/*__CSS__*/', () => css)
  .replace('/*__JS__*/', () => js);

mkdirSync(resolve(root, 'dist'), { recursive: true });
writeFileSync(resolve(root, OUT), html);
console.log(`${OUT}  ${(html.length / 1024).toFixed(0)} KB`);
