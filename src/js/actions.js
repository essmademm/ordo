// ================= РОУТЕР И ДЕЙСТВИЯ =================
const app = document.getElementById('app');
const AUTH = ['welcome', 'register', 'login', 'reset', 'verify'];
let curRoute = '';
const PICK_INIT = {onboard:() => ['onb', PR().subjects || []], 'edit-subjects':() => ['subjects', PR().subjects || []], 'edit-can':() => ['can', PR().can || []], 'edit-need':() => ['need', PR().need || []], 'tutor-setup':() => ['tutor', me().tutor?.subjects?.length ? me().tutor.subjects : (PR().can || [])]};
function view(r) {
  if (V[r]) return V[r]();
  const i = r.indexOf('-'); if (i > 0) { const n = r.slice(0, i), a = r.slice(i + 1); if (V[n]) return V[n](a); }
  return V.home();
}
function render() {
  let r = decodeURIComponent(location.hash.slice(1));
  if (!me()) { if (!AUTH.includes(r)) r = 'welcome'; } else if (!r || AUTH.includes(r)) r = 'home';
  const changed = r !== curRoute;
  if (changed && me()) {
    if (PICK_INIT[r]) { const [k, v] = PICK_INIT[r](); UI.pick[k] = [...v]; UI.picker = {q:'', uni:'', course:''}; }
    if (!['meetup-new', 'item-new'].includes(r)) UI.photo = null;
    if (!r.startsWith('chat-')) UI.draft = '';
    const s = sectOf(r); if (SECT[s] && SECT[s].includes(r) && s !== 'me') ST().last[s] = r;
  }
  if (me() && r.startsWith('chat-')) { const c = ST().chats[r.slice(5)]; if (c?.unread) { c.unread = 0; save(); } }
  app.className = 'app' + (isDark() ? ' dark' : '');
  document.documentElement.lang = DB.lang === 'en' ? 'en' : DB.lang === 'ky' ? 'ky' : 'ru';
  app.innerHTML = view(r);
  translateDom(app);
  if (changed && me()) Api.track('view', {route:r.split('-')[0]});
  curRoute = r;
  appBadge();
  document.title = (r === 'home' || r === 'welcome' ? '' : (document.querySelector('h1')?.textContent || '') + ' · ') + 'Ordo';
  if (changed) { scrollTo(0, 0); if (r.startsWith('chat-')) { const m = document.getElementById('msgs'); m?.lastElementChild?.scrollIntoView({block:'end'}); } }
}
addEventListener('hashchange', render);
// Число на иконке приложения (как у обычных приложений): непрочитанные уведомления и сообщения
let lastBadge = -1;
function appBadge() { if (!('setAppBadge' in navigator)) return; const n = me() ? unreadN() + unreadChats() + inboxN() : 0; if (n === lastBadge) return; lastBadge = n;
  (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); }

