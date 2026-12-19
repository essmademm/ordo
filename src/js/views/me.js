// ================= ПРОФИЛЬ, РЕПЕТИТОР, СООБЩЕНИЯ, НАСТРОЙКИ =================
const LISTS = {
  achievements:{title:'Достижения', empty:'Олимпиады, хакатоны, стипендии, награды', fields:[['title', 'Название', 'text', true], ['year', 'Год', 'text']]},
  certs:{title:'Сертификаты', empty:'Например, IELTS, курсы Coursera, Google Data Analytics', fields:[['title', 'Название', 'text', true], ['org', 'Кем выдан', 'text'], ['year', 'Год', 'text']]},
  experience:{title:'Опыт работы и волонтёрства', empty:'Работа, стажировки, волонтёрство', fields:[['kind', 'Тип', ['Работа', 'Стажировка', 'Волонтёрство']], ['title', 'Роль', 'text', true], ['org', 'Организация', 'text'], ['period', 'Период', 'text']]},
  projects:{title:'Проекты', empty:'Учебные и личные проекты со ссылкой', fields:[['title', 'Название', 'text', true], ['desc', 'Описание', 'textarea'], ['link', 'Ссылка', 'url']]},
  languages:{title:'Языки', empty:'Языки и уровень владения', fields:[['name', 'Язык', LANGS, true], ['level', 'Уровень', ['Базовый', 'Средний', 'Свободно', 'Родной']]]},
  links:{title:'Ссылки', empty:'GitHub, LinkedIn, портфолио', fields:[['label', 'Название', 'text', true], ['url', 'Адрес', 'url', true]]}
};
const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '';
const itemLine = (k, it) => k === 'experience' ? `<b>${esc(it.title)}</b>${it.org ? ' · ' + esc(it.org) : ''}<span class="blk xs mu">${esc([it.kind, it.period].filter(Boolean).join(' · '))}</span>` : k === 'languages' ? `<b>${esc(it.name)}</b> <span class="mu">· ${esc(it.level || '')}</span>` : k === 'links' ? (safeUrl(it.url) ? `<a href="${esc(safeUrl(it.url))}" target="_blank" rel="noopener" class="b" style="color:var(--ac)">${esc(it.label)}</a>` : `<b>${esc(it.label)}</b>`) + `<span class="blk xs mu any">${esc(it.url)}</span>` : k === 'projects' ? `<b>${esc(it.title)}</b>${it.desc ? `<span class="blk sm">${esc(it.desc)}</span>` : ''}${safeUrl(it.link) ? `<a class="blk xs any" style="color:var(--ac)" href="${esc(safeUrl(it.link))}" target="_blank" rel="noopener">${esc(it.link)}</a>` : ''}` : `<b>${esc(it.title)}</b>${it.org ? ' · ' + esc(it.org) : ''}${it.year ? ` <span class="mu">· ${esc(it.year)}</span>` : ''}`;
const psec = (title, key, body, isEmpty, emptyTxt) => `<section class="card pad stack psec"><div class="hstack"><h2 class="h grow" style="font-size:18px">${esc(title)}</h2><a class="btn sm ghost" href="#edit-${key}" aria-label="Изменить: ${esc(title)}">${I('pen', 'width:16px;height:16px')}<span class="hide-sm">Изменить</span></a></div>${isEmpty ? `<a href="#edit-${key}" class="addrow">${I('plus', 'width:17px;height:17px')}<span>${esc(emptyTxt)}</span></a>` : body}</section>`;

