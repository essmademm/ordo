// ================= CORE: хранилище, аккаунты, помощники =================
Object.assign(P, {
  pin:'<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  logout:'<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  team:'<circle cx="7" cy="9" r="3"/><circle cx="17" cy="9" r="3"/><path d="M2 20a5 5 0 0 1 10 0M12 20a5 5 0 0 1 10 0"/>',
  filter:'<path d="M4 5h16M7 12h10M10 19h4"/>',
  inbox:'<path d="M3 13h5l2 3h4l2-3h5"/><path d="M5 5h14l2 8v6H3v-6z"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  upload:'<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
  award:'<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  test:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>',
  dot:'<circle cx="12" cy="12" r="4" fill="currentColor"/>'
});
const FAC_AREA = {'ala-eng':'cs','ala-eco':'eco','ala-hum':'hum','ala-med':'med','ala-col':'cs'};

// ---------- ТЕКСТЫ: навигация на трёх языках, остальное — на русском ----------
const TX = {
  ru:{home:'Главная',learn:'Учёба',campus:'Кампус',community:'Сообщество',me:'Личное',tutors:'Репетиторы',swap:'Обмен знаниями',opps:'Возможности',events:'События',market:'Маркет',teams:'Команды',friends:'Единомышленники',abroad:'Студенты по обмену',saved:'Сохранённое',chats:'Сообщения',notifs:'Уведомления',profile:'Профиль',settings:'Настройки',search:'Поиск',back:'Назад'},
  ky:{home:'Башкы бет',learn:'Окуу',campus:'Кампус',community:'Коомчулук',me:'Жеке',tutors:'Репетиторлор',swap:'Билим алмашуу',opps:'Мүмкүнчүлүктөр',events:'Иш-чаралар',market:'Базар',teams:'Командалар',friends:'Пикирлештер',abroad:'Алмашуудагы студенттер',saved:'Сакталгандар',chats:'Билдирүүлөр',notifs:'Билдирмелер',profile:'Профиль',settings:'Жөндөөлөр',search:'Издөө',back:'Артка'},
  en:{home:'Home',learn:'Study',campus:'Campus',community:'Community',me:'Personal',tutors:'Tutors',swap:'Skill swap',opps:'Opportunities',events:'Events',market:'Market',teams:'Teams',friends:'Like-minded',abroad:'Students abroad',saved:'Saved',chats:'Messages',notifs:'Notifications',profile:'Profile',settings:'Settings',search:'Search',back:'Back'}
};
const t = k => (TX[DB.lang] || TX.ru)[k] || TX.ru[k] || k;

// ---------- ЛОКАЛЬНАЯ БАЗА ПРОТОТИПА ----------
// localStorage — кэш на устройстве. Если в config.js указан Supabase, данные синхронизируются с базой (см. api.js).
const DBKEY = 'ordo_v3_db';
const freshState = () => ({saved:{}, going:{}, notifs:[], chats:{}, requests:[], applications:{}, oppApplied:{}, listings:[], projects:[], events:[], reviews:{}, tests:{}, recent:[], joined:{}, last:{}, notifPrefs:{request:true,message:true,team:true,event:true,opp:true}});
let DB = {v:3, users:{}, session:null, theme:'light', lang:'ru'};
try { const raw = localStorage.getItem(DBKEY) || sessionStorage.getItem(DBKEY); if (raw) DB = Object.assign(DB, JSON.parse(raw)); } catch (e) {}
let saveErr = false;
const save = () => {
  const j = JSON.stringify(DB);
  try { localStorage.setItem(DBKEY, j); saveErr = false; } catch (e) { try { sessionStorage.setItem(DBKEY, j); } catch (e2) {} if (!saveErr) { saveErr = true; setTimeout(() => toast('Не удалось сохранить: в браузере закончилось место. Удалите лишние фото.', 'err'), 0); } }
  if (typeof Api !== 'undefined' && Api.on && me() && !me().demo) Api.schedulePush();
};
const me = () => DB.session && DB.users[DB.session] || null;
const PR = () => me()?.profile || {};
const ST = () => { const u = me(); if (!u) return freshState(); u.state = Object.assign(freshState(), u.state || {}); return u.state; };
const uid = p => p + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

