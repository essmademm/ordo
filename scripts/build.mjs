// Сборка сайта для GitHub Pages в папку _site (только нужные файлы, версия кэша = коммит)
import fs from 'node:fs';
const out = '_site'; fs.rmSync(out, {recursive:true, force:true}); fs.mkdirSync(out);
for (const f of ['index.html', 'config.js', 'manifest.webmanifest', 'sw.js', 'src', 'public']) fs.cpSync(f, `${out}/${f}`, {recursive:true});
const v = (process.env.GITHUB_SHA || Date.now().toString(36)).slice(0, 8);
fs.writeFileSync(`${out}/sw.js`, fs.readFileSync(`${out}/sw.js`, 'utf8').replace("'ordo-v1'", `'ordo-${v}'`));
// Ключи Supabase можно передать секретами репозитория, чтобы не править config.js вручную
if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY)
  fs.writeFileSync(`${out}/config.js`, `window.ORDO_CONFIG = {supabaseUrl: ${JSON.stringify(process.env.SUPABASE_URL)}, supabaseAnonKey: ${JSON.stringify(process.env.SUPABASE_ANON_KEY)}, demoContent: ${process.env.DEMO_CONTENT !== 'false'}};\n`);
fs.writeFileSync(`${out}/.nojekyll`, '');
console.log('Собрано в _site, версия', v);
