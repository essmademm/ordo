// ================= РАЗДЕЛЫ: у каждого своя композиция =================
const OPP_C = {'Стажировка':'p', 'Обмен':'v', 'Грант':'g', 'Конкурс':'w', 'Волонтёрство':'t', 'Программа':'v'};
const OPP_I = {'Стажировка':'brief', 'Обмен':'globe', 'Грант':'award', 'Конкурс':'star', 'Волонтёрство':'heart', 'Программа':'laptop'};
const sel = (label, inner) => `<label class="field sm-f">${esc(label)}${inner}</label>`;
const reqOf = (kind, to, extra = () => true) => ST().requests.find(r => r.kind === kind && r.to === to && r.dir === 'out' && extra(r));
const STATUS = {sent:'Заявка отправлена', accepted:'Заявка принята', declined:'Заявка отклонена', done:'Занятие состоялось', reviewed:'Отзыв оставлен'};

// ---------- Три отдельные проверки репетитора ----------
function verifs(x, full) {
  const tests = Object.entries(x.tests || {}).filter(([s]) => x.subjects.includes(s));
  const ac = x.academic === 'verified' ? ['ok', 'Документы проверены', 'Транскрипт проверен вручную модератором'] : x.academic === 'pending' ? ['wait', 'Документы на проверке', 'Транскрипт загружен, ожидает ручной проверки'] : ['no', 'Документы не загружены', 'Репетитор пока не загрузил транскрипт'];
  const te = tests.length ? ['ok', 'Тест: ' + tests.map(([s, v]) => `${sName(s)} ${v}/100`).join(', '), 'Проверка знаний по предмету в Ordo'] : ['no', 'Тест не пройден', 'Тест по предмету пока не сдан'];
  const r = tutorRating(x), n = tutorReviews(x).length;
  const re = n ? ['ok', `★ ${r.toFixed(1)} · ${n} отзыв${n === 1 ? '' : n < 5 ? 'а' : 'ов'}`, 'Отзывы только после подтверждённых занятий'] : ['no', 'Пока нет отзывов', 'Отзывы появятся после первых занятий'];
  const it = ([s, a, b], ic, label) => `<div class="vf vf-${s}">${I(ic, 'width:17px;height:17px')}<span class="grow"><span class="blk ${full ? 'b sm' : 'xs b'}">${esc(full ? label : a)}</span>${full ? `<span class="blk sm">${esc(a)}</span><span class="blk xs mu">${esc(b)}</span>` : ''}</span></div>`;
  return `<div class="vfs ${full ? 'full' : ''}">${it(ac, 'doc', 'Академическая проверка')}${it(te, 'test', 'Знание предмета')}${it(re, 'star', 'Качество преподавания')}</div>`;
}
const tutorCard = (x, w) => `<article class="card tcard2">
  <div class="hstack" style="align-items:flex-start">${avatar(x, 56)}<div class="grow"><a class="blk b c2" href="#tutor-${x.id}" style="font-size:16.5px">${esc(x.name)}</a><div class="xs mu">${esc(uniLine(x))}</div></div>${x.self ? '<span class="tag ac">Это ты</span>' : saveBtn('tutor', x.id)}</div>
  <div class="wrapx">${x.subjects.map(subjTag).join('')}</div>
  ${verifs(x)}
  ${w ? why(w) : ''}
  <div class="tfoot"><div><div class="b" style="font-size:17px">${esc(priceTxt(x.price))}<span class="xs mu" style="font-weight:500"> / час</span></div><div class="xs mu">${esc(x.format.map(fmtLabel).join(' · '))}${x.showGpa && x.gpa ? ' · GPA ' + x.gpa : ''}</div></div><a class="btn pr sm" href="#tutor-${x.id}">Подробнее</a></div>
</article>`;

