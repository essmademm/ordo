// ================= ВХОД, РЕГИСТРАЦИЯ, ПЕРВЫЕ ШАГИ =================
const V = {};
const langSeg = () => `<div class="seg" role="group" aria-label="${esc(t('lang'))}">${[['ru', 'Русский'], ['ky', 'Кыргызча'], ['en', 'English']].map(([v, l]) => `<button class="${DB.lang === v ? 'on' : ''}" data-a="lang" data-v="${v}" aria-pressed="${DB.lang === v}">${l}</button>`).join('')}</div>`;
const ferr = k => UI.regErr[k] ? `<span class="ferr" role="alert">${esc(UI.regErr[k])}</span>` : '';

V.welcome = () => `<div class="welcome2">
  <header class="wtop"><div class="logo">${mark(38)}<span class="b" style="font-size:22px;letter-spacing:-.03em">Ordo</span></div><div class="wlang">${langSeg()}</div></header>
  <main class="wgrid">
    <section class="wtext">
      <span class="tag ac" style="align-self:flex-start">Ala-Too International University</span>
      <h1 class="h">${esc(t('wTitle'))}</h1>
      <p class="hint" style="font-size:17px">${esc(t('wSub'))}</p>
      <div class="wtiles">${[['wt1', 'book', 'tutors', 'wF1'], ['wt2', 'cal', 'events', 'wF3'], ['wt3', 'brief', 'opps', 'wF2']].map(([id, ic, k, f]) => `<div class="wtile">${cover({id, icon:ic}, 92, 16)}<div class="b sm">${esc(t(k))}</div><div class="xs mu">${esc(t(f))}</div></div>`).join('')}</div>
    </section>
    <section class="wcard card">
      <a class="btn pr big" href="#register">${esc(t('create'))}</a>
      <a class="btn big ghost" href="#login">${esc(t('signin'))}</a>
      ${typeof installEvt !== 'undefined' && installEvt ? `<button class="btn big ghost" data-a="install">${I('upload', 'width:18px;height:18px')}Установить приложение</button>` : ''}
      <div class="demo-box"><button class="btn big" data-a="demo">${I('spark', 'width:18px;height:18px')}${esc(t('demo'))}</button><p class="xs mu" style="margin-top:8px">${esc(t('demoNote'))}</p></div>
    </section>
  </main></div>`;

const authWrap = (title, sub, body) => `<div class="auth"><div class="bar"><a class="btn ib" href="#welcome" aria-label="${esc(t('back'))}">${I('back', 'width:20px;height:20px')}</a><span class="grow"></span><div style="width:260px">${langSeg()}</div></div>
  <div class="body"><div><h1 class="h" style="font-size:28px">${esc(title)}</h1>${sub ? `<p class="hint" style="margin-top:8px">${esc(sub)}</p>` : ''}</div>${body}</div></div>`;

const progOptions = (facId, cur) => (facById(facId)?.programs || []).map(p => opt(p, p, cur)).join('');
V.register = () => { const r = UI.reg; return authWrap(t('regTitle'), t('regSub'), `<form data-form="register" class="stack" novalidate>
  <label class="field">${esc(t('fName'))}<input id="r-name" autocomplete="name" value="${esc(r.name || '')}" required maxlength="60">${ferr('name')}</label>
  <label class="field">${esc(t('fEmail'))}<input id="r-email" type="email" autocomplete="email" inputmode="email" value="${esc(r.email || '')}" required><span class="xs mu" style="font-weight:500">${esc(t('mailHint'))}</span>${ferr('email')}</label>
  <div class="fgrid">
    <label class="field">${esc(t('fPw'))}<input id="r-pw" type="password" autocomplete="new-password" required><span class="xs mu" style="font-weight:500">${esc(t('pwHint'))}</span>${ferr('pw')}</label>
    <label class="field">${esc(t('fPw2'))}<input id="r-pw2" type="password" autocomplete="new-password" required>${ferr('pw2')}</label>
  </div>
  <label class="field">${esc(t('fUni'))}<select id="r-uni" data-dep="uni">${opt('', t('choose') + '…', r.uni)}${UNIS.map(u => u.id === 'ala' ? opt(u.id, u.name, r.uni) : `<option value="${u.id}" disabled>${esc(u.name)} — скоро</option>`).join('')}</select><span class="xs mu" style="font-weight:500">Сейчас Ordo открыт для студентов Ala-Too. Другие вузы подключим скоро.</span>${ferr('uni')}</label>
  <label class="field">${esc(t('fFac'))}<select id="r-fac" data-dep="fac">${opt('', t('choose') + '…', r.fac)}${(uniById(r.uni)?.faculties || []).map(f => opt(f.id, f.name, r.fac)).join('')}</select>${ferr('fac')}</label>
  <div class="fgrid">
    <label class="field">${esc(t('fProg'))}<select id="r-prog" data-dep="prog">${opt('', t('choose') + '…', r.program)}${progOptions(r.fac, r.program)}</select>${ferr('program')}</label>
    <label class="field">${esc(t('fCourse'))}<select id="r-course">${[1, 2, 3, 4, 5].map(c => opt(c, c, r.course || 1)).join('')}</select></label>
  </div>
  <button class="btn pr big" type="submit" ${UI.busy === 'register' ? 'disabled' : ''}>${UI.busy === 'register' ? 'Создаём аккаунт…' : esc(t('regBtn'))}</button>
  <p class="sm mu" style="text-align:center">${esc(t('haveAcc'))} <a href="#login" class="b" style="color:var(--ac)">${esc(t('signin'))}</a></p>
</form>`); };