function tutorBox() {
  const tu = me().tutor || {status:'none'};
  if (tu.status === 'active') { const x = allTutors().find(y => y.self); return `<div class="card pad stack"><div class="hstack"><span class="tag ok">Режим репетитора включён</span></div><p class="sm">${esc(sNames(tu.subjects))} · ${esc(priceTxt(+tu.price))}/ч</p>${x ? verifs(x) : ''}<div class="hstack" style="flex-wrap:wrap"><a class="btn sm pr" href="#tutor-${DB.session}">Как видят ученики</a><a class="btn sm" href="#tutor-setup">Редактировать</a></div></div>`; }
  if (tu.status === 'draft') return `<div class="card pad stack"><span class="tag warm" style="align-self:flex-start">Черновик анкеты репетитора</span><p class="sm mu">Анкета сохранена. Её можно дополнить и опубликовать, когда будешь готов.</p><a class="btn pr" href="#tutor-setup">Продолжить заполнение</a></div>`;
  if (tu.status === 'off') return `<div class="card pad stack"><span class="tag" style="align-self:flex-start">Режим репетитора выключен</span><p class="sm mu">Анкета сохранена, но не видна ученикам.</p><a class="btn pr" href="#tutor-setup">Включить снова</a></div>`;
  return `<div class="card pad stack tutcta"><div class="b">Стать репетитором</div><p class="sm mu">Помогай другим студентам по своим предметам и получай оплату за занятия. Анкету можно заполнять постепенно.</p><a class="btn pr" href="#tutor-setup">Заполнить анкету</a></div>`;
}
V.profile = () => { const u = me(), p = PR(), pct = profilePct();
  return shell('profile', `<div class="lay">
  <div class="p1 stack">
    <section class="card pcov"><div class="band"></div><div class="pad stack" style="padding-top:0">
      <div class="hstack" style="align-items:flex-end"><label class="avup" title="Загрузить фото">${avatar(p, 96)}<span class="avbtn">${I('upload', 'width:16px;height:16px')}</span><input type="file" accept="image/*" data-up="avatar" class="sr" aria-label="Загрузить фото профиля"></label><span class="grow"></span><a class="btn sm" href="#edit-main">${I('pen', 'width:16px;height:16px')}Изменить</a></div>
      <div><h1 class="h" style="font-size:26px">${esc(p.name)}</h1><div class="sm mu">${esc([p.program, p.course ? p.course + ' курс' : '', p.sem ? p.sem + ' семестр' : ''].filter(Boolean).join(' · '))}</div><div class="sm mu">${esc([uniById(p.uni)?.name, facName(p.fac)].filter(Boolean).join(' · '))}</div></div>
      ${p.about ? `<p>${esc(p.about)}</p>` : '<a href="#edit-main" class="addrow">' + I('plus', 'width:17px;height:17px') + '<span>Расскажи о себе в паре предложений</span></a>'}
    </div></section>
    ${psec('Учёба', 'study', `<div class="kv"><div><span class="xs mu">Университет</span><b>${esc(uniShort(p.uni))}</b></div><div><span class="xs mu">Факультет</span><b>${esc(facName(p.fac))}</b></div><div><span class="xs mu">Программа</span><b>${esc(p.program || '—')}</b></div><div><span class="xs mu">Курс и семестр</span><b>${p.course || '—'} курс${p.sem ? ', ' + p.sem + ' семестр' : ''}</b></div></div>`, false)}
    ${psec('Мои предметы', 'subjects', `<div class="wrapx">${(p.subjects || []).map(subjTag).join('')}</div><p class="xs mu">По этим предметам Ordo подбирает репетиторов, обмен знаниями и единомышленников.</p>`, !(p.subjects || []).length, 'Добавь предметы, которые изучаешь')}
    ${psec('Навыки', 'skills', `<div class="wrapx">${(p.skills || []).map(s => `<span class="tag">${esc(s)}</span>`).join('')}</div>`, !(p.skills || []).length, 'Например, Python, Figma, Excel, публичные выступления')}
    ${Object.entries(LISTS).map(([k, d]) => psec(d.title, k, `<ul class="items">${(p[k] || []).map(it => `<li>${itemLine(k, it)}</li>`).join('')}</ul>`, !(p[k] || []).length, d.empty)).join('')}
    ${psec('Интересы', 'interests', `<div class="wrapx">${(p.interests || []).map(s => `<span class="tag">${esc(s)}</span>`).join('')}</div>`, !(p.interests || []).length, 'Выбери интересы для подбора единомышленников и событий')}
  </div>
  <aside class="ax stack">
    <div class="card pad stack"><div class="hstack"><span class="b grow">Профиль заполнен</span><span class="b">${pct}%</span></div><div class="pbar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div><p class="xs mu">Заполненный профиль видят команды и работодатели, когда ты откликаешься.</p></div>
    ${tutorBox()}
    <div class="card pad stack"><div class="b">Проверки аккаунта</div>
      <div class="vf vf-${u.verified ? 'ok' : 'no'}">${I('mail', 'width:17px;height:17px')}<span class="grow sm">${u.demo ? 'Демо-аккаунт' : u.verified ? 'Почта подтверждена' : 'Почта не подтверждена'}<span class="blk xs mu any">${esc(u.email)}</span></span></div>
      <div class="vf vf-${u.tutor?.transcript ? 'wait' : 'no'}">${I('doc', 'width:17px;height:17px')}<span class="grow sm">${u.tutor?.transcript ? 'Транскрипт на ручной проверке' : 'Транскрипт не загружен'}</span></div>
      <div class="vf vf-${Object.keys(ST().tests).length ? 'ok' : 'no'}">${I('test', 'width:17px;height:17px')}<span class="grow sm">${Object.keys(ST().tests).length ? 'Тесты: ' + Object.entries(ST().tests).map(([s, v]) => `${sName(s)} ${v.score}/100`).join(', ') : 'Тесты по предметам не пройдены'}</span></div>
      <a class="more-link" href="#tests">Пройти тест по предмету</a></div>
    <div class="card pad stack"><div class="b">Приватность</div><p class="sm mu">GPA ${u.privacy?.showGpa ? 'виден в профиле репетитора' : 'скрыт'}. Транскрипт никогда не показывается другим студентам.</p><a class="more-link" href="#settings">Настроить</a></div>
  </aside></div>`); };

