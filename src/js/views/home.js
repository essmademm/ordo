// ================= ГЛАВНАЯ «ПОДОБРАЛИ ДЛЯ ТЕБЯ», ПОИСК, СОХРАНЁННОЕ, УВЕДОМЛЕНИЯ =================
const greet = () => { const h = new Date().getHours(); return h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер'; };
const priceTxt = n => n ? n.toLocaleString('ru-RU') + ' сом' : 'Бесплатно';
const ratingTxt = x => { const r = tutorRating(x), n = tutorReviews(x).length; return r ? `★ ${r.toFixed(1)} · ${n} ${n === 1 ? 'отзыв' : n < 5 ? 'отзыва' : 'отзывов'}` : 'Пока нет отзывов'; };
const profilePct = () => { const p = PR(); const f = [p.avatar, p.about, p.subjects?.length, p.skills?.length, p.interests?.length, p.achievements?.length || p.certs?.length, p.experience?.length || p.projects?.length, p.languages?.length, p.links?.length]; return Math.round(f.filter(Boolean).length / f.length * 100); };

// Компактные строки для подборок
const miniTutor = ({x, why: w}) => `<a class="mini" href="#tutor-${x.id}">${avatar(x, 44)}<span class="grow"><span class="blk b c1">${esc(x.name)}</span><span class="blk xs mu c1">${esc(priceTxt(x.price))}/ч · ${esc(ratingTxt(x))}</span>${why(w)}</span></a>`;
const miniOpp = ({o, why: w}) => `<a class="mini" href="#opp-${o.id}"><span class="oico ot-${OPP_C[o.type] || 'p'}">${I(OPP_I[o.type] || 'brief', 'width:20px;height:20px')}</span><span class="grow"><span class="blk b c1">${esc(o.title)}</span><span class="blk xs mu c1">${esc(o.type)} · ${esc(dlText(o.deadline))}</span>${why(w)}</span></a>`;
const miniEvent = ({e, why: w}) => { const d = new Date(e.date); return `<a class="mini" href="#event-${e.id}"><span class="dbox"><b>${d.getDate()}</b><span>${MON[d.getMonth()]}</span></span><span class="grow"><span class="blk b c1">${esc(e.title)}</span><span class="blk xs mu c1">${esc(fmtDate(e.date))}</span>${why(w)}</span></a>`; };
const miniProject = ({p, why: w}) => `<a class="mini" href="#project-${p.id}"><span class="oico ot-t">${I('team', 'width:20px;height:20px')}</span><span class="grow"><span class="blk b c1">${esc(p.title)}</span><span class="blk xs mu c1">Ищут: ${esc(p.need[0][0])}${p.need.length > 1 ? ' и др.' : ''}</span>${why(w)}</span></a>`;
const miniItem = l => `<a class="mini" href="#item-${l.id}"><span class="thumb">${l.photo ? `<img src="${esc(l.photo)}" alt="">` : cover({id:l.id, icon:l.icon}, 48, 12)}</span><span class="grow"><span class="blk b c1">${esc(l.title)}</span><span class="blk xs mu c1">${esc(priceTxt(l.price))} · ${esc(l.cat)}</span></span></a>`;
const block = (title, link, inner, sub) => `<section class="card pad hb">${secH(title, link, 'Все', sub)}<div class="minis">${inner}</div></section>`;

V.home = () => {
  const p = PR(), first = (p.name || '').split(' ')[0];
  const tut = recTutors(1).find(r => r.personal);
  const opp = recOpps(5).find(r => !/Скоро/.test(r.why));
  const prj = recProjects(5).find(r => r.p.need && r.why !== 'Новый проект');
  const soon = allEvents().filter(e => new Date(e.date) > Date.now()).slice(0, 3);
  const pop = [...allListings().filter(l => !l.mine && !l.sold && l.uni === p.uni).sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 3).map(l => ({kind:'item', o:l})), ...allProjects().filter(x => !x.mine).sort((a, b) => b.members.length - a.members.length).slice(0, 1).map(x => ({kind:'project', o:x}))];
  const pct = profilePct(), hint = pct < 60 && !ST().hideHint;
  const compact = (href, label, title, meta, w, all) => `<a class="hrec" href="#${href}"><span class="xs b" style="color:var(--ac)">${esc(label)}</span><span class="b c2" style="font-size:16px">${esc(title)}</span><span class="xs mu c1">${esc(meta)}</span>${why(w)}</a>`;
  const featured = tut ? (() => { const x = tut.x, s = x.subjects.find(id => (p.need || []).includes(id) || (p.subjects || []).includes(id)); return `<article class="hfeat">
      <div class="hstack" style="align-items:flex-start">${avatar(x, 64)}<div class="grow"><div class="xs b" style="color:var(--ac)">Репетитор</div><a class="b c2" href="#tutor-${x.id}" style="font-size:20px;letter-spacing:-.02em">${esc(x.name)}</a><div class="sm mu">${esc(facName(x.fac))} · ${x.course} курс · ${esc(ratingTxt(x))}</div></div>${saveBtn('tutor', x.id)}</div>
      <div class="wrapx">${x.subjects.slice(0, 3).map(subjTag).join('')}</div>
      <p class="hwhy">${I('spark', 'width:15px;height:15px')}<span>${esc(sName(s))} есть в твоих основных предметах</span></p>
      <div class="hstack" style="flex-wrap:wrap;gap:12px"><a class="btn pr" href="#tutor-${x.id}">Открыть профиль</a><span class="sm"><b>${esc(priceTxt(x.price))}</b> <span class="mu">/ час</span></span></div></article>`; })()
    : `<div class="hfeat hempty"><div class="b" style="font-size:18px">Здесь появится репетитор по твоему предмету</div><p class="sm mu">Добавь предметы, которые изучаешь, и Ordo подберёт подходящего репетитора. Без них мы ничего не придумываем.</p><a class="btn pr" href="#edit-subjects" style="align-self:flex-start">Добавить предметы</a></div>`;
  const side = [opp && compact('opp-' + opp.o.id, opp.o.type, opp.o.title, dlText(opp.o.deadline), opp.why), prj && compact('project-' + prj.p.id, 'Команда', prj.p.title, 'Ищут: ' + prj.p.need[0][0], prj.why)].filter(Boolean);
  return shell('home', `<div class="homev">
  <section class="hhero">
    <h1 class="h">${esc(greet())}, ${esc(first)}!</h1>
    <p class="mu">${esc([uniShort(p.uni), p.program, p.course ? p.course + ' курс' : ''].filter(Boolean).join(' · '))}</p>
    <form data-form="qsearch" class="qs hq" role="search"><label class="sr" for="qs">Поиск по Ordo</label>${I('search', 'width:22px;height:22px;color:var(--mu)')}<input id="qs" placeholder="Предметы, люди, события, возможности..." autocomplete="off"><button class="btn pr" type="submit">Найти</button></form>
    <nav class="qcats" aria-label="Быстрые разделы"><a href="#tutors">Репетиторы</a><a href="#opps" data-a="qOpp">Стажировки</a><a href="#events">События</a><a href="#teams">Команды</a></nav>
    ${hint ? `<div class="hhint"><a href="#profile">Профиль заполнен на ${pct}%. Дополни его, чтобы подборка была точнее</a><button class="btn link" data-a="hideHint" aria-label="Скрыть подсказку">${I('x', 'width:16px;height:16px')}</button></div>` : ''}
  </section>
  <section class="hsec">
    <div class="sec-h"><h2 class="h">Подобрали для тебя</h2><a href="#tutors" class="more-link">Показать все</a></div>
    <div class="hrecs ${side.length ? '' : 'one'}">${featured}${side.length ? `<div class="hside">${side.join('')}</div>` : ''}</div>
  </section>
  <div class="hduo">
    <section class="hsec">
      <div class="sec-h"><h2 class="h">Скоро в кампусе</h2><a href="#events" class="more-link">Все события</a></div>
      ${soon.length ? `<div class="hevs">${soon.map(e => { const d = new Date(e.date); return `<a class="hev" href="#event-${e.id}"><span class="dbox"><b>${d.getDate()}</b><span>${MON[d.getMonth()]}</span></span><span class="grow"><span class="blk b c1">${esc(e.title)}</span><span class="blk sm mu c1">${esc(fmtDate(e.date).split(' · ')[0])} · ${esc(fmtDate(e.date).split(' · ')[1] || '')}</span><span class="blk sm mu c1">${esc(e.place)}</span></span>${nextI()}</a>`; }).join('')}</div>` : '<p class="sm mu">Ближайших событий пока нет.</p>'}
    </section>
    <section class="hsec">
      <div class="sec-h"><h2 class="h">Популярное среди студентов</h2><a href="#market" class="more-link">Маркет</a></div>
      ${pop.length ? `<div class="hpop">${pop.map(({kind, o}) => kind === 'item' ? `<a class="hp" href="#item-${o.id}"><span class="thumb">${o.photo ? `<img src="${esc(o.photo)}" alt="">` : cover({id:o.id, icon:o.icon}, 44, 10)}</span><span class="grow"><span class="blk sm b c1">${esc(o.title)}</span><span class="blk xs mu">${esc(o.cat)} · ${esc(priceTxt(o.price))}</span></span></a>` : `<a class="hp" href="#project-${o.id}"><span class="thumb oico ot-t">${I('team', 'width:20px;height:20px')}</span><span class="grow"><span class="blk sm b c1">${esc(o.title)}</span><span class="blk xs mu">Проект · ${memberIds(o).length} из ${o.size} участников</span></span></a>`).join('')}</div>` : '<p class="sm mu">Пока ничего популярного.</p>'}
    </section>
  </div></div>`);
};

