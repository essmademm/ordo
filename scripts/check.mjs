// Проверка синтаксиса всех скриптов и того, что index.html и sw.js ссылаются на существующие файлы
import fs from 'node:fs'; import vm from 'node:vm';
let bad = 0;
const html = fs.readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
const sw = fs.readFileSync('sw.js', 'utf8'); const cached = [...sw.matchAll(/'([^']+\.(?:js|css|png|html|webmanifest))'/g)].map(m => m[1]);
for (const f of [...new Set([...scripts, ...cached, 'sw.js'])]) {
  if (!fs.existsSync(f)) { console.error('Нет файла:', f); bad++; continue; }
  if (f.endsWith('.js')) try { new vm.Script(fs.readFileSync(f, 'utf8'), {filename:f}); } catch (e) { console.error(f, e.message); bad++; }
}
for (const f of scripts.filter(s => s.startsWith('src/js'))) if (!cached.includes(f)) { console.error('Файл не добавлен в кэш sw.js:', f); bad++; }
if (bad) process.exit(1); console.log(`OK: ${scripts.length} скриптов, ${cached.length} файлов в кэше`);