function tutorList() {
  const f = UI.tf, q = (UI.tq || '').trim().toLowerCase();
  let list = allTutors().filter(x => (!f.subj || x.subjects.includes(f.subj)) && (!f.uni || x.uni === f.uni) && (!f.fac || x.fac === f.fac) && (!f.course || String(x.course) === f.course) && (!f.format || x.format.includes(f.format)) && (!f.price || x.price <= +f.price) && (!f.rating || (tutorRating(x) || 0) >= +f.rating) && (!f.gpa || (x.showGpa && x.gpa >= +f.gpa)) && (!f.verified || x.academic === 'verified') && (!q || x.name.toLowerCase().includes(q) || x.subjects.some(s => sName(s).toLowerCase().includes(q) || (subj(s).ru || '').toLowerCase().includes(q))));
  const recs = Object.fromEntries(recTutors(99).map(r => [r.x.id, r]));
  const srt = {rec:(a, b) => (recs[b.id]?.score || 0) - (recs[a.id]?.score || 0), rating:(a, b) => (tutorRating(b) || 0) - (tutorRating(a) || 0), cheap:(a, b) => a.price - b.price, exp:(a, b) => b.price - a.price}[f.sort] || (() => 0);
  list.sort(srt);
  if (!list.length) return empty('Под эти условия никто не подошёл', 'Убери часть фильтров или выбери другой предмет.', '<button class="btn sm" data-a="tfReset">Сбросить фильтры</button>');
  return `<p class="sm mu" role="status">Найдено репетиторов: ${list.length}</p><div class="grid tg">${list.map(x => tutorCard(x, recs[x.id]?.personal ? recs[x.id].why : '')).join('')}</div>`;
}
const nActive = o => Object.entries(o).filter(([k, v]) => k !== 'sort' && v).length;
const tutorFilters = () => { const f = UI.tf; return `<div class="card pad stack fpanel">
  <div class="hstack"><span class="b grow">Фильтры</span>${nActive(f) ? `<button class="btn link" data-a="tfReset">Сбросить</button>` : ''}</div>
  ${sel('Факультет', facSelect(f.uni, f.fac, 'data-ch="tf.fac"'))}
  ${sel('Курс репетитора', courseSelect(f.course, 'data-ch="tf.course"'))}
  ${sel('Формат', `<select data-ch="tf.format">${opt('', 'Любой', f.format)}${opt('online', 'Онлайн', f.format)}${opt('offline', 'Офлайн', f.format)}</select>`)}
  ${sel('Цена за час', `<select data-ch="tf.price">${opt('', 'Любая', f.price)}${opt(300, 'до 300 сом', f.price)}${opt(400, 'до 400 сом', f.price)}${opt(500, 'до 500 сом', f.price)}</select>`)}
  ${sel('Рейтинг по отзывам', `<select data-ch="tf.rating">${opt('', 'Любой', f.rating)}${opt(4.5, 'от 4.5', f.rating)}${opt(4, 'от 4.0', f.rating)}</select>`)}
  ${sel('GPA (если репетитор его открыл)', `<select data-ch="tf.gpa">${opt('', 'Не важно', f.gpa)}${opt(3.5, 'от 3.5', f.gpa)}${opt(3.8, 'от 3.8', f.gpa)}</select>`)}
  <label class="hstack sm" style="cursor:pointer"><input type="checkbox" data-ch="tf.verified" ${f.verified ? 'checked' : ''}> Только с проверенными документами</label>
</div>`; };
V.tutors = () => { const f = UI.tf; return shell('tutors', `${head('tutors', me().tutor?.status === 'active' ? '<a class="btn sm" href="#tutor-setup">Мой профиль репетитора</a>' : '<a class="btn sm" href="#tutor-setup">Стать репетитором</a>')}
  <div class="lay">
    <div class="p1 stack">
      <div class="tsearch">${sel('Предмет', subjSelect(f.subj, 'data-ch="tf.subj"', 'Все предметы'))}<label class="field sm-f">Имя или предмет<input class="inp" id="tq" placeholder="Например, Calculus" value="${esc(UI.tq || '')}" data-in="tq" autocomplete="off"></label>${sel('Сортировка', `<select data-ch="tf.sort">${opt('rec', 'Сначала подходящие мне', f.sort)}${opt('rating', 'По рейтингу', f.sort)}${opt('cheap', 'Сначала дешевле', f.sort)}${opt('exp', 'Сначала дороже', f.sort)}</select>`)}</div>
      <button class="btn ghost lt-only" data-a="showF" aria-expanded="${UI.showF}">${I('filter', 'width:18px;height:18px')}Фильтры${nActive(f) ? ' · ' + nActive(f) : ''}</button>
      ${UI.showF ? `<div class="lt-only">${tutorFilters()}</div>` : ''}
    </div>
    <aside class="ax wide-only">${tutorFilters()}</aside>
    <div class="p2" id="tl">${tutorList()}</div>
  </div>`); };