// ---------- Переписка и автоответы демо-людей ----------
const ctxOf = id => ABROAD.some(a => a.id === id) ? 'abroad' : SEED_TUTORS.some(x => x.id === id) ? 'lesson' : 'friend';
const ensureChat = (id, ctx, title) => { const s = ST(); s.chats[id] = s.chats[id] || {msgs:[], ts:Date.now(), unread:0, ctx:ctx || ctxOf(id)}; if (ctx) s.chats[id].ctx = ctx; if (title) s.chats[id].title = title; return s.chats[id]; };
const isReal = id => !!DB.users[id] && !DB.users[id].demo;
function deliver(toId, text, req) { // доставка другому пользователю: через сервер или на этом устройстве
  if (Api.on && DB.users[toId]?.remote) { if (text) Api.sendMessage(toId, text); if (req) Api.sendRequest(req, toId); return; }
  const u = DB.users[toId]; if (!u) return; u.state = Object.assign(freshState(), u.state || {});
  const c = u.state.chats[DB.session] = u.state.chats[DB.session] || {msgs:[], ts:0, unread:0, ctx:'friend'};
  if (text) { c.msgs.push({me:false, text, ts:Date.now()}); c.ts = Date.now(); c.unread = (c.unread || 0) + 1; u.state.notifs.unshift({id:uid('n'), type:'message', text:'Новое сообщение от ' + PR().name, link:'chat-' + DB.session, ts:Date.now(), read:false}); }
  if (req) { u.state.requests.unshift(Object.assign({}, req, {dir:'in', from:DB.session})); u.state.notifs.unshift({id:uid('n'), type:'request', text:`Новая заявка от ${PR().name}`, link:'chats', ts:Date.now(), read:false}); }
}
function reply(id, text) {
  const c = ST().chats[id], w = who(id), tx = text.toLowerCase(), theirs = c.msgs.filter(m => !m.me).length;
  const pick = arr => { c.ri = ((c.ri || 0) + 1) % arr.length; return arr[c.ri]; };
  const rq = ST().requests.filter(r => r.to === id && r.dir === 'out').pop();
  const kw = (re, ans) => re.test(tx) ? ans : null;
  const common = kw(/(спасиб|ок\b|окей|хорошо|договорились|отлично|супер)/, 'Договорились! Если появятся вопросы — пиши сюда.');
  let a;
  if (c.ctx === 'lesson') a = kw(/(когда|врем|завтра|сегодня|выходн|будн)/, 'Давай в четверг в 18:00. Если неудобно — предложи своё время.') || kw(/(цен|сколько|стоим|оплат)/, `Занятие стоит ${w.price || 400} сом за час. Оплата после занятия.`) || kw(/(где|онлайн|офлайн|zoom|meet|адрес)/, 'Можно онлайн в Google Meet или в библиотеке университета.') || common || (theirs ? pick(['Пришли, пожалуйста, задания или темы, которые вызывают трудности, — подготовлюсь заранее.', 'Хорошо. На занятии начнём с разбора твоих задач, потом закрепим на похожих примерах.']) : `Здравствуйте! Да, помогу${rq?.subj ? ' с ' + sName(rq.subj) : ''}. Когда тебе удобно?`);
  else if (c.ctx === 'swap') a = kw(/(когда|врем|завтра|встрет)/, 'Давай в субботу в 12:00 в библиотеке: час на твой вопрос, час на мой.') || common || pick(['Давай начнём с короткой встречи на 30 минут: сначала разберём твой вопрос, потом мой. Когда удобно?', 'Отлично, я как раз хотел(а) подтянуть этот предмет. Скинь темы, с которых начнём.']);
  else if (c.ctx === 'team') a = common || pick(['Расскажи, что ты уже делал(а), можно ссылку на GitHub или портфолио. Встреча команды в среду в 19:00.', 'Отлично! Добавлю тебя в общий чат команды. Первая задача — обсудить план на неделю.']);
  else if (c.ctx === 'item') { const l = allListings().find(x => x.id === c.item); a = kw(/(цен|сколько|скидк|торг)/, `Цена ${l ? priceTxt(l.price) : 'как в объявлении'}, небольшой торг возможен.`) || kw(/(где|встрет|когда)/, 'Можем встретиться в главном корпусе между парами, например завтра после 13:00.') || common || 'Да, ещё актуально. Можем встретиться в университете между парами.'; }
  else if (c.ctx === 'abroad') a = theirs ? (kw(/(документ|поступ|требован|ielts|toefl|gpa)/, 'Главное — заранее подготовить английский (IELTS от 6.5), мотивационное письмо и две рекомендации. Дедлайны обычно за полгода.') || kw(/(жиль|общеж|деньг|стоим|стипенд)/, `В ${w.city} я живу в общежитии, стипендии хватает на основное. Могу скинуть, какие фонды смотреть.`) || common || 'Спрашивай конкретнее: документы, жильё, учёба или языковые требования?') : `Привет! Спрашивай: расскажу про поступление, документы и жизнь в городе ${w.city}.`;
  else { const ci = (w.interests || []).filter(i => (PR().interests || []).includes(i)); a = theirs === 0 ? 'Привет! Приятно познакомиться 🙂' : theirs === 1 && ci.length ? `Вижу, нас обоих интересует ${ci[0].toLowerCase()}. Ты давно этим занимаешься?` : common || kw(/\?/, 'Хороший вопрос! Может, обсудим при встрече, например на ближайшем событии в кампусе?') || pick(['Звучит интересно! Расскажи подробнее.', 'Согласен(на). Давай как-нибудь пересечёмся в университете.']); }
  c.msgs.push({me:false, text:a, ts:Date.now()}); c.ts = Date.now();
  if (curRoute !== 'chat-' + id) { c.unread = (c.unread || 0) + 1; notify('message', `${w.name}: ${a.slice(0, 60)}${a.length > 60 ? '…' : ''}`, 'chat-' + id); }
}
function sendMsg(id, text) {
  const c = ensureChat(id); c.msgs.push({me:true, text, ts:Date.now()}); c.ts = Date.now();
  if (isReal(id)) deliver(id, text);
  else { UI.typing = id; setTimeout(() => { UI.typing = null; reply(id, text); save(); softRender(); }, 1200 + Math.random() * 600); }
  save();
}
// Перерисовка без потери ввода: если человек печатает в форме, обновим позже
let pendingRender = false;
function softRender() { const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.id !== 'msg') { pendingRender = true; return; } render(); if (curRoute.startsWith('chat-')) { document.getElementById('msgs')?.lastElementChild?.scrollIntoView({block:'end'}); document.getElementById('msg')?.focus(); } }
document.addEventListener('focusout', () => setTimeout(() => { if (pendingRender && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) { pendingRender = false; render(); } }, 50));

// Ответы демо-людей на заявки (у реальных аккаунтов ответ даёт сам человек)
function tick() {
  if (!me()) return; let ch = false; const s = ST(), now = Date.now();
  for (const r of s.requests) {
    if (r.dir !== 'out' || r.status !== 'sent' || now - r.ts < 3500) continue;
    if (r.kind === 'team') { const p = allProjects().find(x => x.id === r.to); if (!p || isReal(p.captain)) continue; r.status = 'accepted'; s.joined[p.id] = true; const c = ensureChat(p.captain, 'team'); c.msgs.push({me:false, text:`Привет! Добро пожаловать в «${p.title}». Нам как раз нужен человек на роль «${r.role}».`, ts:now}); c.ts = now; c.unread = (c.unread || 0) + 1; notify('team', `Тебя приняли в команду «${p.title}»`, 'project-' + p.id); ch = true; continue; }
    if (isReal(r.to)) continue;
    r.status = 'accepted'; const w = who(r.to), c = ensureChat(r.to, r.kind);
    c.msgs.push({me:false, text: r.kind === 'lesson' ? `Здравствуйте! Заявку принял(а). Занятие по ${sName(r.subj)}${r.when ? ', ' + r.when : ''} — подходит. Пришли задания, которые нужно разобрать.` : `Привет! Давай меняться: я помогу с ${sNames(r.get)}, а ты со мной — с ${sNames(r.give)}. Когда удобно встретиться?`, ts:now});
    c.ts = now; c.unread = (c.unread || 0) + 1;
    notify('request', r.kind === 'lesson' ? `${w.name} принял(а) заявку на занятие по ${sName(r.subj)}` : `${w.name} согласен(на) на обмен знаниями`, 'chat-' + r.to); ch = true;
  }
  for (const [id, a] of Object.entries(s.oppApplied)) if (a.status === 'Отправлено' && now - a.ts > 9000) { a.status = 'Просмотрено'; const o = OPPS.find(x => x.id === id); notify('opp', `Организатор просмотрел твой отклик: «${o?.title}»`, 'opp-' + id); ch = true; }
  if (ch) { save(); softRender(); toast('Новое уведомление'); }
}
setInterval(tick, 1500);