// ---------- Редактирование разделов профиля ----------
V.edit = key => { const p = PR(), back = ['can', 'need'].includes(key) ? 'swap' : 'profile';
  const wrap = (title, body) => shell('profile', `${subhead(title, back)}<div class="stack narrowf">${body}</div>`, 'sub narrow');
  if (key === 'main') return wrap('Основное', `<form data-form="main" class="stack"><div class="hstack"><label class="avup">${avatar(p, 80)}<span class="avbtn">${I('upload', 'width:16px;height:16px')}</span><input type="file" accept="image/*" data-up="avatar" class="sr" aria-label="Загрузить фото"></label><div class="grow"><div class="b">Фото профиля</div><div class="xs mu">JPG или PNG до 10 МБ. Сожмём до 400 px.</div>${p.avatar ? '<button type="button" class="btn link" data-a="avDel" style="padding-left:0">Удалить фото</button>' : ''}</div></div>
    <label class="field">Имя и фамилия<input id="e-name" required maxlength="60" value="${esc(p.name)}"></label>
    <label class="field">О себе<textarea id="e-about" maxlength="600" placeholder="Чем занимаешься, что ищешь в Ordo">${esc(p.about || '')}</textarea></label>
    <button class="btn pr big" type="submit">Сохранить</button></form>`);
  if (key === 'study') return wrap('Учёба', `<form data-form="study" class="stack">
    <div class="field">Университет<div class="inp" style="display:flex;align-items:center">Ala-Too International University</div><input type="hidden" id="r-uni" value="ala"></div>
    <label class="field">Факультет<select id="r-fac" data-dep="fac">${(uniById(p.uni)?.faculties || []).map(f => opt(f.id, f.name, p.fac)).join('')}</select></label>
    <label class="field">Программа<select id="r-prog" data-dep="prog">${progOptions(p.fac, p.program)}</select></label>
    <div class="fgrid"><label class="field">Курс<select id="r-course">${courseOpts(p.program, p.course)}</select></label><label class="field">Семестр<select id="r-sem">${opt('', '—', p.sem)}${Array.from({length:progYears(p.program) * 2}, (_, i) => opt(i + 1, i + 1, p.sem)).join('')}</select></label></div>
    <button class="btn pr big" type="submit">Сохранить</button></form>`);
  if (['subjects', 'can', 'need'].includes(key)) { const tt = {subjects:'Мои предметы', can:'Могу помочь с', need:'Нужна помощь с'}[key];
    return wrap(tt, `<p class="hint">Предметы Ala-Too. Названия официальные, как в учебном плане.</p>${picker(key)}<button class="btn pr big" data-a="pickSave" data-v="${key}">Сохранить</button>`); }
  if (key === 'skills') return wrap('Навыки', `<div class="wrapx">${(p.skills || []).map((s, i) => `<button class="tag ac" data-a="skillDel" data-v="${i}" aria-label="Удалить ${esc(s)}">${esc(s)} ${I('x', 'width:13px;height:13px')}</button>`).join('') || '<span class="sm mu">Навыков пока нет</span>'}</div>
    <form data-form="skill" class="hstack"><label class="sr" for="sk">Новый навык</label><input id="sk" class="inp grow" maxlength="40" placeholder="Например, Python" required><button class="btn pr" type="submit">Добавить</button></form>`);
  if (key === 'interests') return wrap('Интересы', `<div class="wrapx">${INTERESTS.map(i => { const on = (p.interests || []).includes(i); return `<button class="chip ${on ? 'on' : ''}" data-a="intT" data-v="${esc(i)}" aria-pressed="${on}">${esc(i)}</button>`; }).join('')}</div><p class="xs mu">Сохраняется сразу.</p><a class="btn pr big" href="#profile">Готово</a>`);
  const d = LISTS[key]; if (!d) return V.missing('profile');
  const items = p[key] || [];
  return wrap(d.title, `${items.length ? `<div class="card"><div class="list">${items.map((it, i) => `<div class="li"><span class="grow sm">${itemLine(key, it)}</span><button class="btn ib" data-a="itemDel" data-v="${key}:${i}" aria-label="Удалить">${I('x', 'width:17px;height:17px')}</button></div>`).join('')}</div></div>` : `<p class="sm mu">${esc(d.empty)}. Пока ничего не добавлено.</p>`}
    <form data-form="addItem" data-v="${key}" class="card pad stack"><div class="b">Добавить</div>${d.fields.map(([f, l, ty, req]) => Array.isArray(ty) ? `<label class="field">${esc(l)}<select id="f-${f}">${ty.map(v => opt(v, v)).join('')}</select></label>` : ty === 'textarea' ? `<label class="field">${esc(l)}<textarea id="f-${f}" maxlength="400"></textarea></label>` : `<label class="field">${esc(l)}<input id="f-${f}" type="${ty === 'url' ? 'url' : 'text'}" maxlength="120" ${req ? 'required' : ''} ${ty === 'url' ? 'placeholder="https://"' : ''}></label>`).join('')}<button class="btn pr" type="submit">Добавить</button></form>`);
};

