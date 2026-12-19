// Загружает браузерные скрипты данных в node для unit-тестов
const fs = require('node:fs'), vm = require('node:vm');
module.exports = files => { const ctx = vm.createContext({console}); const code = files.map(f => fs.readFileSync(f, 'utf8')).join('\n') + '\n;({SUBJ, UNIS, SEED_TUTORS, SEED_STUDENTS, FAC_SUBJ, TESTS, EVENTS0, LIST0, Reco: typeof Reco !== "undefined" ? Reco : null})'; return vm.runInContext(code, ctx); };