// ---------- Демо-аккаунт (отдельно от регистрации) ----------
function demoUser() {
  let u = Object.values(DB.users).find(x => x.demo); if (u) return u;
  u = {id:'demo', demo:true, email:'demo@ordo.kg', verified:false, created:Date.now(), privacy:{showGpa:false}, tutor:{status:'none'}, state:freshState(), profile:{name:'Айбек Асанов', uni:'ala', fac:'ala-eng', program:'Software Engineering', course:2, sem:3, about:'Учусь на Software Engineering, интересуюсь backend-разработкой и хакатонами. Ищу команду для Smart City Bishkek.', subjects:['calc', 'dsa', 'java', 'db'], need:['calc', 'db'], can:['python', 'en'], interests:['Программирование', 'Хакатоны', 'Походы в горы', 'Стартапы'], skills:['Python', 'Git', 'SQL'], achievements:[{title:'Финалист хакатона Ala-Too Hack', year:'2025'}], certs:[{title:'IELTS 6.5', org:'British Council', year:'2025'}], experience:[{kind:'Волонтёрство', title:'Волонтёр на Дне открытых дверей', org:'Ala-Too', period:'2025'}], projects:[{title:'Бот расписания', desc:'Telegram-бот с расписанием пар для группы', link:'https://github.com/'}], languages:[{name:'Кыргызский', level:'Родной'}, {name:'Русский', level:'Свободно'}, {name:'Английский', level:'Средний'}], links:[{label:'GitHub', url:'https://github.com/'}], format:['online', 'offline']}};
  DB.users.demo = u; DB.session = 'demo';
  notify('opp', 'Новая возможность по твоим интересам: Data Science Bootcamp', 'opp-o6');
  notify('event', 'Напоминание: «Хакатон Smart City Bishkek» в субботу в 10:00', 'event-e4');
  const c = ensureChat('t2', 'lesson'); c.msgs.push({me:true, text:'Здравствуйте! Можно занятие по Calculus перед мидтермом?', ts:Date.now() - 864e5}, {me:false, text:'Здравствуйте! Да, давай в четверг в 18:00 в библиотеке.', ts:Date.now() - 86e6}); c.ts = Date.now() - 86e6;
  return u;
}

// ---------- Валидация и формы ----------
const val = id => (document.getElementById(id)?.value || '').trim();
const emailOk = m => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m);
function readReg() { UI.reg = {name:val('r-name'), email:val('r-email'), uni:val('r-uni'), fac:val('r-fac'), program:val('r-prog'), course:+val('r-course') || 1}; return UI.reg; }
async function doRegister() {
  const r = readReg(), pw = document.getElementById('r-pw').value, pw2 = document.getElementById('r-pw2').value, e = {};
  if (r.name.length < 2) e.name = 'Укажи имя и фамилию';
  const em = r.email.toLowerCase(), eu = emailUni(em);
  if (!emailOk(em)) e.email = 'Проверь адрес почты';
  else if (!eu || eu.id !== 'ala') e.email = eu ? `${eu.short} подключим скоро. Сейчас регистрация открыта только для почты @alatoo.edu.kg` : 'Нужна почта Ala-Too: name@alatoo.edu.kg';
  else if (Object.values(DB.users).some(u => u.email === em)) e.email = 'Аккаунт с этой почтой уже есть на этом устройстве. Войди в него.';
  if (pw.length < 8 || !/\d/.test(pw)) e.pw = 'Пароль: не меньше 8 символов и хотя бы одна цифра';
  else if (pw !== pw2) e.pw2 = 'Пароли не совпадают';
  if (r.uni !== 'ala') e.uni = 'Сейчас доступен только Ala-Too'; if (!r.fac) e.fac = 'Выбери факультет'; if (!r.program) e.program = 'Выбери программу';
  UI.regErr = e; if (Object.keys(e).length) { render(); document.querySelector('.ferr')?.closest('label')?.querySelector('input,select')?.focus(); return; }
  UI.busy = 'register'; render();
  if (Api.on) {
    try { await Api.signUp(em, pw, {full_name:r.name, faculty_id:r.fac, program:r.program, course:r.course}); UI.verify = {email:em, type:'signup', sent:Date.now()}; UI.busy = null; go('verify'); }
    catch (err) { UI.busy = null; UI.regErr = {email:err.message}; render(); }
    return;
  }
  try {
    const salt = uid('s'), hash = await hashPw(pw, salt), id = uid('u');
    DB.users[id] = {id, email:em, salt, hash, verified:false, created:Date.now(), privacy:{showGpa:false}, tutor:{status:'none'}, state:freshState(), profile:{name:r.name, uni:r.uni, fac:r.fac, program:r.program, course:r.course, subjects:[], need:[], can:[], interests:[], skills:[], format:['online', 'offline']}};
    DB.session = id;
    notify('system', 'Аккаунт создан. Почта пока не подтверждена: письма начнут отправляться после подключения сервера.', 'settings');
    UI.reg = {}; UI.onb = {interests:[], subjects:[]}; UI.busy = null; save(); go('onboard');
  } catch (err) { UI.busy = null; toast('Не удалось создать аккаунт: ' + err.message, 'err'); render(); }
}
async function doLogin() {
  const em = val('l-email').toLowerCase(), pw = document.getElementById('l-pw').value; UI.login.email = em;
  if (!emailOk(em) || !pw) { UI.loginErr = 'Введи почту и пароль'; return render(); }
  UI.busy = 'login'; UI.loginErr = ''; render();
  if (Api.on) {
    try { await Api.signIn(em, pw); UI.busy = null; UI.login = {}; save(); go('home'); toast('С возвращением, ' + PR().name.split(' ')[0]); }
    catch (err) { UI.busy = null; if (/не подтверждена/.test(err.message)) { await Api.resend(em).catch(() => {}); UI.verify = {email:em, type:'signup', sent:Date.now()}; return go('verify'); } UI.loginErr = err.message; render(); }
    return;
  }
  const u = Object.values(DB.users).find(x => x.email === em && !x.demo);
  const ok = u && (await hashPw(pw, u.salt)) === u.hash;
  UI.busy = null;
  if (!ok) { UI.loginErr = 'Неверная почта или пароль'; return render(); }
  DB.session = u.id; UI.login = {}; save(); go('home'); toast('С возвращением, ' + u.profile.name.split(' ')[0]);
}
const collectTutor = () => { const u = me(); u.tutor = Object.assign(u.tutor || {status:'none'}, {subjects:[...(UI.pick.tutor || [])], price:val('t-price'), format:[document.getElementById('t-on')?.checked && 'online', document.getElementById('t-off')?.checked && 'offline'].filter(Boolean), about:val('t-about'), exp:val('t-exp'), ach:val('t-ach'), gpa:val('t-gpa')}); };
function newRequest(o) { const r = Object.assign({id:uid('r'), dir:'out', status:'sent', ts:Date.now()}, o); ST().requests.unshift(r); if (o.kind !== 'team' && isReal(o.to)) deliver(o.to, null, r); return r; }