// ---------- Анкета репетитора ----------
V['tutor-setup'] = () => { const tu = me().tutor || {}, pv = me().privacy || {};
  const st = tu.status || 'none';
  return shell('profile', `${subhead('Анкета репетитора', 'profile')}<form data-form="tutor" class="stack narrowf" id="tform">
  <div class="note">${I('shield', 'width:19px;height:19px')}<span class="sm">${st === 'active' ? 'Анкета опубликована и видна ученикам.' : st === 'off' ? 'Режим репетитора выключен. Анкета сохранена.' : 'Можно сохранить черновик и вернуться позже. Ученики увидят анкету только после публикации.'}</span></div>
  <section class="card pad stack"><h2 class="h" style="font-size:18px">Предметы, которые ты преподаёшь</h2>${picker('tutor')}</section>
  <section class="card pad stack"><h2 class="h" style="font-size:18px">Занятия</h2>
    <div class="fgrid"><label class="field">Цена за час, сом<input id="t-price" type="number" min="0" max="10000" value="${esc(tu.price ?? '')}"></label>
    <fieldset class="field fs"><legend>Формат</legend><label class="hstack sm"><input type="checkbox" id="t-on" ${(tu.format || ['online']).includes('online') ? 'checked' : ''}> Онлайн</label><label class="hstack sm"><input type="checkbox" id="t-off" ${(tu.format || []).includes('offline') ? 'checked' : ''}> Офлайн</label></fieldset></div>
    <label class="field">О себе как о репетиторе<textarea id="t-about" maxlength="600" placeholder="Как ты объясняешь, с какими темами помогаешь">${esc(tu.about || '')}</textarea></label>
    <label class="field">Опыт преподавания<input id="t-exp" maxlength="120" value="${esc(tu.exp || '')}" placeholder="Например, 1 год, ассистент преподавателя"></label>
    <label class="field">Достижения и сертификаты<textarea id="t-ach" maxlength="400" placeholder="Олимпиады, IELTS, курсы">${esc(tu.ach || '')}</textarea></label></section>
  <section class="card pad stack"><h2 class="h" style="font-size:18px">Академическая проверка</h2>
    <div class="fgrid"><label class="field">GPA (по шкале 4.0)<input id="t-gpa" type="number" step="0.01" min="0" max="4" value="${esc(tu.gpa ?? '')}"></label><div class="field"><span>Показывать GPA ученикам</span><button type="button" class="sw ${pv.showGpa ? 'on' : ''}" data-a="privGpa" role="switch" aria-checked="${!!pv.showGpa}" aria-label="Показывать GPA"><span></span></button><span class="xs mu" style="font-weight:500">По умолчанию скрыт</span></div></div>
    <div class="upbox">${tu.transcript ? `<div class="hstack">${I('doc', 'width:22px;height:22px;color:var(--ac)')}<div class="grow"><div class="sm b any">${esc(tu.transcript.name)}</div><div class="xs mu">${Math.round(tu.transcript.size / 1024)} КБ · загружен ${esc(ago(tu.transcript.ts))}</div></div><button type="button" class="btn sm ghost" data-a="trDel">Удалить</button></div><div class="vf vf-wait">${I('clock', 'width:17px;height:17px')}<span class="sm">Ожидает ручной проверки модератором или университетом. Автоматическое распознавание оценок (OCR) появится на этапе 2. Даже тогда ИИ не будет утверждать, что документ подлинный: ты подтвердишь распознанные данные, а затем их проверит человек.</span></div>` : `<label class="btn ghost" style="align-self:flex-start">${I('upload', 'width:18px;height:18px')}Загрузить транскрипт<input type="file" accept="image/*,application/pdf" data-up="transcript" class="sr"></label><p class="xs mu">PDF или фото до 10 МБ. Транскрипт видит только модератор, другим студентам он не показывается.</p>`}</div></section>
  <section class="card pad stack"><h2 class="h" style="font-size:18px">Тест по предмету</h2><p class="sm mu">Отдельная проверка знаний. Сейчас доступны тесты по Calculus, Programming in Python и English.</p><a class="btn ghost" href="#tests" style="align-self:flex-start">${I('test', 'width:18px;height:18px')}Пройти тест</a></section>
  <div class="formbar">${st === 'active' ? '' : '<button type="button" class="btn big" data-a="tutorSave" data-v="draft">Сохранить черновик</button>'}<button type="button" class="btn pr big" data-a="tutorSave" data-v="publish">${st === 'active' ? 'Сохранить и обновить анкету' : 'Опубликовать анкету'}</button></div>
  ${st === 'active' ? '<button type="button" class="btn ghost" data-a="tutorOff">Выключить режим репетитора</button>' : ''}
  </form>`, 'sub narrow'); };