V.tutor = id => { const x = allTutors().find(t => t.id === id); if (!x) return V.missing('tutors');
  const rq = reqOf('lesson', x.id, r => ['sent', 'accepted'].includes(r.status)), rv = tutorReviews(x);
  return shell('tutors', `${subhead(t('tutors'), 'tutors', x.self ? '' : saveBtn('tutor', x.id))}
  <div class="lay">
    <div class="p1 stack">
      <section class="card pad stack"><div class="hstack" style="align-items:flex-start">${avatar(x, 72)}<div class="grow"><h2 class="h" style="font-size:24px">${esc(x.name)}</h2><div class="sm mu">${esc([uniById(x.uni)?.name, facName(x.fac), x.program, x.course + ' курс'].filter(Boolean).join(' · '))}</div></div></div>
        ${x.about ? `<p>${esc(x.about)}</p>` : ''}
        <div class="kv"><div><span class="xs mu">Цена</span><b>${esc(priceTxt(x.price))} / час</b></div><div><span class="xs mu">Формат</span><b>${esc(x.format.map(fmtLabel).join(', '))}</b></div><div><span class="xs mu">Опыт</span><b>${esc(x.exp || '—')}</b></div><div><span class="xs mu">GPA</span><b>${x.showGpa && x.gpa ? esc(x.gpa) : 'скрыт'}</b></div></div>
        <div><div class="label" style="margin-bottom:8px">Предметы</div><div class="wrapx">${x.subjects.map(subjTag).join('')}</div></div>
      </section>
      <section class="card pad stack"><h2 class="h" style="font-size:18px">Проверки</h2><p class="xs mu">Это три отдельные проверки. Мы не сводим их в одну оценку, чтобы было видно, что именно подтверждено.</p>${verifs(x, true)}</section>
    </div>
    <aside class="ax stack">${x.self ? `<div class="card pad stack"><div class="b">Это твой профиль репетитора</div><a class="btn pr" href="#tutor-setup">Редактировать</a></div>` : rq ? `<div class="card pad stack"><span class="tag ${rq.status === 'accepted' ? 'ok' : 'ac'}" style="align-self:flex-start">${esc(STATUS[rq.status])}</span><p class="sm">${esc(sName(rq.subj))} · ${esc(fmtLabel(rq.format))}${rq.when ? ' · ' + esc(rq.when) : ''}</p><a class="btn pr" href="#chat-${x.id}">Открыть переписку</a><a class="btn ghost" href="#chats" data-a="chatTab" data-v="req">Все заявки</a></div>` : `<form class="card pad stack" data-form="lesson" data-v="${x.id}"><h2 class="h" style="font-size:18px">Записаться на занятие</h2>
      <label class="field">Предмет<select id="q-subj">${x.subjects.map(s => opt(s, sName(s), (PR().need || []).find(n => x.subjects.includes(n)))).join('')}</select></label>
      <label class="field">Формат<select id="q-fmt">${x.format.map(f => opt(f, fmtLabel(f))).join('')}</select></label>
      <label class="field">Когда удобно<input id="q-when" placeholder="Например, будни после 17:00" maxlength="80"></label>
      <label class="field">Что нужно разобрать<textarea id="q-msg" maxlength="500" placeholder="Например, готовлюсь к мидтерму, не понимаю пределы"></textarea></label>
      <button class="btn pr big" type="submit">Отправить заявку</button><a class="btn ghost" href="#chat-${x.id}">Написать сообщение</a></form>`}</aside>
    <section class="p2 card pad stack"><h2 class="h" style="font-size:18px">Отзывы после занятий · ${rv.length}</h2>${rv.length ? rv.map(([r, w, tx]) => `<div class="rv"><div class="hstack"><span class="stars" aria-label="Оценка ${r} из 5">${'★'.repeat(r)}${'☆'.repeat(5 - r)}</span><span class="xs mu">${esc(w)}</span></div><p class="sm">${esc(tx)}</p></div>`).join('') : '<p class="sm mu">Отзывов пока нет. Отзыв может оставить только студент, у которого с этим репетитором было подтверждённое занятие.</p>'}</section>
  </div>`); };

// ---------- ОБМЕН ЗНАНИЯМИ ----------
V.swap = () => { const p = PR(), f = UI.sw;
  const list = recPeople(allStudents().filter(s => (!f.uni || s.uni === f.uni) && (!f.fac || s.fac === f.fac) && (!f.course || String(s.course) === f.course) && (!f.format || s.format.includes(f.format)))).filter(r => r.give.length || r.get.length);
  const mine = (title, key, ids) => `<div class="card pad stack"><div class="hstack"><span class="b grow">${esc(title)}</span><a class="btn sm ghost" href="#edit-${key}">Изменить</a></div><div class="wrapx">${ids.length ? ids.map(subjTag).join('') : '<span class="sm mu">Не указано</span>'}</div></div>`;
  return shell('swap', `${head('swap')}
  <div class="swapmine">${mine('Я могу помочь с', 'can', p.can || [])}<span class="arr" aria-hidden="true">${I('swap', 'width:22px;height:22px')}</span>${mine('Мне нужна помощь с', 'need', p.need || [])}</div>
  <div class="filters f3">${facSelect(f.uni, f.fac, 'data-ch="sw.fac" aria-label="Факультет"')}${courseSelect(f.course, 'data-ch="sw.course" aria-label="Курс"')}<select data-ch="sw.format" aria-label="Формат">${opt('', 'Любой формат', f.format)}${opt('online', 'Онлайн', f.format)}${opt('offline', 'Офлайн', f.format)}</select></div>
  ${!(p.can || []).length && !(p.need || []).length ? empty('Укажи, чем можешь помочь и что нужно тебе', 'Тогда Ordo подберёт студентов, с которыми можно обменяться знаниями.', '<a class="btn pr sm" href="#edit-can">Указать предметы</a>') : list.length ? `<div class="grid">${list.map(({s, why: w, give, get}) => { const rq = reqOf('swap', s.id); return `<article class="card pad stack"><div class="hstack">${avatar(s, 48)}<div class="grow"><a class="blk b c1" href="#user-${s.id}">${esc(s.name)}</a><div class="xs mu c2">${esc(uniLine(s))}</div></div>${saveBtn('swap', s.id)}</div>
      <div class="xch"><div><span class="xs mu">Поможет тебе</span><div class="wrapx">${(get.length ? get : s.can).map(subjTag).join('')}</div></div><div><span class="xs mu">Нужно ему(ей)</span><div class="wrapx">${(give.length ? give : s.need).map(subjTag).join('')}</div></div></div>
      ${why(w)}
      ${rq ? `<a class="btn on" href="#chat-${s.id}">${esc(STATUS[rq.status] || 'Заявка')} · открыть чат</a>` : `<button class="btn pr" data-a="swapReq" data-v="${s.id}">Предложить обмен</button>`}</article>`; }).join('')}</div>` : empty('Пока нет совпадений', 'Добавь больше предметов или сними фильтры.')}`); };

