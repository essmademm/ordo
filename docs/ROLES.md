# Роли в команде и правила работы с кодом

## Кто за что отвечает

| | **Quin** — Frontend, дизайн, приложение | **Жаннат** — Backend, база, DevOps, QA |
|---|---|---|
| Папки и файлы | `src/js/views/`, `src/js/shell.js`, `src/css/`, `index.html`, `manifest.webmanifest`, `sw.js`, `public/` | `supabase/`, `src/js/api.js`, `src/js/reco.js`, `src/js/views/stats.js`, `tests/`, `.github/`, `scripts/` |
| Критерии Tech | Front End, Design (UI/UX), Application | Back End, Data Base, DevOps (CI/CD), Quality Assurance, Machine Learning, Data Analytics |
| Критерии Product | Idea, Presentation (слайды, демо на телефоне) | Customers, Sales (метрики, модель заработка) |
| Speech | первая половина: проблема, решение, демо | вторая половина: как устроено, безопасность, цифры, планы |

Общие файлы (`src/js/core.js`, `src/js/data.js`, `src/js/actions.js`) меняем только через pull request, второй человек смотрит его перед слиянием.

## Как работать, чтобы не сломать код друг друга
1. Никто не пушит прямо в `main`. На каждую задачу — своя ветка:
   `git checkout -b quin/home-search` или `git checkout -b zhannat/reviews-table`
2. Перед началом работы обнови ветку: `git pull origin main`.
3. Маленькие коммиты с понятным текстом: `Главная: добавлен блок «Скоро в кампусе»`.
4. Перед пушем: `npm test` (локально должно быть зелёным).
5. Push → на GitHub открыть **Pull request** в `main`. CI сам прогонит тесты.
6. Слияние — только когда тесты зелёные и второй человек нажал *Approve*.
7. После слияния сайт обновляется автоматически через 1–2 минуты.

## Защита ветки main (включить один раз)
Settings → Branches → Add rule → `main`:
- Require a pull request before merging → Require approvals: 1
- Require status checks to pass → `test`