// ---------- Тесты ----------
V.tests = () => shell('profile', `${subhead('Тесты по предметам', 'profile')}<div class="stack narrowf"><p class="hint">5 вопросов, без ограничения по времени. Пересдать можно через сутки. Результат виден в анкете репетитора отдельно от отзывов и проверки документов.</p>
  ${Object.keys(TESTS).map(s => { const r = ST().tests[s]; return `<div class="card pad hstack"><span class="oico ot-p">${I('test', 'width:19px;height:19px')}</span><div class="grow"><div class="b">${esc(sName(s))}</div><div class="xs mu">${r ? `Результат ${r.score}/100 · ${esc(ago(r.ts))}` : 'Не пройден'}</div></div><a class="btn sm ${r ? '' : 'pr'}" href="#test-${s}">${r ? 'Пересдать' : 'Начать'}</a></div>`; }).join('')}</div>`, 'sub narrow');
V.test = s => { const qs = TESTS[s]; if (!qs) return V.missing('tests'); const r = ST().tests[s], wait = r && Date.now() - r.ts < 864e5;
  return shell('profile', `${subhead('Тест: ' + sName(s), 'tests')}<div class="stack narrowf">${wait ? `<div class="note ok">${I('check', 'width:18px;height:18px')}<span>Результат: <b>${r.score}/100</b>. Пересдать можно ${esc(fmtDate(new Date(r.ts + 864e5).toISOString().slice(0, 16)))}.</span></div><a class="btn" href="#tests">К списку тестов</a>` : `<form data-form="test" data-v="${s}" class="stack">${qs.map(([q, os], i) => `<fieldset class="card pad stack qf"><legend class="b">${i + 1}. ${esc(q)}</legend>${os.map((o, j) => `<label class="ans"><input type="radio" name="q${i}" value="${j}" required> <span>${esc(o)}</span></label>`).join('')}</fieldset>`).join('')}<button class="btn pr big" type="submit">Завершить тест</button></form>`}</div>`, 'sub narrow'); };