// ---------- ВОЗМОЖНОСТИ ----------
V.opps = () => { const types = ['Все', 'Стажировка', 'Конкурс', 'Грант', 'Программа', 'Обмен', 'Волонтёрство', 'Мои отклики'];
  const recs = Object.fromEntries(recOpps(99).map(r => [r.o.id, r.why]));
  const list = OPPS.filter(o => UI.oppType === 'Все' || o.type === UI.oppType || (UI.oppType === 'Мои отклики' && ST().oppApplied[o.id])).sort((a, b) => a.deadline.localeCompare(b.deadline));
  return shell('opps', `${head('opps')}${chips(types.map(x => [x, x]), 'oppType', UI.oppType)}
  ${list.length ? `<div class="grid og">${list.map(o => { const d = daysLeft(o.deadline), ap = ST().oppApplied[o.id]; return `<article class="card ocard ${d < 0 ? 'past' : ''}"><div class="otop ot-${OPP_C[o.type]}">${I(OPP_I[o.type], 'width:18px;height:18px')}<span class="b">${esc(o.type)}</span>${o.paid ? '<span class="tag" style="margin-left:auto">Оплачивается</span>' : ''}</div>
    <div class="pad stack" style="gap:8px;flex:1"><div class="hstack" style="align-items:flex-start"><a class="b grow c3" href="#opp-${o.id}" style="font-size:16.5px">${esc(o.title)}</a>${saveBtn('opp', o.id)}</div><div class="sm mu">${esc(o.org)}</div><p class="sm c3">${esc(o.desc)}</p>
    ${recs[o.id] ? why(recs[o.id]) : ''}
    <div class="tfoot"><span class="sm ${d >= 0 && d < 7 ? 'b urg' : 'mu'}">${I('clock', 'width:15px;height:15px')} ${esc(dlText(o.deadline))}</span>${ap ? `<span class="tag ok">${esc(ap.status)}</span>` : `<a class="btn sm ${d < 0 ? '' : 'pr'}" href="#opp-${o.id}">${d < 0 ? 'Подробнее' : 'Откликнуться'}</a>`}</div></div></article>`; }).join('')}</div>` : empty(UI.oppType === 'Мои отклики' ? 'Ты ещё никуда не откликнулся' : 'В этой категории пока пусто')}`); };
V.opp = id => { const o = OPPS.find(x => x.id === id); if (!o) return V.missing('opps'); const d = daysLeft(o.deadline), ap = ST().oppApplied[o.id];
  return shell('opps', `${subhead(t('opps'), 'opps', saveBtn('opp', o.id))}<div class="lay">
  <section class="p1 card pad stack"><div class="otop ot-${OPP_C[o.type]}" style="border-radius:12px;align-self:flex-start">${I(OPP_I[o.type], 'width:18px;height:18px')}<span class="b">${esc(o.type)}</span></div><h2 class="h" style="font-size:26px">${esc(o.title)}</h2><div class="mu">${esc(o.org)}</div><p>${esc(o.desc)}</p><div class="wrapx">${o.tags.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>${recOpps(99).find(r => r.o.id === id) ? why(recOpps(99).find(r => r.o.id === id).why) : ''}</section>
  <aside class="ax card pad stack"><div class="kv one"><div><span class="xs mu">Дедлайн</span><b>${esc(fmtDate(o.deadline))}</b><span class="sm ${d < 7 ? 'urg b' : 'mu'}">${esc(dlText(o.deadline))}</span></div></div>
    ${ap ? `<div class="note ok">${I('check', 'width:18px;height:18px')}<span>Отклик отправлен ${esc(ago(ap.ts))}. Статус: <b>${esc(ap.status)}</b></span></div><button class="btn ghost" data-a="oppCancel" data-v="${o.id}">Отозвать отклик</button>` : d < 0 ? '<p class="sm mu">Приём заявок завершён.</p>' : `<form data-form="opp" data-v="${o.id}" class="stack"><label class="field">Сопроводительное сообщение<textarea id="o-msg" maxlength="800" placeholder="Коротко: почему ты подходишь"></textarea></label><p class="xs mu">К отклику прикрепится твой профиль: учёба, навыки, опыт и проекты.</p><button class="btn pr big" type="submit">Откликнуться</button></form>`}</aside></div>`); };