const FORMS = {
  async newpw() { const n = val('np-pw'); if (n.length < 8 || !/\d/.test(n)) return toast('Пароль: 8+ символов и цифра', 'err'); UI.busy = 'newpw'; render();
    try { await Api.setPassword(n); UI.busy = ''; toast('Пароль изменён'); go('home'); } catch (err) { UI.busy = ''; render(); toast(err.message, 'err'); } },
  register: doRegister, login: doLogin,
  async verify() { const code = val('v-code').replace(/\D/g, ''); if (code.length < 6) { UI.verifyErr = 'Введи 6 цифр из письма'; return render(); } UI.busy = 'verify'; UI.verifyErr = ''; render();
    try { await Api.verify(UI.verify.email, code, 'signup'); UI.busy = null; UI.reg = {}; UI.onb = {interests:[], subjects:[]}; notify('system', 'Почта подтверждена. Добро пожаловать в Ordo!', 'settings'); save(); go('onboard'); }
    catch (err) { UI.busy = null; UI.verifyErr = err.message; render(); } },
  async reset() { const em = (UI.resetEmail || val('rs-email')).toLowerCase();
    if (!UI.resetSent) { if (!emailOk(em)) return toast('Проверь адрес почты', 'err'); UI.busy = 'reset'; render(); try { await Api.sendReset(em); UI.resetEmail = em; UI.resetSent = true; toast('Код отправлен на ' + em); } catch (err) { toast(err.message, 'err'); } UI.busy = null; return render(); }
    const code = val('rs-code').replace(/\D/g, ''), pw = document.getElementById('rs-pw').value; if (code.length < 6) return toast('Введи 6 цифр из письма', 'err'); if (pw.length < 8 || !/\d/.test(pw)) return toast('Пароль: 8+ символов и цифра', 'err');
    UI.busy = 'reset'; render(); try { await Api.confirmReset(em, code, pw); UI.resetSent = false; UI.resetEmail = ''; UI.busy = null; save(); go('home'); toast('Пароль изменён'); } catch (err) { UI.busy = null; toast(err.message, 'err'); render(); } },
  qsearch() { const q = val('qs'); UI.q = q; UI.qType = 'all'; UI.qf = {uni:'', fac:'', course:'', subj:''}; if (q) ST().recent = [q, ...ST().recent.filter(x => x !== q)].slice(0, 6); save(); go('search'); },
  search() { const q = UI.q.trim(); if (q) { ST().recent = [q, ...ST().recent.filter(x => x !== q)].slice(0, 6); save(); } },
  lesson(f) { const to = f.dataset.v, subjId = val('q-subj'); newRequest({kind:'lesson', to, subj:subjId, format:val('q-fmt'), when:val('q-when'), msg:val('q-msg')}); ensureChat(to, 'lesson').msgs.push({me:true, text:`Здравствуйте! Хочу записаться на занятие по ${sName(subjId)}${val('q-when') ? ' (' + val('q-when') + ')' : ''}.${val('q-msg') ? ' ' + val('q-msg') : ''}`, ts:Date.now()}); ST().chats[to].ts = Date.now(); save(); toast('Заявка отправлена. Ответ придёт в уведомления'); render(); },
  opp(f) { const id = f.dataset.v; ST().oppApplied[id] = {ts:Date.now(), status:'Отправлено', msg:val('o-msg')}; notify('opp', `Отклик на «${OPPS.find(o => o.id === id).title}» отправлен`, 'opp-' + id); save(); toast('Отклик отправлен'); render(); },
  meetup() { const title = val('m-title'), date = val('m-date'), place = val('m-place'); if (!title || !date || !place) return toast('Заполни название, дату и место', 'err'); if (new Date(date) < Date.now()) return toast('Дата уже прошла', 'err'); const cat = val('m-cat'), id = uid('e'); ST().events.unshift({id, title, cat, date, place, spots:Math.max(2, +val('m-spots') || 8), going:1, desc:val('m-desc') || 'Встреча студентов.', kind:'students', uni:PR().uni, org:PR().name, img:UI.photo, icon:{Учёба:'book', Спорт:'users', Поход:'mount', Хакатон:'laptop', Карьера:'brief', Обучение:'pen', Праздник:'spark'}[cat] || 'cal', tags:[], mine:true}); ST().going[id] = true; if (Api.on && me().cloud) Api.publish('event', ST().events[0]); UI.photo = null; save(); toast('Встреча опубликована'); go('event-' + id); },
  item() { const title = val('i-title'); if (!title) return toast('Напиши, что предлагаешь', 'err'); const cat = val('i-cat'), id = uid('l'); ST().listings.unshift({id, cat, title, price:Math.max(0, Math.round(+val('i-price') || 0)), desc:val('i-desc'), uni:PR().uni, date:new Date().toISOString().slice(0, 10), photo:UI.photo, icon:MK_ICON[cat], views:0, who:DB.session, mine:true}); if (Api.on && me().cloud) Api.publish('item', ST().listings[0]); UI.photo = null; save(); toast('Объявление опубликовано'); go('item-' + id); },
  project() { const title = val('p-title'), desc = val('p-desc'); if (!title || !desc) return toast('Заполни название и описание', 'err'); const need = val('p-need').split('\n').map(l => l.split(/\s+[—-]\s+/)).filter(x => x[0]).map(([r, s]) => [r.trim(), (s || '').trim() || 'любой уровень']); const id = uid('p'); ST().projects.unshift({id, title, desc, tag:val('p-tag'), size:Math.max(2, +val('p-size') || 4), need:need.length ? need : [['Участник', 'любой уровень']], captain:DB.session, members:[DB.session], tags:[], mine:true}); if (Api.on && me().cloud) Api.publish('project', ST().projects[0]); save(); toast('Проект опубликован'); go('project-' + id); },
  msg(f) { const id = f.dataset.v, inp = document.getElementById('msg'), tx = inp.value.trim(); if (!tx) return; UI.draft = ''; sendMsg(id, tx); render(); document.getElementById('msgs')?.lastElementChild?.scrollIntoView({block:'end'}); document.getElementById('msg')?.focus(); },
  review(f) { const r = ST().requests.find(x => x.id === f.dataset.v), fd = new FormData(f), rt = +fd.get('rt'); const yes = ['q1', 'q2', 'q3'].filter(k => fd.get(k) === '1').length; const text = val('rv-text') || ['Объяснял понятно', 'Пришёл подготовленным', 'Рекомендую'].filter((_, i) => fd.get('q' + (i + 1)) === '1').join('. ') || 'Без комментария'; (ST().reviews[r.to] = ST().reviews[r.to] || []).push([rt, `${PR().name.split(' ')[0]} · ${sName(r.subj)}`, text]); r.status = 'reviewed'; r.review = {rt, yes}; if (Api.on && DB.users[r.to]?.remote) Api.review(r, rt, text); save(); toast('Спасибо! Отзыв опубликован'); go('tutor-' + r.to); },
  test(f) { const s = f.dataset.v, fd = new FormData(f), qs = TESTS[s]; const ok = qs.filter(([, , c], i) => +fd.get('q' + i) === c).length; const score = Math.round(ok / qs.length * 100); ST().tests[s] = {score, ts:Date.now()}; save(); toast(`Результат: ${score}/100${score >= 60 ? '' : '. В анкете показываются результаты от 60'}`); render(); },
  main() { const n = val('e-name'); if (n.length < 2) return toast('Укажи имя', 'err'); Object.assign(PR(), {name:n, about:val('e-about')}); save(); toast('Сохранено'); go('profile'); },
  study() { Object.assign(PR(), {uni:val('r-uni'), fac:val('r-fac'), program:val('r-prog'), course:+val('r-course'), sem:+val('r-sem') || null}); save(); toast('Сохранено'); go('profile'); },
  skill() { const s = val('sk'); const p = PR(); p.skills = p.skills || []; if (s && !p.skills.some(x => x.toLowerCase() === s.toLowerCase())) p.skills.push(s); save(); render(); document.getElementById('sk')?.focus(); },
  addItem(f) { const k = f.dataset.v, d = LISTS[k], it = {}; for (const [fl, l, ty, req] of d.fields) { const v = val('f-' + fl); if (req && !v) return toast('Заполни поле «' + l + '»', 'err'); if (ty === 'url' && v && !safeUrl(v)) return toast('Ссылка должна начинаться с https://', 'err'); it[fl] = v; } (PR()[k] = PR()[k] || []).push(it); save(); toast('Добавлено'); render(); },
  async pw() { const u = me(), o = document.getElementById('pw-old').value, n = document.getElementById('pw-new').value; if (u.cloud) { if (n.length < 8 || !/\d/.test(n)) return toast('Новый пароль: 8+ символов и цифра', 'err'); try { await Api.signIn(u.email, o); await Api.setPassword(n); toast('Пароль изменён'); } catch (err) { toast(err.message, 'err'); } return; } if ((await hashPw(o, u.salt)) !== u.hash) return toast('Текущий пароль неверный', 'err'); if (n.length < 8 || !/\d/.test(n)) return toast('Новый пароль: 8+ символов и цифра', 'err'); u.salt = uid('s'); u.hash = await hashPw(n, u.salt); save(); toast('Пароль изменён'); render(); },
  tutor() {}
};