// ---------- Сообщения и заявки ----------
const KIND = {lesson:'Занятие', swap:'Обмен знаниями', team:'Команда'};
function reqRow(r) {
  const other = r.kind === 'team' && r.dir === 'out' ? allProjects().find(p => p.id === r.to) : who(r.dir === 'in' ? r.from : r.to);
  const name = r.kind === 'team' && r.dir === 'out' ? other?.title : other?.name;
  const desc = r.kind === 'lesson' ? `${sName(r.subj)}${r.format ? ' · ' + fmtLabel(r.format) : ''}${r.when ? ' · ' + r.when : ''}` : r.kind === 'swap' ? `Ты: ${sNames(r.give)} ⇄ ${sNames(r.get)}` : r.role || 'Участие в проекте';
  let act = '';
  if (r.dir === 'in' && r.status === 'sent') act = `<button class="btn sm pr" data-a="reqAcc" data-v="${r.id}">Принять</button><button class="btn sm ghost" data-a="reqDec" data-v="${r.id}">Отклонить</button>`;
  else if (r.dir === 'out' && r.kind === 'lesson' && r.status === 'accepted') act = `<button class="btn sm pr" data-a="reqDone" data-v="${r.id}">Занятие состоялось</button>`;
  else if (r.dir === 'out' && r.kind === 'lesson' && r.status === 'done') act = `<a class="btn sm pr" href="#review-${r.id}">Оставить отзыв</a>`;
  const chatId = r.kind === 'team' && r.dir === 'out' ? other?.captain : (r.dir === 'in' ? r.from : r.to);
  return `<div class="card pad stack rq"><div class="hstack"><span class="tag ${r.status === 'accepted' || r.status === 'reviewed' || r.status === 'done' ? 'ok' : r.status === 'declined' ? '' : 'ac'}">${esc(r.dir === 'in' && r.status === 'sent' ? 'Новая заявка' : STATUS[r.status])}</span><span class="xs mu grow">${esc(KIND[r.kind])} · ${r.dir === 'in' ? 'входящая' : 'исходящая'} · ${esc(ago(r.ts))}</span></div><div class="b">${esc(name || '')}</div><div class="sm mu">${esc(desc)}</div>${r.msg ? `<p class="sm">«${esc(r.msg)}»</p>` : ''}<div class="hstack" style="flex-wrap:wrap">${act}${chatId ? `<a class="btn sm ghost" href="#chat-${chatId}">Чат</a>` : ''}</div></div>`;
}
const chatList = cur => { const cs = Object.entries(ST().chats).sort((a, b) => b[1].ts - a[1].ts); return cs.length ? `<div class="list">${cs.map(([id, c]) => { const w = c.title ? {name:c.title} : who(id), last = c.msgs[c.msgs.length - 1]; return `<a class="li ${cur === id ? 'cur' : ''}" href="#chat-${id}">${avatar(w, 44)}<span class="grow"><span class="blk b c1">${esc(w.name)}</span><span class="blk xs mu c1">${last ? (last.me ? 'Ты: ' : '') + esc(last.text) : ''}</span></span><span class="stack" style="gap:4px;align-items:flex-end"><span class="xs mu" style="white-space:nowrap">${esc(c.ts ? ago(c.ts) : '')}</span>${badge(c.unread)}</span></a>`; }).join('')}</div>` : ''; };
V.chats = () => { const reqs = ST().requests.slice().sort((a, b) => b.ts - a.ts);
  return shell('chats', `${head('chats')}${chips([['chats', 'Чаты' + (unreadChats() ? ' · ' + unreadChats() : '')], ['req', 'Заявки' + (inboxN() ? ' · ' + inboxN() : '')]], 'chatTab', UI.chatTab)}
  ${UI.chatTab === 'req' ? (reqs.length ? `<div class="grid rqg">${reqs.map(reqRow).join('')}</div>` : empty('Заявок пока нет', 'Запишись на занятие к репетитору, предложи обмен знаниями или попросись в команду.', '<a class="btn pr sm" href="#tutors">Найти репетитора</a>')) : (Object.keys(ST().chats).length ? `<div class="card">${chatList()}</div>` : empty('Переписок пока нет', 'Напиши репетитору, продавцу или единомышленнику — диалог появится здесь.', '<a class="btn pr sm" href="#friends">Найти единомышленников</a>'))}`); };
V.chat = id => { const c = ST().chats[id] || {msgs:[]}, w = c.title ? {name:c.title} : who(id);
  return shell('chats', `<div class="chatgrid">${Object.keys(ST().chats).length ? `<aside class="chatlist card">${chatList(id)}</aside>` : ''}<section class="chatv">
  ${subhead(w.name, 'chats', w.can || w.subjects ? `<a class="btn sm ghost" href="#${w.subjects ? 'tutor' : 'user'}-${id}">Профиль</a>` : '')}
  <div class="msgs" id="msgs" aria-live="polite">${c.msgs.length ? c.msgs.map(m => `<div class="bub ${m.me ? 'me' : 'them'}">${esc(m.text)}<span class="bt">${esc(m.ts ? ago(m.ts) : '')}</span></div>`).join('') : `<p class="sm mu" style="text-align:center;padding:24px 0">Начни разговор: представься и напиши, с чем нужна помощь.</p>`}${UI.typing === id ? '<div class="bub them typing" aria-label="Печатает">…</div>' : ''}</div>
  <form class="composer" data-form="msg" data-v="${id}"><label class="sr" for="msg">Сообщение</label><input id="msg" placeholder="Сообщение" autocomplete="off" maxlength="1000" value="${esc(UI.draft || '')}"><button class="btn pr ib" type="submit" aria-label="Отправить" style="border:0">${I('next', 'width:20px;height:20px')}</button></form></section></div>`, 'sub chatv'); };