// ---------- СОБЫТИЯ ----------
const EV_CATS = ['Все', 'Карьера', 'Обучение', 'Хакатон', 'Учёба', 'Спорт', 'Поход', 'Праздник'];
const goingN = e => e.going + (ST().going[e.id] && !e.mine ? 1 : 0);
const evPoster = e => { const d = new Date(e.date), on = ST().going[e.id], n = goingN(e), full = e.spots && n >= e.spots && !on; return `<article class="card evcard poster"><a href="#event-${e.id}" class="pimg" tabindex="-1" aria-hidden="true">${cover(e, 150)}<span class="pdate"><b>${d.getDate()}</b>${MON[d.getMonth()]}</span></a>
  <div class="bd"><div class="hstack"><span class="tag ac">${esc(e.cat)}</span><span class="xs mu grow c1">${e.kind === 'students' ? 'от студентов' : 'от университета'}</span>${saveBtn('event', e.id)}</div>
  <a href="#event-${e.id}" class="b c2" style="font-size:16.5px">${esc(e.title)}</a><div class="xs mu c2">${esc(fmtDate(e.date))} · ${esc(e.place)}</div>
  <div class="ft"><span class="xs mu">${n}${e.spots ? ' из ' + e.spots : ''} идут</span><button class="btn sm ${on ? 'on' : full ? '' : 'pr'}" data-a="going" data-v="${e.id}" ${full ? 'disabled' : ''}>${on ? I('check', 'width:16px;height:16px') + 'Ты идёшь' : full ? 'Мест нет' : 'Записаться'}</button></div></div></article>`; };
V.events = () => { const f = UI.evUni || '';
  const list = allEvents().filter(e => new Date(e.date) > Date.now() - 864e5 && (UI.evCat === 'Все' || e.cat === UI.evCat) && (!f || e.uni === f || !e.uni));
  const feat = UI.evCat === 'Все' && !f ? list.find(e => e.featured) : null;
  return shell('events', `${head('events', '<a class="btn pr sm" href="#meetup-new">' + I('plus', 'width:17px;height:17px') + '<span>Собрать встречу</span></a>')}
  <div class="hstack" style="flex-wrap:wrap;gap:10px"><div class="grow">${chips(EV_CATS.map(x => [x, x]), 'evCat', UI.evCat)}</div></div>
  ${feat ? `<a class="card feat" href="#event-${feat.id}"><div class="fimg">${cover(feat, 220)}</div><div class="pad stack" style="gap:6px"><span class="tag warm" style="align-self:flex-start">Главное событие недели</span><h2 class="h" style="font-size:24px">${esc(feat.title)}</h2><div class="sm mu">${esc(fmtDate(feat.date))} · ${esc(feat.place)}</div><p class="sm c3">${esc(feat.desc)}</p><span class="sm b" style="color:var(--ac)">${goingN(feat)} идут · подробнее</span></div></a>` : ''}
  ${list.filter(e => e !== feat).length ? `<div class="grid eg">${list.filter(e => e !== feat).map(evPoster).join('')}</div>` : empty('Событий нет', 'Смени категорию или собери свою встречу.', '<a class="btn pr sm" href="#meetup-new">Собрать встречу</a>')}`); };
V.event = id => { const e = allEvents().find(x => x.id === id); if (!e) return V.missing('events'); const on = ST().going[e.id], n = goingN(e), full = e.spots && n >= e.spots && !on;
  return shell('events', `${subhead(t('events'), 'events', saveBtn('event', e.id))}<div class="lay">
  <div class="p1 stack"><div class="card" style="overflow:hidden">${cover(e, 240)}</div><div class="stack" style="gap:6px"><span class="tag ac" style="align-self:flex-start">${esc(e.cat)}</span><h2 class="h" style="font-size:28px">${esc(e.title)}</h2><p>${esc(e.desc)}</p>${e.org ? `<p class="sm mu">Организатор: ${esc(e.org)}</p>` : ''}</div>
  ${e.mine ? `<label class="btn ghost" style="align-self:flex-start">${I('upload', 'width:18px;height:18px')}Заменить обложку<input type="file" accept="image/*" data-up="event" data-v="${e.id}" class="sr"></label>` : ''}</div>
  <aside class="ax card pad stack"><div class="kv one"><div><span class="xs mu">Когда</span><b>${esc(fmtDate(e.date))}</b></div><div><span class="xs mu">Где</span><b>${esc(e.place)}</b></div><div><span class="xs mu">Участники</span><b>${n}${e.spots ? ' из ' + e.spots : ''}</b></div></div>
  <button class="btn big ${on ? 'on' : 'pr'}" data-a="going" data-v="${e.id}" ${full ? 'disabled' : ''}>${on ? I('check', 'width:18px;height:18px') + 'Ты записан(а) · отменить' : full ? 'Мест нет' : 'Записаться'}</button>${on ? '<p class="xs mu">Мы напомним о событии в уведомлениях.</p>' : ''}</aside></div>`, 'sub'); };