// ---------- Кнопки ----------
const updPicker = key => { const a = document.getElementById('pk-sel-' + key), b = document.getElementById('pk-list-' + key); if (a) { a.innerHTML = pickerSel(key); translateDom(a); } if (b) { b.innerHTML = pickerList(key); translateDom(b); } };
const A = {
  async notifPerm() { try { await Notification.requestPermission(); } catch (e) {} lastBadge = -1; render(); },
  plan(v) { ST().plan = v; ST().planSince = Date.now(); save(); toast(v === 'free' ? 'Тариф: Базовый' : (PLANS.find(p => p.id === v)?.name || '') + ' · 7 дней бесплатно'); render(); },
  lang(v) { DB.lang = v; save(); render(); }, theme(v) { DB.theme = v; save(); render(); },
  demo() { const u = demoUser(); DB.session = u.id; save(); go('home'); toast('Демо-вход: ' + u.profile.name); },
  logout() { if (me()?.cloud) Api.signOut(); DB.session = null; save(); UI.q = ''; UI.loginErr = ''; go('welcome'); toast('Ты вышел из аккаунта. Данные сохранены'); },
  onbInt(v) { const a = UI.onb.interests; UI.onb.interests = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; render(); },
  onbDone() { Object.assign(PR(), {subjects:[...(UI.pick.onb || [])], interests:UI.onb.interests}); save(); go('home'); toast('Готово! Подборка обновлена'); },
  onbSkip() { go('home'); },
  async install() { if (!installEvt) return; installEvt.prompt(); const r = await installEvt.userChoice; installEvt = null; if (r.outcome === 'accepted') { toast('Ordo установлен'); Api.track('pwa_install'); } render(); },
  async resend() { if (Date.now() - (UI.verify?.sent || 0) < 60000) return toast('Новый код можно запросить через минуту'); try { await Api.resend(UI.verify.email); UI.verify.sent = Date.now(); toast('Новый код отправлен'); } catch (err) { toast(err.message, 'err'); } },
  resetBack() { UI.resetSent = false; render(); },
  hideHint() { ST().hideHint = true; save(); render(); },
  qOpp() { UI.oppType = 'Стажировка'; },
  pickT(v) { const [k, id] = v.split(':'); const a = UI.pick[k] = UI.pick[k] || []; UI.pick[k] = a.includes(id) ? a.filter(x => x !== id) : [...a, id]; updPicker(k); },
  pickSave(k) { PR()[k] = [...(UI.pick[k] || [])]; save(); toast('Сохранено'); go(['can', 'need'].includes(k) ? 'swap' : 'profile'); },
  toggleSave(v) { const s = ST(); if (s.saved[v]) { delete s.saved[v]; toast('Убрано из сохранённого'); } else { s.saved[v] = Date.now(); toast('Сохранено'); } save(); render(); },
  savedTab(v) { UI.savedTab = v; render(); }, notifTab(v) { UI.notifTab = v; render(); }, chatTab(v) { UI.chatTab = v; if (curRoute === 'chats') render(); },
  qType(v) { UI.qType = v; render(); }, evCat(v) { UI.evCat = v; render(); }, oppType(v) { UI.oppType = v; render(); }, mkCat(v) { UI.mkCat = v; render(); },
  showF() { UI.showF = !UI.showF; render(); },
  tfReset() { UI.tf = {subj:'', uni:'', fac:'', course:'', format:'', price:'', rating:'', gpa:'', verified:false, sort:'rec'}; UI.tq = ''; render(); },
  qReset() { UI.qf = {uni:'', fac:'', course:'', subj:''}; UI.q = ''; UI.qType = 'all'; render(); },
  recent(v) { UI.q = v; render(); }, bySubj(v) { UI.tf.subj = v; },
  readAll() { ST().notifs.forEach(n => n.read = true); save(); render(); },
  openN(id) { const n = ST().notifs.find(x => x.id === id); if (!n) return; n.read = true; save(); if (n.type === 'request') UI.chatTab = 'req'; n.link ? go(n.link) : render(); },
  going(id) { const s = ST(), e = allEvents().find(x => x.id === id); if (s.going[id]) { delete s.going[id]; toast('Запись отменена'); } else { if (e.spots && goingN(e) >= e.spots) return toast('Мест больше нет', 'err'); s.going[id] = true; notify('event', `Ты записан(а): «${e.title}», ${fmtDate(e.date)}. Напомним накануне`, 'event-' + id); toast('Ты записан(а)'); } save(); render(); },
  oppCancel(id) { delete ST().oppApplied[id]; save(); toast('Отклик отозван'); render(); },
  itemContact(id) { const l = allListings().find(x => x.id === id); const c = ensureChat(l.who, 'item'); c.item = id; UI.draft = `Здравствуйте! «${l.title}» ещё актуально?`; save(); go('chat-' + l.who); },
  itemSold(id) { const l = ST().listings.find(x => x.id === id); l.sold = !l.sold; if (Api.on && me().cloud) (l.sold ? Api.unpublish(id) : Api.publish('item', l)); save(); toast(l.sold ? 'Объявление снято с публикации' : 'Объявление снова в маркете'); render(); },
  teamReq(pid) { const p = allProjects().find(x => x.id === pid), sk = (PR().skills || []).map(s => s.toLowerCase()); const role = (p.need.find(([, s]) => sk.includes(s.toLowerCase())) || p.need[0])[0]; newRequest({kind:'team', to:pid, role}); const c = ensureChat(p.captain, 'team'); c.msgs.push({me:true, text:`Привет! Хочу присоединиться к «${p.title}» на роль «${role}».`, ts:Date.now()}); c.ts = Date.now(); if (isReal(p.captain)) deliver(p.captain, `Привет! Хочу присоединиться к «${p.title}» на роль «${role}».`, {id:uid('r'), kind:'team', to:pid, role, status:'sent', ts:Date.now(), msg:''}); save(); toast('Заявка в команду отправлена'); render(); },
  swapReq(sid) { const r = recPeople(allStudents().filter(s => s.id === sid))[0]; const give = r.give.length ? r.give : (PR().can || []).slice(0, 1), get = r.get.length ? r.get : r.s.can.slice(0, 1); newRequest({kind:'swap', to:sid, give, get}); const c = ensureChat(sid, 'swap'); c.msgs.push({me:true, text:`Привет! Предлагаю обмен: я помогу с ${sNames(give) || 'тем, что знаю'}, а ты со мной — с ${sNames(get)}.`, ts:Date.now()}); c.ts = Date.now(); save(); toast('Предложение обмена отправлено'); render(); },
  reqAcc(id) { const r = ST().requests.find(x => x.id === id); r.status = 'accepted'; const from = DB.users[r.from]; if (Api.on && from?.remote) { Api.setRequest(id, 'accepted'); const c = ensureChat(r.from, r.kind); c.msgs.push({me:true, text:'Заявку принял(а). Договоримся о времени здесь.', ts:Date.now()}); c.ts = Date.now(); Api.sendMessage(r.from, 'Заявку принял(а). Договоримся о времени здесь.'); } else if (from) { const fr = (from.state?.requests || []).find(x => x.id === id); if (fr) fr.status = 'accepted'; deliver(r.from, 'Заявку принял(а). Договоримся о времени здесь.'); } else { const c = ensureChat(r.from, r.kind); c.msgs.push({me:true, text:'Заявку принял(а). Когда тебе удобно?', ts:Date.now()}, {me:false, text:'Спасибо! Давай в субботу в 12:00 онлайн?', ts:Date.now() + 1}); c.ts = Date.now(); } save(); toast('Заявка принята'); render(); },
  reqDec(id) { const r = ST().requests.find(x => x.id === id); r.status = 'declined'; const from = DB.users[r.from]; if (Api.on && from?.remote) Api.setRequest(id, 'declined'); else if (from) { const fr = (from.state?.requests || []).find(x => x.id === id); if (fr) fr.status = 'declined'; } save(); toast('Заявка отклонена'); render(); },
  reqDone(id) { ST().requests.find(x => x.id === id).status = 'done'; save(); toast('Отметили занятие. Теперь можно оставить отзыв'); render(); },
  tutorSave(v) { collectTutor(); const tu = me().tutor;
    if (v === 'publish') { const miss = [!tu.subjects.length && 'предметы', tu.price === '' && 'цену', !tu.format.length && 'формат', tu.about.length < 20 && 'описание (от 20 символов)'].filter(Boolean); if (miss.length) { save(); return toast('Чтобы опубликовать, укажи: ' + miss.join(', '), 'err'); }
      if (tu.gpa && (+tu.gpa < 0 || +tu.gpa > 4)) return toast('GPA должен быть от 0 до 4', 'err');
      const first = tu.status !== 'active' && !tu.everActive; tu.status = 'active'; tu.everActive = true;
      if (first && !me().cloud) { const r = {id:uid('r'), kind:'lesson', dir:'in', from:'s2', subj:tu.subjects[0], format:tu.format[0], when:'суббота, 12:00', msg:'Готовлюсь к мидтерму, нужна помощь с задачами', status:'sent', ts:Date.now()}; ST().requests.unshift(r); notify('request', `Новая заявка на занятие: Алина Маратова, ${sName(r.subj)}`, 'chats'); }
      save(); toast('Анкета репетитора опубликована'); go('profile'); }
    else { if (tu.status !== 'active') tu.status = 'draft'; save(); toast('Черновик сохранён'); go('profile'); } },
  tutorOff() { me().tutor.status = 'off'; save(); toast('Режим репетитора выключен'); go('profile'); },
  privGpa() { if (document.getElementById('tform')) collectTutor(); const u = me(); u.privacy = u.privacy || {}; u.privacy.showGpa = !u.privacy.showGpa; save(); render(); },
  trDel() { collectTutor(); delete me().tutor.transcript; save(); render(); },
  nPref(k) { const np = ST().notifPrefs; np[k] = np[k] === false; save(); render(); },
  avDel() { delete PR().avatar; save(); render(); },
  skillDel(i) { PR().skills.splice(+i, 1); save(); render(); },
  intT(v) { const p = PR(); p.interests = p.interests || []; p.interests = p.interests.includes(v) ? p.interests.filter(x => x !== v) : [...p.interests, v]; save(); render(); },
  itemDel(v) { const [k, i] = v.split(':'); PR()[k].splice(+i, 1); save(); toast('Удалено'); render(); }
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const fn = A[el.dataset.a]; if (!fn) return;
  if (el.tagName !== 'A') e.preventDefault();
  fn(el.dataset.v, el);
});
document.addEventListener('submit', e => {
  const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault();
  const fn = FORMS[f.dataset.form]; if (fn) fn(f);
});
document.addEventListener('input', e => {
  const k = e.target.dataset?.in; if (!k) return;
  if (k === 'q') { UI.q = e.target.value; const el = document.getElementById('sr'); el.innerHTML = searchResults(); translateDom(el); }
  if (k === 'tq') { UI.tq = e.target.value; const el = document.getElementById('tl'); el.innerHTML = tutorList(); translateDom(el); }
  if (k === 'pickq') { UI.picker.q = e.target.value; updPicker(e.target.dataset.v); }
});
document.addEventListener('change', async e => {
  const el = e.target, d = el.dataset || {};
  if (d.ch) { const [a, b] = d.ch.split('.'), v = el.type === 'checkbox' ? el.checked : el.value; if (b) { UI[a][b] = v; if (b === 'uni') UI[a].fac = ''; } else UI[a] = v; render(); return; }
  if (d.pkf) { UI.picker[d.pkf] = el.value; updPicker(d.v); return; }
  if (d.dep) { const fac = document.getElementById('r-fac'), prog = document.getElementById('r-prog'), ph = fac.closest('[data-form="register"]') ? opt('', t('choose') + '…', '') : '';
    if (d.dep === 'uni') fac.innerHTML = ph + (uniById(el.value)?.faculties || []).map(f => opt(f.id, f.name)).join('');
    if (prog && d.dep !== 'prog') prog.innerHTML = ph + progOptions(fac.value);
    const crs = document.getElementById('r-course'); if (crs && prog) { const c = +crs.value || 1; crs.innerHTML = courseOpts(prog.value, Math.min(c, progYears(prog.value))); }
    translateDom(fac.closest('form') || app); if (document.getElementById('r-name')) readReg(); return; }
  if (d.up) { const file = el.files?.[0]; if (!file) return;
    try {
      if (d.up === 'avatar') { const img = await shrink(file, 400); PR().avatar = me().cloud ? await Api.upload('avatars', DB.session + '.jpg', dataUrlToBlob(img)) : img; save(); toast('Фото профиля обновлено'); render(); }
      else if (d.up === 'photo') { const img = await shrink(file, 1000); UI.photo = me().cloud ? await Api.upload('posts', DB.session + '/' + uid('f') + '.jpg', dataUrlToBlob(img)) : img; const pv = document.getElementById('pv'), inp = pv.querySelector('input'); pv.innerHTML = `<img src="${UI.photo}" alt="">`; pv.appendChild(inp); }
      else if (d.up === 'event') { const ev = ST().events.find(x => x.id === d.v); ev.img = await shrink(file, 1000); save(); toast('Обложка обновлена'); render(); }
      else if (d.up === 'transcript') { if (!/^image\/|^application\/pdf$/.test(file.type)) throw new Error('Нужен PDF или фото'); if (file.size > 10 * 1024 * 1024) throw new Error('Файл больше 10 МБ'); collectTutor(); const path = me().cloud ? await Api.upload('transcripts', DB.session + '/' + Date.now() + '-' + file.name.replace(/[^\w.-]/g, '_'), file) : null; me().tutor.transcript = {name:file.name, size:file.size, type:file.type, ts:Date.now(), status:'pending', path}; notify('system', 'Транскрипт загружен и ждёт ручной проверки', 'tutor-setup'); save(); toast('Транскрипт загружен. Ждёт ручной проверки'); render(); }
    } catch (err) { toast(err.message, 'err'); el.value = ''; }
  }
});
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => DB.theme === 'auto' && render());
// Перенос старых сохранённых профилей на новый каталог Ala-Too
for (const u of Object.values(DB.users)) { const p = u.profile; if (!p) continue; p.uni = 'ala'; p.fac = FAC_MAP[p.fac] || p.fac; const f = facById(p.fac); if (f && !f.programs.includes(p.program)) p.program = f.programs[0];
  for (const k of ['subjects', 'can', 'need']) if (p[k]) p[k] = [...new Set(p[k].map(x => SUBJ_MAP[x] || x))].filter(x => SUBJ.some(s => s.id === x));
  if (u.tutor?.subjects) u.tutor.subjects = [...new Set(u.tutor.subjects.map(x => SUBJ_MAP[x] || x))];
  const ts = u.state?.tests; if (ts) for (const k of Object.keys(ts)) if (SUBJ_MAP[k]) { ts[SUBJ_MAP[k]] = ts[k]; delete ts[k]; } }
async function boot() {
  const t0 = Date.now();
  if (Api.init()) { try { await Api.restore(); } catch (e) { console.warn(e); } }
  render(); tick();
  const sp = document.getElementById('splash'); if (sp) setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 500); }, navigator.webdriver ? 0 : Math.max(0, 1100 - (Date.now() - t0)));
  if (UI.linkErr) toast(UI.linkErr, 'err'); else if (UI.linkOk === 'signup') toast('Почта подтверждена');
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
boot();