V.login = () => authWrap(t('loginTitle'), '', `<form data-form="login" class="stack" novalidate>
  ${UI.loginErr ? `<div class="note err" role="alert">${esc(UI.loginErr)}</div>` : ''}
  <label class="field">${esc(t('fEmail'))}<input id="l-email" type="email" autocomplete="username" inputmode="email" value="${esc(UI.login.email || '')}" required></label>
  <label class="field">${esc(t('fPw'))}<input id="l-pw" type="password" autocomplete="current-password" required></label>
  <button class="btn pr big" type="submit" ${UI.busy === 'login' ? 'disabled' : ''}>${UI.busy === 'login' ? 'Проверяем…' : esc(t('signin'))}</button>
  <div class="hstack" style="justify-content:space-between;flex-wrap:wrap"><a href="#reset" class="sm b" style="color:var(--ac)">${esc(t('forgot'))}</a><span class="sm mu">${esc(t('noAcc'))} <a href="#register" class="b" style="color:var(--ac)">${esc(t('create'))}</a></span></div>
</form>`);

V.reset = () => !Api.on ? authWrap('Восстановление пароля', '', `<div class="stack">
  <div class="note">${I('mail', 'width:20px;height:20px')}<div><div class="b">Сервер не подключён</div><p class="sm" style="margin-top:4px">Это локальная версия без сервера, поэтому письмо со ссылкой для сброса не отправится. Если помнишь пароль, войди и смени его в «Настройки → Аккаунт».</p></div></div>
  <a class="btn pr" href="#login">Вернуться ко входу</a></div>`)
  : authWrap('Восстановление пароля', UI.resetSent ? `Мы отправили письмо на ${UI.resetEmail}. Нажми на ссылку в письме или введи код из письма и новый пароль.` : 'Укажи почту, и мы пришлём код для сброса пароля.', `<form data-form="reset" class="stack" novalidate>
  ${UI.resetSent ? `<label class="field">Код из письма<input id="rs-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" class="otp" required></label>
    <label class="field">Новый пароль<input id="rs-pw" type="password" autocomplete="new-password" required><span class="xs mu" style="font-weight:500">${esc(t('pwHint'))}</span></label>`
  : `<label class="field">${esc(t('fEmail'))}<input id="rs-email" type="email" inputmode="email" autocomplete="username" required></label>`}
  <button class="btn pr big" type="submit" ${UI.busy === 'reset' ? 'disabled' : ''}>${UI.busy === 'reset' ? 'Подождите…' : UI.resetSent ? 'Сменить пароль' : 'Отправить код'}</button>
  ${UI.resetSent ? '<button type="button" class="btn link" data-a="resetBack">Указать другую почту</button>' : ''}</form>`);

V.verify = () => !UI.verify ? V.login() : authWrap('Подтверди почту', `Мы отправили письмо на ${UI.verify.email}. Нажми на кнопку в письме, и ты сразу войдёшь. Если в письме есть код, введи его здесь. Письмо может прийти через минуту, проверь и «Спам».`, `<form data-form="verify" class="stack" novalidate>
  ${UI.verifyErr ? `<div class="note err" role="alert">${esc(UI.verifyErr)}</div>` : ''}
  <label class="field">Код из письма<input id="v-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" class="otp" required autofocus></label>
  <button class="btn pr big" type="submit" ${UI.busy === 'verify' ? 'disabled' : ''}>${UI.busy === 'verify' ? 'Проверяем…' : 'Подтвердить'}</button>
  <button type="button" class="btn link" data-a="resend">Отправить письмо ещё раз</button>
  <a class="btn link" href="#login">Уже нажал(а) ссылку в письме? Войти</a></form>`);

// Новый пароль после перехода по ссылке «Сбросить пароль» из письма
V.newpw = () => authWrap('Новый пароль', 'Придумай новый пароль для входа в Ordo.', `<form data-form="newpw" class="stack" novalidate>
  <label class="field">Новый пароль<input id="np-pw" type="password" autocomplete="new-password" required autofocus><span class="xs mu" style="font-weight:500">${esc(t('pwHint'))}</span></label>
  <button class="btn pr big" type="submit" ${UI.busy === 'newpw' ? 'disabled' : ''}>${UI.busy === 'newpw' ? 'Подождите…' : 'Сохранить пароль'}</button>
  <a class="btn link" href="#home">Пропустить</a></form>`);