V['meetup-new'] = () => shell('events', `${subhead('Новая встреча', 'events')}<form data-form="meetup" class="stack narrowf">
  <label class="pv" id="pv">${UI.photo ? `<img src="${UI.photo}" alt="">` : `<span class="stack" style="align-items:center;gap:4px">${I('upload', 'width:24px;height:24px')}<span class="sm b">Добавить обложку</span><span class="xs mu">JPG или PNG до 10 МБ</span></span>`}<input type="file" accept="image/*" data-up="photo" class="sr"></label>
  <label class="field">Название<input id="m-title" required maxlength="80" placeholder="Например, учёба к финалам в библиотеке"></label>
  <div class="fgrid"><label class="field">Категория<select id="m-cat">${EV_CATS.slice(1).map(c => opt(c, c)).join('')}</select></label><label class="field">Когда<input id="m-date" type="datetime-local" required></label></div>
  <div class="fgrid"><label class="field">Место<input id="m-place" required maxlength="80"></label><label class="field">Сколько мест<input id="m-spots" type="number" min="2" max="500" value="8"></label></div>
  <label class="field">Описание<textarea id="m-desc" maxlength="600"></textarea></label>
  <button class="btn pr big" type="submit">Опубликовать</button></form>`, 'sub narrow');

// ---------- МАРКЕТ ----------
const MK_CATS = ['Все', 'Учебники', 'Конспекты', 'Техника', 'Услуги', 'Бесплатно'];
const MK_ICON = {Учебники:'book', Конспекты:'doc', Техника:'laptop', Услуги:'pen', Бесплатно:'heart'};
V.market = () => { const list = allListings().filter(l => !l.sold && (UI.mkCat === 'Все' || l.cat === UI.mkCat) && (!UI.mkUni || l.uni === UI.mkUni));
  return shell('market', `${head('market', '<a class="btn pr sm" href="#item-new">' + I('plus', 'width:17px;height:17px') + '<span>Разместить</span></a>')}
  <div class="hstack" style="flex-wrap:wrap;gap:10px"><div class="grow">${chips(MK_CATS.map(x => [x, x]), 'mkCat', UI.mkCat)}</div></div>
  ${list.length ? `<div class="grid mg">${list.map(l => `<article class="card mcard"><a href="#item-${l.id}" class="mimg" tabindex="-1" aria-hidden="true">${l.photo ? `<img src="${esc(l.photo)}" alt="">` : cover({id:l.id, icon:l.icon}, 160)}</a><div class="bd"><div class="hstack"><span class="b grow" style="font-size:17px">${esc(priceTxt(l.price))}</span>${saveBtn('item', l.id)}</div><a href="#item-${l.id}" class="sm b c2">${esc(l.title)}</a><span class="xs mu c1">${esc(l.cat)}</span></div></article>`).join('')}</div>` : empty('Объявлений нет', 'Смени категорию или размести своё.', '<a class="btn pr sm" href="#item-new">Разместить</a>')}`); };
V.item = id => { const l = allListings().find(x => x.id === id); if (!l) return V.missing('market'); const s = l.mine ? PR() : who(l.who);
  return shell('market', `${subhead(t('market'), 'market', saveBtn('item', l.id))}<div class="lay">
  <div class="p1 card" style="overflow:hidden">${l.photo ? `<img src="${esc(l.photo)}" alt="${esc(l.title)}" style="width:100%;max-height:420px;object-fit:cover;display:block">` : cover({id:l.id, icon:l.icon}, 280)}</div>
  <aside class="ax card pad stack"><span class="tag ac" style="align-self:flex-start">${esc(l.cat)}</span><h2 class="h" style="font-size:24px">${esc(l.title)}</h2><div class="b" style="font-size:22px">${esc(priceTxt(l.price))}</div>${l.desc ? `<p class="sm">${esc(l.desc)}</p>` : ''}
    <div class="hstack">${avatar(s, 40)}<div class="grow"><div class="sm b">${esc(s.name)}</div><div class="xs mu">${esc(fmtDate(l.date))}</div></div></div>
    ${l.mine ? `<button class="btn ghost" data-a="itemSold" data-v="${l.id}">${l.sold ? 'Вернуть в продажу' : 'Снять с публикации'}</button>` : `<button class="btn pr big" data-a="itemContact" data-v="${l.id}">Написать продавцу</button>`}</aside></div>`, 'sub'); };
