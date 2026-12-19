// ================= ОБОЛОЧКА: навигация, шапки, общий каркас =================
const SECT = {learn:['tutors','swap','opps'], campus:['events','market'], community:['teams','friends','abroad'], me:['saved','chats','notifs','profile']};
const NAVI = {home:'home', tutors:'book', swap:'swap', opps:'brief', events:'cal', market:'bag', teams:'team', friends:'users', abroad:'globe', saved:'bookmark', chats:'chat', notifs:'bell', profile:'user', settings:'gear', learn:'book', campus:'cal', community:'users', me:'user'};
const HINT = {
  tutors:'Студенты старших курсов помогают по предметам. У каждого репетитора три отдельные проверки: документы, тест по предмету и отзывы после занятий.',
  swap:'Без денег: ты помогаешь с тем, что знаешь, а тебе — с тем, что нужно.',
  opps:'Стажировки, конкурсы, гранты, программы и обмен для студентов.',
  events:'Мероприятия университетов и встречи, которые собирают сами студенты.',
  market:'Учебники, конспекты, техника и услуги от студентов.',
  teams:'Проекты, хакатоны и клубы, которым нужны участники.',
  friends:'Студенты с похожими интересами и предметами.',
  abroad:'Студенты из Кыргызстана, которые сейчас учатся за рубежом. Можно спросить о поступлении и жизни там.',
  saved:'Всё, что ты отметил закладкой, по категориям.',
  chats:'Переписка и заявки на занятия, обмен и участие в командах.',
  notifs:'Заявки, ответы, приглашения и напоминания.'
};
// К какому разделу относится маршрут
const ALIAS = {tutor:'tutors', opp:'opps', event:'events', meetup:'events', item:'market', project:'teams', user:'friends', chat:'chats', review:'chats', edit:'profile', test:'profile', 'tutor-setup':'profile', settings:'me', stats:'me', verify:'me', me:'me', search:'search', tests:'profile'};
const routeName = r => SECT_OF_ROUTE(r);
function SECT_OF_ROUTE(r) { const base = ALIAS[r] || ALIAS[r.split('-')[0]] || r.split('-')[0]; return base; }
const sectOf = r => { const b = SECT_OF_ROUTE(r); if (b === 'home') return 'home'; if (b === 'me') return 'me'; for (const [s, l] of Object.entries(SECT)) if (l.includes(b)) return s; return ''; };
const navBadge = k => k === 'chats' ? unreadChats() + inboxN() : k === 'notifs' ? unreadN() : 0;

function sidebar(r) {
  const cur = SECT_OF_ROUTE(r);
  const item = k => `<a class="nv ${cur === k ? 'on' : ''}" href="#${k}" ${cur === k ? 'aria-current="page"' : ''}>${I(NAVI[k], 'width:20px;height:20px')}<span class="grow c1">${esc(t(k))}</span>${badge(navBadge(k))}</a>`;
  const u = me(), p = PR();
  return `<nav class="side" aria-label="Основная навигация">
    <a class="logo" href="#home">${mark(34)}<span class="b" style="font-size:20px;letter-spacing:-.03em">Ordo</span>${u?.demo ? '<span class="tag warm" style="margin-left:auto">Демо</span>' : ''}</a>
    <a class="nv srch ${cur === 'search' ? 'on' : ''}" href="#search">${I('search', 'width:19px;height:19px')}<span>${esc(t('search'))}</span></a>
    <div class="navlist">${item('home')}</div>
    ${['learn', 'campus', 'community', 'me'].map(s => `<div class="grp">${esc(t(s))}</div><div class="navlist">${SECT[s].map(item).join('')}</div>`).join('')}
    <div style="margin-top:auto;padding-top:14px" class="navlist">
      ${item('settings')}
      <a class="nv me" href="#profile">${avatar(p, 32)}<span class="grow"><span class="blk c1 sm b" style="color:var(--tx)">${esc(p.name || '')}</span><span class="blk c1 xs mu">${esc(uniShort(p.uni))}${p.course ? ' · ' + p.course + ' курс' : ''}</span></span></a>
    </div>
  </nav>`;
}
function tabbar(r) {
  const s = sectOf(r);
  const tab = (k, href) => { const n = k === 'me' ? navBadge('chats') + navBadge('notifs') : 0; return `<a href="#${href}" class="${s === k ? 'on' : ''}" ${s === k ? 'aria-current="page"' : ''}>${I(NAVI[k], 'width:23px;height:23px')}<span class="t">${esc(t(k))}</span>${n ? `<span class="bdg">${n > 9 ? '9+' : n}</span>` : ''}</a>`; };
  const last = k => ST().last?.[k] || SECT[k][0];
  return `<nav class="tabbar" aria-label="Разделы">${tab('home', 'home')}${tab('learn', last('learn'))}${tab('campus', last('campus'))}${tab('community', last('community'))}${tab('me', 'me')}</nav>`;
}
function mtop() {
  return `<header class="mtop"><a class="logo grow" href="#home">${mark(32)}<span class="b" style="font-size:19px;letter-spacing:-.03em">Ordo</span>${me()?.demo ? '<span class="tag warm">Демо</span>' : ''}</a>
    <a class="btn ib" href="#search" aria-label="${esc(t('search'))}">${I('search', 'width:20px;height:20px')}</a>
    <a class="btn ib" href="#notifs" aria-label="${esc(t('notifs'))}">${I('bell', 'width:20px;height:20px')}${badge(unreadN())}</a></header>`;
}
// Заголовок раздела + вкладки раздела на телефоне
function head(k, actions = '') {
  const s = sectOf(k), tabs = SECT[s] && s !== 'me' ? `<nav class="subtabs" aria-label="${esc(t(s))}">${SECT[s].map(x => `<a href="#${x}" class="${x === k ? 'on' : ''}">${esc(t(x))}</a>`).join('')}</nav>` : '';
  return `<div class="headblk">${tabs}<div class="phead" style="align-items:center"><h1 class="h grow">${esc(t(k))}</h1>${actions ? `<div class="pact">${actions}</div>` : ''}</div>${HINT[k] ? `<p class="hint">${esc(HINT[k])}</p>` : ''}</div>`;
}
const subhead = (title, back, actions = '') => `<div class="phead sub"><a class="btn ib" href="#${back}" aria-label="${esc(t('back'))}" data-a="back" data-v="${back}">${I('back', 'width:20px;height:20px')}</a><h1 class="h grow c2">${esc(title)}</h1>${actions ? `<div class="pact">${actions}</div>` : ''}</div>`;
const shell = (r, inner, cls = '') => `<div class="shell">${sidebar(r)}<div class="main">${cls.includes('sub') ? '' : mtop()}<main class="content ${cls}" id="main">${inner}</main></div></div>${cls.includes('sub') || cls.includes('chatv') ? '' : tabbar(r)}`;