V.review = id => { const r = ST().requests.find(x => x.id === id); if (!r || r.status !== 'done') return V.missing('chats'); const x = who(r.to);
  return shell('chats', `${subhead('Отзыв о занятии', 'chats')}<form data-form="review" data-v="${id}" class="stack narrowf"><div class="card pad hstack">${avatar(x, 48)}<div><div class="b">${esc(x.name)}</div><div class="sm mu">${esc(sName(r.subj))}</div></div></div>
  <fieldset class="card pad stack"><legend class="b">Общая оценка</legend><div class="rate">${[5, 4, 3, 2, 1].map(n => `<input type="radio" name="rt" id="rt${n}" value="${n}" required><label for="rt${n}" aria-label="${n} из 5">★</label>`).join('')}</div></fieldset>
  ${[['q1', 'Репетитор объяснял понятно?'], ['q2', 'Пришёл подготовленным и вовремя?'], ['q3', 'Порекомендуешь другим?']].map(([k, q]) => `<fieldset class="card pad stack"><legend class="b">${q}</legend><div class="hstack"><label class="ans"><input type="radio" name="${k}" value="1" required> Да</label><label class="ans"><input type="radio" name="${k}" value="0"> Нет</label></div></fieldset>`).join('')}
  <label class="field">Комментарий<textarea id="rv-text" maxlength="500" placeholder="Что получилось, что можно улучшить"></textarea></label><button class="btn pr big" type="submit">Отправить отзыв</button></form>`, 'sub narrow'); };

// ---------- Настройки ----------
V.settings = () => { const u = me(), pv = u.privacy || {}, np = ST().notifPrefs;
  const swr = (label, sub, act, on, v = '') => `<div class="li"><span class="grow"><span class="blk sm b">${esc(label)}</span>${sub ? `<span class="blk xs mu">${esc(sub)}</span>` : ''}</span><button class="sw ${on ? 'on' : ''}" data-a="${act}" data-v="${v}" role="switch" aria-checked="${!!on}" aria-label="${esc(label)}"><span></span></button></div>`;
  return shell('me', `${subhead(t('settings'), 'me')}<div class="stack narrowf">
  <section class="card pad stack"><h2 class="h" style="font-size:18px">Внешний вид</h2><div class="seg">${[['light', 'Светлая'], ['dark', 'Тёмная'], ['auto', 'Авто']].map(([v, l]) => `<button class="${DB.theme === v ? 'on' : ''}" data-a="theme" data-v="${v}" aria-pressed="${DB.theme === v}">${l}</button>`).join('')}</div>
    <div class="b sm" style="margin-top:6px">${esc(t('lang'))}</div>${langSeg()}</section>
  <section class="card"><div class="pad" style="padding-bottom:0"><h2 class="h" style="font-size:18px">Уведомления</h2></div><div class="list">${Object.entries(NTYPES).filter(([k]) => k !== 'system').map(([k, [, l]]) => swr(l, '', 'nPref', np[k] !== false, k)).join('')}</div></section>
  <section class="card"><div class="pad" style="padding-bottom:0"><h2 class="h" style="font-size:18px">Приватность</h2></div><div class="list">${swr('Показывать GPA в анкете репетитора', 'По умолчанию скрыт', 'privGpa', pv.showGpa)}<div class="li"><span class="grow"><span class="blk sm b">Транскрипт</span><span class="blk xs mu">Виден только модератору. Другим студентам не показывается никогда.</span></span>${I('lock', 'width:18px;height:18px;color:var(--mu)')}</div></div></section>
  <section class="card pad stack"><h2 class="h" style="font-size:18px">Аккаунт</h2>
    <div class="vf vf-${u.verified ? 'ok' : 'no'}">${I('mail', 'width:17px;height:17px')}<span class="grow sm"><b class="any">${esc(u.email)}</b><span class="blk xs mu">${u.verified ? 'Почта подтверждена' : 'Почта не подтверждена'}</span></span></div>
    ${u.demo ? '' : `<form data-form="pw" class="stack"><div class="b sm">Сменить пароль</div><input class="inp" id="pw-old" type="password" autocomplete="current-password" placeholder="Текущий пароль" required><input class="inp" id="pw-new" type="password" autocomplete="new-password" placeholder="Новый пароль: 8+ символов, цифра" required><button class="btn" type="submit" style="align-self:flex-start">Сменить пароль</button></form>`}
    <button class="btn ghost" data-a="logout">${I('logout', 'width:18px;height:18px')}Выйти</button></section>
  <section class="card pad stack"><h2 class="h" style="font-size:18px">Приложение на телефон</h2>${installBox()}${badgeBox()}</section>
  <a class="card pad hstack" href="#stats"><span class="oico ot-p">${I('spark', 'width:19px;height:19px')}</span><span class="grow"><span class="blk b">Аналитика платформы</span><span class="blk xs mu">Спрос на предметы, факультеты, заявки</span></span>${nextI()}</a>
  <section class="card pad stack"><h2 class="h" style="font-size:18px">Тарифы</h2>${plans()}</section>
  </div>`, 'sub narrow'); };