V['item-new'] = () => shell('market', `${subhead('Новое объявление', 'market')}<form data-form="item" class="stack narrowf">
  <label class="pv" id="pv">${UI.photo ? `<img src="${UI.photo}" alt="">` : `<span class="stack" style="align-items:center;gap:4px">${I('upload', 'width:24px;height:24px')}<span class="sm b">Добавить фото</span><span class="xs mu">JPG или PNG до 10 МБ</span></span>`}<input type="file" accept="image/*" data-up="photo" class="sr"></label>
  <label class="field">Что продаёшь или предлагаешь<input id="i-title" required maxlength="80"></label>
  <div class="fgrid"><label class="field">Категория<select id="i-cat">${MK_CATS.slice(1).map(c => opt(c, c)).join('')}</select></label><label class="field">Цена, сом<input id="i-price" type="number" min="0" max="1000000" value="0"></label></div>
  <label class="field">Описание<textarea id="i-desc" maxlength="600" placeholder="Состояние, где можно встретиться"></textarea></label>
  <button class="btn pr big" type="submit">Опубликовать</button></form>`, 'sub narrow');

// ---------- КОМАНДЫ ----------
const memberIds = p => [...p.members, ...(ST().joined[p.id] ? [DB.session] : [])];
const avStack = ids => `<span class="avs">${ids.slice(0, 4).map(id => avatar(id === DB.session ? PR() : who(id), 30)).join('')}</span>`;
V.teams = () => { const recs = Object.fromEntries(recProjects(99).map(r => [r.p.id, r.why]));
  return shell('teams', `${head('teams', '<a class="btn pr sm" href="#project-new">' + I('plus', 'width:17px;height:17px') + '<span>Создать проект</span></a>')}
  <div class="grid pg">${allProjects().map(p => { const ids = memberIds(p), rq = reqOf('team', p.id); return `<article class="card pad stack"><div class="hstack"><span class="tag ac">${esc(p.tag)}</span><span class="grow"></span>${saveBtn('project', p.id)}</div>
    <a class="b c2" href="#project-${p.id}" style="font-size:17px">${esc(p.title)}</a><p class="sm mu c3">${esc(p.desc)}</p>
    <div><div class="xs mu" style="margin-bottom:6px">Ищут</div><div class="roles">${p.need.map(([r, s]) => `<span class="role"><b>${esc(r)}</b><span>${esc(s)}</span></span>`).join('')}</div></div>
    ${recs[p.id] ? why(recs[p.id]) : ''}
    <div class="tfoot">${avStack(ids)}<span class="xs mu grow">${ids.length} из ${p.size}</span>${p.mine || ST().joined[p.id] ? '<span class="tag ok">Ты в команде</span>' : rq ? `<span class="tag ac">${esc(STATUS[rq.status])}</span>` : `<button class="btn sm pr" data-a="teamReq" data-v="${p.id}">Хочу в команду</button>`}</div></article>`; }).join('')}</div>`); };
V.project = id => { const p = allProjects().find(x => x.id === id); if (!p) return V.missing('teams'); const ids = memberIds(p), rq = reqOf('team', p.id);
  return shell('teams', `${subhead(t('teams'), 'teams', saveBtn('project', p.id))}<div class="lay">
  <section class="p1 card pad stack"><span class="tag ac" style="align-self:flex-start">${esc(p.tag)}</span><h2 class="h" style="font-size:26px">${esc(p.title)}</h2><p>${esc(p.desc)}</p>
    <div><div class="label" style="margin-bottom:8px">Нужны в команду</div><div class="roles">${p.need.map(([r, s]) => `<span class="role"><b>${esc(r)}</b><span>${esc(s)}</span></span>`).join('')}</div></div></section>
  <aside class="ax card pad stack"><div class="label">Участники · ${ids.length} из ${p.size}</div><div class="list" style="padding:0">${ids.map(id => { const u = id === DB.session ? PR() : who(id); return `<div class="li">${avatar(u, 36)}<span class="grow sm b c1">${esc(u.name)}</span>${id === p.captain ? '<span class="xs mu">капитан</span>' : ''}</div>`; }).join('')}</div>
    ${p.mine ? '<p class="sm mu">Это твой проект. Заявки участников придут в «Сообщения → Заявки».</p>' : ST().joined[p.id] ? `<a class="btn ghost" href="#chat-${p.captain}">Написать капитану</a>` : rq ? `<span class="tag ac">${esc(STATUS[rq.status])}</span>` : `<button class="btn pr big" data-a="teamReq" data-v="${p.id}">Хочу в команду</button>`}</aside></div>`, 'sub'); };