async function hashPw(pw, salt) {
  const data = new TextEncoder().encode(salt + ':' + pw);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
const emailUni = email => { const d = String(email).split('@')[1]?.toLowerCase(); return UNIS.find(u => u.domains.includes(d)); };

// ---------- ЛЮДИ: демо-профили + реальные аккаунты на этом устройстве ----------
const localPeople = () => Object.values(DB.users).filter(u => u.id !== DB.session && u.profile?.name && !u.demo).map(u => ({id:u.id, name:u.profile.name, uni:u.profile.uni, fac:u.profile.fac, program:u.profile.program, course:u.profile.course, interests:u.profile.interests || [], can:u.profile.can || [], need:u.profile.need || [], skills:u.profile.skills || [], format:u.profile.format || ['online'], avatar:u.profile.avatar, real:true, tutor:u.tutor}));
const allTutors = () => {
  const real = Object.values(DB.users).filter(u => u.tutor?.status === 'active' && u.profile?.name).map(u => ({id:u.id, name:u.profile.name, uni:u.profile.uni, fac:u.profile.fac, program:u.profile.program, course:u.profile.course, gpa:u.tutor.gpa, showGpa:!!u.privacy?.showGpa, subjects:u.tutor.subjects || [], format:u.tutor.format || [], price:+u.tutor.price || 0, about:u.tutor.about, exp:u.tutor.exp, academic:u.tutor.verified ? 'verified' : u.tutor.transcript ? 'pending' : 'none', tests:Object.fromEntries(Object.entries(u.state?.tests || {}).filter(([, v]) => (v?.score ?? v) >= 60).map(([k, v]) => [k, v?.score ?? v])), reviews:(typeof REMOTE_REVIEWS !== 'undefined' && REMOTE_REVIEWS[u.id]) || [], avatar:u.profile.avatar, real:true, self:u.id === DB.session}));
  return [...real, ...SEED_TUTORS];
};
const allStudents = () => [...localPeople(), ...SEED_STUDENTS];
const who = id => allTutors().find(x => x.id === id) || allStudents().find(x => x.id === id) || ABROAD.find(x => x.id === id) || (DB.users[id] ? {id, name:DB.users[id].profile?.name || 'Студент'} : {id, name:'Студент'});
const tutorReviews = x => [...(x.reviews || []), ...((ST().reviews || {})[x.id] || [])];
const tutorRating = x => { const r = tutorReviews(x); return r.length ? r.reduce((a, b) => a + b[0], 0) / r.length : null; };
const remote = k => (typeof REMOTE_POSTS !== 'undefined' ? REMOTE_POSTS : []).filter(x => x.kind === k);
const allEvents = () => [...ST().events, ...remote('event'), ...EVENTS0].sort((a, b) => a.date.localeCompare(b.date));
const allProjects = () => [...ST().projects, ...remote('project').map(p => Object.assign({}, p, {mine:false})), ...PROJECTS0];
const allListings = () => [...ST().listings, ...remote('item').map(l => Object.assign({}, l, {mine:false})), ...LIST0];

// ---------- ДАТЫ ----------
const MON = ['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
const WD = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
const fmtDate = iso => { const d = new Date(iso); return `${WD[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}` + (iso.length > 10 ? ` · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : ''); };
const daysLeft = iso => Math.ceil((new Date(iso + 'T23:59') - Date.now()) / 864e5);
const dlText = iso => { const n = daysLeft(iso); return n < 0 ? 'приём завершён' : n === 0 ? 'последний день' : n === 1 ? 'остался 1 день' : n < 5 ? `осталось ${n} дня` : `осталось ${n} дней`; };
const ago = ts => { const s = (Date.now() - ts) / 1000; if (s < 60) return 'только что'; if (s < 3600) return Math.floor(s / 60) + ' мин назад'; if (s < 86400) return Math.floor(s / 3600) + ' ч назад'; const d = new Date(ts); return `${d.getDate()} ${MON[d.getMonth()]}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

// ---------- УВЕДОМЛЕНИЯ ----------
const NTYPES = {request:['inbox','Заявки на занятия и обмен'], message:['chat','Новые сообщения'], team:['team','Команды и приглашения'], event:['cal','Напоминания о мероприятиях'], opp:['brief','Новые возможности по интересам'], system:['shield','Аккаунт и безопасность']};
const notify = (type, text, link) => {
  const s = ST(); if (type !== 'system' && s.notifPrefs[type] === false) return;
  s.notifs.unshift({id:uid('n'), type, text, link, ts:Date.now(), read:false});
  s.notifs = s.notifs.slice(0, 80);
};
const unreadN = () => ST().notifs.filter(n => !n.read).length;
const unreadChats = () => Object.values(ST().chats).reduce((n, c) => n + (c.unread || 0), 0);
const inboxN = () => ST().requests.filter(r => r.dir === 'in' && r.status === 'sent').length;

// ---------- СОХРАНЁННОЕ ----------
const SAVE_TYPES = [['tutor','Репетиторы'],['student','Студенты'],['event','События'],['opp','Возможности'],['project','Команды и проекты'],['item','Маркет'],['swap','Обмен знаниями']];
const isSaved = (type, id) => !!ST().saved[type + ':' + id];
const saveBtn = (type, id, cls = '') => { const on = isSaved(type, id); return `<button class="btn ib bm ${cls} ${on ? 'on' : ''}" data-a="toggleSave" data-v="${type}:${id}" aria-pressed="${on}" aria-label="${on ? 'Убрать из сохранённого' : 'Сохранить'}" title="${on ? 'Убрать из сохранённого' : 'Сохранить'}">${I('bookmark', on ? 'fill:currentColor;width:19px;height:19px' : 'width:19px;height:19px')}</button>`; };

// ---------- РЕКОМЕНДАЦИИ С ОБЪЯСНЕНИЕМ (без выдуманных процентов) ----------
const mySubjects = () => [...new Set([...(PR().subjects || []), ...(PR().need || [])])];
const recTutors = (n = 3) => {
  const need = PR().need?.length ? PR().need : (PR().subjects || []);
  const cands = allTutors().filter(x => !x.self), sim = Reco.rank(PR(), cands, x => Reco.asTutor(x));
  const list = cands.map((x, i) => {
    const common = x.subjects.filter(s => need.includes(s));
    let score = sim[i] * 4 + common.length * 2 + (x.fac === PR().fac ? 1 : 0) + (tutorRating(x) || 4) / 5;
    let why = common.length ? `Твой предмет: ${sName(common[0])}` : x.fac === PR().fac ? 'С твоего факультета' : 'Высокий рейтинг';
    return {x, score, why, personal:common.length > 0};
  }).sort((a, b) => b.score - a.score);
  return list.slice(0, n);
};
const recOpps = (n = 3) => {
  const ints = PR().interests || [], area = FAC_AREA[PR().fac];
  return OPPS.filter(o => daysLeft(o.deadline) >= 0).map(o => {
    const ti = o.tags.find(x => ints.includes(x)); const ar = area && o.areas.includes(area);
    return {o, score:(ti ? 2 : 0) + (ar ? 1.5 : 0) + 1 / (1 + daysLeft(o.deadline)), why: ti ? `Интерес: ${ti}` : ar ? 'Для твоего направления' : 'Скоро дедлайн'};
  }).sort((a, b) => b.score - a.score).slice(0, n);
};
const recEvents = (n = 3) => {
  const ints = PR().interests || [];
  return allEvents().filter(e => new Date(e.date) > Date.now() - 864e5).map(e => {
    const ti = (e.tags || []).find(x => ints.includes(x)); const su = false;
    return {e, score:(ti ? 2 : 0) + (su ? 1.5 : 0) - daysLeft(e.date.slice(0, 10)) * .05, why: ti ? `Интерес: ${ti}` : su ? 'В твоём вузе' : 'Скоро'};
  }).sort((a, b) => b.score - a.score).slice(0, n);
};
const recProjects = (n = 2) => {
  const skills = (PR().skills || []).map(s => s.toLowerCase()), ints = PR().interests || [];
  return allProjects().filter(p => !p.mine).map(p => {
    const role = p.need.find(([, sk]) => skills.includes(String(sk).toLowerCase()));
    const ti = (p.tags || []).find(x => ints.includes(x));
    return {p, score:(role ? 3 : 0) + (ti ? 1 : 0), why: role ? `Нужен твой навык: ${role[1]}` : ti ? `Интерес: ${ti}` : 'Новый проект'};
  }).sort((a, b) => b.score - a.score).slice(0, n);
};
const recPeople = (list, n) => {
  const ints = PR().interests || [], can = PR().can || PR().subjects || [], need = PR().need || [];
  const sim = Reco.rank(PR(), list, x => Reco.asPeer(x));
  return list.map((s, idx) => {
    const ci = s.interests.filter(i => ints.includes(i));
    const give = s.need.filter(x => can.includes(x)), get = s.can.filter(x => need.includes(x));
    const why = give.length && get.length ? `Ты поможешь с ${sName(give[0])}, ${s.name.split(' ')[0]} — с ${sName(get[0])}` : get.length ? `Может помочь с ${sName(get[0])}` : ci.length ? `Общие интересы: ${ci.slice(0, 3).join(', ')}` : s.fac === PR().fac ? 'С твоего факультета' : 'Новый участник';
    return {s, score:sim[idx] * 4 + give.length * 2 + get.length * 3 + ci.length + (s.fac === PR().fac ? .5 : 0), why, give, get, ci};
  }).sort((a, b) => b.score - a.score).slice(0, n || 99);
};

// ---------- UI ПОМОЩНИКИ ----------
const UI = {verify:null, verifyErr:'', resetSent:false, resetEmail:'', q:'', qType:'all', qf:{uni:'',fac:'',course:'',subj:''}, tf:{subj:'',uni:'',fac:'',course:'',format:'',price:'',rating:'',gpa:'',verified:false,sort:'rec'}, showF:false, sw:{uni:'',fac:'',course:'',format:''}, ff:{uni:'',fac:'',course:'',interest:''}, evCat:'Все', oppType:'Все', mkCat:'Все', mkUni:'', savedTab:'all', notifTab:'all', chatTab:'chats', reg:{}, regErr:{}, login:{}, loginErr:'', resetState:null, req:{}, busy:null, picker:{q:'', uni:'', course:''}, test:null, photo:null, onb:{interests:[], subjects:[]}, pick:{}, tq:'', evUni:'', typing:null, draft:''};
let toastT;
const toast = (m, kind) => { const el = document.getElementById('toast'); el.textContent = typeof tr === 'function' ? tr(m, DB.lang) : m; el.className = 'toast show ' + (kind || ''); clearTimeout(toastT); toastT = setTimeout(() => el.className = 'toast', 2600); };
const go = h => { if (location.hash.slice(1) === h) render(); else location.hash = h; };
const isDark = () => DB.theme === 'dark' || (DB.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
const badge = n => n ? `<span class="bdg">${n > 9 ? '9+' : n}</span>` : '';
const LOGO_SVG = '<svg viewBox="0 0 100 100" aria-hidden="true" width="100%" height="100%"><circle cx="50" cy="50" r="23.9" fill="none" stroke="#fff" stroke-width="6.8"/><circle cx="50" cy="50" r="7.6" fill="#FF7A59"/></svg>';
const mark = s => `<span class="mark" style="width:${s}px;height:${s}px">${LOGO_SVG}</span>`;
const nextI = () => I('next', 'width:18px;height:18px;color:var(--mu)');
const initials = n => esc(String(n || '?').split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase());
const avatar = (p, size = 44) => p?.avatar ? `<img class="av" src="${esc(p.avatar)}" alt="" style="width:${size}px;height:${size}px;object-fit:cover">` : `<span class="av" style="width:${size}px;height:${size}px;font-size:${Math.round(size * .36)}px">${initials(p?.name)}</span>`;
const uniLine = p => [facName(p.fac), p.course ? p.course + ' курс' : ''].filter(Boolean).join(' · ');
const subjTag = id => { const s = subj(id); return `<span class="tag subj" title="${esc(s.ru || s.name)}">${esc(s.name)}</span>`; };
const empty = (title, text = '', btn = '') => `<div class="card empty"><div class="b">${esc(title)}</div>${text ? `<div class="sm mu">${esc(text)}</div>` : ''}${btn ? `<div style="margin-top:8px">${btn}</div>` : ''}</div>`;
const secH = (title, link, label, sub) => `<div class="sec-h"><div><h2 class="h">${esc(title)}</h2>${sub ? `<div class="xs mu" style="margin-top:2px">${esc(sub)}</div>` : ''}</div>${link ? `<a href="#${link}" class="more-link">${label || 'Все'}</a>` : ''}</div>`;
const chips = (items, act, cur) => `<div class="chips" role="group">${items.map(([v, l]) => `<button class="chip ${cur === v ? 'on' : ''}" data-a="${act}" data-v="${esc(v)}" aria-pressed="${cur === v}">${esc(l)}</button>`).join('')}</div>`;
const why = txt => `<div class="why">${I('spark','width:13px;height:13px')}<span>${esc(txt)}</span></div>`;
const opt = (v, l, cur) => `<option value="${esc(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(l)}</option>`;
const uniSelect = (cur, attrs, allLabel = 'Все университеты') => `<select ${attrs}>${opt('', allLabel, cur)}${UNIS.map(u => opt(u.id, u.short, cur)).join('')}</select>`;
const facSelect = (uniId, cur, attrs, allLabel = 'Все факультеты') => `<select ${attrs}>${opt('', allLabel, cur)}${uniById('ala').faculties.map(f => opt(f.id, f.name, cur)).join('')}</select>`;
const courseSelect = (cur, attrs, allLabel = 'Любой курс') => `<select ${attrs}>${opt('', allLabel, cur)}${[1,2,3,4,5].map(c => opt(c, c + ' курс', cur)).join('')}</select>`;
const fmtLabel = f => f === 'online' ? 'Онлайн' : f === 'offline' ? 'Офлайн' : f;

const PAL = [['#2B2550','#6C47FF','#FF7A59','#fff'],['#6C47FF','#9B85FF','#FFD27A','#fff'],['#FF7A59','#FFB39E','#2B2550','#fff'],['#1F1A3D','#FF7A59','#9B85FF','#fff'],['#ECE7FF','#9B85FF','#FF7A59','#2B2550']];
const hsh = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const cover = (e, h, r = 0) => {
  const box = `width:100%;height:${h}px;display:block;border-radius:${r}px;object-fit:cover`;
  if (e.img) return `<img src="${esc(e.img)}" alt="" style="${box}">`;
  const [c0, c1, c2, ink] = PAL[hsh(e.id) % PAL.length];
  return `<svg aria-hidden="true" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" style="${box};background:${c0}"><circle cx="340" cy="30" r="140" fill="${c1}"/><circle cx="40" cy="250" r="100" fill="${c2}"/><circle cx="130" cy="70" r="38" fill="none" stroke="${c2}" stroke-width="12"/><g transform="translate(222 66) scale(5)" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${P[e.icon || 'cal']}</g></svg>`;
};
// Сжатие картинки перед сохранением (аватар, фото объявления)
const shrink = (file, max) => new Promise((res, rej) => {
  if (!/^image\//.test(file.type)) return rej(new Error('Нужен файл изображения: JPG или PNG'));
  if (file.size > 10 * 1024 * 1024) return rej(new Error('Файл больше 10 МБ'));
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .82)); };
  img.onerror = () => rej(new Error('Не получилось открыть изображение'));
  img.src = url;
});