// ---------- Установка на главный экран (PWA) ----------
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (/settings|welcome/.test(curRoute)) render(); });
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const installBox = () => isStandalone() ? '<p class="sm">Ordo уже установлен на это устройство.</p>'
  : installEvt ? '<div class="install"><p class="sm grow">Ordo откроется как обычное приложение, с иконкой на главном экране.</p><button class="btn pr" data-a="install">Установить</button></div>'
  : /iphone|ipad/i.test(navigator.userAgent) ? '<p class="sm">В Safari нажми «Поделиться» → «На экран Домой».</p>'
  : '<p class="sm">Открой меню браузера и выбери «Установить приложение» или «Добавить на главный экран».</p>';

// ---------- Тарифы ----------
const PLANS = [
  {id:'free', name:'Базовый', price:'0 сом', per:'навсегда', f:['Поиск репетиторов, людей и событий', 'Заявки и сообщения', 'Маркет, команды и возможности', 'Подборка по твоим предметам']},
  {id:'plus', name:'Ordo Plus', price:'149 сом', per:'в месяц', hot:true, f:['Всё из Базового', 'Приоритет в подборке и поиске', 'Неограниченные заявки на обмен знаниями', 'Ранний доступ к стажировкам и событиям', 'Значок Plus в профиле']},
  {id:'pro', name:'Ordo Tutor Pro', price:'299 сом', per:'в месяц', f:['Для репетиторов', 'Анкета выше в поиске', 'Статистика просмотров и заявок', 'Отметка «Рекомендуем»', 'Комиссия с занятий 5% вместо 10%']}];
const plans = () => { const cur = ST().plan || 'free'; return `<div class="plans">${PLANS.map(p => `<div class="plan ${p.hot ? 'hot' : ''} ${cur === p.id ? 'cur' : ''}">
  <div class="hstack"><span class="b grow">${esc(p.name)}</span>${p.hot ? '<span class="tag ac">Популярный</span>' : ''}</div>
  <div><span class="pprice">${esc(p.price)}</span> <span class="xs mu">${esc(p.per)}</span></div>
  <ul class="pf">${p.f.map(x => `<li>${I('check', 'width:15px;height:15px;color:var(--ac)')}<span>${esc(x)}</span></li>`).join('')}</ul>
  ${cur === p.id ? '<span class="btn sm on" aria-disabled="true">Твой тариф</span>' : `<button class="btn sm ${p.hot ? 'pr' : ''}" data-a="plan" data-v="${p.id}">${p.id === 'free' ? 'Перейти' : '7 дней бесплатно'}</button>`}</div>`).join('')}</div>
  <p class="xs mu">Первые 7 дней бесплатно. Отменить можно в любой момент.</p>`; };
const badgeBox = () => !('setAppBadge' in navigator) || !('Notification' in window) ? '' : Notification.permission === 'granted' ? '<p class="xs mu">Число непрочитанных показывается на иконке Ordo.</p>'
  : Notification.permission === 'denied' ? '' : '<div class="install"><p class="sm grow">Показывать число непрочитанных на иконке Ordo, как у других приложений.</p><button class="btn" data-a="notifPerm">Включить</button></div>';