V['project-new'] = () => shell('teams', `${subhead('Новый проект', 'teams')}<form data-form="project" class="stack narrowf">
  <label class="field">Название<input id="p-title" required maxlength="80"></label>
  <div class="fgrid"><label class="field">Тип<select id="p-tag">${['Хакатон', 'Стартап', 'Учебный проект', 'Клуб', 'Исследование'].map(c => opt(c, c)).join('')}</select></label><label class="field">Размер команды<input id="p-size" type="number" min="2" max="30" value="4"></label></div>
  <label class="field">Описание<textarea id="p-desc" required maxlength="600"></textarea></label>
  <label class="field">Кто нужен (роль — навык, каждая с новой строки)<textarea id="p-need" placeholder="Дизайнер — Figma&#10;Backend — Python"></textarea></label>
  <button class="btn pr big" type="submit">Опубликовать</button></form>`, 'sub narrow');

// ---------- ЕДИНОМЫШЛЕННИКИ И ОБМЕН ----------
V.friends = () => { const f = UI.ff;
  const list = recPeople(allStudents().filter(s => (!f.uni || s.uni === f.uni) && (!f.fac || s.fac === f.fac) && (!f.course || String(s.course) === f.course) && (!f.interest || s.interests.includes(f.interest))));
  return shell('friends', `${head('friends')}
  <div class="filters f3">${facSelect(f.uni, f.fac, 'data-ch="ff.fac" aria-label="Факультет"')}${courseSelect(f.course, 'data-ch="ff.course" aria-label="Курс"')}<select data-ch="ff.interest" aria-label="Интерес">${opt('', 'Любой интерес', f.interest)}${INTERESTS.map(i => opt(i, i, f.interest)).join('')}</select></div>
  ${list.length ? `<div class="grid">${list.map(({s, why: w, ci}) => `<article class="card pad stack"><div class="hstack">${avatar(s, 52)}<div class="grow"><a class="blk b c1" href="#user-${s.id}">${esc(s.name)}</a><div class="xs mu c2">${esc(uniLine(s))}</div></div>${saveBtn('student', s.id)}</div>
    <div class="wrapx">${s.interests.slice(0, 4).map(i => `<span class="tag ${ci.includes(i) ? 'ac' : ''}">${esc(i)}</span>`).join('')}</div>${why(w)}
    <a class="btn" href="#chat-${s.id}">${I('chat', 'width:17px;height:17px')}Написать</a></article>`).join('')}</div>` : empty('Никого не нашли', 'Сними часть фильтров.')}`); };
V.abroad = () => shell('abroad', `${head('abroad')}<div class="grid">${ABROAD.map(a => `<article class="card pad stack"><div class="hstack">${avatar(a, 52)}<div class="grow"><div class="b c1">${esc(a.name)}</div><div class="xs mu">${esc(uniShort(a.uni))} → ${esc(a.host)}</div></div></div>
  <div class="hstack sm">${I('pin', 'width:17px;height:17px;color:var(--ac)')}<span>${esc(a.city)}, ${esc(a.country)}</span></div><p class="sm mu">${esc(a.about)}</p><a class="btn" href="#chat-${a.id}">${I('chat', 'width:17px;height:17px')}Задать вопрос</a></article>`).join('')}</div>`);
V.user = id => { const s = allStudents().find(x => x.id === id) || ABROAD.find(x => x.id === id); if (!s) return V.missing('friends');
  return shell('friends', `${subhead('Профиль студента', 'friends', s.can ? saveBtn('student', s.id) : '')}<div class="stack narrowf">
  <section class="card pcov"><div class="band"></div><div class="pad stack" style="padding-top:0">${avatar(s, 88)}<div><h2 class="h" style="font-size:24px">${esc(s.name)}</h2><div class="sm mu">${esc([uniById(s.uni)?.name, facName(s.fac), s.program, s.course ? s.course + ' курс' : ''].filter(Boolean).join(' · '))}</div></div>${s.about ? `<p>${esc(s.about)}</p>` : ''}<a class="btn pr" href="#chat-${s.id}" style="align-self:flex-start">${I('chat', 'width:17px;height:17px')}Написать</a></div></section>
  ${s.can ? `<section class="card pad stack"><div class="label">Может помочь</div><div class="wrapx">${s.can.map(subjTag).join('') || '<span class="sm mu">—</span>'}</div><div class="label">Нужна помощь</div><div class="wrapx">${s.need.map(subjTag).join('') || '<span class="sm mu">—</span>'}</div><div class="label">Навыки</div><div class="wrapx">${s.skills.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div><div class="label">Интересы</div><div class="wrapx">${s.interests.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div></section>` : ''}</div>`, 'sub'); };
V.missing = back => shell(back, `${subhead('Не найдено', back)}${empty('Такой страницы нет', 'Возможно, объявление или событие удалили.', `<a class="btn pr sm" href="#${back}">Вернуться</a>`)}`, 'sub');