// ---------- ЕДИНЫЙ ПОИСК ----------
const QTYPES = [['all', 'Всё'], ['tutor', 'Репетиторы'], ['student', 'Студенты'], ['subject', 'Предметы'], ['event', 'События'], ['opp', 'Возможности'], ['project', 'Команды'], ['item', 'Маркет']];
function searchData() {
  const q = UI.q.trim().toLowerCase(), f = UI.qf, has = s => !q || String(s).toLowerCase().includes(q);
  const okP = x => (!f.uni || x.uni === f.uni) && (!f.fac || x.fac === f.fac) && (!f.course || String(x.course) === f.course);
  const subjHit = ids => ids.some(id => has(sName(id)) || has(subj(id).ru || ''));
  const r = {
    tutor: allTutors().filter(x => !x.self && okP(x) && (!f.subj || x.subjects.includes(f.subj)) && (has(x.name) || subjHit(x.subjects))),
    student: allStudents().filter(x => okP(x) && (!f.subj || [...x.can, ...x.need].includes(f.subj)) && (has(x.name) || x.interests.some(has) || x.skills.some(has) || subjHit([...x.can, ...x.need]))),
    subject: SUBJ.filter(s => (!f.uni || !s.uni || s.uni === f.uni) && (!f.course || String(s.course) === f.course) && (!f.subj || s.id === f.subj) && (has(s.name) || has(s.ru || ''))),
    event: allEvents().filter(e => (!f.uni || e.uni === f.uni) && (has(e.title) || has(e.cat) || has(e.place))),
    opp: OPPS.filter(o => has(o.title) || has(o.type) || has(o.org) || o.tags.some(has)),
    project: allProjects().filter(p => has(p.title) || has(p.desc) || p.need.some(n => has(n[0]) || has(n[1]))),
    item: allListings().filter(l => (!f.uni || l.uni === f.uni) && (has(l.title) || has(l.cat)))
  };
  if (f.fac || f.course || f.subj) { r.event = f.subj ? [] : r.event; r.opp = f.subj || f.course || f.fac ? r.opp.filter(o => !f.fac || o.areas.includes(FAC_AREA[f.fac])) : r.opp; r.project = f.subj ? [] : r.project; r.item = f.subj ? r.item.filter(l => has(sName(f.subj))) : r.item; }
  return r;
}
const rowTutor = x => `<a class="li" href="#tutor-${x.id}">${avatar(x, 42)}<span class="grow"><span class="blk b c1">${esc(x.name)}</span><span class="blk xs mu c2">${esc(sNames(x.subjects))}</span></span><span class="xs b none">${esc(priceTxt(x.price))}</span></a>`;
const rowStudent = x => `<a class="li" href="#user-${x.id}">${avatar(x, 42)}<span class="grow"><span class="blk b c1">${esc(x.name)}</span><span class="blk xs mu c2">${esc(uniLine(x))}</span></span>${nextI()}</a>`;
const rowSubject = s => `<a class="li" href="#tutors" data-a="bySubj" data-v="${s.id}"><span class="oico ot-p">${I('book', 'width:19px;height:19px')}</span><span class="grow"><span class="blk b c1">${esc(s.name)}</span><span class="blk xs mu c1">${esc([s.ru, s.course ? s.course + ' курс' : ''].filter(Boolean).join(' · '))} · репетиторов: ${allTutors().filter(x => x.subjects.includes(s.id)).length}</span></span>${nextI()}</a>`;
const rowEvent = e => `<a class="li" href="#event-${e.id}"><span class="dbox sm-d"><b>${new Date(e.date).getDate()}</b><span>${MON[new Date(e.date).getMonth()]}</span></span><span class="grow"><span class="blk b c2">${esc(e.title)}</span><span class="blk xs mu c1">${esc(e.place)}</span></span>${nextI()}</a>`;
const rowOpp = o => `<a class="li" href="#opp-${o.id}"><span class="oico ot-${OPP_C[o.type] || 'p'}">${I(OPP_I[o.type] || 'brief', 'width:19px;height:19px')}</span><span class="grow"><span class="blk b c2">${esc(o.title)}</span><span class="blk xs mu c1">${esc(o.type)} · ${esc(dlText(o.deadline))}</span></span>${nextI()}</a>`;
const rowProject = p => `<a class="li" href="#project-${p.id}"><span class="oico ot-t">${I('team', 'width:19px;height:19px')}</span><span class="grow"><span class="blk b c2">${esc(p.title)}</span><span class="blk xs mu c1">${esc(p.tag)} · ${p.members.length + (ST().joined[p.id] ? 1 : 0)} из ${p.size}</span></span>${nextI()}</a>`;
const rowItem = l => `<a class="li" href="#item-${l.id}"><span class="thumb">${l.photo ? `<img src="${esc(l.photo)}" alt="">` : cover({id:l.id, icon:l.icon}, 42, 10)}</span><span class="grow"><span class="blk b c2">${esc(l.title)}</span><span class="blk xs mu c1">${esc(l.cat)}</span></span><span class="xs b none">${esc(priceTxt(l.price))}</span></a>`;
const ROW = {tutor:rowTutor, student:rowStudent, subject:rowSubject, event:rowEvent, opp:rowOpp, project:rowProject, item:rowItem};
function searchResults() {
  const r = searchData(), types = UI.qType === 'all' ? Object.keys(r) : [UI.qType];
  const total = types.reduce((n, k) => n + r[k].length, 0);
  if (!UI.q.trim() && !Object.values(UI.qf).some(Boolean)) return `<div class="stack"><p class="sm mu">Ищи по имени, предмету (официальное название или по-русски), событию, стажировке или объявлению.</p>${ST().recent.length ? `<div><div class="label" style="margin-bottom:8px">Недавние запросы</div><div class="wrapx">${ST().recent.map(s => `<button class="chip" data-a="recent" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>` : ''}</div>`;
  if (!total) return empty('Ничего не нашлось', 'Попробуй другое слово или сбрось фильтры.', '<button class="btn sm" data-a="qReset">Сбросить фильтры</button>');
  return `<p class="sm mu" role="status">Найдено: ${total}</p>` + types.filter(k => r[k].length).map(k => `<section class="card"><div class="pad" style="padding-bottom:0"><div class="label">${esc(QTYPES.find(x => x[0] === k)[1])} · ${r[k].length}</div></div><div class="list">${r[k].slice(0, UI.qType === 'all' ? 4 : 50).map(ROW[k]).join('')}</div>${UI.qType === 'all' && r[k].length > 4 ? `<div class="pad" style="padding-top:4px"><button class="btn link" data-a="qType" data-v="${k}">Показать все: ${r[k].length}</button></div>` : ''}</section>`).join('');
}
const subjSelect = (cur, attrs, allLabel = 'Любой предмет') => `<select ${attrs}>${opt('', allLabel, cur)}${SUBJ.map(s => opt(s.id, s.name, cur)).join('')}</select>`;
V.search = () => shell('search', `<div class="headblk"><h1 class="h" style="font-size:clamp(26px,5vw,34px)">${esc(t('search'))}</h1>
  <form data-form="search" role="search" class="qs big"><label class="sr" for="sq">Что ищем</label>${I('search', 'width:20px;height:20px;color:var(--mu)')}<input id="sq" placeholder="Например, Calculus или хакатон" value="${esc(UI.q)}" data-in="q" autocomplete="off"></form>
  ${chips(QTYPES, 'qType', UI.qType)}
  <div class="filters f3">${facSelect(UI.qf.uni, UI.qf.fac, 'data-ch="qf.fac" aria-label="Факультет"')}${courseSelect(UI.qf.course, 'data-ch="qf.course" aria-label="Курс"')}${subjSelect(UI.qf.subj, 'data-ch="qf.subj" aria-label="Предмет"')}</div></div>
  <div id="sr" class="stack">${searchResults()}</div>`);

// ---------- СОХРАНЁННОЕ ----------
function savedItem(type, id) {
  const f = {tutor:() => allTutors().find(x => x.id === id), student:() => allStudents().find(x => x.id === id), event:() => allEvents().find(x => x.id === id), opp:() => OPPS.find(x => x.id === id), project:() => allProjects().find(x => x.id === id), item:() => allListings().find(x => x.id === id), swap:() => allStudents().find(x => x.id === id)}[type];
  const o = f && f(); if (!o) return '';
  const row = (type === 'swap' ? rowStudent : ROW[type])(o);
  return `<div class="hstack svrow"><div class="grow">${row}</div>${saveBtn(type, id)}</div>`;
}
V.saved = () => {
  const all = Object.keys(ST().saved).map(k => k.split(':')), tab = UI.savedTab;
  const list = all.filter(([ty]) => tab === 'all' || ty === tab);
  const counts = Object.fromEntries(SAVE_TYPES.map(([k]) => [k, all.filter(([ty]) => ty === k).length]));
  return shell('saved', `${head('saved')}
  ${chips([['all', 'Все · ' + all.length], ...SAVE_TYPES.filter(([k]) => counts[k]).map(([k, l]) => [k, l + ' · ' + counts[k]])], 'savedTab', tab)}
  ${list.length ? `<div class="card"><div class="list">${list.map(([ty, id]) => savedItem(ty, id)).join('')}</div></div>` : empty('Здесь пока пусто', 'Нажми на значок закладки у репетитора, события, стажировки, проекта или объявления — они появятся здесь и сохранятся после выхода из аккаунта.', '<a class="btn pr sm" href="#tutors">Найти репетитора</a>')}`);
};

// ---------- УВЕДОМЛЕНИЯ ----------
V.notifs = () => {
  const all = ST().notifs, list = UI.notifTab === 'unread' ? all.filter(n => !n.read) : all;
  return shell('notifs', `${head('notifs', unreadN() ? '<button class="btn sm" data-a="readAll">Прочитать все</button>' : '')}
  <div class="hstack" style="justify-content:space-between;flex-wrap:wrap">${chips([['all', 'Все · ' + all.length], ['unread', 'Непрочитанные · ' + unreadN()]], 'notifTab', UI.notifTab)}<a class="more-link" href="#settings">Настроить типы</a></div>
  ${list.length ? `<div class="card"><div class="list">${list.map(n => `<button class="li nrow ${n.read ? '' : 'unread'}" data-a="openN" data-v="${n.id}"><span class="oico ot-${n.type === 'request' ? 'p' : n.type === 'message' ? 'v' : n.type === 'team' ? 't' : n.type === 'event' ? 'w' : n.type === 'opp' ? 'g' : 'p'}">${I((NTYPES[n.type] || NTYPES.system)[0], 'width:19px;height:19px')}</span><span class="grow"><span class="blk sm ${n.read ? '' : 'b'}">${esc(n.text)}</span><span class="blk xs mu">${esc((NTYPES[n.type] || NTYPES.system)[1])} · ${esc(ago(n.ts))}</span></span>${n.read ? '' : '<span class="udot" aria-label="Не прочитано"></span>'}</button>`).join('')}</div></div>` : empty(UI.notifTab === 'unread' ? 'Все уведомления прочитаны' : 'Уведомлений пока нет', 'Здесь появятся ответы на заявки, сообщения, приглашения в команды и напоминания о событиях.')}`);
};

// ---------- ЛИЧНОЕ (меню на телефоне) ----------
V.me = () => { const p = PR(); const row = (k, sub, n) => `<a class="li" href="#${k}"><span class="oico ot-p">${I(NAVI[k], 'width:20px;height:20px')}</span><span class="grow"><span class="blk b">${esc(t(k))}</span><span class="blk xs mu">${esc(sub)}</span></span>${badge(n)}${nextI()}</a>`;
  return shell('me', `<a class="card pad hstack" href="#profile">${avatar(p, 60)}<span class="grow"><span class="blk b" style="font-size:18px">${esc(p.name)}</span><span class="blk sm mu c2">${esc(uniLine(p))}</span><span class="blk xs" style="color:var(--ac);font-weight:600;margin-top:2px">Открыть профиль</span></span>${nextI()}</a>
  <div class="card"><div class="list">${row('saved', Object.keys(ST().saved).length + ' в закладках', 0)}${row('chats', 'Переписка и заявки', navBadge('chats'))}${row('notifs', 'Ответы, приглашения, напоминания', navBadge('notifs'))}${row('profile', 'Учёба, навыки, режим репетитора', 0)}${row('settings', 'Тема, язык, уведомления, приватность', 0)}</div></div>
  <button class="btn big ghost" data-a="logout">${I('logout', 'width:19px;height:19px')}Выйти из аккаунта</button>`); };