// Первые шаги: интересы и предметы (можно пропустить)
V.onboard = () => { const o = UI.onb; return `<div class="auth"><div class="bar">${mark(34)}<span class="b grow" style="font-size:19px">Ordo</span><button class="btn link" data-a="onbSkip">Заполню позже</button></div>
  <div class="body">
    <div><span class="label">Шаг 2 из 2 · по желанию</span><h1 class="h" style="font-size:28px;margin-top:6px">Настроим подборку для тебя</h1><p class="hint" style="margin-top:8px">По предметам и интересам Ordo подбирает репетиторов, события, стажировки и команды. Всё это можно изменить позже в профиле.</p></div>
    ${me() && !me().verified ? verifyNote() : ''}
    <section class="stack"><h2 class="h" style="font-size:19px">Предметы, которые ты изучаешь</h2>${picker('onb')}</section>
    <section class="stack"><h2 class="h" style="font-size:19px">Интересы</h2><div class="wrapx">${INTERESTS.map(i => `<button class="chip ${o.interests.includes(i) ? 'on' : ''}" data-a="onbInt" data-v="${esc(i)}" aria-pressed="${o.interests.includes(i)}">${esc(i)}</button>`).join('')}</div></section>
    <button class="btn pr big" data-a="onbDone">Готово</button>
  </div></div>`; };

const verifyNote = () => `<div class="note">${I('mail', 'width:20px;height:20px')}<div><div class="b">Почта ${esc(me().email)} не подтверждена</div><p class="sm" style="margin-top:2px">Подтверждение по ссылке из письма заработает после подключения почтового сервера. Письмо сейчас не отправляется. Пока аккаунт помечен как «почта не подтверждена».</p></div></div>`;

// ---------- Выбор предметов из единого каталога ----------
// Официальные названия не переводятся; русская подсказка — мелким шрифтом.
function pickerList(key) {
  const sel = UI.pick[key] || [], f = UI.picker, q = f.q.trim().toLowerCase(), mine = FAC_SUBJ[PR().fac] || [];
  const list = SUBJ.filter(s => (!q || s.name.toLowerCase().includes(q) || (s.ru || '').toLowerCase().includes(q)) && (!f.course || s.course === 0 || String(s.course) === f.course));
  if (!list.length) return `<p class="sm mu" style="padding:12px 4px">Ничего не нашлось. Попробуй другое название, например «Calculus» или «Database».</p>`;
  const row = s => { const on = sel.includes(s.id); return `<button type="button" class="pk ${on ? 'on' : ''}" data-a="pickT" data-v="${key}:${s.id}" aria-pressed="${on}"><span class="grow"><span class="blk b sm">${esc(s.name)}</span><span class="blk xs mu">${esc([s.ru, s.course ? s.course + ' курс' : ''].filter(Boolean).join(' · '))}</span></span>${on ? I('check', 'width:18px;height:18px;color:var(--ac)') : I('plus', 'width:18px;height:18px;color:var(--mu)')}</button>`; };
  const groups = [['Твой факультет', list.filter(s => mine.includes(s.id))], [mine.length ? 'Другие предметы' : 'Предметы', list.filter(s => !mine.includes(s.id) && s.area !== 'lang')], ['Языки', list.filter(s => s.area === 'lang')]];
  return groups.filter(([, l]) => l.length).map(([t, l]) => `<div class="pkg">${esc(t)}</div>${l.map(row).join('')}`).join('');
}
const pickerSel = key => { const sel = UI.pick[key] || []; return sel.length ? sel.map(id => `<button type="button" class="tag ac" data-a="pickT" data-v="${key}:${id}" aria-label="Убрать ${esc(sName(id))}">${esc(sName(id))} ${I('x', 'width:13px;height:13px')}</button>`).join('') : '<span class="sm mu">Пока ничего не выбрано</span>'; };
const picker = key => `<div class="picker card pad" data-pk="${key}">
  <div class="wrapx" id="pk-sel-${key}">${pickerSel(key)}</div>
  <div class="pkf"><label class="sr" for="pk-q-${key}">Поиск предмета</label><input id="pk-q-${key}" class="inp" placeholder="Поиск: Calculus, Database Systems…" value="${esc(UI.picker.q)}" data-in="pickq" data-v="${key}" autocomplete="off">
    <select class="inp" data-pkf="course" data-v="${key}" aria-label="Курс">${opt('', 'Любой курс', UI.picker.course)}${[1, 2, 3, 4].map(c => opt(c, c + ' курс', UI.picker.course)).join('')}</select></div>
  <div class="pklist" id="pk-list-${key}">${pickerList(key)}</div>
</div>`;
