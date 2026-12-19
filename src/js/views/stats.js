// ================= АНАЛИТИКА ПЛАТФОРМЫ (Data Analytics) =================
// На сервере данные считает SQL-функция ordo_stats() (только агрегаты, без личных данных).
// В локальной версии — те же показатели по данным на устройстве и демо-контенту.
function localStats() {
  const people = [...allStudents(), ...allTutors().filter(x => !x.real)];
  const byFac = {}, demand = {}, supply = {};
  for (const p of people) byFac[p.fac] = (byFac[p.fac] || 0) + 1;
  for (const s of allStudents()) for (const x of s.need || []) demand[x] = (demand[x] || 0) + 1;
  for (const t of allTutors()) for (const x of t.subjects) supply[x] = (supply[x] || 0) + 1;
  const reqs = Object.values(DB.users).flatMap(u => u.state?.requests || []).filter(r => r.dir === 'out');
  const days = {}; for (const r of reqs) { const d = new Date(r.ts).toISOString().slice(0, 10); days[d] = (days[d] || 0) + 1; }
  return {users:people.length, tutors:allTutors().length, requests:reqs.length, messages:Object.values(DB.users).flatMap(u => Object.values(u.state?.chats || {})).reduce((n, c) => n + c.msgs.length, 0),
    by_faculty:Object.entries(byFac).map(([k, v]) => ({key:k, n:v})), demand:Object.entries(demand).map(([k, v]) => ({key:k, n:v})), supply:Object.entries(supply).map(([k, v]) => ({key:k, n:v})), by_day:Object.entries(days).map(([k, v]) => ({key:k, n:v})), source:'local'};
}
const barList = (rows, label) => { const top = rows.slice().sort((a, b) => b.n - a.n).slice(0, 8), max = Math.max(1, ...top.map(r => r.n)); return top.length ? `<div class="bars">${top.map(r => `<div class="barrow"><span class="sm c1">${esc(label(r.key))}</span><span class="bart"><span style="width:${Math.max(4, r.n / max * 100)}%"></span></span><b class="sm">${r.n}</b></div>`).join('')}</div>` : '<p class="sm mu">Пока нет данных.</p>'; };
V.stats = () => {
  if (Api.on && me()?.cloud && !UI.stats && !UI.statsErr) { Api.stats().then(d => { UI.stats = Object.assign(d, {source:'server'}); render(); }, e => { UI.statsErr = e.message; render(); }); return shell('me', `${subhead('Аналитика платформы', 'settings')}<p class="sm mu">Загружаем данные…</p>`, 'sub'); }
  const d = (Api.on && UI.stats) || localStats();
  const gap = (d.demand || []).map(r => ({key:r.key, n:r.n - ((d.supply || []).find(s => s.key === r.key)?.n || 0)})).filter(r => r.n > 0);
  return shell('me', `${subhead('Аналитика платформы', 'settings')}<div class="stack" style="gap:24px">
  ${UI.statsErr ? `<div class="note err">${esc(UI.statsErr)}</div>` : ''}
  <p class="hint">${d.source === 'server' ? 'Данные с сервера Ordo, только суммарные показатели без личной информации.' : 'Локальная версия: показатели по данным на этом устройстве и демо-контенту.'}</p>
  <div class="kpis">${[['Студентов', d.users], ['Репетиторов', d.tutors], ['Заявок', d.requests], ['Сообщений', d.messages]].map(([l, v]) => `<div class="kpi"><b>${v ?? 0}</b><span class="sm mu">${l}</span></div>`).join('')}</div>
  <div class="fgrid">
    <section class="card pad stack"><h2 class="h" style="font-size:17px">Спрос: с какими предметами просят помощь</h2>${barList(d.demand || [], sName)}</section>
    <section class="card pad stack"><h2 class="h" style="font-size:17px">Где не хватает репетиторов</h2><p class="xs mu">Спрос минус число репетиторов по предмету</p>${barList(gap, sName)}</section>
    <section class="card pad stack"><h2 class="h" style="font-size:17px">Студенты по факультетам</h2>${barList(d.by_faculty || [], k => facName(k) || k)}</section>
    <section class="card pad stack"><h2 class="h" style="font-size:17px">Заявки по дням</h2>${barList((d.by_day || []).sort((a, b) => b.key.localeCompare(a.key)).slice(0, 8), k => k)}</section>
  </div></div>`, 'sub');
};
